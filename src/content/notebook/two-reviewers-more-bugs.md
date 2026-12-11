---
title: "Why does a risky change get two bug reviews?"
description: "On six commits holding 18 real bugs, one AI review found 17 and another found 15. Together they found all 18, so every risky change to Rover now gets both."
date: 2026-12-09
tags: [claude-code, ai-agents, process, review]
draft: false
---

In October 2026 several Claude Code sessions were writing Rover's code at once. Each one is an AI coding agent working on its own piece of a shared plan. On 9 October I made review a written rule. The same day, a session pushed three commits with no review at all.

I did not yet know how much review was enough to catch the bugs. I also did not know how to tell.

Think of two people looking for lost keys. Each checks the places they always check. One goes through the coat pockets, the other lifts the sofa cushions. Either one alone finds the keys most of the time. Together they leave far fewer places unchecked.

We measured it on Rover's own history. Six earlier commits held 18 real bugs between them. One AI review found 17. A second, different one found 15. Neither found all 18; together they did. So every code change now gets the first review, and every risky change gets both. These numbers come from that one measurement on our own code, recorded on 9 October 2026. The simulator and the robot played no part in them.

## Two reviewers with different instructions

The first reviewer is Claude Code's own code review. It runs on every change, reads it and reports what it thinks is wrong.

The second is a bug pass, adapted from an open-source review rubric. The reviewing session starts it as a background helper that may read but never edit. Its instructions are narrow. Report only problems in code the change adds or modifies. Trace every side effect to the end before reporting it. Rate a finding no higher than it deserves, because "reviewers who cry wolf stop being read". We added a list of where this project's real bugs had come from, so it looks there first.

The second pass runs only on a risky change, one that touches any of these:

- a loop that can be stopped, paused or restarted while calls are still in flight;
- anything that writes recorded or stored data, such as recordings, scores or maps;
- the safety or motion path, the choice of who drives, or the watchdogs that stop the motors;
- retries, timeouts or paid cloud calls;
- the cloud setup, its routes and stacks.

## On six commits, neither reviewer found every bug

The test used six commits from the last two days of August 2026. Both reviewers ran on each one. Every finding was then judged blind against the code: real bug or not. There were 18 real bugs in all.

The table counts real bugs found out of 18, all findings raised, and the share of findings that turned out to be real.

| Reviewer | Bugs found | Findings | Real |
|---|---:|---:|---:|
| Code review | 17 | 52 | 81% |
| Bug pass | 15 | 32 | 91% |
| Both together | 18 | | |

The code review found more bugs. The bug pass raised fewer false alarms. The one bug only the bug pass caught had already shipped.

We tried a third pass at the same time, aimed at code quality. It found no bug the code review had missed. Of the findings it raised that the code review had not, only about half held up. We dropped it.

## The bug the first review missed had already shipped

On 31 August a change let the phone page send its vision calls without waiting for each answer. Before, the page decided about every 3 seconds, one full round trip to the cloud model each time. After it, a decision came about every half second.

Each frame the phone recorded got a number. That number came from counters that moved only after a save had finished. With one call at a time, nobody noticed: each save landed before the next frame needed a number. With calls overlapping, two answers could arrive together, read the same counters and take the same number. The second frame then silently overwrote the first on disk, while the walk's list of frames still gained a row for each.

Nothing complained. We put the bug back on purpose to test the fix, and the frame numbers came out 0, 0, 2, 2, 4, 4, and so on. Every other frame was lost. These were the recorded walks: a phone pushed through a house at floor height, whose frames we later replay to vision models to score them. The fix landed on 2 September, with a test we watched fail on the bug before we trusted it.

The bug pass's own notes put it plainly. A wrong recording is worse than a missing one, because "it is scored as if it were real". That is why anything that writes recorded data sits on the risky list.

## A finding is a claim to check, and the gate only warns

When both reviewers raise a bug, we treat it as confirmed. A finding only one raises is a claim to check against the code before anyone acts on it.

After the three unreviewed commits, the review rule went into the push gate, the checks that run before work reaches the shared branch. I chose to have it warn first, and block only if sessions pushed past the warnings. Today it prints a warning for any code commit with no recorded review, or a risky one with no bug pass, and lets the push go on. The gate's own code went through both reviews before it landed. Among other things, they caught a renamed file slipping past the risky list, and a record that came out empty under one of git's colour settings.

A review record is tied to the change itself, so it survives a rebase that gives the commit a new ID. Since 14 October that fingerprint keeps whitespace. Git's built-in one ignores indentation, and in Python indentation changes what the code does. Since 18 October the reviewers run on a smaller, cheaper model, to spend less quota.

Limits:

- Six commits is a small sample, all from one week of work on one part of the code. The record holds that one measurement and no repeat.
- The record does not say who judged the findings blind, or how the 18 bugs were established beyond that.
- A warning still lets the push through. A session can push code with no recorded review, and I have no count of how often that happened after 9 October.

## What it led to

The push gate now warns when a review is missing, and the risky list follows where real bugs came from. How we keep the same sessions from colliding is in [What happens when several AI coding sessions share one robot?](../collisions-made-the-rules/). The whole set of rules, with the orchestrator that now starts and paces the sessions, is in [The rules that keep parallel Claude Code sessions apart](../built-by-parallel-claude-code-sessions/). The bars the reviewed code is then measured against are in [Why we write the pass mark down before the test](../the-bar-before-the-test/).

<details class="notes">
<summary>Sources</summary>

From the main repository (eldolor/physical-ai-rover), branch `dev`, read 2026-12-09:

- `docs-review/THERMOS-BUG-PASS.md`:6-11 (adapted from an MIT-licensed rubric), :20-32 (read-only background reviewer; a finding only one raised is a claim to check), :42-65 (the rubric, including "reviewers who cry wolf stop being read"), :77-97 (where the project's bugs come from; "scored as if it were real"), :101-109 (six commits `501d874`, `f5d92c8`, `c43a1e0`, `69c773c`, `6f37f83`, `7a00165`; 18 real bugs; 17 in 52 findings, 81%; 15 in 32, 91%; the duplicate frame numbers on `f5d92c8`, fixed in `dbfd34b`; the code-quality pass).
- `CLAUDE.md`:512-541 (section 6, "Code review": the risky list, warn never block, records keyed by diff id, reviewers on Sonnet from 2026-10-18).
- `docs/guides/PARALLEL-SESSIONS.md`:132-134, :140-142 (the change id keeps whitespace; `git patch-id` ignores indentation; records before 2026-10-14).
- Commit `7778248b8` (2026-10-09, the review rule and the measurement); commit `2dfa28820` (2026-10-09: three unreviewed commits, warn first, the gate's own review findings).
- Commit `f5d92c891` (2026-08-31: overlapping vision calls, ~3 s to ~500 ms); commit `dbfd34b85` (2026-09-02: frames numbered at dispatch; seqs [0, 0, 2, 2, 4, 4, ...]; the test watched failing).
- The commit dates of the six measured commits: 2026-08-30 and 2026-08-31.

</details>
