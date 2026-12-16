---
title: "How the robot's models share the work"
description: "A cheap check on every photo, a small model on the robot when that is unsure, and a paid cloud model as the last resort: who answers what, and what is still switched off."
date: 2026-12-02
tldr:
  - "By December 2026 the robot split its seeing into tiers: a free check on every photo, a small model on the robot when that check is unsure, and a paid cloud model as the last resort, with the lidar alone judging distance."
  - "On the Jetson, the robot's computer, the free check takes 61 milliseconds per photo at the median, against a cloud answer of about 3 seconds."
  - "On 299 frames from recorded phone walks, the small model was right 97.2% of the times it said yes, against 67.9% for the cloud, and on the Jetson nine in ten of its answers took 1.32 seconds or less."
  - "The small model cannot search on its own, and much of the rest is measured only in the simulator: surveys mapped 100 of 100 imported houses, but only 46 of 90 rooms were named well enough, a missed goal."
---

By December 2026 the robot's brain used four models and a laser to look for things. Ask it to find your red backpack, and it keeps asking three things over and over. Is the target in this picture? Which way is it? Is that really it?

No single AI model answers all three well, fast and cheaply on every picture. A big cloud model is clever. However, it is slow and paid for per call. A small model on the robot is free and less sure. Every camera model is also untrustworthy on how far away something is.

So the robot splits the work into tiers. Think of a shop where a junior assistant handles most questions, a senior colleague handles the tricky ones, and the expensive specialist is phoned only when both are stuck.

Every picture gets a cheap check on the robot. A small local model is asked when that check is unsure. The cloud is the last resort. A separate sensor, the lidar (a spinning laser that measures distance), decides how close things are and whether a move is safe.

That design is built, and much of it is measured on the robot's computer, an NVIDIA Jetson. Some of it is switched off until it is measured on the board. Some results come only from the simulator or from recorded phone walks, where a person pushes a phone through the rooms. This article says which is which.

## The robot takes one photo at a time

The first tier runs on every photo, so it sets the robot's pace. The robot works from still photos, in a loop. It takes one photo, looks at it, decides, makes one short move, then takes the next.

That tier is two models working as a pair, both free and both on the Jetson.

1. YOLOE, the spotter. Given your words ("red backpack"), it scans the whole photo once and draws boxes around anything that might match (an open-vocabulary detector). Its bar for a candidate is very low on purpose, so it rarely misses one.
2. CLIP, the judge. It looks at each boxed crop and scores how well it matches your words, against six decoys such as "a wall", "a floor" and "a piece of furniture". The decoys give a crop of plain wall a better match than your words. A crop counts as a sighting only when your words win with 80% or more.

Each photo ends in one of three states. Detected comes with a direction to turn. Absent means the photo was fine and the target is missing from it.

Unavailable means there was no usable photo. The last two are kept apart everywhere, because a dead camera must never look like an empty room.

On the Jetson's graphics chip this pair takes 61 milliseconds per photo at the median. Nine photos in ten take 110 milliseconds or less (the p90), and 138 with the whole robot stack running beside it, against a budget of 250. The whole loop, including a short move, takes about a quarter to half a second per photo.

## The cloud is asked only when something has changed

The third tier is a large vision language model in the cloud, a model that reads a picture and answers questions about it in words. When this was written it was Claude Opus 4.5, reached through Amazon Bedrock.

It understands rooms, doorways and objects, so it can also suggest where to look next. However, in a September 2026 test on recorded frames, one answer took about 3 seconds at the median and cost about a cent.

Asking it about every photo would fail. A 20-minute search is over a thousand photos, so cost adds up fast. In 3 seconds the robot can travel about a meter, so a cloud answer is always late.

The cloud also guesses when unsure. On one recorded walk it said "blue bottle" on 44 frames, and 34 of them were a teal storage bin in another room. YOLOE and CLIP rejected all 34. So the cheap tier also checks the expensive one.

The cloud is asked only on a trigger:

- at the start of a mission (1 call);
- when YOLOE and CLIP first see the target two photos in a row;
- after six photos without the target;
- when its last advice is eight photos old.

Only one question is ever in flight. The robot keeps driving while it waits, and when the answer lands, the suggested direction becomes a standing hint.

Until September 12, 2026 the robot stood still and waited. We switched after replaying all eight labeled walks. Driving on gave 14 of 15 target sightings a cloud look instead of 12, with fewer calls, 94 against 100.

To choose a move, the robot follows a simple order. If it sees the target, it turns toward it. If not, it follows the cloud's last hint. If there is no hint, it pivots 45 degrees on the spot and looks again.

The safety layer in the robot server sits after all three and can refuse any move. The cloud never steers the wheels directly. It only shapes where the robot looks next.

## Arriving takes two yes answers from two kinds of sensor

A robot that drives up to the wrong bag has found nothing. So arriving takes two separate yes answers.

First, YOLOE and CLIP must see the target straight ahead, and the lidar must read 0.40 meters or less in that direction, on two photos in a row. Then an identity check looks at that photo, and only a clear "yes" ends the mission as found.

If the identity check is out of reach, the robot is parked at the target and the mission ends "arrived, unconfirmed", never "found". If it says no, the robot stops trusting that spot and keeps searching.

## A small model on the robot can answer first

The middle tier is the newest. It is Qwen2.5-VL-3B, a small vision language model that runs on the Jetson itself, with no network and no cost per question.

With it switched on, the arrival check asks Qwen first, and asks the cloud only when Qwen cannot decide or is down. It has been on by default on the Jetson since October 26, 2026. On the laptop and in the simulator it stays off unless set.

On the hardest question, "is this really the target?", Qwen turned out to be more trustworthy than the cloud. On the same 299 frames from recorded phone walks, it was right 97.2% of the times it said yes (its precision), against 67.9% for the cloud. The cloud's answers on those frames were recorded in September for a different question, so the contest was uneven, as [Did a small model on the robot say 'yes, that's it' more carefully than the cloud?](../../notebook/small-model-yes-no/) explains.

In the table, the timings and memory are from the Jetson with the whole robot stack running. Time is the p90 to Qwen's yes or no. Qwen was run by two different programs, llama.cpp and TensorRT. Free memory is the lowest the Jetson reached, and the goals were written before the test.

| Answered by | Precision | Time, p90 | Free memory |
|---|---:|---:|---:|
| Cloud | 67.9% | about 3 s | n/a |
| Qwen, llama.cpp | 97.1% | 3.64 s | 296 MB |
| Qwen, TensorRT | 97.2% | 1.32 s | 606 MB |
| Goal | 95% | 3.6 s | 0.5 GB |

The first program we used to run Qwen, llama.cpp, was accurate but too slow and too big beside the rest of the robot. NVIDIA's TensorRT Edge-LLM, with a trimmed version of the model, passed both. The memory goal had been 1 GB, and it moved to 0.5 GB on the condition that the system kills Qwen first when memory runs out.

One trim was simple. The model's vocabulary of about 150,000 word pieces was cut to 17,920, the ones it actually uses. Another stored its weights in 4 bits (INT4 AWQ). The trims saved about 0.8 GB and changed no precision.

Qwen runs in its own process. A missing Qwen simply hands its questions to the cloud.

We tried nine other small models against it, then every model of October 18, 2026 that can draw a box around what it is asked about (a grounding model). It kept its place.

## The small model can judge, and it cannot search

Then we sent every question through Qwen first, and found its limits. These results are from 21 houses in the simulator.

With every question on Qwen and none on the cloud, cloud calls fell from 765 to 0. Successful finds also fell, from 2 to 0. Both local tiers are lost on where to go when the target is out of view, so the robot turned in place until time ran out.

We asked Qwen "left, right or forward?" on 40 real photos, and it said "forward" every time. That question is now switched off.

A different split worked. The map-based explorer, which drives to the edges of the unmapped area (frontiers), decides where to look. The tiers decide what the robot is seeing.

Over the same 21 simulated houses, cloud calls fell from 765 to 6 and arrivals at the true target rose from 2 to 16, with no collisions. When we blinded YOLOE and CLIP on purpose, Qwen's own box led the robot to the target in 17 of 21 simulated houses.

On the Jetson, asking Qwen on every photo kept perception within its time budget, 171 milliseconds against 250 at the p90, and left 823 MB free. The simulator judged identity by its own report, not by real photos.

The map-led search is built and switched off by default, until it is measured on the board.

## Some answers exist only in the simulator

The same models serve the robot's second job, a survey. It maps the whole house and names rooms and objects.

In the simulator, surveys mapped 100 of 100 imported houses. However, only 46 of 90 rooms had at least 95% of their floor named correctly, the bar every room had to meet, so that is recorded as failed.

On the real car, some of this still has no source. The simulator simply knows each room's name and each object's identity. A real camera has to work them out.

- Room names. On the car they come from a cloud question that was built in October 2026 but is switched off by default.
- The object list. It stays empty, because every small model failed the naming test in [Can a small model on the robot name everything it sees?](../../notebook/qwen-vs-gemma-on-the-jetson/)
- Turn sizes. The angle the robot turns toward a sighting depends on the camera's field of view, which is still unmeasured on the Rover's camera.

## What it led to

The local tier was measured on the board and has been on there by default since October 26, 2026. That left one tier to choose carefully, the one that costs money and still has the last word when the others cannot decide. [Which cloud model should the robot ask when it is unsure?](../../notebook/which-vision-model/) compares the candidates.

Update, December 2026. The real Rover has since run its first searches in a real home. The arrival rule described here never ran once on it. [The Rover saw the shoes. Why did it never say "found"?](../../notebook/the-rover-never-said-found/) tells why, and the planned fix.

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

The records behind these numbers are in the notebook entry, [How the robot's models share the work](../../notebook/perception-on-the-car/).
