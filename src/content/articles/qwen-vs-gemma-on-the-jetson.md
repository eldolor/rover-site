---
title: "Can a small model on the robot name everything it sees?"
description: "Three small vision models tried to name every object the robot passes. One fits on the Jetson beside the running robot; none names well enough yet."
date: 2026-10-10
tldr:
  - "In October 2026 I tested three small vision models for one job, naming every object the robot passes so it can remember where things were."
  - "Graded by a cloud model on frames from 28 recorded phone walks, the best got 64.1% of its names right, against a 75% bar written beforehand."
  - "Only Gemma 4 E2B fit in the memory the Jetson can spare beside the running robot, at 2.67 GB against a 3.25 GB budget, and it named the worst of the three."
  - "In a separate test on the Jetson, the detector the robot already carries kept the job of finding one named thing, because it raised no false alarms over 685 frames where Gemma 4 E2B raised 72."
---

In October 2026 the robot could search a house for one thing. While it searched, it drove past dozens of others. A shoe by the door, a basket in the corner, a backpack under a table.

It forgot all of them. If it could remember what it passed, and where, the next search could start where your keys were last seen. You could also ask it afterward what it saw.

Think of someone sent upstairs to fetch a coat. On the way they pass an umbrella and a gym bag. Ask them a minute later where the umbrella was and they can tell you, though nobody asked them to look for it.

That memory needs a model on the robot that can look at a picture and name every object in it. It has to do that quickly, without crowding out the rest of the robot's software on a small computer, an NVIDIA Jetson. We tested three small vision models for the job, and measured the one most likely to fit on the Jetson while the robot's whole software ran beside it in simulation.

One model fits. However, all of them name too poorly yet. The best of the three got about 64% of its names right, against a bar of 75% we set beforehand.

The names were graded on frames from recorded phone walks. Memory and speed were measured on the Jetson. For finding one named thing, the detector the robot already carries is the better tool.

## Remembering everything means naming everything

The memory we wanted, which we call the object inventory, already works in the simulator, because the simulator knows what every object is. A real camera has to work it out. On the car, as of October 2026, the detector looks only for the target you asked for, so the inventory holds nothing else.

The job is narrow. For each object in a frame, the model must say what it is ("sneaker") and draw a box around it in the picture. Distance is someone else's job.

The robot's lidar (a spinning laser that measures distance) does that. The box's left-to-right position gives a direction, and the lidar reads how far away something is in that direction. So the box only has to point the right way, and the name has to be right, because a wrong name puts the wrong thing in the memory.

There is also a hard limit. The Jetson has 8 GB of memory, shared by everything. With the robot's whole software stack running, about 4.25 GB is free, and we allowed a naming model 3.25 GB of it.

The test pictures came from recorded walks, with a phone on a small wheeled rig about 10 cm off the floor, pushed through rooms. A strong cloud model, Claude Opus 5.5, acted as the judge. It looked at each box with its name drawn on the photo and marked it right or wrong, on 300 frames from 28 walks.

## Cheap tools named the wrong things

We tried the cheapest options first, tools the robot already had, on a laptop.

The detector the robot carries, YOLOE, can name 4,585 kinds of thing on its own. From a camera 10 cm off the floor it called drawers "underdrawers" and a sneaker a "toy car". It got 29.7% of its names right.

We then restricted it to the 11 names it reliably gets right (shoe, drawer, carpet, cabinet and a few more). That pushed it to 90.5%, but it kept only about one correct object in five. That option still waits for my own check of 150 frames.

CLIP, the model the robot uses to confirm its target, did as badly. When it agreed with the detector's name, the name was right only 55% of the time. Left to choose names itself, it was right 12% of the time.

So we moved to small vision language models. These are language models that also take pictures, and they can list every object in a scene and say where each one is. An earlier one, Qwen2.5-VL-3B, scored 58.9% but needed 7.5 GB, far over budget.

## Three small models, and only one fits

Three newer, smaller ones came next, Qwen3.5-4B, from Alibaba, and two sizes of Google's Gemma 4, called E2B and E4B.

To make Qwen fit, we stored its numbers at 3 bits each instead of 16 (quantization), which saves memory and can cost accuracy. That left 2.24 GB of weights plus 0.67 GB for the part that reads images, 2.91 GB of files.

Gemma has a trick of its own. Much of its size is lookup tables, one per layer (per-layer embeddings). Google's own runtime (the program that runs the model), LiteRT-LM, leaves those tables on the disk and reads only the rows it needs.

The public record said Google's runtime crashed on the Jetson's graphics chip when given images. On our board it ran.

We then measured memory with the whole robot stack running on the Jetson, the simulator driving it around a house, and the naming model started on the same board.

In the table below, names right is the share of boxes the judge marked right. Qwen named its frames on a laptop and the two Gemmas on the Jetson. Memory and the median seconds a frame were measured on the Jetson with the robot running beside the model.

| | Qwen 3-bit | Gemma E2B | Gemma E4B |
|---|---|---|---|
| Names right, first prompt | 64.1% | 41.0% | not graded |
| Names right, clean prompt (pilot) | not run | 60.0% | 63.5% |
| Memory, GB (budget 3.25) | not measured | 2.67 | 4.07 |
| Seconds a frame | not measured | 9.3 | 15.5 |

Gemma E2B fits with room to spare. Naming did not disturb the simulated robot running beside it on the Jetson, with no late wheel-control ticks and all 48 navigation goals reached. However, it names the worst.

Gemma E4B names better and finds the most objects. With it loaded, the board fell to 474 MB free, under our floor of 1 GB. Qwen fits on paper only, at 2.91 GB of files, and it fell short of the bar too.

## The prompt was putting words in their mouths

My first impression came from eight frames, looked at by eye, and on those Gemma seemed best. Those eight ran on a laptop under llama.cpp, where Gemma's boxes sat below the objects. Under Google's runtime they did not.

The full grading said otherwise about the names. On 625 boxes, Gemma E2B was right 41% of the time, well below Qwen's 64%. Eight frames are too few to show how often a model makes a given mistake.

Part of the gap was our own question. The prompt gave example names, such as "office chair" and "sneaker", and the models copied them (prompt priming). Gemma E2B called things "office chair" 73 times and was right 4 times.

Even Qwen boxed a chair leg as an "office chair".

So we took every object word out of the prompt. Labels copied from the prompt fell from 47% to 2%, and on the same 29 frames Gemma E2B rose from 42.7% to 54.4% right. On a 40-frame pilot with the cleaner prompt, E2B reached 60.0% and E4B 63.5%.

I had written a stopping rule before grading. We would go on to the full 300 frames only if the pilot showed the true score could plausibly reach 75% (its 95% upper bound). Both models' best plausible scores fell short, at 68.7% and 70.8%, so we stopped there.

The mistakes that remained were many, small and scattered, with no single copied word behind them.

## For finding one thing, the robot's detector still wins

Naming everything is the inventory's job. The search has a narrower one, finding the one object you asked for. On the robot, YOLOE proposes regions and CLIP checks each against your words.

We ran both on the Jetson's graphics chip over six recorded walks, 685 frames, each marked by a person as "target visible" or not. The target was in 313 of them.

In the table, found is the share of those 313 frames where each said yes. A false alarm is a yes on a frame without the target.

| On the Jetson | Found | False alarms | Per frame |
|---|---|---|---|
| YOLOE + CLIP | 80.8% | 0 | 69 ms |
| Gemma E2B | 98.4% | 72 | about 5 s |

Gemma finds almost everything, but says yes too readily. Forty-five of its false alarms were one teal storage bin that it kept calling the "blue bottle". The same bin had fooled the cloud model.

I had set a rule beforehand. Gemma had to find at least 10 points more target frames at the same number of false alarms. Gemma missed it, and YOLOE and CLIP stay.

## Remember what things look like, and skip the names

The inventory exists to answer one question. Where did I last see X? Names are optional for that.

So we tried storing each object the detector boxes as CLIP's numerical fingerprint of its picture (an embedding, 4 KB each). Later, your words are compared against every stored fingerprint, and the search starts at the best match. This test ran on a laptop.

Finding the right object worked well. The best match showed the target for all 6 targets on the six walks, and for all 5 on 15 walks the method had never seen. A lookup took 7 to 10 milliseconds on the six walks.

Frame by frame it fell short. A memory is made before anyone asks, so it holds only what YOLOE boxes without a target in mind.

On the unseen walks the memory caught 64% of target frames, against 78% for a live search that already knew what to look for, both on the laptop. My rule needed both halves to pass, so we built nothing. Accepting the lookup alone would mean choosing the test after seeing the result.

## What it led to

Every small model on the robot still names objects too poorly. So, as of October 2026, the robot's on-board detector looks only for the target, and its inventory of real camera frames can name nothing else. We recorded that as a failure.

The work settled two things the robot still relies on. The cheap detector stays in charge of spotting the target. Any model we add is measured beside the whole running robot.

That raised the next question, answered in the next entry, [How the robot's models share the work](../../notebook/perception-on-the-car/). With a fast cheap check, a slower local model and a paid cloud model, who gets asked what, and when?

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Models: Qwen3.5-4B at 3 bits under llama.cpp; Gemma 4 E2B and E4B, the general `.litertlm` builds, under LiteRT-LM 0.18 on the Jetson's GPU. Boxes come on a 0 to 1000 scale, `[x1, y1, x2, y2]` from Qwen and `[y1, x1, y2, x2]` from Gemma.
- Names right: the share of boxes that Claude Opus 5.5, shown each box and its name drawn on the photo, marked right. The bar was 75% on the 300 tuning frames; the pilot went on only if its 95% upper bound reached 75%.
- Memory: the whole stack in simulation on the Jetson Orin Nano at 15 W (robot server, brain, the ROS container with SLAM and nav2 driving goals, the detector at 4 frames a second), then the namer for 12 minutes. Resident is the larger of the drop in available memory and the namer's peak resident size, with a 1 GB floor.
- Search test: YOLOE-11s-seg crops scored by CLIP RN50 at the shipped gate of 0.8, against Gemma 4 E2B, on 685 human-labeled frames from six walks.
- Lookup: one CLIP RN50 embedding of 1,024 floats per stored crop, ranked by the match to the words.
- Records on GitHub: the [memory measurement script](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/inventory-346/mem346.sh).

</aside>

The records behind these numbers are in the notebook entry, [Can a small model on the robot name everything it sees?](../../notebook/qwen-vs-gemma-on-the-jetson/).
