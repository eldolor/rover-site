---
title: "AI coding agents: Why does a risky change get two bug reviews?"
description: "On six commits holding 18 real bugs, one AI review found 17 and another found 15. Together they found all 18, so every risky change to Rover now gets both."
date: 2026-12-09
tags: [claude-code, ai-agents, process, review]
draft: false
short: true
---

In October 2026 several Claude Code sessions were writing Rover's code at once. Each one is an AI coding agent working on its own piece of a shared plan. On October 9 I made review a written rule, and the same day a session pushed three commits with no review at all.

I did not know how much review was enough, or how to measure it.

Think of two people looking for lost keys. One goes through the coat pockets, the other lifts the sofa cushions. Together they leave far fewer places unchecked.

We measured it on Rover's own history. Six earlier commits held 18 real bugs. One AI review found 17, a second, different one found 15, and together they found all 18.

These numbers come from that one measurement on our own code, recorded on October 9, 2026. The simulator and the robot played no part in them.

## Neither reviewer found every bug

The first reviewer is Claude Code's own code review, run on every change. The second is a narrow bug pass, adapted from an open-source review rubric, run only on a risky change. Risky means a change that touches a stoppable loop, stored data, the safety path, paid cloud calls or the cloud setup.

The code review found 17 bugs in 52 findings, and 81% of its findings were real. The bug pass found 15 in 32, and 91% were real. The one bug only the bug pass caught had already shipped.

That bug let overlapping vision calls give two recorded frames the same number, so one silently overwrote the other. We put it back on purpose to test the fix, and the frame numbers came out 0, 0, 2, 2, 4, 4. A wrong recording is worse than a missing one, because "it is scored as if it were real".

## The sample is small, and the gate only warns

Six commits from two days is a small sample, measured once. The push gate, the checks that run before work reaches the shared branch, warns about a missing review and still lets the push go on.

The full story is in the article [AI coding agents: Why does a risky change get two bug reviews?](../../articles/ai-coding-agents-two-reviewers-more-bugs/). It adds how each reviewer is instructed, the detective work on the lost frames, and what the gate's own review caught, with notes for practitioners.

## What it led to

The push gate now warns when a review is missing, and the risky list follows where real bugs came from. How we keep the same sessions from colliding is in [AI coding agents: What happens when several sessions share one robot?](../ai-coding-agents-collisions-made-the-rules/). The whole set of rules is in [AI coding agents: The rules that keep parallel Claude Code sessions apart](../ai-coding-agents-built-by-parallel-claude-code-sessions/), and the bars the reviewed code is measured against are in [Acceptance criteria: Why we write the pass mark down before the test](../acceptance-criteria-the-bar-before-the-test/).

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
