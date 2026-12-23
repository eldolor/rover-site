---
title: "Vision-language models: Could a newer small one replace the one on the robot?"
description: "In December 2026 I tested nine other small vision models against the one the robot runs, on frames from recorded walks, with every answer measured on the Jetson. None was clearly better."
date: 2026-12-16
tags: [perception, vlm, jetson, identity]
short: true
draft: false
---

In December 2026 the robot already had a small model on its own computer, an NVIDIA Jetson. When the robot drives up to what looks like the target, that model answers one question, whether this is really the target. A wrong "yes" ends the search "found" beside the wrong object.

The model is Qwen2.5-VL-3B, stored in 4 bits so it fits beside everything else the robot runs. On December 15 I set out to find a small model that answers better on the Jetson. I tried nine.

Think of a job that already has a good person in it. A candidate must be clearly better, on work they have never seen, before you replace them. Matching them on one good day keeps the person you have.

None of the nine was clearly better. Every number here was measured on the Jetson, on frames from recorded phone walks. In a walk, a person pushes a phone on a low wheeled rig through the rooms.

## The closest candidate tied

I wrote the rules before any candidate ran. Each model's settings were tuned on 299 frames, and each was judged on 1,962 others, from 17 walks. To win, a candidate needed clearly fewer wrong yeses than the model in use, or to find clearly more of the targets.

Five fell out before the verdict. Two answered too poorly on the 299 frames, two needed more memory than the Jetson can spare, and I chose not to test one.

Of the four left, LFM3-VL-2B came closest. It made 16 wrong yeses to the current model's 14, and found 90.8% of the targets to its 88.3%. That gap sits inside the noise.

A tie keeps the model in use. LFM3-VL-2B was also the fastest, at a median of 1.07 seconds a frame against 1.23.

## Two limits remain

Every frame comes from phone walks in one house. Frames from the Rover's own camera are still to come, and they are the last check before any change.

The candidates ran on llama.cpp, a general-purpose runtime. The model in use runs on NVIDIA's TensorRT Edge-LLM, built for boards like the Jetson. Under llama.cpp the current model took a median of 2.63 seconds a frame on the 299 frames, against 1.03 on its own runtime.

So a candidate that looks slow or large here might do better on TensorRT Edge-LLM. I have not measured that.

The full story is in the article [Vision-language models: Could a newer small one replace the one on the robot?](../../articles/vision-language-models-newer-small-models/). It adds the rules and the tables, and the check where I looked at the 464 frames the models disagreed on, which changed 25 labels.

## What it led to

The model in use stays on the robot. The test also bore on a question that was already open, what size of frame the robot should send to its small model, as the end of [Vision-language models: Did a small one on the robot say 'yes, that's it' more carefully than the cloud?](../../articles/vision-language-models-small-model-yes-no/) explains.

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on one plan section in the project's repository and the scored files beside it, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.383, the nine candidates, the rules (written December 15, 2026, before any run) and amendments 1 to 5.
- Plan section 3.383, step A: the 299 frames (4 walks, 74 targets in view) and the 1,962 frames (17 walks, 461 in view before the label check); VE, the model in use, at 97.2% precision and 94.6% recall on the 299 and 24 false yeses and 89.4% recall on the 1,962 before the check.
- Plan section 3.383, the December 14 side evaluation: the same Qwen2.5-VL-3B weights at fp16 on the desktop, 98.5% precision asked for a box, 69.9% asked yes or no.
- Plan section 3.383, step B: Gemma 4 E2B 40.0% precision; Qwen3.5-2B 4-bit 71.6% recall (fp16 on the desktop 100%); Gemma 4 E4B 4,171 MB and PaliGemma 2 3,377 MB (earlier Jetson records); Molmo 3 4B not screened; LFM3-VL-2B boxing all 299 frames at 0.5 and frozen at 0.999997; InternVL3.5-4B at 0.9999; the current model under llama.cpp at 2.63 s a frame and a 3,635 MB drop, against 1.03 s under TensorRT Edge-LLM.
- Plan section 3.383, step C: the label check of 464 frames (247 in view, 175 not in view, 42 can't tell, 25 labels flipped); after it, 1,484 frames without the target and 478 with it; false yeses and recall for the current model (14, 88.3%), LFM3-VL-2B (16, 90.8%; 99% intervals -3 to +9 and -3.0 to +9.4 points), InternVL3.5-4B (17, 84.9%), Bonsai 2 2B (103, 97.3%; 54 more than the current model on the basket) and MiniCPM-V 4.0 (99, 51.5%).
- Plan section 3.383, step C, median seconds a frame on the 1,962 frames, on the Jetson at 15 W: current model 1.23, LFM3-VL-2B 1.07, Bonsai 2 2B 1.86, MiniCPM-V 4.0 7.2, InternVL3.5-4B 7.8.
- Plan section 3.383, the criteria and amendments: C2's two ways to win and the cap of 3 extra false yeses on any one object, at 99%; amendment 2, every candidate in a 4-bit build the Jetson runs, written before any quantized run; the 3,000 MB memory bar from C4; amendment 5, D's frames 640x480 (295 of 299) and T's 1280x720.
- Plan section 3.383, step C: of the 25 flipped labels, 21 became "in view", and 12 of those were the current model's yeses.
- Plan section 3.383, amendment 5 runs at 640 px, reported only: MiniCPM-V 4.0 25 false yeses, 69.7% recall, 3.27 s (provisional, 28 frames unchecked); InternVL3.5-4B 17 false yeses, 78.9% recall, 3.48 s (provisional, 23 frames unchecked).

</details>
