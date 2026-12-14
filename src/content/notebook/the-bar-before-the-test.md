---
title: "Why we write the pass mark down before the test"
description: "Every test on the robot gets its pass mark in writing before it runs. A pass by 6 ms stays a pass, a miss by a hair stays a miss, and the failures taught us the most."
date: 2026-12-08
tags: [method, evaluation, design-decisions, simulator]
---

Until late September 2026, a piece of the robot's work counted as done when someone holding a phone could watch it do its job. On September 25, the last day of that rule, a watched run in the simulator showed the robot turning on the spot, 98 turns in 120 steps. The number meant to catch a robot that twitches back and forth, how often a turn undid the one before, read zero. By that measure, a robot spinning in place was perfectly steady.

The same day I replaced the rule: "use logs and data to make a data-driven decision." Picture an archer who shoots first and then paints the target around wherever the arrow landed. Every shot is a bullseye, and nothing is learned. A pass mark chosen after seeing the numbers is that painted target. In the project's own words, it is "a description, not a test."

So every test on the robot has its bar, the pass mark, written down before it runs, and a missed bar stays missed. A pass by a hair counts, and so does a miss. The misses have taught us the most. The examples below come from the simulator, from the Jetson (the small computer the robot carries), and from a rented cloud computer. None of them is a search on the real robot.

## Five rules keep a pass from being a matter of opinion

The definition of done has five parts.

- Write the measure and its bar down before measuring. The measure is what you count, such as finds out of 100 or seconds per answer. The bar is the line it must cross.
- Measure through the real path. Use the same chain of software the robot uses, from the brain that decides to the safety check that can refuse a move. No shortcut test that moves the robot by itself.
- Record the numbers and pin them in an automated test, so a later change that makes things worse fails at once.
- Pair every stability measure (does it behave steadily?) with a progress measure (did it get closer to finding the thing?).
- The AI coding sessions that build the project run the missions and read the logs.

And a failed criterion (one of the written bars) is recorded as failed. Nobody rewrites it until it passes. If a bar must change, the change is written down before the run it affects.

The spin is why measures come in pairs. A robot that never drives forward never undoes a turn either. In the simulator (its map drawn in 30 cm squares), an early shortcut probe tested a camera that spotted the target only one frame in three. It reported the robot closing 4.7 squares on its target. But the probe sized every turn from the target's true position, even turns made while the camera saw nothing, so it leaked the answer. Run through the real chain, the honest figure was about 0.8.

## A miss by a hair is a miss, and a pass by a hair is a pass

The best-known case is the robot's first sweep through 100 imported floor plans in the simulator. It made 84 finds against a bar of 90, recorded as failed, with 84 pinned as a floor. [A thousand practice houses](../a-thousand-houses/) tells that story. Two smaller cases show the rule cutting both ways.

On the Jetson, in October, the robot's on-board vision-language model (a small AI model that reads a picture and answers a question about it in words) was put behind a small service, for the robot's brain to ask. The service could slow each answer by at most a tenth of a second, measured at p90, the time that nine answers in ten come in under. That set the ceiling at 1.175 seconds in all (the model's own 1.075 plus a tenth). It measured 1.169. The record says "met, by 6 ms", and notes the margin is almost nil.

In November we tested a large open model as a teacher, a bigger model whose answers could be used to train the small one on the robot. On 2,261 recorded frames from earlier walks it made 40 mistakes, where the robot's own model made 79. One bar was precision of at least 95%. Of the times it said "yes, the target is here", at least 95 in 100 had to be right. It scored 94.92%. One fewer wrong yes would have passed.

Each result below is set against the bar written before it ran.

| Test | Bar | Result | Verdict |
|---|---|---|---|
| Finds in 100 new houses (simulator) | 90 | 84 | failed |
| Answer time with the service (Jetson) | 1.175 s | 1.169 s | met |
| Teacher's precision (cloud GPU) | 95% | 94.92% | failed |

We did not round 94.92 up. Once it is close enough, 94.8 is close enough the next time, and the bar drifts toward whatever came out. My view, recorded beside the result, was that "the narrow misses are a pass and not a fail." The verdict still stands as measured. That mattered, because the model also failed a bar by a wide margin. On one object, a laundry basket, it wrongly said yes 8 times on frames where the robot's own model said it 0 times. Of the two jobs it was tested for, I named it the same day a candidate for one, steering. That was a separate decision, and the test's result did not change.

A second candidate, built for self-driving cars, failed all three of its bars. The whole test cost about $8.15 on a rented cloud GPU, under a $12 stop also written down first.

## A failure decides what gets built next

Good bars also say in advance what happens when they fail. In December we asked how fast the on-board model answers pictures the size of the real robot's camera. Until then it had mostly been timed on the simulator's small pictures. The test ran on the Jetson. The simulator draws a sharp-edged 320-column picture and stretches it to full size, so the test measures size alone. Before any run we wrote down three bars, and the promise that if they failed, we would try sending the model a smaller copy of each frame, the size of the phone pictures its accuracy had been judged on.

One question is how long the model takes to answer one camera picture. Arrival to verdict is the time from reaching a candidate object to a yes-or-no. Both are p90 times. Memory is the lowest free memory seen. The smaller copy's 2.39 s comes from a disturbed run.

| Measure | Bar | Full frame | Smaller copy |
|---|---|---|---|
| One question | 1.5 s | 2.97 s | 2.39 s |
| Arrival to verdict | 2.0 s | 2.36 s | 1.78 s |
| Free memory | 500 MB | 447 MB | 407 MB |

The full frame failed all three, so the smaller copy was built, as written. It passed arrival to verdict and missed the other two. In the question-time run the robot's wheel-control loop missed its timing a few times. A run disturbed that way says nothing about the model's speed, so the rules call it invalid and we repeat it. The repeat was disturbed too, yet missed by 60%, so there is no doubt.

We expected each answer to get much faster. It barely moved. The arrival question took 1.55 seconds at the median against 1.58 at full size. So the setting stays off. The picture's size looks like the wrong lever. The open question is why each answer takes about 1.5 seconds. Without bars written first, a 1.78-second verdict would have read as a success.

## Nothing ships until every bar is met

In November we built a way to ask a cloud model which room an object usually lives in, so the robot could look there first. In one live find in a simulated house, the cloud said kitchen. One bar said the robot's first goal (the first place it chose to look) should be in a kitchen. It went first to a spot in the dining room 4.24 meters away along the path, then found the refrigerator in the kitchen with no contact. That bar was recorded as failed.

We chose to measure first, testing more weight on the cloud's guess, with six bars written before the sweep. The weight was picked on 100 practice houses, where a small score (the project's mix of finding the object, trips and driving distance) rose by 0.020. On 583 separate test houses it fell by 0.017. The first goal landed in the likeliest room 46% of the time against 44% before, short of the 10-point gain the bar asked for. Two bars failed, so nothing shipped. The gain on the practice houses vanished on houses the setting had never seen. It was tuned to them. One bar that passed did so by 0.0005, and the record says so.

## What this costs, and where it is awkward

The method has a cost. A bar that later looks wrong cannot be moved. It needs a new test with new bars, which costs time and sometimes money.

It also files good work under "failed." The large teacher model made half as many mistakes as the robot's own model and is still recorded as a failure, because the bars asked for more than fewer mistakes. They asked for precision at 95% and no object doing worse. It cut the misses (frames where the target was in view but it said no, 12 against 53) while its wrong yeses came to 28 against 26.

Some bars reuse houses earlier tests used; the records say so. The real robot has driven surveys in a real home, but none of its searches has yet ended in a confirmed find, and none of the results above is from it. Its own tests, with their own bars, are still to come. With AI coding sessions building the project, the rule matters more. Any worker, human or AI, can find a reading of the numbers in which the work looks finished. A bar written earlier takes that reading away.

## What it led to

Every piece of work now opens with its bars and with what each result will lead to, decided before the first run. How the AI sessions are held to these bars, and to each other, is in [The rules that keep parallel Claude Code sessions apart](../built-by-parallel-claude-code-sessions/). The next question is how we hold both people and AI sessions to the same written bars when the real robot's own frames arrive.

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
