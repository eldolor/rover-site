---
title: "Object detection: The best model for finding things would not fit on the cheap chip"
description: "We scored eleven vision models on 610 real photos taken from floor height. The best searcher could not run on the cheap accelerator we planned to buy, and that changed the robot's computer."
date: 2026-09-09
tldr:
  - "In September 2026, before we had a robot, we scored eleven vision setups on 610 photos from eight recorded phone walks at floor height, with the target visible in 159."
  - "OWLv2 caught 82% of real sightings at three false alarms, against 58% for the detector we had, in about a ninth of the time on a rented GPU."
  - "OWLv2 failed to compile for the Hailo-8L, the cheap accelerator chip the plan was built around, so the project moved from a Raspberry Pi to an NVIDIA Jetson."
  - "Accuracy was scored on recorded photos and timings came from a laptop or a rented GPU. Every Jetson figure in this test was a projection."
---

In September 2026, before we had bought a robot, we asked the obvious first question. A robot that searches a house for one object has to recognize that object in its own camera, frame after frame. Which small computer, and which AI model, can do that well enough?

Think of looking for your keys while walking through the house. You must recognize them across a room, at a glance, without stopping.

Sending every camera frame to a large AI model in the cloud is too slow to steer by and too costly to run all the time. And, as this test showed, the cloud model can be confidently wrong in a way that only a second, independent pair of eyes on board can catch.

Of the eleven setups we tried, a model called OWLv2 was the best at spotting the target, by a wide margin. However, it failed to run on the cheap accelerator chip the plan had been built around. That one result moved the project from a Raspberry Pi to an NVIDIA Jetson.

None of this ran on a robot. Accuracy was scored on recorded photographs, and speeds came from a laptop or a rented cloud computer, as each part below says.

## The robot was driving past what it was looking for

A camera on this robot has three jobs. It must avoid hitting things, steer toward the target, and find the target in the first place. The first two worked, and the third failed.

The detector we had at the time worked in two steps. A standard detector, trained on 80 everyday categories (COCO), drew boxes around likely objects. Then CLIP, a model that scores how well a picture matches a phrase such as "blue shoes", checked each box.

Close up, it caught 86% of sightings. At a distance, 6%. On the one walk recorded as a genuine search, it found the target in 1 of the 23 frames where the target was in view.

With the on-board search silent, the robot fell back to asking the cloud on a timer, and could drive past its target indefinitely.

We had three measured reasons to ask the cloud only some of the time.

* Cost. A five-minute walk is hundreds of frames. With calls only on triggers, a measured mission spent 4 paid calls over 18 steps.
* Speed. A cloud round trip took about 3.5 seconds. At 0.3 meters a second, the robot covers a meter in that time, so the cloud can suggest a goal but cannot steer.
* Being right. On one walk, a rack of storage bins convinced the cloud model it had found the target. Only 23% of its 44 claims there were correct, and the on-board check rejected all 34 bin frames.

That last point turned on-board vision from a way to save money into a requirement. The question became whether a small model could search for any named object, and what computer it would need.

## Real photos, taken from where the robot's eye will be

A detector has to see real pixels, so this is one test the simulator could not do. We pushed a phone on a wheeled rig across a real floor, 10 to 13 cm up. Then we labeled every frame by hand, target visible or not.

The targets were a red backpack, a blue bottle, blue shoes and a woven laundry basket. Two of those are everyday categories a standard detector already knows. Two deliberately are not.

An earlier set of 39 walks was deleted on purpose. The pictures showed the camera at standing height, looking down at furniture, a view a floor robot never gets.

Each of our three scoring rules came from a number we had believed and then had to take back.

* Ask the model to point instead of saying yes. One model gave 0.884 odds that a basket was in a frame, then refused to draw a box around it. A yes can be a guess from context, while a box is a claim about where, and cannot be bluffed.
* Compare models at the same number of false alarms. Recall is the share of real sightings a model catches. Any model can raise it by flagging more frames, so we compared recall at a fixed number of false positives (frames flagged where the target is not there).
* When a model keeps disagreeing with the labels, check the labels. A model flagged five frames in a row that we had marked empty, and when we opened them, the basket was plainly visible through a doorway. Fixing the labels moved the old detector's distant score down, from 6% to 4%.

## One small model stood out, and a counting mistake hid by how much

We tested two kinds of model. Open-vocabulary detectors take the target's name in words and draw boxes for it. General vision-language models, which read an image and answer in text, can also be asked to point.

Our first report scored only four of the eight labeled walks, and said OWLv2 caught 96%. On September 11 we re-ran every model on all eight walks, 610 frames with the target visible in 159. Every headline moved.

The table gives each setup's recall at zero and three false alarms, and its milliseconds per frame on a rented cloud GPU. The times compare the models; the Jetson ran none of them. Half precision (fp16) stores each of the model's numbers in half the usual space.

| Setup | 0 false alarms | 3 false alarms | ms |
|---|---:|---:|---:|
| OWLv2-large | 8% | 86% | 717 |
| OWLv2-base, half | 12% | 82% | 111 |
| Qwen2.5-VL-3B | 42% | 79% | 725 |
| InternVL3-2B | 3% | 75% | 625 |
| Our old detector | 8% | 58% | 1,210 |
| Grounding DINO | 50% | 55% | 226 |
| YOLO-World | 47% | 53% | 16 |

OWLv2 fell from 96% to 82%. Our old detector fell further, from 85% to 58%. So OWLv2's lead widened from 11 points to 24, at about a ninth of the time.

Grounding DINO was the best when no false alarm at all was allowed, which makes it a good second opinion.

On the walk with the storage bins, OWLv2 found all 10 real sightings and drew no box on any bin. Real sightings scored 0.73 to 0.76, and the bins topped out at 0.035. The cloud model, on the same frames, found all 10 too, but with 23% precision (the share of its claims that were right).

## OWLv2 failed on the cheap chip

The plan then was a Raspberry Pi 5 with a Hailo-8L, a small accelerator chip that runs vision models very fast once they have been compiled into its own format. The chip's maker said models like OWLv2, built on a design called a transformer, would not fit.

We tested that instead of taking it on trust. Only the image half of OWLv2 (the image tower) had to run on the chip. The text half runs once per target on the main processor.

We checked that the split gave the same answers as the whole model. Then we rented a computer to run Hailo's compiler. It took 3.1 hours and, in September 2026, cost $3.20.

The first three attempts all failed on one layer, the step that cuts the image into small patches (the patch embedding). We rewrote that step by hand into an exact equivalent, and that error went away.

Behind it was the real wall. There were 73 layer-normalization steps and 38 softmax steps, every place where the transformer combines numbers across a whole row. The compiler could not place any of them on the chip.

That is a limit of the chip's design, separate from size, so no smaller image or setting would help.

The search recall below comes from the recorded photos. On the Pi, only the detector we had could run, and it found 4% on the hardest walk; OWLv2 found 74% to 100% on each walk. The Jetson column is what we expected, since none of it had run on a Jetson.

| | Pi 5 + Hailo-8L | Jetson (expected) |
|---|---|---|
| Steering detector | compiles, runs | runs |
| OWLv2 search | does not fit | runs |
| Search recall | 4% | 74-100% |
| Result | can drive past the target | memory left for mapping |

The difference is one link, a model that can say "the target might be here" and so decide when to ask the cloud.

## A bigger board brings its own problems

The Jetson is a small NVIDIA computer with a graphics processor (GPU) built in. Earlier plans had it running a vision-language model with billions of parameters (the numbers a model learns in training), too big to share its 8 GB of memory with the mapping and route-planning software.

OWLv2 has about 150 million parameters, so that worry went away. New ones arrived.

OWLv2 took 2.1 seconds a frame on a laptop. At 0.3 meters a second, that is 63 cm of travel between looks, far too slow to steer by. So a fast detector, YOLO, keeps the steering job, 15 to 30 times a second.

On the Jetson both models must then share one GPU, and one OWLv2 look lasts as long as 63 steering frames.

A rented GPU run filled in more. Half precision cost no accuracy and ran 1.8 times faster.

A projection for the Jetson, worked out from the rented-GPU measurements, moved from 51 ms to 124 ms a frame once we measured its parts instead of assuming them. For a large photo, resizing cost more than detecting, 229 ms against 36 ms.

The 124 ms assumed an 8-bit version of OWLv2 (INT8). Measured on September 12, 2026, that version's recall at three false alarms fell from 82% to 7%.

So the 124 ms was withdrawn, and the half-precision projection, 205 ms a frame, replaced it. All these Jetson figures were projections. None ran on a board.

For comparison, the on-board check the project went on to use, a faster detector called YOLOE plus CLIP, measured 61 ms a frame at the median in a later test on the Jetson at 15 watts, in October 2026. Nine frames in ten took 110 ms or less (the p90).

## What it led to

The recommendation was a Jetson Orin Nano, sized for a small search model instead of a large language model. It left open how two models share one GPU.

One road was still worth a last look before the money was spent, a newer Hailo chip with its own memory. The next entry, [Edge AI: The road not taken, a Raspberry Pi with a Hailo chip](../../articles/edge-ai-hailo-10h-pricing-notes/), prices it. That road, and the whole Hailo path, was closed on September 19, 2026.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Corpus: 8 hand-adjudicated walks, 610 frames, the target visible in 159, from a phone on a wheeled rig 10-13 cm off the floor. Scored in PyTorch against per-frame labels, never against the robot's own claims.
- Models: OWLv2 (ViT-B/16 base in fp16, and large), Qwen2.5-VL-3B, InternVL3-2B, Grounding DINO, YOLO-World, LLMDet and OmDet-Turbo, against the detector in use, YOLO11s plus a floor mask plus CLIP.
- Metrics: recall read at a matched false-positive budget (0, 3 and 16). The vision-language models were scored on whether they localize, read at the token where the model commits to a box; a model whose scores saturate is reported as not separable.
- The compile: Hailo Dataflow Compiler 3.34.0, `hw_arch=hailo8l`, on a rented CPU host. The text tower stays on the CPU and five per-patch tensors are joined on the host; the split matched the unmodified model to a max score difference of 1.4e-05. The 16×16 patch convolution was factored into two 4×4 convolutions.
- The re-run: two A10G GPU instances. fp16 gave identical true positives at every budget.
- Records and code on GitHub: the [compile attempt and its reports](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/hailo/README.md) and the [scorer](https://github.com/eldolor/physical-ai-rover/blob/main/control/perception_eval.py).

</aside>

The records behind these numbers are in the notebook entry, [Object detection: The best model for finding things would not fit on the cheap chip](../../notebook/object-detection-edge-perception-bench/).
