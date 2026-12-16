---
title: "Why we write the pass mark down before the test"
description: "Every test on the robot gets its pass mark in writing before it runs. A pass by 6 ms stays a pass, a miss by a hair stays a miss, and the failures taught us the most."
date: 2026-12-08
tldr:
  - "On September 25, 2026, I replaced the rule that work was done once someone watched it on a phone, because a watched run in the simulator had a spinning robot scoring as perfectly steady."
  - "Since then every test on the robot has its pass mark written down before it runs, and a missed mark stays missed, even by a hair."
  - "On the Jetson, the robot's small computer, an answer-time bar of 1.175 seconds was met by 6 ms, while a larger teacher model scored 94.92% precision on recorded walk frames against a bar of 95% and stays failed."
  - "The results come from the simulator, the Jetson and a rented cloud computer, and none of them is a search on the real Rover."
---

Until late September 2026, a piece of the robot's work counted as done when someone holding a phone could watch it do its job. On September 25, the last day of that rule, a watched run in the simulator showed the robot turning on the spot, 98 turns in 120 steps.

The number meant to catch a robot that twitches back and forth, how often a turn undid the one before, read zero. By that measure, a robot spinning in place was perfectly steady.

The same day I replaced the rule: "use logs and data to make a data-driven decision." Picture an archer who shoots first and then paints the target around wherever the arrow landed. Every shot is a bullseye, and nothing is learned.

A pass mark chosen after seeing the numbers is that painted target. In the project's own words, it is "a description, not a test."

So every test on the robot has its bar, the pass mark, written down before it runs, and a missed bar stays missed. A pass by a hair counts, and so does a miss. The misses have taught us the most.

The examples below come from the simulator, from the Jetson (the small computer the robot carries), and from a rented cloud computer. None of them is a search on the real robot.

## Five rules keep a pass from being a matter of opinion

The definition of done has five parts.

- Write the measure and its bar down before measuring. The measure is what you count, such as finds out of 100 or seconds per answer. The bar is the line it must cross.
- Measure through the real path, the same chain of software the robot uses, from the brain that decides to the safety check that can refuse a move.
- Record the numbers and pin them in an automated test, so a later change that makes things worse fails at once.
- Pair every stability measure (does it behave steadily?) with a progress measure (did it get closer to finding the thing?).
- The AI coding sessions that build the project run the missions and read the logs.

A failed criterion (one of the written bars) is recorded as failed. Nobody rewrites it until it passes. If a bar must change, the change is written down before the run it affects.

The spin is why measures come in pairs. A robot that never drives forward never undoes a turn either.

An early shortcut probe shows why the real path matters. In the simulator (its map drawn in 30 cm squares), it tested a camera that spotted the target only one frame in three. It reported the robot closing 4.7 squares on its target.

However, the probe sized every turn from the target's true position, even turns made while the camera saw nothing, so it leaked the answer. Run through the real chain, the honest figure was about 0.8.

## A miss by a hair is a miss, and a pass by a hair is a pass

The best-known case is the robot's first sweep through 100 imported floor plans in the simulator. It made 84 finds against a bar of 90, recorded as failed, with 84 pinned as a floor. [A thousand practice houses](../a-thousand-houses/) tells that story.

Two smaller cases show the rule cutting both ways.

On the Jetson, in October, the robot's on-board vision-language model (a VLM, a small AI model that reads a picture and answers a question about it in words) was put behind a small service, for the robot's brain to ask. The service could slow each answer by at most a tenth of a second, measured at p90, the time that nine answers in ten come in under.

That set the ceiling at 1.175 seconds in all, the model's own 1.075 plus a tenth. It measured 1.169. The record says "met, by 6 ms", and notes the margin is almost nil.

In November we tested a large open model as a teacher, a bigger model whose answers could be used to train the small one on the robot. On 2,261 frames from recorded walks it made 40 mistakes, where the robot's own model made 79.

One bar was precision of at least 95%. Of the times it said "yes, the target is here", at least 95 in 100 had to be right. It scored 94.92%, and one fewer wrong yes would have passed.

Each result below sits beside the bar written before it ran.

| Test | Bar | Result | Verdict |
|---|---|---|---|
| Finds, 100 houses (sim) | 90 | 84 | failed |
| Answer time (Jetson) | 1.175 s | 1.169 s | met |
| Teacher precision (GPU) | 95% | 94.92% | failed |

We did not round 94.92 up. Once it is close enough, 94.8 is close enough the next time, and the bar drifts toward whatever came out.

My view, recorded beside the result, was that "the narrow misses are a pass and not a fail." The verdict still stands as measured. That mattered, because the model also failed a bar by a wide margin.

On one object, a laundry basket, it wrongly said yes 8 times on frames where the robot's own model said it 0 times. Of the two jobs it was tested for, I named it the same day a candidate for one, steering. That was a separate decision, and the test's result did not change.

A second candidate, built for self-driving cars, failed all three of its bars. The whole test cost about $8.15 on a rented cloud GPU, under a $12 stop also written down first.

## A failure decides what gets built next

Good bars also say in advance what happens when they fail. In December we asked how fast the on-board model answers pictures the size of the real robot's camera.

The test ran on the Jetson. The simulator's sharp-edged 320-column picture was stretched to full size, so only the size changed.

Before any run we wrote down three bars, and a promise. If they failed, we would send the model a smaller copy of each frame, the size of the phone pictures its accuracy had been judged on.

One question is the model's time to answer one camera picture. Arrival to verdict is the time from reaching a candidate object to a yes-or-no. Both are p90 times, and memory is the lowest free memory seen.

The smaller copy's 2.39 s comes from a disturbed run.

| Measure | Bar | Full | Smaller |
|---|---|---|---|
| One question | 1.5 s | 2.97 s | 2.39 s |
| Arrival to verdict | 2.0 s | 2.36 s | 1.78 s |
| Free memory | 500 MB | 447 MB | 407 MB |

The full frame failed all three, so the smaller copy was built, as written. It passed arrival to verdict and missed the other two.

In the question-time run the robot's wheel-control loop missed its timing a few times. A run disturbed that way says nothing about the model's speed, so the rules call it invalid and we repeat it. The repeat was disturbed too, yet missed by 60%, so there is no doubt.

We expected each answer to get much faster. It barely moved. The arrival question took 1.55 seconds at the median against 1.58 at full size.

So the setting stays off. The picture's size looks like the wrong lever, and the open question is why each answer takes about 1.5 seconds. Without bars written first, a 1.78-second verdict would have read as a success.

## Nothing ships until every bar is met

In November we built a way to ask a cloud model which room an object usually lives in (a prior), so the robot could look there first. In one live find in a simulated house, the cloud said kitchen.

One bar said the robot's first goal (the first place it chose to look) should be in a kitchen. It went first to a spot on the edge of what it had mapped (a frontier) in the dining room, 4.24 meters away along the path. Then it found the refrigerator in the kitchen with no contact. That bar was recorded as failed.

We chose to measure first, testing more weight on the cloud's guess, with six bars written before the sweep. The weight was picked on 100 practice houses, where a small score (the reward, which mixes finds, trips and driving distance) rose by 0.020. On 583 separate test houses it fell by 0.017.

The first goal landed in the likeliest room 46% of the time against 44% before, short of the 10-point gain the bar asked for. Two bars failed, so nothing shipped.

The gain on the practice houses vanished on houses the setting had never seen. It was tuned to them. One bar that passed did so by 0.0005, and the record says so.

## What this costs, and where it is awkward

A bar that later looks wrong stays where it is. Changing it takes a new test with new bars, which costs time and sometimes money.

It also files good work under "failed." The large teacher model made half as many mistakes as the robot's own model and is still recorded as a failure, because the bars asked for more than fewer mistakes. They asked for precision at 95% and no object doing worse.

It cut the misses (frames where the target was in view but it said no) to 12 against 53. Its wrong yeses came to 28 against 26.

Some bars reuse houses that earlier tests used, and the records say so.

The real robot has driven surveys in a real home. However, none of its searches has yet ended in a confirmed find, and none of the results above is from it.

Its own tests, with their own bars, are still to come.

With AI coding sessions building the project, the rule matters more. Any worker, human or AI, can find a reading of the numbers in which the work looks finished. A bar written earlier takes that reading away.

## What it led to

Every piece of work now opens with its bars, and with what each result will lead to, decided before the first run. How the AI sessions are held to these bars, and to each other, is in [The rules that keep parallel Claude Code sessions apart](../../notebook/built-by-parallel-claude-code-sessions/).

The sessions also ran into each other, and each collision left a rule behind, in [What happens when several AI coding sessions share one robot?](../../notebook/collisions-made-the-rules/). The next question is how we hold both people and AI sessions to the same written bars when the real robot's own frames arrive.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The teacher test: Qwen2.5-VL-72B from the official 4-bit AWQ checkpoint, served by vLLM 0.8.5.post1 on one 80 GB A100 rented through Hugging Face Jobs. Nine jobs ran 3.26 hours in all. The second candidate was NVIDIA's Alpamayo 2 Super.
- The teacher's question was the robot's own, word for word, at temperature 0. It was asked for the target's bounding box as JSON, and a yes is a probability of at least 0.5 that a box follows. Its precision of 94.92% is 28 false yeses in 551 yeses.
- The frame-size test: the robot's model is Qwen2.5-VL-3B under NVIDIA's TensorRT Edge-LLM, on the Jetson Orin Nano Super at 15 W, capped at 512 image tokens. A 1280x720 frame is seen as 840x448, 480 image tokens. The smaller copy keeps the aspect within 640x480's area: 738x416, 390 to 391 tokens. A run with late wheel-loop ticks is invalid, and arrival to verdict is the p90 of 20 arrivals.
- The room prior: one cloud call at a find's start, weighted 0.5 against 0 on the 588 test houses (583 with a target), with the reward compared house by house.
- Records on GitHub: the [teacher test](https://github.com/eldolor/physical-ai-rover/blob/main/docs/plans/ros-alignment/3.214-teacher-probe.md), the [frame-size test](https://github.com/eldolor/physical-ai-rover/blob/main/docs/plans/ros-alignment/3.308-vlm-frame-size.md), the [room-prior test](https://github.com/eldolor/physical-ai-rover/blob/main/docs/plans/ros-alignment/3.190-prior-at-start.md) and the [probe's correction](https://github.com/eldolor/physical-ai-rover/blob/main/docs/plans/ros-alignment/3.3-r1-as-built-the-answer-was.md).

</aside>

The records behind these numbers are in the notebook entry, [Why we write the pass mark down before the test](../../notebook/the-bar-before-the-test/).
