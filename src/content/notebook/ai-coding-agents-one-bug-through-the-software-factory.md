---
title: "AI coding agents: How one STOP bug moved through our software factory"
description: "In the simulator, Rover kept turning after STOP. How AI coding sessions found, fixed and judged that bug, and how our process compares with a software factory."
date: 2026-12-30
tags: [claude-code, ai-agents, process]
short: true
---

By December 2026 Claude Code sessions (runs of Anthropic's coding agent) had been building Rover, a robot that searches a house for an object, for four months. At the end of the month I read about "software factories" and asked how close we were to one.

Think of a car repair shop with a job ticket. The ticket travels with the car from the front desk to the test drive, and each mechanic reads what the last one found.

We have most of that for code. It is weakest where a job comes in and after it leaves. The robot results here come from the simulator, and the counts from the project's repository on December 30, 2026.

## One bug got a full ticket

On December 29 a session measuring something else saw the robot move after a STOP. In a later trial, eight taps on the turn button and then STOP left it turning for about 5.3 seconds. The waiting taps ran one after another, and nothing checked that a STOP had arrived.

The session that took the job wrote eight pass marks before the fix. In all 270 counted runs with a STOP, the fix ended every older command within 1.1 ms of the server's answer to the STOP.

Two marks failed by one run each. After one STOP the robot turned 8.5 degrees the old way, against a limit of 8. One tap turned it 95.1 degrees, against 90 within 5. Both stay recorded as failed.

A second test of 900 runs found the new code no worse at turning than the old, and the fix joined the shared code on December 30.

## The two ends are weak

Vercel's article on software factories lists six records to keep. By our own judgment we are strong on three, partial on one and weak on two. We keep no log of requests, and we never count how often accepted work needs a repair.

The checks depend on honest sessions, because each one records its own review. The STOP's own wait in the browser, about 2 seconds, was a separate fix. The server's fix has yet to run on the Jetson, the robot's computer, or on the real Rover.

The full story is in the article [AI coding agents: How one STOP bug moved through our software factory](../../articles/ai-coding-agents-one-bug-through-the-software-factory/). It adds the six records in a table, who approves what, and a lesson that took three tries.

## What it led to

The comparison showed two gaps, a log of requests and a count of repairs. We have built neither. How the sessions came to need claims and queues is in [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/)

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record. All were read on December 30, 2026, on the branch `dev` at `e6fbf50c1`.*

- Plan section 3.453, December 29, simulator, 154 runs: at most 7 of 40 server threads in use with a hung bridge, 10 with a person tapping; bar 1 failed, 145 of 154 runs valid. One tap and then STOP on a hung bridge: motion until 1.06 s (median) after the STOP's tap, 20 of 20 runs.
- Plan section 3.454, trials, uncounted: eight page taps, healthy bridge, direct drive, then STOP: motion for 5.28 to 5.34 s after the server answered the STOP, about 360 degrees, 6 of 6.
- Plan section 3.454, the design and the bars: eight bars, approved before any code; bar 4 is at most 100 ms and at most 8 degrees after the STOP's answer; bar 7 is 90 degrees a tap, within 5. Tests on the old server: 33 of 42 failed, and the other 9 pin what must not change. 17 guards taken out one at a time, at least one test red each time. Reviews: `/code-review`, the Thermos bug pass and a second opinion; the first finding, a goal that outlived a press, was new with the step.
- Plan section 3.454, the count, December 30: 480 runs, no void; `dev` showed the fault in 10 of 10 runs of each of 12 fault cells, medians 0.4 to 5.3 s; on the branch, 270 runs with a STOP, the latest older motion 1.1 ms after the answer. Bar 4 FAILED (8.5 degrees, limit 8, 1 of 270 runs; the older turn had ended 1.2 ms after the server had the STOP, the leftward motion came inside the new press's own turn, and the row cannot say how much of it was correction) and bar 7 FAILED (95.1 degrees for one tap, limit 90 within 5, 1 run).
- Plan section 3.454, the turn check, December 30: 900 runs, no void, 150 a cell and arm; 0 of 300 branch runs had an old setpoint after the STOP; the branch not worse in any of six numbers (permutation test, 99,999 shuffles, limit p below 0.01; the lowest p was 0.16). Landed at `09cf3eda7` after 11,578 tests, 1,454 UI tests and 244 timing tests. Nothing has run on the Jetson or the Rover. The orchestrator's ledger has the work at 7 hours 34 minutes from start to end.
- Session management's messages M119, M159, M162, M167, M168, M169 and M172, December 28 to 30: the approvals, the nightly's failed test, and no workers running in any area, with the active ones resting until the quota reset of January 2, 2027.
- Plan section 3.399, step 3.399.AD, and message M171, December 30, simulator, Chromium: with a healthy bridge the STOP had waited 1.98 to 2.07 s in the page behind eight taps, 6 of 6 trials; after the change it left the page at most 59 ms after the press in 588 passed runs, median 3 ms; bar S1 FAILED, 2 of 3,970 runs, one `/stop` more than the bar allows. On the public page since December 30, not on the Jetson.
- Plan section 3.254, December 28: the nightly run failed one test of 12,813; the test asked for 0.10 m in 0.4 s, with about 8 mm of room; all five earlier failures with their text kept were on that line; which line failed on December 28 was not known. After the change, 40 runs alone and 40 beside 4 busy processes, 0 failures; the stop bars unchanged at 0.60 s and 0.18 m.
- The parallel-sessions guide, rule 7, and plan sections 3.326 and 3.391: four test runs on December 2, two on December 16, one on December 19 with swap 92% full; the limits of two runs, then one, then 8 GB with swap counted. Rule 6: the push gate's review warnings, and a pass stored by the change's own id.
- The project's `CLAUDE.md`: approvals moved to session management on December 24; spending, public posts and Rover motion stay with me.
- The repository, counted with git and the project's own step parser: 8,653 commits on `dev`, the first on August 25, 2026, 127 days before; 449 section files, 211 with the words FAILED or NOT MET, 76 in the category tooling; 933 steps, 687 done, 197 open, 35 dropped, 14 with other text in the state cell; ten area files.
- GitHub, read through its API: no issues, no Actions runs, and no branch protection on `dev`.
- `tools/bash_guard.py`: "a seatbelt for honest mistakes, not a sandbox."
- Vercel, [What is an AI software factory?](https://vercel.com/i/what-is-an-ai-software-factory), dated September 14, 2026: the definition quoted, and the six responsibilities (intake, work definition, execution, verification, acceptance, follow-up). The ratings are our own judgment: strong on work definition, verification and acceptance, partial on execution, weak on intake and follow-up.

</details>
