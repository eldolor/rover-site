---
title: "Did a small model on the robot say 'yes, that's it' more carefully than the cloud?"
description: "On 299 recorded frames, a small model on the Jetson was right 97.2% of the times it said yes; the cloud's recorded answers, to a different question, 67.9%. What that does and does not show."
date: 2026-12-09
tags: [perception, vlm, jetson, identity]
draft: false
---

In October 2026 a search could end only one way that counted. The robot drives up to what it thinks is the target, and then asks a question: is this really it? Until then, that question always went to a large vision language model in the cloud, a model that reads a picture and answers in words. It was Claude Opus 4.5. It was paid per call, and with the network down it was out of reach.

A wrong "yes" there ends the mission "found" beside the wrong object. So I asked whether a small model on the robot's own computer, the Jetson, could answer it instead. It would be free and work offline, and it had to be at least as trustworthy.

Think of a police lineup. A witness who says "I'm not sure" when unsure is worth more than a confident one who picks someone every time.

On 299 frames from recorded phone walks, a small model running on the Jetson was right 97.2% of the times it said yes. The cloud's answers on the same frames were right 67.9% of the times. The contest was uneven. The cloud's answers were the ones it gave in September to the robot's navigation question, never re-asked as an arrival check. Every one of its 34 wrong yeses was the same teal storage bin on one walk.

The small model looked far more careful on these frames. It took two attempts to make it fast and small enough to sit beside the rest of the robot. It still cannot search.

## The costly mistake is a wrong yes

Arriving takes two separate answers. First the robot's cheap on-board check must see the target straight ahead while the lidar (a spinning laser that measures distance) reads 0.40 meters or less, on two photos in a row. Then the identity question is asked, and only a clear "yes" ends the search as found.

What matters in that second answer is precision. Of the times a model says "yes, that is the target", how often is it right? A miss costs a little time. A wrong yes ends the search in failure and reports success.

I had already watched the cloud do exactly that on a recorded walk. Looking for a blue bottle, it claimed the bottle on 44 frames, and 34 of them were a teal storage bin in another room.

## On 299 recorded frames, the small model's yeses looked far more careful

The test set was 299 frames from four recorded phone walks of September 7, 2026. Each frame was labeled for whether the target was in view, and 74 were. The cloud's answers were the ones Opus 4.5 gave live during those walks, to the robot's navigation question ("is the target visible?" among others). The small model was asked a differently worded question, to draw a box around the target if it was there, and a box counted as yes. The small model was Qwen2.5-VL-3B, with about three billion parameters (the adjustable numbers a model learns), run on the Jetson itself.

Its first full-size version was far too big, with 7.51 GB of weights on a board with 7.6 GB of memory in total. A 4-bit version, its numbers stored more coarsely to take less room, did fit. Read the table with the difference above in mind. These are two questions, asked at different times.

| Answerer | Right when it says yes | Targets found, of 74 |
|---|---:|---:|
| Cloud, as recorded | 67.9% (72 of 106) | 72 |
| Small model, first try | 97.1% (66 of 68) | 66 |
| Small model, trimmed | 97.2% (70 of 72) | 70 |

The goal, written before the test, was at least 95%, and no worse than the cloud. Both versions of the small model met it. The cloud found slightly more of the targets that were there, but it said yes 106 times to be right 72 times. All 34 of its wrong yeses were the teal bin, and the cloud's own answers defined that subset, so it is an unfair test of the cloud. The only like-for-like cloud re-ask on these frames, GPT-6 Astra in October 2026 through the same navigation question, did worse. It was right 56.1% of the times it said yes. The first small model said yes on none of those 34 teal-bin frames, and the trimmed one, below, on one.

## Right answers had to come fast and fit in memory

Our first runtime (the program that runs the model), llama.cpp, got the answers right and missed both practical goals. With the whole robot software running beside it, nine in ten answers took up to 3.64 seconds, against a goal of 3.6. Free memory on the Jetson fell as low as 296 MB, against a floor of 1 GB.

NVIDIA's TensorRT Edge-LLM, a program that prepares a model to run fast on NVIDIA's chips, did better with a trimmed version of the same model. The biggest trim was to its vocabulary, the list of word pieces it can write, cut to the 17,920 it actually uses. Together the trims saved about 0.8 GB.

Under the full robot load, nine in ten answers then took 1.32 seconds or less, well inside the goal. Free memory bottomed at 606 MB. That passed only after I lowered the floor from 1 GB to 0.5 GB, on one condition. If memory runs out, the system kills the small model first, and its questions go to the cloud. Precision stayed at 97.2%, and it found 70 of the 74 targets in view. One teal-bin frame got a yes, scored 0.569 against a 0.5 line. I waived that bar.

## How the robot asks it now

The order is strict. The cheap on-board check goes first, then the small model, then the cloud.

- The small model says yes. The search ends found, with no cloud call, and this works with the network down. There is one exception. If only the small model ever saw the target, so its own box led the robot there, the cloud confirms once. That way one model never confirms its own mistake.
- It says a clear no. That spot is refused, as a cloud "no" would be.
- It cannot decide. The robot asks again on the next photo.
- Two undecided answers, or no small model running. Only then is the cloud asked. If the cloud cannot be reached either, the search ends "arrived, unconfirmed", never "found".

On the Jetson, driving simulated houses with the cloud cut off, three of five arrivals ended found on the small model's yes. It said no to the other two. Since October 26, 2026 the small model has been on by default on the Jetson.

## Where the small model falls short

- Whole walks, measured off arrival. The 299 frames are every labeled frame of four walks, at all distances. At a real arrival the target is centered and close, which should help. That is still unmeasured.
- It cannot search. With every question sent to the small model and none to the cloud, 21 simulated searches made no cloud calls and found nothing. Both on-board models are lost on where to go when the target is out of sight. Asked "left, right or forward?" on 40 real photos, it said "forward" every time.
- It is still the best I found. Other small models were tried against it, and later every October 2026 model that can draw a box around what it is asked about. It kept its place.
- The Rover is still to come. The real Rover has run supervised autonomous surveys of a real home since November 26, 2026. However, the arrival check is still unmeasured on it, and no search on it has yet ended in a find.

## What it led to

The small model took the first word on identity, and the cloud model behind it stayed the same. Opus 4.5 stayed as the last resort. The whole design is in [How the robot's models share the work](../perception-on-the-car/), and the cloud's part in [Why does our robot ask the cloud only some of the time?](../ask-the-cloud-sometimes/). In December 2026 a new question came up. At the full size of the Rover's camera frames, the small model missed its time and memory goals on the Jetson, so the next test sends it a smaller copy of each frame.

Update, December 2026. The real Rover has since run its first searches in a real home. Its arrival rule never ran once, so the small model was never asked. [The Rover saw the shoes. Why did it never say "found"?](../the-rover-never-said-found/) tells why, and the planned fix.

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
