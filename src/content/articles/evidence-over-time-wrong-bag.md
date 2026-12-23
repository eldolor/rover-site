---
title: "Evidence over time: Our on-board model said 'wrong bag' every time. Why did the steering ignore it?"
description: "A replay of recorded phone walks: the on-board model cut paid cloud calls to zero and rejected a look-alike bag 18 of 18 times, yet the steering logic still pointed at it on every frame."
date: 2026-12-09
tldr:
  - "In October 2026 we replayed four recorded phone walks through the robot's decision software, with a small model on the Jetson, the robot's on-board computer, answering \"is this the target?\" for free. Paid cloud calls fell to zero on all four walks, from between 9 and 12 each."
  - "The on-board model said no to a look-alike taupe bag on 18 of 18 frames and yes to the real red bag on 16 of 19. However, the steering still pointed at the look-alike on 54 of 54 later frames, because nothing passed the \"no\" on."
  - "In a laptop replay of those recorded answers, a rule that remembers the \"no\" cut that to 14 frames. Keeping the bag off the steering until some layer said yes cut it to 0."
  - "These replays test answers, not driving. Two goals stayed missed, and a third under the strict reading of the steering goal. Whether the real Rover turns away from a look-alike is still to be tested."
---

In October 2026 the robot's search gained a new helper. Until then, whenever the robot was unsure whether its camera was looking at the thing it had been sent to find, it asked a large AI model in the cloud, and paid for every question. Now a small model running on the robot's own computer could answer the same question for free.

We wanted to know whether the free answers would cut the bill, and whether they would be right. They did both. Then the same test showed something that surprised me.

A passenger says, "That's the wrong turning." The driver hears it, agrees, and turns in anyway, because one person listens, another steers, and nobody passes the message on. Our robot's software did exactly that, in replay.

The on-board model recognized a look-alike bag as the wrong one every time it was asked. However, nothing connected its "no" to the steering. The steering kept pointing at the bag until we wrote a rule that remembers the answer.

Every number here comes from replays of four walks recorded with a phone on October 21, 2026. The first replay ran the models on the Jetson (the robot's on-board computer) and measured their answers. The later ones ran on a laptop and fed those recorded answers through the new rule.

The real Rover played no part.

https://youtu.be/U-N8XphJ0F8

## Three layers decide, and only the cheapest one steered

To see why a right answer was ignored, start with how the robot decides what it is looking at. It checks in three layers, each slower and smarter than the one before.

1. Spot. A small detector (the spotter, YOLOE) finds objects in every camera frame, and a matcher (CLIP) scores how well each one fits the words "red backpack". On the Jetson this took a median of 124 milliseconds a frame when replayed on its own, and 413 milliseconds inside the full running software, more than three times slower.
2. Ask locally. A small vision-language model (VLM, an AI that reads a picture and answers a question about it in words) answers "is this it?" for free. On the Jetson the median (p50) "no" took about 1.1 seconds and the median "yes" about 2.2.
3. Ask the cloud. A large model in the cloud is asked only when the local model cannot tell, or is down. Each question costs money.

The steering came from the first layer. When the spotter saw a likely target, it pointed the robot at it. The smarter layers could add their opinion, but they had no way to take the wheel back.

## The replay cut paid calls to zero, and got the answers right

The first test asked whether the free layer could stand in for the paid one. Two of the four walks approached the real target, a red bag. The other two approached a taupe bag that the matcher kept passing as a red backpack.

On the original walks the local model was switched off, so every question went to the cloud. A replay sends the same recorded frames, in order, through the full decision software. This time the local model was switched on, and the goals were written down before it ran.

The table gives what the replay counted on the Jetson, beside each goal. Paid calls are per walk; the original walks made 11, 12, 9 and 10. The two answer counts below cover frames where the spotter had found the bag.

| Measure | Replay | Goal |
|---|---|---|
| Paid calls a walk | 0 (was 9-12) | half or less |
| Look-alike: "no" | 18 of 18 | 80% or more |
| Real bag: "yes" | 16 of 19 | 80% or more |
| Steers at look-alike | 54 of 54 | none yet |

The local model was never unsure, so it never handed a question up to the cloud. On the taupe bag every answer was a firm no, even on frames where the matcher was almost certain it had found a red backpack.

By eye, its "no" answers about the real bag were of two kinds. Some came when the bag was far away and small, and those were wrong. Others came on close-ups that showed only fabric, a fair "cannot tell".

## The right answer never reached the steering, on 54 of 54 frames

The last row is the surprise. After the local model's first "no" about the taupe bag, the steering pointed the robot toward it on all 54 later frames where the spotter saw it. On the second taupe walk the count was 74 of 74.

The "no" was counted, and it canceled a forward move held from earlier. However, the spotter's own steering still pointed at any detection.

No rule said "stop chasing a thing you have been told is wrong". Only a rule could fix that.

## Remembering the "no", and a blind spot that kept erasing it

So we wrote that rule, with its goal first. That goal did not exist for the first replay, which is why the first table shows none. After the first local "no" about the bag, zero frames should steer at it.

Under the rule, the robot remembers a "no" about an object, stops steering at it and goes back to searching. The memory ends when the object has probably changed. On the robot, that means it has moved half a meter or turned 30 degrees.

A phone walk has no wheel counts. There the memory ends when the object has been out of sight for three frames, or after 20 seconds.

The first version fell short. In the laptop replay the steering still pointed at the taupe bag on 14 frames, against a goal of zero.

The cause was a blind spot. Very close up, the bag filled the picture and the detector stopped finding it, for 32 frames on one walk. Three frames without the bag counted as "out of sight", so the memory was wiped while the bag was still right in front of the phone.

When the detector found the bag again, the steering pointed at it for about two frames before the next "no" arrived. That happened seven times.

So I added a probation (a waiting period with a set way out). An object whose "no" was wiped by losing sight of it, or by time, stays off the steering until some layer says "yes". With that, the count fell to zero.

The table counts the frames that steered at the look-alike under each version.

| Version | Steers |
|---|---|
| No memory | 53 |
| Remember the "no" | 14 |
| Plus probation | 0 (goal 0) |

This replay started counting at the first "no" that landed on a frame where the spotter saw the bag, so the starting figure is 53 instead of 54.

## A replay tests answers, and driving waits for the Rover

A replay tests answers. Driving needs a live run. The frames were filmed under the old decisions, so the camera's path could not change with the new ones; engineers call this open loop.

So the replay proves the robot would stop steering at the bag on those frames. It cannot show the robot turning away and searching somewhere else. That check, a live mission on the real Rover, is still to come.

Some goals were missed and stay missed.

- Cloud only (1 goal missed). With the local model off, the cloud was still asked 10 times on one walk, against a goal of 4. Six of those calls came after the bag's memory was wiped by losing sight of it.
- The real bag (1 goal missed). On one red-bag walk, a far-away "no" went to the test's scripted stand-in (a stub, a fixed fake answer used in place of the cloud). That stand-in had been written to say "not visible" for the taupe walk, so the real bag was masked from the steering for one frame. With the stand-in saying "visible", no frame was masked.
- The steering goal, read strictly (1 frame). Counted from the walk's very first "no", about a frame where the spotter saw nothing, the robot steered at the bag once, on the first frame the spotter ever saw it. I read the goal as counting from the first "no" about the bag, and wrote that reading down after seeing the count, so the strict count stays recorded.
- No arrival (not tested). Phone walks have no lidar (a spinning laser that measures distance), so the rule for declaring "found" never ran.

## What it led to

The memory rule was merged on October 26, 2026 and is on by default. At the same time the layers were being redrawn as behavior trees (a robot's logic drawn as a tree of small, named steps). I kept the memory rule outside them, as a fixed rule beside safety, so a tuned tree can never reorder it.

The same replay raised a wider question: which of these hand-written rules could be learned instead. That survey is [Cloud model cost: When should the robot pay to ask a cloud model?](../../articles/cloud-model-cost-learning-when-to-ask/).

One idea in it was to train the on-board model by copying a larger one (distillation). In November two larger open models were measured as possible teachers. Both failed some of their goals, so we used neither.

The open question is one only the robot can answer. Shown a look-alike in a real room, does it turn away and keep searching?

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Models: the spotter is YOLOE-11s-seg crops scored by CLIP RN50, the robot's shipped perception. The local VLM is Qwen2.5-VL-3B, built as a TensorRT engine. The cloud model on the original walks was GPT-6 Astra.
- Hardware: the first replay ran on the Jetson Orin Nano Super at 15 W, perception on its GPU and the VLM service started for the run. The memory-rule replays ran on a laptop with no model and no call.
- Test setup: four phone walks recorded on October 21, 2026, their 96, 113, 89 and 121 decided frames replayed in order through the robot's real tiered vision code, open loop, with the cloud as a stub that returned each walk's recorded answers.
- Paid calls are the cloud questions the replay would have sent, per walk, against the live walk's count. A local "no" is a score of 0.1 or less. The look-alike and real-bag rates count local answers on frames the spotter called DETECTED.
- Steers after the first "no" count later DETECTED frames on which the policy pointed the robot at the taupe bag.
- Records and code on GitHub: the [decision code](https://github.com/eldolor/physical-ai-rover/tree/main/brain) and the [learning survey](https://github.com/eldolor/physical-ai-rover/blob/main/docs/evaluations/LEARNING-APPROACHES-2026-10-22.md).

</aside>

The records behind these numbers are in the notebook entry, [Evidence over time: Our on-board model said 'wrong bag' every time. Why did the steering ignore it?](../../notebook/evidence-over-time-wrong-bag/).
