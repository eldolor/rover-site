---
title: "Our robot's on-board model said 'wrong bag' every time. Why did the steering ignore it?"
description: "A replay of recorded phone walks: the on-board model cut paid cloud calls to zero and rejected a look-alike bag 18 of 18 times, yet the steering logic still pointed at it on every frame."
date: 2026-12-09
tags: [perception, cloud-models, replay, decision]
draft: false
---

In October 2026 the robot's search had a new member. Until then, whenever the robot was unsure whether its camera was looking at the thing it had been sent to find, it asked a large AI model in the cloud, and paid for every question. Now a small model running on the robot's own computer could answer the same question for free. We wanted to know two things: would the free answers cut the bill, and would they be right?

They did both. Then the same test showed something we had not expected. A passenger says, "That's not our turning." The driver hears it, agrees, and turns in anyway, because listening and steering are done by different people and nobody passed the message on. Our robot's software did exactly that, in replay.

In one sentence: the on-board model recognised a look-alike bag as the wrong one every time it was asked, but nothing connected its "no" to the steering, so the steering kept pointing at the bag until we wrote a rule that remembers the answer. Every number here comes from replays of four recorded phone walks. The first, with the models running on the Jetson, the robot's on-board computer, measured the answers; the later ones re-played those recorded answers through the new rule. None comes from the real Rover.

## Three layers decide, and only the cheapest one steered

The robot looks for its target in three layers, each slower and smarter than the one before:

1. **Spot.** A small detector and a matcher check every camera frame for anything that might be the target, in about a tenth of a second. The matcher scores how well each object fits the words "red backpack".
2. **Ask locally.** A small vision-language model (an AI that reads a picture and answers a question about it in words) answers "is this it?" for free, in about 1.1 seconds for a "no" and 2.2 seconds for a "yes".
3. **Ask the cloud.** A large model in the cloud is asked only when the local model cannot tell, or is not running. Each question costs money.

The detail that matters later: the steering came from the first layer. When the spotter saw a likely target, it pointed the robot at it. The smarter layers could add their opinion, but nothing gave them a way to take the wheel back.

## The replay cut paid calls to zero, and got the answers right

The four walks were filmed by a phone pushed on a small wheeled rig at floor height, where the robot's camera would sit. Two walks approached the real red bag; two approached a taupe bag that the matcher kept scoring as a red backpack. On the original walks the local model was switched off, so every question went to the cloud.

A replay sends the same recorded frames, in order, through the full decision software, here with the local model switched on. The goals were written down before it ran. The table shows what the replay counted.

| Measure | Result |
|---|---|
| Paid cloud calls | 0 on all four walks (originally 11, 12, 9, 10) |
| Look-alike bag: local "no" | 18 of 18 |
| Real red bag: local "yes" | 16 of 19 |
| Steered at the look-alike after "no" | 54 of 54 frames |

The local model was never unsure, so it never handed a question up to the cloud. On the taupe bag every answer was a firm no, even on frames where the matcher was almost certain it had found a red backpack. Its three "no" answers on the real bag came from two kinds of frame: the bag far away and small, and close-ups that showed only fabric.

## Knowing was not enough: 54 of 54 frames

The last row is the surprise. After the local model's first "no" about the taupe bag, the steering pointed the robot toward it on all 54 later frames where the spotter saw it. On the second taupe walk the count was 74 of 74.

The "no" was counted, and it cancelled a forward move being held from earlier. But the spotter's own steering still pointed at any detection, and no rule said "stop chasing a thing you have been told is wrong". No setting could fix it, because the missing piece was a rule, not a number. The robot had the right answer and no way to act on it.

## Remembering the "no", and a blind spot that kept erasing it

So we wrote that rule, with its test written first: after the first local "no" about the bag, zero frames steered at it.

The rule: a "no" about an object is remembered, and the robot stops steering at it and goes back to searching. The memory ends when the object has probably changed. On the robot, that means it has moved half a metre or turned 30 degrees. A phone walk has no wheel counts, so there it means the object was out of sight for three frames, or 20 seconds passed.

The first version fell short. The robot still steered at the taupe bag on 14 frames, against a goal of zero. The cause was a blind spot. Very close up, the bag filled the picture and the detector stopped recognising it, for 32 frames on one walk. Three frames without the bag counted as "out of sight", so the memory was wiped while the bag was still right in front of the phone. When the detector found it again, the steering pointed at it for about two frames before the next "no" arrived. That happened seven times.

The fix was a probation: an object whose "no" was wiped by losing sight of it, or by time, is not steered at again until some layer says "yes". With that, the count fell to zero.

| Version | Steers at the look-alike |
|---|---|
| No memory | 53 |
| Remember the "no" | 14 |
| Plus probation | 0 (goal 0) |

This replay counted the frames slightly differently from the first one, which is why the starting figure is 53 rather than 54.

## What the replay can and cannot show

A replay tests answers, not driving. The frames were filmed under the old decisions, so the camera's path cannot change with the new ones. This is called open loop. It proves the robot would stop steering at the bag on those frames. It cannot show the robot turning away from the bag and searching somewhere else. Only a live run can; that check, on the real Rover, has not been run yet.

Some goals were missed and stay missed:

- **Cloud only (1 goal missed).** With the local model off, the cloud was still asked 10 times on one walk, against a goal of 4. Each time the bag's memory was wiped, the question was paid for again.
- **The real bag (1 goal missed).** On a red-bag walk, one far-away "no" was passed to the test's scripted stand-in for the cloud, which had been written to say "not visible" for the taupe walk, so the real bag was masked for one frame. With the stand-in saying "visible", no frame was masked; the goal stays recorded as failed, as written.
- **No arrival (not tested).** Phone walks have no lidar (a spinning laser that measures distance), so the rule for declaring "found" never ran.

## What it led to

The memory rule was merged in late October 2026 and is on by default. In the same week, the layers were redrawn as behaviour trees (a robot's logic drawn as a tree of small, named steps), with the memory rule kept outside them as a fixed rule. The same replay is also what started the wider question of which of these rules could be learned rather than written by hand, surveyed in [When should the robot pay to ask a cloud model?](../learning-when-to-ask/). Part of that plan was to train the on-board model by copying a larger one. In November two larger open models were measured as possible teachers, and neither met its goals, so neither was used as a teacher. What remains open is the question only the robot can answer: shown a look-alike in a real room, does it turn away and keep searching?
