---
title: "Could a newer small model replace the one on the robot?"
description: "In December 2026 I tested nine other small vision models against the one the robot runs, on frames from recorded walks, with every table figure from the Jetson. None was clearly better."
date: 2026-12-16
tags: [perception, vlm, jetson, identity]
draft: false
---

In December 2026 the robot already had a small model on its own computer, an NVIDIA Jetson. When the robot drives up to what looks like the target, that model answers one question, whether this is really the target. A wrong "yes" ends the search "found" beside the wrong object.

The model is Qwen2.5-VL-3B, stored in 4 bits so it fits beside everything else the robot runs. It has held the job since October. Since then LFM3-VL-2B and Molmo 3 have come out, and several other small models had never been tried on this job. So on December 15 I set out to find one that runs on the Jetson and answers better.

Think of a job that already has a good person in it. A candidate must be clearly better, on work they have never seen, before you replace them. Matching them on one good day keeps the person you have.

None of the nine was clearly better. Five fell out before the verdict, and the best of the other four tied the model in use.

Every number in the tables was measured on the Jetson, on frames from recorded phone walks. Two earlier figures came from my desktop computer, and they say so.

## I wrote the rules before any model saw the new frames

My first draft judged every model on 299 frames that the current model's settings had been tuned on. A review the same day showed that this would flatter the current model, and that a single frame could decide a verdict. So I rewrote the rules before any candidate ran.

The 299 frames became the place to tune each candidate. Each model is asked to draw a box around the target if it is there (visual grounding), and a box counts as yes. The tuning picks how sure the model must be before its box counts (the gate).

How you ask matters a great deal. On December 14, on my desktop computer, the same Qwen weights asked "yes or no" were right on 69.9% of their yeses. Asked for a box, they were right on 98.5%.

The verdict came from 1,962 other frames, from 17 phone walks that no choice was made on. In a walk, a person pushes a phone on a low wheeled rig through the rooms, looking for a named object. Three of the five objects in those walks, a woven laundry basket, a gray backpack and a white charger cable, never appear in the 299.

The main measure was wrong yeses, the yeses on frames where the target is absent. The second was recall, the share of targets in view that a model finds. A candidate won only by a clear margin, in one of two ways:

- at least a fifth fewer wrong yeses than the current model, losing at most 2 points of recall;
- at least 5 points more recall, with the 99% interval's upper end at 3 more wrong yeses or fewer.

Either way, no single object could add more than 3 wrong yeses beyond the current model's.

"Clear" meant a 99% interval that excludes a tie. Frames from one walk look alike, so the interval came from resampling whole walks (a walk bootstrap).

Before any 4-bit run I added one more rule. Every candidate is tested in a 4-bit or smaller version (quantized) that runs on the Jetson. The first rules already capped its memory at 3,000 MB of the Jetson's.

## Five of the nine fell out before the verdict

Two failed a first screen on the 299 frames, which stopped only clear failures: right on less than 90% of its yeses, or finding less than 75% of the targets. Two needed more memory than the Jetson can spare. One I chose not to test.

- Gemma 4 E2B: right on 40.0% of its yeses.
- Qwen3.5-2B: found 71.6% of the targets. On my desktop, with its full 16-bit weights, the same model had found all of them, so the 4-bit version most likely cost it.
- Gemma 4 E4B: Google's build for this kind of board used 4,171 MB, measured earlier on the Jetson.
- PaliGemma 2 3B: its only Jetson build used 3,377 MB.
- Molmo 3 4B: its maker ships no 4-bit build, and I chose not to test an unofficial one that needs its own patch.

Two of the four that passed had a strange habit. At the usual gate of 0.5, LFM3-VL-2B drew a box on every one of the 299 frames. Its confidence still ranked them, so the gate that made 95% of its yeses right sat at 0.999997.

InternVL3.5-4B needed 0.9999. A yes that lives in the last few decimal places may be fragile. I have not tested that.

## The labels were wrong on 25 frames

Before the verdict, all 464 frames where the current model and a candidate disagreed came to me. I saw only the frame and the target's name, in shuffled order, with no model named.

I answered "in view" on 247, "not in view" on 175 and "can't tell" on 42; a "can't tell" kept the old label. My answers changed 25 labels, for every model alike.

The change mattered most for the model in use. Before the check it had 24 wrong yeses on the 1,962 frames, and after it 14. Twelve of its old wrong yeses were frames where my check found the target in view after all.

## On 1,962 new frames, no candidate was clearly better

After the check, 1,484 of the frames had no target in view and 478 had one. To win, a candidate needed clearly fewer than the current model's 14 wrong yeses, or clearly more than its 88.3% found. The times are medians on the Jetson at 15 W, asked over the network from my desktop.

| Model | Wrong yeses | Found | Time a frame |
|---|---:|---:|---:|
| Current model | 14 | 88.3% | 1.23 s |
| LFM3-VL-2B | 16 | 90.8% | 1.07 s |
| InternVL3.5-4B | 17 | 84.9% | 7.8 s |
| Bonsai 2 2B | 103 | 97.3% | 1.86 s |
| MiniCPM-V 4.0 | 99 | 51.5% | 7.2 s |

LFM3-VL-2B came closest. Its 99% interval for the difference in wrong yeses ran from 3 fewer to 9 more, and for recall from 3.0 points worse to 9.4 better. That is a tie, and a tie keeps the model in use.

Bonsai 2 2B found the most, at the price of 103 wrong yeses. On the laundry basket alone it made 54 more than the current model, an object the 299 frames never showed it. MiniCPM-V 4.0 found barely half the targets.

## Frame size explains part of one model's drop

MiniCPM-V 4.0 found 97.3% of the targets on the 299 frames and 51.5% on the new ones. The likeliest cause is the size of the pictures. Nearly all of the 299 frames are 640 by 480 pixels, and the 1,962 are 1280 by 720, three times the pixels.

So I asked the two slow models again with each frame shrunk to 640 pixels on its long side. These runs were written down beforehand as reported only, so they cannot change the verdict. The times are again medians on the Jetson.

| Model, frames | Wrong yeses | Found | Time a frame |
|---|---:|---:|---:|
| MiniCPM, full | 99 | 51.5% | 7.2 s |
| MiniCPM, 640 px | 25 | 69.7% | 3.27 s |
| InternVL, full | 17 | 84.9% | 7.8 s |
| InternVL, 640 px | 17 | 78.9% | 3.48 s |

Smaller frames made MiniCPM-V 4.0 more than twice as fast and far more careful. It still fell well short of the model in use.

InternVL3.5-4B also ran more than twice as fast, but it found fewer targets, 78.9% against 84.9%. Shrinking the frames recovered part of MiniCPM's drop and none of InternVL's. Both 640-pixel rows are provisional, since 28 and 23 of their new disagreements never came to me for a check.

## The runtime changes the speed and the memory

The model in use runs on NVIDIA's TensorRT Edge-LLM, a runtime built for boards like the Jetson. I ran every candidate I could on llama.cpp, a general-purpose runtime (Bonsai on a fork of it, Gemma on Google's LiteRT-LM). To see what that choice costs, I ran the current model under llama.cpp as well.

On the 299 frames, on the Jetson, it took a median of 2.63 seconds a frame, against 1.03 seconds on its own runtime. It also used 3,635 MB of memory, over the 3,000 MB ceiling its own runtime meets.

So a candidate that looks slow or large here might do better on TensorRT Edge-LLM. I have not measured that.

## The test has two limits and one close call

Two things could change the answer, and one result was close:

- One house. Every frame is from phone walks on a floor-level rig, with six objects in all. Frames from the real Rover's own camera are still to come, and they are the last check before any change.
- Two runtimes. The candidates ran under llama.cpp, and the model in use under TensorRT Edge-LLM.
- A tie. LFM3-VL-2B matched the model in use within the noise, and was a little faster. It did not clear the bar I set for a replacement.

## What it led to

The model in use stays on the robot. Changing it would be its own step, after a candidate also passed the Jetson's memory and load checks and the Rover's frames.

The test also bore on a question that was already open, what size of frame the robot should send to its small model, as the end of [Did a small model on the robot say 'yes, that's it' more carefully than the cloud?](../../notebook/small-model-yes-no/) explains.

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
