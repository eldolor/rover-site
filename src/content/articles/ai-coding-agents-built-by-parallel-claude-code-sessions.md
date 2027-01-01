---
title: "AI coding agents: The rules that keep parallel Claude Code sessions apart"
description: "Claude Code sessions, often several at once, wrote Rover's code from one written plan in 103 days. Here are the collisions they had and the rule each one produced."
date: 2026-12-06
tldr:
  - "From August 25 to December 6, 2026, Claude Code sessions, often several at once, wrote Rover's code from one written plan, with 5,466 commits and 9,757 tests in 103 days."
  - "Almost every rule the sessions follow came from a collision, such as two sessions working the same step on November 1, and a tool or a test enforces most of them."
  - "On six commits, one review pass found 17 of 18 real bugs and a second found 15, and together they found all 18."
  - "The controls are advisory and cost quota, and the search they produced works in the simulator, while the real Rover's results are still being gathered."
---

*The engineering detail behind [How it was built](../../how-it-was-built/). Start there for the short version.*

Rover is an open-source robot that searches a house for an object. From its first commit on August 25, 2026, its code was written by Claude Code sessions (runs of Anthropic's coding agent), often several at once, working from one written plan. I set the goals, made the calls only a person can make, and kept the hardware.

By early October several sessions worked side by side, and they rarely talked to each other. On October 6 and 7, two of them changed the robot's safety file at the same time.

Picture several contractors renovating one house. Each gets a room and does good work in it. Without a shared plan, two of them still end up rebuilding the same wall.

The plan coordinates the sessions, and almost every rule on top of it answers one collision, enforced by a tool or a test. The counts come from the repository, the review numbers from six commits judged against the code, and the quota figures from the orchestrator's records.

## 103 days produced 5,466 commits

These are the project's counts, most of them on December 6, 2026. The line count is from November 18.

| What | Count |
|---|---:|
| Commits on the shared branch | 5,466 |
| Plan sections, one file each | 346 |
| Handoff notes between sessions | 106 |
| Tests | 9,757 |
| Lines of code, all parts | about 159,400 |

The first commit carried 68 tests. Test code runs to about 1.4 times the product code, 63,800 lines against 44,400.

Rover is a Waveshare UGV Rover carrying an NVIDIA Jetson board. Development is simulation-first. The simulator drives the same interface the hardware will, so many sessions could run missions at once without sharing a robot.

Every search result on this site is from the simulator unless it says otherwise.

## Every session edited one plan file, so the plan was split

In its first weeks the plan was one Markdown file. By early October it was about 5,000 lines, and every session appended its new section at the same line. Every pair of sessions had a merge conflict (two edits to the same lines that git cannot combine by itself).

So each section became its own file, with its own number, branch and steps. A step names what it needs first, whether it waits on me or the robot, which files it will touch, and whether it is open or done.

A small tool does the bookkeeping. It reserves the next section number and creates a branch and a worktree (a second checkout of the repository in its own folder, sharing one history), and it lists open steps and who holds them.

The rules sit in one guide, 13 of them, and most name the incident behind them.

## Almost every rule answers a collision

Each row below is an incident and the rule that followed it. ROS 2 is the robotics framework that does mapping and path planning.

| What went wrong | The rule |
|---|---|
| Two sessions gave two sections the same number (October 6-7) | Creating the branch reserves the number |
| Two ROS containers on one network crossed messages; 8 of 13 tests failed | Each section gets its own ports and container |
| The safety file changed on two branches at once (October 6-7) | Check for overlap before editing a shared file |
| Two sessions worked the same step (November 1) | Claims live on the shared server |
| A test run overlapped a timed run (October 31) | A lock gives timed runs the machine alone |
| Nine stale branches by October 15, six already merged | Delete your branch once it is merged |

The early collisions were about files. The later ones were about things outside git's protection, such as a network, a CPU and a board on the desk.

## A claim lives on the shared server, so only one session wins a race

The first claim system wrote a claim file that every checkout on one machine could see. Sessions on other machines, including cloud sessions, could not.

On November 1, 2026 that gap showed. Two sessions worked the same step. One held a claim only its own machine could see, and the other worked from an old copy of the plan.

The same day, one session's release command dropped four other sessions' claims. A claim's owner was identified by the local process, and several sessions shared it.

Now a claim is a branch on the shared server, pushed with a "create only" condition. If two sessions race, the server accepts exactly one push and refuses the other. The refused session stops and reports, and never works around the refusal.

Ownership moved from the process to the session, and only the owner may free a claim. Hooks (scripts that run before a commit or a push) refuse a commit without a claim.

All of this is advisory. A claim identifies sessions and leaves them unauthenticated. A session that poses as another breaks the rule, and nothing technical stops it.

## Two review passes together found all 18 bugs

Every code change gets a code-review pass before it is committed or merged. A risky change, such as one to the safety path or to paid cloud calls, also gets an independent bug pass, adapted from an open-source review rubric.

We measured two passes on six commits, judging each finding against the code.

- Real bugs: 18.
- The code review found 17, in 52 findings, and 81% of its findings held up.
- The bug pass found 15, in 32 findings, and 91% held up. It caught the one bug the first missed.
- Together they found all 18.

We tried a third pass, on code quality, and dropped it. It found no bug the others missed, and about half its unique findings failed to hold up.

The review rule became a gate on October 9, 2026, after a session pushed three commits with no review. I chose to warn first and block only if warnings were ignored. Today the push gate prints a warning for an unreviewed code commit and never blocks on it.

## A timing number needs the machine to itself

Many of Rover's bars, the results a test needs to pass, are timing numbers, such as late ticks in the 20 Hz wheel loop. They are valid only on a machine doing nothing else.

On October 31, 2026 one session's test suite ran during another's live simulator run. The machine's load sat above the project's validity bar for about three minutes, and the CPU clock dropped from about 4.0 GHz to about 3 GHz. The run had to be redone.

The fix is a lock on one file with two kinds of holder (a readers-writer lock). Timed work takes it alone.

Other heavy work, such as test suites, training and builds, shares it and runs side by side. A waiting timed job blocks new shared jobs, so a busy day cannot starve a measurement forever.

The lock rules are still being tuned. On December 2, 2026 four test runs at once filled 15 GB of memory plus swap, and the operating system killed the Claude app. Now at most two run together.

## We set the bar before the test

I set the definition of done on September 25, 2026. Decisions rest on logs and data. Two of its five points carry most of the weight.

The threshold is written down before measuring, and a failed criterion stays recorded as failed.

In the project's own words, a threshold chosen after seeing the numbers is "a description, not a test."

Of the 346 section files, 158 contain the words FAILED or NOT MET. One open example is automatic room labeling in the simulator, which names 46 of 90 rooms correctly against a bar of 95%. Several attempts to fix it are recorded, and none has been re-scoped to pass.

## The shared memory file has a size limit

Claude Code loads one project file into every session. It is the shared memory, with what is built, what is open and the rules, and it tends to grow.

On November 12, 2026 I noticed that a freshly cleared session already used 13% of its context window (the text a model can hold in view at once). So the file now has a budget. Above 38,000 bytes a trim is due, and above 46,000 bytes the test suite fails.

A weekly scheduled task does the trim, and it archives the old version before cutting. On December 6 the file was 38,090 bytes, just over the soft limit. Its own text says "Add a line, not a paragraph."

## An orchestrator paces the workers against the weekly quota

Later I stopped starting each session by hand. An orchestrator is a Claude Code session that picks open steps from the plan, starts a worker session for each and checks their work. It writes no feature code.

Its main limit is the weekly usage quota. On November 15, 2026 four sessions used about 3% of the week's quota an hour. On November 21, ten workers ran with no quota reading and hit the weekly limit.

So the orchestrator starts with two workers and adds one only when the week's use is at or under pace. At 85% of the week it starts no new worker.

A fresh session holds about 100,000 tokens (the word pieces a model counts) before it does anything. The orchestrator hands over to a fresh successor above about 200,000.

Workers never ask me directly. Their questions reach me through the orchestrator, one at a time. I keep spending money and anything that needs hands on the robot.

## What went badly

- Rules pile up. On December 6 the guide was 448 lines, and a new session reads a lot before its first commit.
- Coordination costs quota. The orchestrator's notes estimate a handoff at about 1.3 million tokens of cached reads.
- The controls depend on honesty. Claims carry no authentication, so they keep cooperating sessions apart and stop nothing else.
- The simulator differs from the house. The real Rover has been running autonomous surveys and missions in a real home since late November, and its results are still being gathered.

## What it led to

The rule behind every number on this site is the bar set before the test. The next entry, [Acceptance criteria: Why we set the bar before the test](../../articles/acceptance-criteria-the-bar-before-the-test/), shows what those written bars caught.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The plan tool's commands: `new` reserves a section and creates its branch and worktree, `env` gives it its own ports, container and image tag, `board` and `claim` list and reserve steps, `overlap` lists files another branch is changing, `reviewed` records a review and `ready` runs the suite.
- Claims: a claim is a branch named `claim/<step>`, pushed to the remote with a create-only condition. Hooks refuse unclaimed commits, edits and pushes.
- Locks: the desktop lock is a readers-writer lock on one file, exclusive for timed runs and shared for suites, training and builds. The push gate takes it shared for its fast tier, then exclusive for about four minutes for the tests whose verdict is a wall-clock number.
- Review: `/code-review` on every code change, the bug pass on risky ones. Review records are keyed to each commit's change instead of its hash, so they survive a rebase.
- The memory file is the project's `CLAUDE.md`. A trim is due above 38,000 bytes, and the suite fails above 46,000.
- Code on GitHub: the [plan tool](https://github.com/eldolor/physical-ai-rover/blob/main/tools/plan_section.py), the [desktop lock](https://github.com/eldolor/physical-ai-rover/blob/main/tools/desktop_lock.py), the [memory-file budget](https://github.com/eldolor/physical-ai-rover/blob/main/tools/claude_md_budget.py) and the [orchestrator skill](https://github.com/eldolor/physical-ai-rover/blob/main/.claude/skills/orchestrate/SKILL.md).

</aside>

The records behind these numbers are in the notebook entry, [AI coding agents: The rules that keep parallel Claude Code sessions apart](../../notebook/ai-coding-agents-built-by-parallel-claude-code-sessions/).
