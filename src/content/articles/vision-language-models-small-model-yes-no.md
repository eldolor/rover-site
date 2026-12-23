---
title: "Vision-language models: Did a small one on the robot say 'yes, that's it' more carefully than the cloud?"
description: "On 299 recorded frames, a small model on the Jetson was right 97.2% of the times it said yes; the cloud's recorded answers, to a different question, 67.9%. What that does and does not show."
date: 2026-12-09
tldr:
  - "On 299 frames from recorded phone walks, a small model running on the robot's Jetson was right 97.2% of the times it said the target was there. The cloud model's recorded answers on the same frames were right 67.9% of the time."
  - "The contest was uneven. The cloud had answered a different question in September, and all 34 of its wrong yeses were one teal storage bin."
  - "It took a second runtime and a trimmed vocabulary to make the small model fast, and a lower memory floor to fit it beside the rest of the robot. Measured on the Jetson under full load, nine in ten answers then took 1.32 seconds or less."
  - "Since October 26, 2026 the robot asks the small model first and the cloud last. It cannot search for a target out of view, and on the real Rover it is still unmeasured."
---

In October 2026 a search could end "found" only one way. The robot drove up to what it took for the target, then asked a large vision language model in the cloud whether this was really it. A vision language model reads a picture and answers in words, and ours was Claude Opus 4.5.

Every call was paid. With the network down, the robot had no one to ask.

A wrong "yes" at that moment ends the mission "found" beside the wrong object. So I asked whether a small model on the robot's own computer, an NVIDIA Jetson, could answer instead. It would be free and work offline, and it had to be at least as careful as the cloud.

Think of an identity parade. A witness who says "I am not sure" when unsure is worth more than one who confidently picks someone every time.

On the frames we had, the small model was the more careful witness. On 299 frames (single camera pictures) from recorded phone walks, it ran on the Jetson and was right 97.2% of the times it said yes; the cloud's recorded answers were right 67.9% of the time. The cloud had answered a different question, so that gap needs care.

Making the small model fast enough, and small enough to share the Jetson, took two attempts. It still cannot search.

https://youtu.be/w8MGTV4HBZc

## A wrong yes costs more than a miss

Arrival takes two answers. First the robot's own fast check must see the target straight ahead while the lidar (a spinning laser that measures distance) reads 0.40 meters or less, on two frames in a row. Then a model is asked whether this is the target, and only a clear yes ends the search as found.

What counts in that second answer is precision. Precision is the share of a model's yeses that are right. A miss costs a little time, and a wrong yes ends the search in failure while reporting success.

The cloud had already done that on a recorded walk. Looking for a blue bottle, it claimed the bottle on 44 frames, and 34 of them showed a teal storage bin.

## On 299 recorded frames, the small model's yeses were far more careful

The test used 299 frames from four phone walks recorded on September 7, 2026. In a walk, a person pushes a phone on a low wheeled rig through a room, looking for a named object. Each frame is labeled for whether the target is in view, and 74 were.

The cloud's answers were the ones Opus 4.5 gave during those walks, to the robot's navigation question. That question asks, among other things, whether the target is visible. Nobody asked the cloud again as an arrival check.

The small model was asked to draw a box around the target if it was there (visual grounding), and a box counted as yes. The model scores how sure it is that it found the target, and 0.5 or more counted as yes. It was Qwen2.5-VL-3B, with about three billion parameters (the adjustable numbers a model learns).

Its full 16-bit weights take 7.51 GB, on a board with 7.6 GB of memory in all. A 4-bit version (Q4_K_M), its numbers stored more coarsely to take less room, loaded and ran on the Jetson.

The goal, written before the test, was precision of at least 95% and no lower than the cloud's. The table gives each answerer's precision, with the yeses behind it, and how many of the 74 targets in view it found (recall). The cloud row is from the recorded walks; both small-model rows were measured on the Jetson, and the trimmed version comes in the next section.

| Answerer | Right when yes | Found, of 74 |
|---|---:|---:|
| Cloud, as recorded | 67.9% (72 of 106) | 72 |
| Small, first try | 97.1% (66 of 68) | 66 |
| Small, trimmed | 97.2% (70 of 72) | 70 |

Both versions of the small model met the goal. The cloud found a few more of the targets that were there, but it said yes 106 times to be right 72 times.

The comparison favors the small model. All 34 of the cloud's wrong yeses were the teal bin on one walk, and that set of frames is defined by the cloud's own answers. The first small model said yes on none of those 34 frames, and the trimmed one on one.

The only fair re-ask of a cloud model came in October 2026. GPT-6 Astra got the same navigation question on the same 299 frames. It did worse, right 56.1% of the times it said yes.

## A new runtime fixed the speed, and a smaller vocabulary got memory to 606 MB

Right answers were half the job. The answer also had to come fast, and the model had to share the Jetson's memory with everything else the robot runs.

Our first runtime (the program that runs the model), llama.cpp, missed both goals. With the whole robot software running beside it, nine in ten answers took 3.64 seconds or less (the p90), against a goal of 3.6. Free memory fell as low as 296 MB, against a floor of 1 GB.

NVIDIA's TensorRT Edge-LLM, a program that prepares a model to run fast on NVIDIA's chips, fixed the speed, with the model's language half at 4-bit (INT4 AWQ). Under the same load, nine in ten answers took 1.40 seconds or less. However, free memory got worse, down to 191 MB.

So we trimmed the model. The biggest trim was to its vocabulary, the list of word pieces it can write, cut from 151,936 to 17,920 (a smaller output layer). A second trim stored its table of word meanings (the input embedding) more coarsely, in FP8, and together the two saved about 0.8 GB.

Under the full robot load, nine in ten answers then took 1.32 seconds or less. Free memory bottomed at 606 MB.

That passed only after I approved lowering the floor from 1 GB to 0.5 GB, on one condition. If memory runs out, the system kills the small model first, and its questions go to the cloud. The margin is thin, 106 MB above the floor at the lowest point.

The trimmed model kept its precision at 97.2% and found 70 of the 74 targets in view. It also kept one yes on a teal-bin frame, which scored 0.569 against the 0.5 line in the first TensorRT build.

I waived that bar. One yes on one look-alike frame did not worry me.

## The robot asks the small model first and the cloud last

Since October 26, 2026 the small model has been on by default on the Jetson, as I asked. The order at arrival is strict. The fast on-board check goes first, then the small model, then the cloud.

- The small model says yes. The search ends found with no cloud call, so this works with the network down.
- It says a clear no. The robot refuses that spot, as it would on a cloud no.
- It cannot decide. The robot asks again on the next frame.
- Two undecided answers, or no small model running. Only then is the cloud asked. If the cloud is out of reach too, the search ends "arrived, unconfirmed", never "found".

There is one exception. If only the small model ever saw the target, so its own box led the robot there, the cloud confirms once. That way one model never confirms its own mistake.

We then ran it in the simulator, a house made of software that answers the robot's sensors as a real house would. On the Jetson, with the cloud cut off, five searches reached an arrival. Three ended found on the small model's yes, and it said no at the other two.

Those two noes are hard to read.

The simulator draws the target as a flat orange rectangle with a caption. The cloud can read the caption, and the small model judges the shape.

On 12 such pictures the small model said yes to 6, so the real phone frames remain the fair test of identity.

## It confirms well, and it cannot search

The result has limits, and two of them are large.

- Whole walks, not arrivals. The 299 frames are every labeled frame of four walks, near and far. At a real arrival the target is centered and close, which should help, and that is still unmeasured.
- No search. In 21 simulated searches with every question sent to the small model, it made no cloud calls and found nothing; with the cloud steering, the same 21 houses gave 2 finds. Asked "left, right or forward?" on 40 frames from recorded walks, it said "forward" every time.
- Still the best we found. We tried other small models against it, then the models from an October 2026 web search that can draw a box around what it is asked about, bar one that could not be run. None replaced it.
- The real Rover. It has run autonomous surveys and missions in a real home since November 26, 2026. However, the arrival check is still unmeasured on it, and no search on it has yet ended in a find.

## What it led to

The small model took the first word on identity, and Opus 4.5 stayed as the last resort. The whole design is in [Model cascade: How the robot's models share the work](../../articles/model-cascade-perception-on-the-car/), and the cloud's part in [Model cascade: Why does our robot ask the cloud only some of the time?](../../articles/model-cascade-ask-the-cloud-sometimes/).

In December 2026 a new question came up. At the full size of the Rover's camera frames, the small model missed its time and memory goals on the Jetson.

Sending it a smaller copy of each frame, tried on December 5, still missed the 1.5-second goal on one test and the memory goal on another, and the setting stays off. The question is open.

Update, December 2026. The real Rover has since run its first searches in a real home. Its arrival rule never ran once, so the small model was never asked. [Lidar: The Rover saw the shoes. Why did it never say "found"?](../../articles/lidar-the-rover-never-said-found/) tells why, and the planned fix.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Model: Qwen2.5-VL-3B-Instruct. The first try ran under llama.cpp with Q4_K_M weights and a Q8_0 vision projector, on the Jetson's GPU at 15 W.
- What ships: TensorRT Edge-LLM v0.9.1 on JetPack 6.2.1. The language model is INT4 AWQ, the vision encoder FP16, the output vocabulary cut to 17,920 tokens, the input embedding in FP8, and a KV cache length of 1,024.
- The yes rule: the score is the probability, read from the model's token log-probabilities, that it opens a box rather than an empty list. A score of 0.5 or more is a yes. Precision is right yeses over all yeses; recall is targets found over the 74 in view.
- Timing: each p90 is the time from sending the frame to the deciding token, per call, image encoding included, with the full robot software running beside the model.
- Records and code on GitHub: the [first test](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/identity-348), the [runtime comparison](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/identity-378) and the [service that runs the model](https://github.com/eldolor/physical-ai-rover/tree/main/service/local_vlm).

</aside>

The records behind these numbers are in the notebook entry, [Vision-language models: Did a small one on the robot say 'yes, that's it' more carefully than the cloud?](../../notebook/vision-language-models-small-model-yes-no/).
