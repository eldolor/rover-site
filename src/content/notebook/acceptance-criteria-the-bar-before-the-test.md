---
title: "Acceptance criteria: Why we write the pass mark down before the test"
description: "Every test on the robot gets its pass mark in writing before it runs. A pass by 6 ms stays a pass, a miss by a hair stays a miss, and the failures taught us the most."
date: 2026-12-08
tags: [method, evaluation, design-decisions, simulator]
short: true
---

Until late September 2026, a piece of the robot's work counted as done when someone holding a phone could watch it do its job. On September 25 a watched run in the simulator showed the robot turning on the spot, 98 turns in 120 steps. The number meant to catch a robot that twitches back and forth read zero.

The same day I replaced the rule: "use logs and data to make a data-driven decision." Picture an archer who shoots first and then paints the target around the arrow. A pass mark chosen after seeing the numbers is that painted target.

Every test on the robot has its bar, the pass mark, written down before it runs, and a missed bar stays missed. The examples come from the simulator, the Jetson (the small computer the robot carries) and a rented cloud computer. None is a search on the real robot.

## A pass by 6 ms counts, and so does a miss by a hair

The robot's first sweep through 100 imported floor plans in the simulator made 84 finds against a bar of 90, and stays failed.

On the Jetson, a service in front of the robot's vision model had a ceiling of 1.175 seconds at p90, the time nine answers in ten come in under. It measured 1.169, met by 6 ms.

A larger teacher model made 40 mistakes on 2,261 recorded-walk frames, against 79 for the robot's own model. It still scored 94.92% on how often its yes was right, against a bar of 95%, and on a laundry basket it wrongly said yes 8 times where the robot's model said it 0 times. It stays failed.

In December a frame-size test on the Jetson failed all three bars at full size, so a smaller copy of each frame was built. The arrival answer barely sped up, 1.55 seconds at the median against 1.58 at full size, so the setting stays off.

## Nothing ships until every bar is met

In the simulator, more weight on a cloud model's room guess gained 0.020 of score on the 100 houses it was tuned on and lost 0.017 on 583 others. Nothing shipped.

The cost is that good work, such as the teacher's halved mistakes, stays filed under "failed."

The real robot has driven surveys in a real home. However, none of its searches has yet ended in a confirmed find, and none of these results is from it.

The full story is in the article [Acceptance criteria: Why we write the pass mark down before the test](../../articles/acceptance-criteria-the-bar-before-the-test/). It adds the five rules and the probe that leaked the answer.

## What it led to

Every piece of work now opens with its bars, and with what each result will lead to. How the AI sessions are held to them is in [AI coding agents: The rules that keep parallel Claude Code sessions apart](../ai-coding-agents-built-by-parallel-claude-code-sessions/). The rules their collisions left behind are in [AI coding agents: What happens when several sessions share one robot?](../ai-coding-agents-collisions-made-the-rules/).

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- The project's orientation notes, section 7: the five rules, written down on September 25, 2026.
- The archived orientation notes of October 6, 2026: 98 turns in 120 steps.
- Plan section 3.66, ProcTHOR houses: 84 of 100 against a bar of 90.
- Plan section 3.80, tiered identity: 1.169 s, a bar met by 6 ms.
- Plan section 3.214, the teacher probe: 94.92%, and $8.15 of a $12 budget.
- Plan section 3.308, VLM frame size: the December bars; a 90th-percentile time of 2,357 ms in one run, and 2,393 ms in a repeat that was ruled invalid.
- Plan section 3.190, a prior at the start: the simulator house's first goal and the 4.24 m frontier.
- Plan section 3.3: the probe, 4.7 against about 0.8.
- Plan section 3.214, the teacher probe: 2,261 frames, 40 mistakes against 79, and the laundry basket 8 against 0.
- Plan section 3.190: the 583-house run, +0.020 and -0.017, 46% against 44%, and 0.0005.
- Plan section 3.308 and the board bench record: 447 MB and 407 MB, and medians of 1.55 s and 1.58 s for the identity call.

</details>
