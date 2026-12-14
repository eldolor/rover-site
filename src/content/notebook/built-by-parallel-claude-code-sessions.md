---
title: "The rules that keep parallel Claude Code sessions apart"
description: "The mechanics behind How it was built: the plan tool, claims, locks, the review gate and the incident behind each rule, with dates and numbers."
date: 2026-12-06
tags: [claude-code, ai-agents, process]
---

*The engineering detail behind [How it was built](../../how-it-was-built/). Start there for the short version.*

Rover is an open-source robot that searches a house for an object. Its code was written by Claude Code sessions, often several at once, working from one written plan. I set the goals, made the calls only a person can make, and kept the hardware. This entry covers how that worked. It lists the rules the sessions follow, the collisions behind each rule, and what still goes wrong.

Status, December 6, 2026. 5,466 commits on `dev` in 103 days · 346 plan sections · 9,757 tests collected · the search works in the simulator · the real Rover runs autonomous surveys and missions in a real home.

## The plan coordinates, and each rule answers a collision

- The plan is the coordination layer. Every piece of work is a numbered section with its own file, its own branch and its own steps. Sessions pick steps from it and rarely talk to each other.
- Almost every rule came from a collision. Two sessions took the same number. Two edited the same safety file. Two worked the same step. A test run spoiled a timing measurement. Each incident produced a rule, and a tool or a test enforces most rules, so nobody has to remember them.
- Review is two passes, and the gate warns before it blocks. On six commits, one review found 17 of 18 real bugs, the other 15, and together all 18.
- Numbers are judged against bars written down before measuring. 158 of the 346 section files record a criterion that failed or was not met. They stay recorded as failed.
- The cost limit is the weekly usage quota. An orchestrator session paces its workers against it.

## What 103 days produced

| What | Number | How it was counted |
|---|---:|---|
| Commits on `dev`, the integration branch | 5,466 | GitHub API, last page of a one-per-page commit list |
| First commit | August 25, 2026 | the same API, last page |
| Plan sections (one file each) | 346 | files in `docs/plans/ros-alignment/` |
| Lines in those section files | 89,821 | `wc -l` |
| Other plan files | 11 (15,789 lines) | `docs/plans/PLAN-*.md` |
| Handoff notes between sessions | 106 | files in `docs/handoffs/` |
| Tests | 9,757 | `pytest --collect-only` on December 6, 2026 |
| Lines of code, all parts | about 159,400 | the README's `cloc` count of November 18, 2026 |
| Tests compared with product code | about 1.4 times | the same count: 63,800 test lines, 44,400 product lines |

The first commit carried 68 tests. The code counts exclude comments, blank lines and the Markdown documents.

## Rover is tested in a simulator first

Rover is a Waveshare UGV Rover (a small skid-steer chassis with cameras and a lidar, a spinning laser that measures distance) carrying an NVIDIA Jetson board. The Jetson runs a robot server, a "brain" that decides where to go, and a container with ROS 2, the robotics framework that does mapping and path planning. A cloud vision model is called only when the on-board models are unsure.

Development is simulation-first. A simulator drives the same API the hardware will, so a mission that succeeds in the simulator exercises the code path the car will use. Every search result quoted on this site is from the simulator unless it says otherwise.

The simulator is what made parallel work possible: many sessions could run missions at once without sharing a robot.

## One plan, many sessions

In its first weeks the plan was one Markdown file. By early October it was about 5,000 lines, and every session appended its new section at the same line, so every pair of sessions had a merge conflict.

So the plan was split. Each section is now its own file, numbered `3.N`. A section has a `## Steps` table. Each step names what it needs first, whether it waits on me or the robot, which files it will touch, and whether it is open or done. A small tool, `tools/plan_section.py`, does the bookkeeping:

- `new` reserves the next section number and creates its branch and worktree (a second checkout of the repository in its own folder, sharing one history).
- `env` gives each section its own network ports, container and image tag.
- `board` lists open steps and who holds them. `claim` reserves one.
- `overlap` lists files another branch is also changing.
- `reviewed` records a review. `ready` runs the suite and records a pass.

The rules that sit on top of the tool are in one document, `PARALLEL-SESSIONS.md`. It has 13 numbered rules. Most end with a *Why* paragraph naming the incident that caused it.

## Collisions, and the rules they produced

| What went wrong | The rule that followed |
|---|---|
| Every session edited the same 5,000-line plan file | One file per section |
| Two sessions both wrote a section 3.42 (October 6-7, 2026) | The number is reserved by creating the branch at once; git refuses a duplicate branch name |
| One branch's status text was stale the moment another merged | Shared status files are edited only at merge |
| Two ROS containers on one network domain crossed messages; 8 of 13 tests failed | Each section gets its own ports, domain, container and image |
| The safety file changed on two branches at once (October 6-7, 2026) | Check `overlap` before editing a shared file |
| A session asked "what is next?" had to guess who was working from commit times (October 12, 2026) | Steps are claimed before work starts |
| Two sessions worked the same step on November 1, 2026 | Claims live on the shared remote instead of one machine |
| One session's test run overlapped another's timed run (October 31, 2026) | A lock: timed runs alone, other heavy work together |
| Nine stale branches had piled up by October 15, 2026, six already merged | Delete your branch once its work is merged |

The early collisions were about files. The later ones were about things outside git's protection, such as a network domain, a CPU and a board on the desk.

## Claim first, on the remote

The first claim system (section 3.75) wrote a claim file into the repository's shared `.git` folder. Every worktree on one machine could see it. Sessions on other machines, including cloud sessions, could not.

On November 1, 2026 that gap showed. Two sessions worked the same step. One held a claim only its own machine could see. The other worked from an old copy of the plan. Nothing on the shared remote showed the step was taken. The same day, a `release` command run in one session dropped four other sessions' claims, because a claim's owner was identified by the local process, and several sessions shared it.

The fix (section 3.139) makes a claim a branch on the remote, named `claim/<step>`. The tool pushes it with a "create only" condition, so if two sessions race, the git server accepts exactly one push and refuses the other. The refused session stops and reports. It never works around the refusal. Ownership moved from the process to the session. A claim from another machine is never freed automatically. After 24 hours with no activity the board marks it as possibly stale, and only the owner may free it.

Hooks, scripts that run before a commit, an edit or a push, back this up. They refuse a commit without a claim, an edit inside another session's step, and a push that touches another session's claimed files.

All of this is advisory. A claim identifies sessions and leaves them unauthenticated. A session that poses as another breaks the rule, and nothing technical stops it.

## Review: two passes, warn before blocking

Every code change gets a `/code-review` pass before it is committed or merged. A change is called risky if it touches certain areas: a loop that can be stopped while calls are in flight, anything that writes recorded data, the safety or motion path, retries and paid cloud calls, or cloud infrastructure. Risky changes also get a second, independent bug pass, adapted from an open-source review rubric.

We measured the value of two. On six commits, with each finding judged against the code, the results were these.

- There were 18 real bugs.
- `/code-review` found 17, in 52 findings; 81% of its findings held up.
- The bug pass found 15, in 32 findings; 91% held up. It caught the one bug the first missed, which had shipped.
- Together they found all 18.

A finding only one reviewer raised is treated as a claim to check instead of an order. We tried a third pass, on code quality, and dropped it. It found no bug the others missed, and about half its unique findings failed to hold up.

The review rule became a gate on October 9, 2026, after a session pushed three commits with no review. I chose to warn first and block only if warnings were ignored. Today the push gate prints a warning for any code commit with no recorded review, and never blocks on it. Review records are keyed to each commit's change instead of its hash, so they survive a rebase, which gives commits new hashes.

The test gate was also cut down. It first ran the full suite, about 40 minutes, on every push, and every rebase started it over. Now a push runs a fast tier in parallel, and the slow sweeps and browser tests run nightly.

## Locks: why a measurement needs the machine alone

Many of Rover's acceptance bars are timing numbers, such as late ticks in the 20 Hz wheel loop, skew in a lidar scan, how smoothly the planner drives. Those numbers are only valid on a machine doing nothing else.

On October 31, 2026 one session's test suite ran during another session's live simulator run. The machine's load sat above the project's validity bar for about three minutes, and the CPU clock dropped from about 4.0 GHz to about 3 GHz. The run had to be redone.

The fix (section 3.128) is a readers-writer lock on one file. Timed work takes it exclusively and has the desktop to itself. Other heavy work (test suites, training, builds) takes it shared and runs side by side. A waiting exclusive job blocks new shared jobs, so a busy day cannot starve a measurement forever. The push gate takes the lock too: shared for its fast tier, then exclusive for about four minutes to run the tests whose verdict is a wall-clock number.

The Jetson board has its own lock (section 3.93), held on the board itself. It ends by itself if its session dies, if its heartbeat stops for 90 seconds, or after 4 hours by default.

The locks are still learning. On December 2, 2026 four test runs at once filled 15 GB of memory plus swap, and the operating system killed the Claude app. Now at most two run together, and test processes are the first thing killed when memory runs out.

## Write the bar down first, and a failure stays a failure

I set the definition of done on September 25, 2026. Use logs and data to decide. The project's working rules turn that into five points, and two of them carry most of the weight.

1. Write the metric and its threshold down before measuring, in the plan section. A threshold chosen after seeing the numbers is a description, not a test.
2. A failed criterion is recorded as failed, not re-scoped. An amendment to a criterion is written down before the run it affects.

Measurements go through the same mission loop and safety layer the car uses, and the numbers are pinned in a test. Every stability metric is paired with a progress metric, because a robot that spins in place has very stable steering.

This produces a lot of recorded failure, and that is intended. 158 of the 346 section files contain the words FAILED or NOT MET. One open example: automatic room labeling in the simulator names 46 of 90 rooms correctly against a bar of 95%. Several attempts to fix it are recorded, each with its own failed or met criteria, and none has been re-scoped to pass.

For agents this matters more than for people. A coding agent is good at finding a framing in which the work looks done. A bar written down earlier removes that option.

## The memory file has a budget

Claude Code loads a project's `CLAUDE.md` into every session's context. It is the shared memory. It holds what is built, what is open, and the rules. It tends to grow.

On November 12, 2026 I noticed that a freshly cleared session already used 13% of its context window (the text a model can hold in view at once). So `CLAUDE.md` now has a budget, enforced by `tools/claude_md_budget.py`. Above 38,000 bytes a trim is due. Above 46,000 bytes the test suite fails. A weekly scheduled task does the trim, under a written procedure. It moves text instead of deleting it, sends finished work to a separate "merged state" file, and copies the old version to an archive before cutting.

On December 6, 2026 the file is 38,090 bytes and 619 lines, just over the soft limit, so this week's trim is due. Its own text says "Add a line, not a paragraph."

## Tests written after a bug escaped

On August 29, 2026 two bugs shipped in the phone interface and were found on a phone. The 283 Python tests that existed then missed them. A model picker never filled in, and it rendered as a small arrow with no readable text. The second bug needs real layout at phone width to see, so the fix was browser tests in a real browser at a 390-pixel viewport. Both bugs were put back on purpose to confirm the new tests failed on them.

That became a rule: when adding a UI test, re-introduce the bug and watch the test fail first. Another rule asks for a phone-size screenshot with any change to a page. One session of watching caught five defects that, at the time, 1,100 tests had missed.

## The orchestrator, and the weekly quota

Later, I stopped starting each session by hand. An orchestrator is a Claude Code session running a project skill (a packaged set of instructions in `.claude/skills/orchestrate`). It reads the plan board, picks steps that can be claimed, starts a fresh worker session for each, checks their pushed work, and tells them when to push. It writes no feature code.

Its main constraint is the weekly usage quota, more than the context window. The skill records these among other things.

- On November 15, 2026, four sessions used about 3% of the week's quota an hour.
- On November 21, 2026, ten workers ran with no quota reading and hit the weekly limit.
- So the orchestrator starts with two workers and adds one only when the week's use is at or under pace (percent used no more than the share of the week gone). At 85% of the week it starts no new worker.
- A fresh session holds about 100,000 tokens (the word pieces a model counts) before its first tool call, from the system prompt, tools, `CLAUDE.md` and hooks. Every token read is re-read on every later turn. So the orchestrator reads on a budget, sends wide reading to subagents, and hands over to a fresh successor above about 200,000 tokens.
- Reviewers run on a cheaper model to save quota.

The orchestrator decides almost everything on the evidence and records each decision in the step's file. I keep spending money, anything that needs hands on the robot, and a few overrides such as skipping the gate. Before changing a threshold or touching the safety path, the orchestrator asks a fresh reviewer session for a second opinion, giving it the evidence instead of its conclusion. Workers never ask me directly. Their questions go to the orchestrator, and reach me one at a time, with a recommendation first.

## What went badly

- Rules accumulate. `PARALLEL-SESSIONS.md` is 448 lines. Rule 6, on the push gate, is one very long paragraph. Each clause answers a real failure, but a new session has to read a lot before its first commit.
- Coordination costs quota. Handoffs, board reads and review passes are paid for in tokens. The orchestrator's own notes estimate a handoff at about 1.3 million tokens of cached reads.
- Advisory controls depend on honesty. Claims and allowances carry no authentication. They keep cooperating sessions apart.
- The simulator differs from the house. All of this produced a search that works in the simulator. The real Rover has been running autonomous surveys and missions in a real home since late November, and its results are still being gathered.

## Where the numbers come from

Commits: the GitHub API on `dev`, read December 6, 2026. Plan, test and failure counts: a clone of `dev` on the same day. Code size: the README's `cloc` table. Review numbers: the project's bug-pass rubric. Quota figures: the orchestrator skill's records. Incidents: the *Why* paragraphs in `PARALLEL-SESSIONS.md` and the section files cited.

The repository is public: [eldolor/physical-ai-rover](https://github.com/eldolor/physical-ai-rover).

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- The commit, plan-section, test and line counts were taken from the repository itself when this entry was written, as the story says.
- The bug-pass rubric: 18 real bugs; one review found 17 of them, the other 15.
- The repository README: the line counts for the product, the tests and everything.
- The parallel-sessions guide: its numbered rules, and the incidents behind them.
- The archived orientation notes of October 6, November 4 and December 8, 2026: 283 tests on August 29, and the room-label result of 46 of 90 against a 95% bar.
- Plan sections 3.75, 3.93, 3.128 and 3.139: the board lock, the desktop lock and claims.

</details>
