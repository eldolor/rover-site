---
title: "Model cascade: How the robot's models share the work"
description: "A cheap check on every photo, a small model on the robot when that is unsure, and a paid cloud model as the last resort: who answers what, and what is still switched off."
date: 2026-12-02
tldr:
  - "By December 2026 the robot split its seeing into tiers. A free check runs on every photo, a small model on the robot answers when that check is unsure, a paid cloud model is the last resort, and the lidar alone judges distance."
  - "On the Jetson, the robot's computer, the free check takes 61 milliseconds per photo at the median, against a cloud answer of about 3 seconds."
  - "On 299 frames from recorded phone walks, the small model was right 97.2% of the times it said yes, and the cloud's answers, recorded for a different question, 67.9%. On the Jetson, nine in ten of the small model's answers took 1.32 seconds or less, with 606 MB of memory free against a goal lowered from 1 GB to 0.5 GB."
  - "The small model cannot search on its own, and much of the rest is measured only in the simulator. There, surveys (the robot maps a whole house and names its rooms) mapped 100 of 100 imported houses, but only 46 of 90 rooms were named well enough, a missed goal."
---

By December 2026 the robot's brain used four models and a laser to look for things.

Ask it to find your red backpack, and on every picture it has to say whether the target is there, which way it lies, and whether that is really it.

No single AI model answers all three well, fast and cheaply on every picture. A big cloud model is clever. However, it is slow and paid for per call.

A small model on the robot is free and less sure.

So the robot splits the work into tiers. Think of a shop where a junior assistant handles most questions, a senior colleague handles the tricky ones, and the expensive specialist is phoned only when both are stuck.

Every picture gets a cheap check on the robot. A small local model is asked when that check is unsure. The cloud is the last resort.

A separate sensor, the lidar (a spinning laser that measures distance), decides how close things are and whether a move is safe.

The design is built. Much of it is measured on the robot's computer, an NVIDIA Jetson, and some is switched off until it is.

Other results come only from the simulator or from recorded phone walks, where a person pushes a phone through the rooms. Each number says which.

## The robot takes one photo at a time

The first tier runs on every photo, so it sets the robot's pace. The robot takes one still photo, looks at it, decides, makes one short move, then takes the next.

That tier is two models working as a pair, both free and both on the Jetson.

1. YOLOE, the spotter. Given your words ("red backpack"), it scans the whole photo once and draws boxes around anything that might match (an open-vocabulary detector). Its bar for a candidate is very low on purpose, so it rarely misses one.
2. CLIP, the judge. It looks at each boxed crop and scores how well it matches your words, against six decoys such as "a wall", "a floor" and "a piece of furniture". The decoys give a crop of plain wall a better match than your words. A crop counts as a sighting only when your words win with 80% or more.

Each photo ends in one of three states. Detected comes with a direction to turn. Absent means the photo was fine and the target is missing from it.

Unavailable means there was no usable photo. The last two are kept apart everywhere, because a dead camera must never look like an empty room.

On the Jetson's graphics chip (GPU) this pair takes 61 milliseconds per photo at the median. Nine photos in ten take 110 milliseconds or less (the p90).

## The cloud is asked only when something has changed

The third tier is a large vision language model in the cloud, a model that reads a picture and answers questions about it in words. When this was written it was Claude Opus 4.5, reached through Amazon Bedrock.

It can name what it sees and suggest where to look next. However, in a September 2026 test on recorded frames, one answer took about 3 seconds at the median and cost about a cent.

A 20-minute search is over a thousand photos, so cost adds up fast. In 3 seconds the robot can travel about a meter, so a cloud answer is always late.

The cloud also guesses when unsure. On one recorded walk it said "blue bottle" on 44 frames, and 34 of them were a teal storage bin in another room. YOLOE and CLIP rejected all 34, so the cheap tier also checks the expensive one.

The cloud is asked only on one of these triggers:

- At the start of a mission.
- When YOLOE and CLIP first see the target two photos in a row.
- After six photos without the target.
- When its last advice is eight photos old.

Only one question is ever in flight. The robot keeps driving while it waits, and when the answer lands, the suggested direction becomes a standing hint.

Until September 12, 2026 the robot stood still and waited. We switched after replaying all eight labeled walks. Driving on gave 14 of 15 target sightings a cloud look instead of 12, with fewer calls, 94 against 100.

To choose a move, the robot follows a simple order. It turns toward the target if it sees it, and otherwise follows the cloud's last hint. With no hint, it pivots 45 degrees on the spot and looks again.

The safety layer in the robot server sits after all three and can refuse any move. The cloud never steers the wheels directly.

## Arriving takes two yes answers from two kinds of sensor

A robot that drives up to the wrong bag has found nothing. So arriving takes two separate yes answers.

First, YOLOE and CLIP must see the target straight ahead, and the lidar must read 0.40 meters or less in that direction, on two photos in a row. Then an identity check looks at that photo, and only a clear "yes" ends the mission as found.

If the identity check is out of reach, the robot is parked at the target and the mission ends "arrived, unconfirmed", never "found". If it says no, the robot stops trusting that spot and keeps searching.

## A small model on the robot can answer first

The middle tier is Qwen2.5-VL-3B, a small vision language model that runs on the Jetson itself, with no network and no cost per question.

With it switched on, the arrival check asks Qwen first, and asks the cloud only when Qwen cannot decide or is down. It has been on by default on the Jetson since October 26, 2026. On the laptop and in the simulator it stays off unless set. The notes behind this article were written before that change, so they still say off by default.

On the hardest question, "is this really the target?", Qwen turned out to be more trustworthy than the cloud. On the same 299 frames from recorded phone walks, it was right 97.2% of the times it said yes (its precision), against 67.9% for the cloud. The cloud's answers on those frames were recorded in September for a different question, so the contest was uneven, as [the entry on that test](../../articles/vision-language-models-small-model-yes-no/) explains.

In the table, timings and memory are from the Jetson with the whole robot stack running, and free memory is the lowest it reached. Time is the p90 to Qwen's yes or no, under two programs that run the model, llama.cpp and TensorRT. The cloud's time is a median. The goals were written before the test.

| Answered by | Precision | Time, p90 | Free memory |
|---|---:|---:|---:|
| Cloud | 67.9% | about 3 s (median) | n/a |
| Qwen, llama.cpp | 97.1% | 3.64 s | 296 MB |
| Qwen, TensorRT | 97.2% | 1.32 s | 606 MB |
| Goal | 95% | 3.6 s | 0.5 GB (was 1 GB) |

llama.cpp was accurate but too slow and too big beside the rest of the robot. NVIDIA's TensorRT Edge-LLM, with a trimmed version of the model, passed both.

It passed only after two goals were relaxed. The memory goal fell from 1 GB to 0.5 GB, on the condition that the system kills Qwen first. TensorRT also said yes to 1 of 34 teal-bin frames against a goal of none, and I waived that goal.

Trimming the model's vocabulary and other parts saved about 0.8 GB and changed no precision.

Nine other small models failed to replace it, and so did every model of October 18, 2026 that can draw a box around what it is asked about (a grounding model).

## The small model can judge, and it cannot search

Then we sent every question through Qwen first, in 21 simulated houses, and found its limits.

With every question on Qwen and none on the cloud, cloud calls fell from 765 to 0. Finds also fell, from 2 to 0. Both local tiers are lost on where to go when the target is out of view, so the robot turned in place until time ran out.

We asked Qwen "left, right or forward?" on 40 real photos, and it said "forward" every time. That question is now switched off.

A different split worked. The map-based explorer, which drives to the edges of the unmapped area (frontiers), decides where to look. The tiers decide what the robot is seeing.

Over the same houses, cloud calls fell from 765 to 6 and arrivals at the true target rose from 2 to 16, with no collisions. When we blinded YOLOE and CLIP on purpose, Qwen's own box led the robot to the target in 17 of 21 simulated houses.

On the Jetson, asking Qwen on every photo kept perception within its time budget, 171 milliseconds against 250 at the p90, and left 823 MB free. The simulator judged identity by its own report, not by real photos.

The map-led search is built and off by default until it is measured on the board.

## Some answers exist only in the simulator

The same models serve the robot's second job, a survey, which maps the whole house and names its rooms and objects.

In the simulator, surveys mapped 100 of 100 imported houses. However, only 46 of 90 rooms had at least 95% of their floor named correctly, the bar every room had to meet, so that is recorded as failed.

On the real car, some of this still has no source, because the simulator simply knows each room's name and each object's identity.

- Room names. On the car they come from a cloud question that was built in October 2026 but is switched off by default.
- The object list. It stays empty, because every small model failed the naming test in [Vision-language models: Can a small one on the robot name everything it sees?](../../articles/vision-language-models-qwen-vs-gemma-on-the-jetson/)
- Turn sizes. The angle the robot turns toward a sighting depends on the camera's field of view, which is still unmeasured on the Rover's camera.

## What it led to

With the local tier on the board, one tier was left to choose carefully, the paid one that has the last word. [Vision-language models: Which cloud one should the robot ask when it is unsure?](../../articles/vision-language-models-which-vision-model/) compares the candidates.

Update, December 2026. The real Rover has since run its first searches in a real home. The arrival rule described here never ran once on it. [Lidar: The Rover saw the shoes. Why did it never say "found"?](../../articles/lidar-the-rover-never-said-found/) tells why, and the planned fix.

Update, December 2026. The cloud model in this article was Claude Opus 4.5. On December 17 the live /navigate route moved to Claude Opus 5.5 (`us.anthropic.claude-opus-5-5`), and Opus 4.5 is now the previous model.

The cloud answer of about 3 seconds here is an Opus 4.5 measurement. A /navigate call to Opus 5.5 at low effort took 2.11 seconds at the median and 3.53 seconds at most, over 20 calls from a cloud container to Amazon Bedrock.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Models: YOLOE-11s-seg under PyTorch and CLIP RN50 with OpenAI weights under OpenCLIP, both on the Jetson's GPU. Qwen2.5-VL-3B-Instruct as engine "VE" on TensorRT Edge-LLM v0.9.1: INT4 AWQ weights, an output vocabulary of 17,920 tokens, an FP8 embedding, a 1,024-token KV cache and 128 to 512 image tokens a frame. The cloud is Claude Opus 4.5 on Amazon Bedrock's Converse API.
- The sighting gate: YOLOE's only class is the user's words, at a confidence bar of 0.05, and its own scores are discarded. The 16 largest crops go to CLIP, which takes a softmax over the target and six decoys of cosine similarity times 100. The best crop needs P(target) of 0.8 or more.
- Qwen's yes or no: the score is read from the log-probabilities of the first answer token. A score of 0.5 or more is a yes, 0.1 or less a no, and anything between is undecided. The cloud is asked after 2 undecided answers in one arrival, or at once if the Qwen service is gone.
- Arrival: the target within 3 degrees of straight ahead, and the median lidar return over plus or minus 2 beams at 0.40 m or less, with a spread within 0.10 m, on 2 frames in a row.
- Timing: a Jetson Orin Nano Super at 15 W. YOLOE and CLIP were timed on 60 pinned photos. Qwen's time runs to its deciding token, with the full robot software running.
- Code on GitHub: the [tiered search](https://github.com/eldolor/physical-ai-rover/blob/main/brain/tiered.py), the [YOLOE and CLIP pair](https://github.com/eldolor/physical-ai-rover/blob/main/brain/perceive.py), the [arrival rule](https://github.com/eldolor/physical-ai-rover/blob/main/brain/arrival.py) and the [service that runs Qwen](https://github.com/eldolor/physical-ai-rover/tree/main/service/local_vlm).

</aside>

The records behind these numbers are in the notebook entry, [Model cascade: How the robot's models share the work](../../notebook/model-cascade-perception-on-the-car/).
