---
title: "Vision-language models: Did a small one on the robot say 'yes, that's it' more carefully than the cloud?"
description: "On 299 recorded frames, a small model on the Jetson was right 97.2% of the times it said yes; the cloud's recorded answers, to a different question, 67.9%. What that does and does not show."
date: 2026-12-09
tags: [perception, vlm, jetson, identity]
short: true
draft: false
---

In October 2026 the robot ended a search by asking whether the object ahead was the target. It asked Claude Opus 4.5, a cloud model that reads a picture and answers in words. It was paid per call, and out of reach with the network down.

A wrong "yes" ends the mission "found" beside the wrong object. So I asked whether a small model on the robot's own computer, the Jetson, could answer instead, and be at least as trustworthy.

Think of a police lineup. A witness who says "I'm not sure" when unsure is worth more than a confident one who picks someone every time.

On 299 frames from recorded phone walks (a phone pushed on a low wheeled rig), a small model on the Jetson was right 97.2% of the times it said yes. The cloud's recorded answers, to a different question, were right 67.9% of the time.

## The small model's yeses looked far more careful

The small model was Qwen2.5-VL-3B. Of 74 frames with the target in view, it found 70, and 70 of its 72 yeses were right. The goal, written before the test, was at least 95%.

The cloud found 72, but said yes 106 times. All 34 of its wrong yeses were one teal storage bin. Those answers came in September, to the robot's navigation question, so the test was uneven.

Making it fast and small enough took a second runtime (the program that runs the model), NVIDIA's TensorRT Edge-LLM. On the Jetson under full robot load, nine in ten answers then took 1.32 seconds or less. Free memory bottomed at 606 MB, which passed only once I lowered the minimum free memory I require from 1 GB to 0.5 GB.

## It confirms well, and it cannot search

The frames span all distances, and a real arrival is close. That case is still unmeasured, and so is the check on the real Rover, the physical robot.

With every question sent to the small model, 21 simulated searches found nothing. Asked "left, right or forward?" on 40 frames from recorded walks, it said "forward" every time.

The full story is in the article [Vision-language models: Did a small one on the robot say 'yes, that's it' more carefully than the cloud?](../../articles/vision-language-models-small-model-yes-no/). It adds the tables and how the robot orders its models.

## What it led to

The small model took the first word on identity, and Opus 4.5 the last. The design is in [Model cascade: How the robot's models share the work](../model-cascade-perception-on-the-car/), and the cloud's part in [Model cascade: Why does our robot ask the cloud only some of the time?](../model-cascade-ask-the-cloud-sometimes/). At the full size of the Rover's camera frames, the small model missed its time and memory goals, so a smaller copy of each frame is the open question.

The real Rover's first searches in a real home never reached the final yes-or-no check, so the small model was never asked. [Lidar: The Rover saw the shoes. Why did it never say "found"?](../lidar-the-rover-never-said-found/) tells why.

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.48, local identity: 299 frames; the cloud right on 72 of its 106 yeses (67.9%); Qwen under llama.cpp right on 66 of 68 (97.1%).
- Plan section 3.78, TensorRT against llama.cpp: 70 of 72 (97.2%); 3.64 s for llama.cpp and 1.32 s for TensorRT at the 90th percentile, under load; 296 MB and 606 MB of free memory, and the vocabulary cut to 17,920.
- Plan section 3.80, tiered identity: 21 simulator houses with 0 cloud calls, and GPT-6 Astra at 56.1%.
- Plan section 3.80: the 40 real frames, at most 4 a walk, asked the search question.
- Plan section 3.80, steps E and F: three of five arrivals on the Jetson ended found, and the search question answered forward on 40 of 40 real frames from 7 walks.
- Plan section 3.48: the four walks of September 7, 2026. Plan section 3.214: 74 targets in view.

</details>
