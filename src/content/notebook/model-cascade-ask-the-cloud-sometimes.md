---
title: "Model cascade: Why does our robot ask the cloud only some of the time?"
description: "A free check on the robot's own computer runs on every photo; the paid cloud model is asked only when something changes. Why, in cost, delay and wrong answers, with each number's source."
date: 2026-12-09
tags: [perception, cloud-models, cost, jetson]
short: true
draft: false
---

By September 2026 the robot searched in a loop. It took one still photo, looked at it, decided, made one short move and took the next. The cleverest thing it could consult was a vision language model in the cloud, Claude Opus 4.5, which reads a picture and answers in words.

A hospital ward shows the other way to use an expert. A nurse checks every patient on every round, and pages the specialist only when a reading changes.

Our robot does the same. A free check on its own computer runs on every photo, and the cloud is asked only when something has changed.

The timings come from the Jetson, the robot's on-board computer. The cloud's speed and mistakes come from recorded phone walks, and the call counts from the simulator.

## The free check runs on every photo, and the cloud on a trigger

Two small models, YOLOE and CLIP, look for the target on the Jetson in a median of 61 milliseconds a photo, against a budget of 250 milliseconds. One cloud answer costs about $0.012 at the rates billed in September 2026, and took a median of 2.9 seconds on 452 recorded pictures.

The cloud also guesses when unsure. On one recorded walk it saw a blue bottle on 44 photos, and 34 of them were a teal storage bin. YOLOE and CLIP turned down all 34.

So the robot asks the cloud at the start of a mission, on a new sighting, after six photos without the target, and when its last answer is eight photos old. It drives on while the answer comes. In a replay of 8 recorded walks, driving on let the cloud look at 14 of 15 sightings against 12 when the robot waited, with 94 calls against 100.

## A small model on the robot cut the calls, in the simulator

In October 2026 a small model, Qwen2.5-VL-3B, began running on the Jetson and taking each question first. Over 21 simulated houses, using it for every question cut cloud calls from 765 to 0, and finds fell from 2 to 0. With the target out of sight, nothing on the robot could suggest a direction.

A map-led search cut calls from 765 to 6 and raised arrivals at the target from 2 to 16. It is built but switched off by default. No search on the Rover has yet ended in a find.

The full story is in the article [Model cascade: Why does our robot ask the cloud only some of the time?](../../articles/model-cascade-ask-the-cloud-sometimes/). It adds the four triggers, why the robot waits for the cloud only at arrival, and notes for practitioners.

## What it led to

The rule held, and Opus 4.5 stayed in use. The whole design, tier by tier, is in [Model cascade: How the robot's models share the work](../model-cascade-perception-on-the-car/). It left a narrower question, answered in [Vision-language models: Did a small one on the robot say 'yes, that's it' more carefully than the cloud?](../vision-language-models-small-model-yes-no/)

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.80, tiered identity: 765 cloud calls down to 0 across 21 simulator houses, with finds falling from 2 to 0; later 765 down to 6, with arrivals rising from 2 to 16.
- The GPU pacing evaluation and the on-board perception plan: waiting for the cloud against driving on, 100 and 94 calls, 12 of 15 and 14 of 15, 4 and 2 frames.
- Plan section 3.56, cloud health: 98 calls, the slowest 6.78 s.
- Evaluation report, September 22, 2026: a median of 2.9 s for the cloud model in use, on 452 frames, and $5.31 for the run.
- Plan section 3.48, local identity, and the perception architecture: 44 frames, 34 of them the teal bin.
- The project's orientation notes: a median of 61 ms a frame on the Jetson. Plan section 3.33: the 250 ms budget, and 83 ms with the whole stack running.
- The policy engineering spec: which frames trigger a cloud call, and that the call runs without stopping the robot.
- Plan section 3.187: $0.0121 a call. $12 or more a search is 1,000 photos at that rate.
- The robot's configuration: the 8-photo trigger (`tier_stale_after: 8`), and a 1,200-second (20-minute) search limit. The brain's tiered policy: the 45-degree spin.
- Plan section 3.348: the full run stopped early because the cloud is rarely asked to steer under the tiered policy.

</details>
