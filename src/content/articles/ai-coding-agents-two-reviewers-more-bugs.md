---
title: "AI coding agents: Why does a risky change get two bug reviews?"
description: "On six commits holding 18 real bugs, one AI review found 17 and another found 15. Together they found all 18, so every risky change to Rover now gets both."
date: 2026-12-09
tldr:
  - "In October 2026 we tested two AI code reviews on six earlier commits of Rover's own code, which held 18 real bugs between them, and the simulator and the robot played no part."
  - "Claude Code's own code review found 17, a narrower bug pass found 15 with fewer false alarms, and together they found all 18."
  - "The one bug only the bug pass caught had already shipped, and it let a recorded phone walk silently overwrite its own frames."
  - "Every code change now gets the first review and every risky change gets both, although six commits is a small sample and the push gate only warns."
---

In October 2026 several Claude Code sessions were writing Rover's code at once. Each one is an AI coding agent working on its own piece of a shared plan. On October 9 I made review a written rule. The same day, a session pushed three commits with no review at all.

I did not know how much review was enough, or how to measure it.

Think of two people looking for lost keys. Each checks the places they always check. One goes through the coat pockets, the other lifts the sofa cushions.

Either one alone finds the keys most of the time. Together they leave far fewer places unchecked.

We measured it on Rover's own history. Six earlier commits (saved changes to the code) held 18 real bugs between them.

One AI review found 17. A second, different one found 15. Neither found all 18; together they did.

So every code change now gets the first review, and every risky change gets both. These numbers come from that one measurement on our own code, recorded on October 9, 2026. The simulator and the robot played no part in them.

## Two reviewers with different instructions

The two reviewers look in different places, like the two people hunting for keys.

The first reviewer is Claude Code's own code review. It runs on every change, reads it and reports what it thinks is wrong.

The second is a bug pass, adapted from an open-source review rubric. The reviewing session starts it as a background helper (a subagent) that may read but never edit. Its instructions are narrow.

It reports only problems in code the change adds or modifies. It traces every side effect to the end before reporting it. It rates a finding no higher than it deserves, because "reviewers who cry wolf stop being read".

We added a list of where this project's real bugs had come from, so it looks there first.

The second pass runs only on a risky change, one that touches any of these:

- a loop that can be stopped, paused or restarted while calls are still in flight;
- anything that writes recorded or stored data, such as recordings, scores or maps;
- the safety or motion path, the choice of who drives, or the watchdogs that stop the motors;
- retries, timeouts or paid cloud calls;
- the cloud setup, its routes and stacks.

## On six commits, neither reviewer found every bug

The test used six commits from the last two days of August 2026. Both reviewers ran on each one.

Every finding was then judged blind against the code, as a real bug or not. There were 18 real bugs in all.

The table counts real bugs found out of 18, all findings raised, and the share of findings that turned out to be real.

| Reviewer | Bugs found | Findings | Real |
|---|---:|---:|---:|
| Code review | 17 | 52 | 81% |
| Bug pass | 15 | 32 | 91% |
| Both together | 18 | | |

The code review found more bugs. The bug pass raised fewer false alarms. The one bug only the bug pass caught had already shipped.

We tried a third pass at the same time, aimed at code quality. It found no bug the code review had missed.

Of the findings it raised that the code review had not, only about half held up. We dropped it.

## The bug the first review missed had already shipped

On August 31 a change let the phone page send its vision calls without waiting for each answer. Before, the page decided about every 3 seconds, one full round trip to the cloud model each time. After it, a decision came about every half second.

Each frame the phone recorded got a number. That number came from counters that moved only after a save had finished. With one call at a time, nobody noticed, because each save landed before the next frame needed a number.

With calls overlapping, two answers could arrive together, read the same counters and take the same number. The second frame then silently overwrote the first on disk. The walk's list of frames still gained a row for each.

Nothing complained. We put the bug back on purpose to test the fix, and the frame numbers came out 0, 0, 2, 2, 4, 4, and so on. Every other frame was lost.

These were the recorded walks: a phone pushed through a house at floor height, whose frames we later replay to vision models to score them. The fix landed on September 2, with a test we watched fail on the bug before we trusted it.

The bug pass's own notes put it plainly. A wrong recording is worse than a missing one, because "it is scored as if it were real".

## A finding is a claim to check, and the gate only warns

When both reviewers raise a bug, we treat it as confirmed. A finding only one raises is a claim to check against the code before anyone acts on it.

After the three unreviewed commits, the review rule went into the push gate, the checks that run before work reaches the shared branch (a pre-push hook). I chose to have it warn first, and block only if sessions pushed past the warnings.

Today it prints a warning for any code commit with no recorded review, or a risky one with no bug pass, and lets the push go on. The gate's own code went through both reviews before it landed. Among other things, they caught a renamed file slipping past the risky list, and a record that came out empty under one of git's color settings.

A review record is tied to a fingerprint of the change itself (a diff id), so it survives a rebase. A rebase replays a commit onto newer work and gives it a new commit ID.

Since October 14 that fingerprint keeps whitespace. Git's built-in one ignores indentation, and in Python indentation changes what the code does. Since October 18 the reviewers run on Sonnet, to spend less quota.

## Six commits is a small sample

On these six commits the result is plain. However, the record behind it is thin in places.

- Six commits is a small sample, all from two days of work on one part of the code. The record holds that one measurement and no repeat.
- The record does not say who judged the findings blind, or how the 18 bugs were established beyond that.
- A warning still lets the push through. A session can push code with no recorded review, and I have no count of how often that happened after October 9.

## What it led to

The push gate now warns when a review is missing, and the risky list follows where real bugs came from. How we keep the same sessions from colliding is in [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/).

The whole set of rules, with the orchestrator that now starts and paces the sessions, is in [AI coding agents: The rules that keep parallel Claude Code sessions apart](../../articles/ai-coding-agents-built-by-parallel-claude-code-sessions/). The bars the reviewed code is then measured against are in [Acceptance criteria: Why we write the pass mark down before the test](../../articles/acceptance-criteria-the-bar-before-the-test/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The reviewers: Claude Code's `/code-review`, and a bug pass adapted from the `thermo-nuclear-review` rubric in Cursor's Thermos plugin (MIT license), run as a read-only background subagent on the same target.
- The measurement: six commits from August 30 and 31, 2026, both reviewers on each, every finding judged blind against the code. 81% of the code review's 52 findings held up, and 91% of the bug pass's 32.
- The gate: a pre-push hook warns, and never blocks, on a code commit with no recorded `/code-review`, or on a commit touching a risky path with no bug pass recorded.
- The record key: a SHA-1 hash of the commit's diff with blob ids and line numbers dropped and whitespace kept, so a clean rebase keeps it. Until October 14, 2026 it was `git patch-id`, which ignores whitespace. A record is self-reported: it says a session ran the review, not that it read it.
- Reviewers run on Sonnet since October 18, 2026.
- Code on GitHub: [the review records and the risky list](https://github.com/eldolor/physical-ai-rover/blob/main/tools/plan_section.py).

</aside>

The records behind these numbers are in the notebook entry, [AI coding agents: Why does a risky change get two bug reviews?](../../notebook/ai-coding-agents-two-reviewers-more-bugs/).
