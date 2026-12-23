---
title: "Vision-language models: Can a small one on the robot name everything it sees?"
description: "Three small vision models tried to name every object the robot passes. One fits on the Jetson beside the running robot; none names well enough yet."
date: 2026-10-10
tags: [vision-models, jetson, inventory, evaluation]
sourceArtifact: "27895554-568b-497d-b08c-0f509c2c6dc5"
short: true
---

In October 2026 the robot could search a house for one thing, and it forgot everything else it drove past. A shoe by the door, a basket in the corner. If it remembered what it passed, and where, the next search could start where your keys were last seen.

Think of someone sent upstairs to fetch a coat. On the way they pass an umbrella and a gym bag. Ask them a minute later where the umbrella was and they can tell you.

That memory needs a model on the robot's computer, an NVIDIA Jetson, that names every object in a picture. We tested three small vision models for it. One fits on the Jetson beside the running robot, and none names well enough yet.

A cloud model graded the names on frames from recorded phone walks, with the camera 10 cm off the floor. Memory and speed were measured on the Jetson.

## One model fits, and none names well enough

The best of the three, Qwen3.5-4B stored at 3 bits, got 64.1% of its names right, against a bar of 75% we set beforehand. Gemma 4 E2B, under Google's own runtime, fits in 2.67 GB beside the running robot, inside a budget of 3.25 GB. However, it names the worst, at 41.0% with our first prompt and 60.0% with a cleaner one.

Gemma 4 E4B named better, at 63.5% with the cleaner prompt. With it loaded, the Jetson fell to 474 MB free.

Part of the gap was our own prompt. It gave example names such as "office chair", and the models copied them. Taking every object word out helped, and still no model came near the bar.

## For finding one thing, the detector stays

The search itself has a narrower job, finding the one object you asked for. On the Jetson, over 685 frames from six recorded walks, the robot's detector with CLIP found 80.8% of the frames with the target, with no false alarms, at 69 ms a frame. Gemma 4 E2B found 98.4%, but raised 72 false alarms and took about 5 seconds a frame.

The detector stays.

The full story is in the article [Vision-language models: Can a small one on the robot name everything it sees?](../../articles/vision-language-models-qwen-vs-gemma-on-the-jetson/). It adds the cheap tools tried first, how the prompt was fixed, the stopping rule and a memory that stores what things look like instead of their names, with notes for practitioners.

## What it led to

Every small model still names objects too poorly, so the robot's on-board detector looks only for the target. We recorded that as a failure. Any model we add is now measured beside the whole running robot.

The next entry, [Model cascade: How the robot's models share the work](../../articles/model-cascade-perception-on-the-car/), asks who gets asked what, and when, among a fast cheap check, a slower local model and a paid cloud model.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Model choice for the object inventory, October 10, 2026. Tested on frames recorded by a floor-level camera.*

The robot should remember every object it passes while it searches. That needs a small vision model on the car that can name each object and point at it. Three candidates were graded, and Google's runtime was measured on the Jetson itself with the robot running. One fits, but none names well enough yet.

## Overview: a robot that searches a house, and remembers what it saw

**The project.** vision-picar is an indoor robot that searches a house for an object you name: "find my keys", "find the red backpack". It is a small tracked rover carrying a lidar, a camera and an NVIDIA Jetson Orin Nano computer.

On the Jetson, small local models look at every frame for free and steer the robot toward the target. A cloud model is asked only at key moments, such as confirming the target on arrival, because calling it on every frame would cost money and seconds. The project is built simulation-first; at the time of writing the rover was due in late October 2026.

**Why this experiment.** A search drives past most of a house and then forgets all of it except the target. An **object inventory** would remember everything seen, and where, so the next search can start where the keys were last seen, and you can ask "what did you see?" afterwards.

The inventory already works in the simulator. On the real car it gets nothing, because the on-board detector looks only for the target. It needs a model that can name every object, run on the Jetson, and fit in the memory left over beside everything else. The question: which small model can do that?

Cheaper approaches were tried first and failed (see "How we got here"). Small vision language models, which can describe a scene and point at what they name, were the next step. This page compares the three that came closest.

## The answer, after measuring on the Jetson

- **Qwen3.5-4B, 3-bit: 64%, under the 75% bar.** Tight boxes. Fits the budget on paper only at 3 bits. The grader marked 64.1% of its names right on 300 frames.
- **Gemma 4 E2B: fits, 60% at best.** Under Google's runtime it fits: 2.67 GB beside the running robot. But it named only 41% right with the original prompt and 60% with a cleaner one.
- **Gemma 4 E4B: 64%, doesn't fit while driving.** The best Gemma names (63.5% with the cleaner prompt) and the most objects, but 4.07 GB beside the robot: the board fell to 474 MB free.

| | Qwen3.5-4B (3-bit) | Gemma 4 E2B | Gemma 4 E4B |
|---|---|---|---|
| Runtime | llama.cpp | LiteRT-LM, Jetson GPU | LiteRT-LM, Jetson GPU |
| Names right, original prompt | 64.1% (909 boxes) | 41.0% (625 boxes) | not graded |
| Names right, prompt with no object words (40-frame pilot) | not run | 60.0% (110 boxes) | 63.5% (148 boxes) |
| Right objects a frame | 2.52 | 1.65 (pilot) | 2.35 (pilot) |
| Memory beside the running robot, on the Jetson (budget 3.25 GB) | not measured; 2.91 GB of files | **2.67 GB, fits** | **4.07 GB, doesn't** |
| Seconds a frame on the Jetson, median | -- | 8–10 | 17 |
| Effect on the robot while naming | -- | none: 0 late wheel ticks, 48/48 nav goals | none, but too little memory left |

**No small model on the car names well enough yet.** All three land between 60% and 64% at their best, against a bar of 75%. The one that fits beside the running robot (Gemma E2B) names the worst of the three.

## What the model is for: a name and a box, and the lidar does the rest

While the robot searches for one thing, it passes dozens of others. The inventory records each one with its position on the map, so a later search can start where something was last seen. The camera model only has to say **what** is in the frame and **where in the picture** it is. The lidar measures how far away it is along that direction.

[Diagram: a camera frame (10 cm off the floor) goes to the vision model, which returns a name such as "sneaker" and a box [x1, y1, x2, y2]. The box's horizontal center gives a bearing; the lidar gives the range along that bearing; together they place a landmark on the map with a name, position and belief.]

Only the box's left-to-right position matters for placing the object. A box that is a little too low still points the right way; a wrong name puts the wrong thing in the inventory.

## Concepts: the terms this comparison turns on

- **Vision language model.** A language model that also takes images. Asked "list every object", it writes the answer as text, here as a list of names and box coordinates. Here: Qwen3.5-4B, Gemma 4 E2B, Gemma 4 E4B.
- **Box and coordinate order.** A box is four numbers on a 0–1000 scale across and down the picture. Qwen writes them across-first; Gemma writes them down-first. Reading one in the other's order puts every box in the wrong place. Qwen [x1, y1, x2, y2]; Gemma [y1, x1, y2, x2].
- **Quantization.** Storing each weight in fewer bits so the model fits in less memory. Four bits is a quarter of the original 16; three bits saves more and can cost accuracy. Qwen3.5-4B at 3 bits: 2.24 GB of weights.
- **The memory budget.** The Jetson has 8 GB shared by everything. With the robot's whole stack running, about 4.25 GB is free, and a model may take 3.25 GB of it (measured on the Jetson with the stack running).
- **Per-layer embeddings.** Gemma's "E" sizes count only the parameters that compute. Each layer also carries a large lookup table. Google's own runtime keeps those tables out of memory; llama.cpp loads them. E2B: 4.7 GB under llama.cpp, 2.67 GB under LiteRT.
- **Runtime.** The program that runs the model. llama.cpp is mature on the Jetson's GPU. Google's LiteRT-LM is what makes Gemma small, and it ran on this Jetson's GPU, images included. LiteRT-LM 0.18 on the Jetson; llama.cpp for Qwen.
- **The cloud judge.** A strong cloud model (Claude Opus 5.5) looks at each box with its name drawn on the photo and says right or wrong. It is the reference; a person's check on a sample is the truth. About 1 cent a frame; used only with the owner's approval.
- **Prompt priming.** Words in the question leak into the answers. The prompt gave "office chair" as an example, and every model used it for chairs that weren't. Taking every object word out of the prompt fixed most of it. Gemma E2B: "office chair" right 4 times in 73.

The arithmetic:

- 8 GB board − robot stack running = 4.25 GB free → model budget 3.25 GB
- Qwen3.5-4B 3-bit: 2.24 GB + 0.67 GB vision encoder = 2.91 GB of files
- Gemma 4 E2B: 4.7 GB under llama.cpp → 2.67 GB under LiteRT-LM

File sizes are a floor, not the answer: a model also needs working memory while it runs. Under Google's runtime on the Jetson, measured beside the running robot: Gemma E2B 2.67 GB (fits), E4B 4.07 GB (doesn't).

## How we got here: every way of naming objects tried so far

Cheaper approaches were tried first, then the three small models. All were graded by the cloud judge on 300 frames from 28 recorded walks. The bar for a namer is 75% of its names right.

| Approach | Names right | Fits the Jetson | Result |
|---|---|---|---|
| YOLOE detector, every name | 29.7% | Yes | Failed |
| YOLOE, 11 reliable names only | 90.5% | Yes | Narrow; owner's check pending |
| CLIP confirming YOLOE | 54.6% | Yes | Failed |
| CLIP renaming (pilot) | 12.0% | Yes | Failed |
| Qwen2.5-VL-3B, full precision | 58.9% | No, 7.5 GB | Failed |
| Qwen3.5-4B, 3-bit | 64.1% | On paper, 2.91 GB | Failed |
| Gemma 4 E2B, LiteRT-LM | 41.0%; 60.0% with no object words (pilot) | Yes, 2.67 GB measured | Failed |
| Gemma 4 E4B, LiteRT-LM | 63.5% with no object words (pilot) | No, 4.07 GB measured | Failed |

### Why a detector and CLIP weren't enough

The everything-detector names 4,585 kinds of thing, but from a camera 10 cm off the floor it called drawers "underdrawers" and a sneaker a "toy car". Raising its confidence bar only reached 62% at its most confident. Restricting it to the 11 names it gets right (shoe, drawer, carpet, cabinet and a few more) is accurate but keeps only about one correct object in five.

CLIP, the model the car already uses to confirm its target, shares the detector's confusions on these frames: when it agreed with the detector, the name was right only 55% of the time. Left to pick its own names, it was right 12% of the time.

## Eight test frames: the same frames through all three models

The original page showed each of eight recorded frames three times: Qwen3.5-4B, Gemma 4 E2B and Gemma 4 E4B, each box with its own color and label. Qwen's panel carried the cloud judge's score for that frame; the Gemma panels were not graded.

**These plates are the early look:** run on the Mac under llama.cpp, with the original prompt. Gemma's low boxes here came from llama.cpp and are gone under Google's runtime. The graded results above replaced this impression.

[Eight photographs with each model's boxes drawn on them; the frames are not published here. What each showed:]

| Frame | Qwen (judge's score) | What the models did |
|---|---|---|
| 1. Living room, sofa and side table | 4 of 4 right | All three find the same three things. Gemma E2B calls the side table a "wooden bench"; E4B names it correctly. |
| 2. A dark close-up of a cabinet edge | 1 of 1 right | Almost nothing to see. Qwen and E2B box the cabinet edge; E4B reports nothing, which is a fair answer. |
| 3. Grey backpack, very close | 0 of 2 right | Qwen called the backpack a "suitcase" and boxed a chair leg as an "office chair"; the judge marked both wrong. Both Gemmas name the backpack. |
| 4. Hotel room, backpack by the bed | 2 of 2 right | Qwen boxes the backpack tightly. E4B adds the bed and the nightstand but calls the backpack "luggage". |
| 5. Red backpack on the floor | 2 of 2 right | Qwen says "suitcase", E2B "luggage"; only E4B says "backpack". The judge accepted Qwen's broader name. |
| 6. Hallway, objects far away | 7 of 7 right | Qwen's best frame, though several names are vague ("furniture", "device"). E2B finds little; E4B finds the most, down to a wall outlet. |
| 7. Home gym, wide view | 6 of 8 right | Look at the armchair: Qwen calls it an "office chair", Gemma "armchair" and "recliner chair". Gemma's boxes for the sneakers and basket sit below the objects. |
| 8. Home gym, closer | 4 of 7 right | The clearest view of the low boxes: Gemma's "sneaker" and "basket" boxes start where the objects end. E4B also says "office chair" here, so priming is not only Qwen's problem. |

### How these eight frames were chosen and run

One frame from each of eight walks, drawn at random (seed 3467) from frames the cloud judge had already graded for Qwen3.5-4B, so its score could be shown beside the picture. All three models got the identical prompt, on the Mac, through llama.cpp, with no cloud calls.

Qwen's per-frame scores add up to 26 of 33 names right on these eight frames. That is a small sample from the middle of a run; the full score covers 300 frames.

## What the full runs showed: the eight-frame impression did not hold up

- **Names.** On eight frames, by eye, Gemma looked best. Graded on 625 boxes, Gemma E2B was right 41% of the time, below Qwen's 64%. Eight frames are too few to show how often a model makes a given mistake.
- **The prompt was a big part of the gap.** The original prompt listed example names ("office chair", "sneaker") and kinds of object ("bags, shoes, devices"). The models copied them: Gemma E2B called things "office chair" 73 times and was right 4 times. With every object word taken out of the prompt, labels copied from the prompt fell from 47% to 2%, and on the same 29 frames E2B rose from 42.7% to 54.4% right.
- **What is left is spread out.** With the cleaner prompt, the wrong names are many small ones ("cabinet", "exercise bike", "yoga block", "mattress") plus doors and door frames the prompt doesn't ask for, not one copied word.
- **Boxes.** Under Google's runtime, Gemma's boxes no longer sit low. The low boxes on the plates above came from llama.cpp.
- **Memory.** Google's runtime keeps Gemma's per-layer tables on the SSD and reads only the rows it needs. E2B fits with 0.6 GB to spare. E4B misses by about 0.8 GB.

### How memory was measured on the Jetson

The whole robot stack ran in simulation on the Jetson at 15 W, with the desktop off: the robot server, the brain, the ROS container with SLAM and nav2 driving goals around a house, and the camera's object detector at 4 frames a second. Then the namer started on the same board.

The Jetson's CPU and GPU share one 8 GB of memory, so the GPU's share doesn't show in the process's own count. The measure is the larger of two: the drop in the board's free memory from before the namer started to its lowest point, and the namer process's own peak. The board must also never fall under 1 GB free.

### Why a pilot, and the rule for stopping

The cleaner prompt was tried on 40 frames first, for about $0.75 of grading. The rule, written before grading, was to go on to the full 300 only if the pilot's 95% upper bound reached 75%: the best the true score could plausibly be.

E2B's bound was 68.7% and E4B's 70.8%, so neither went further.

## Runtimes: Google's runtime works on the Jetson, and why Qwen can't use the same trick

The public record before this test said Gemma with images crashed on the Jetson's GPU. On this board it ran, with LiteRT-LM 0.18 (the Python package) on the GPU through WebGPU, beside CUDA's own models. One catch: the builds marked "-gpu" contain no vision part, so the general build was used.

**Why Gemma can stream its weights.** Much of Gemma E2B/E4B's size is lookup tables, one per layer. Each word needs only a few rows, so the runtime can leave the tables on the SSD and read rows as it goes. That is how a 5.1B-parameter model runs in 2.7 GB. Measured on the Jetson: E2B 2.67 GB beside the robot.

**Why Qwen can't.** Qwen is a dense model: every weight is used for every word. A runtime can map the file from disk, and llama.cpp already does, but every page is read each time, so it all ends up in memory or is re-read from the SSD and crawls. Faster runtimes (TensorRT-LLM, MLC) make it quicker, not smaller. No runtime makes a dense model fit in less memory.

## A different job: finding one named thing, where the shipped detector wins

The inventory names everything. The search has a narrower job: find the one object you asked for. That is done on the robot by YOLOE (which proposes regions) plus CLIP (which checks each one against your words). The question was whether Gemma does it better. The test used six recorded walks, one per target, 685 frames, with every frame labeled by a person as "target visible" or not, on the Jetson's GPU.

| On the Jetson's GPU | Target frames found | False alarms | Time a frame |
|---|---|---|---|
| YOLOE + CLIP (shipped) | **80.8%** (253 of 313) | **0** | 69 ms |
| Gemma 4 E2B | 98.4% (308 of 313) | 72 | about 5 s |

- **Gemma finds almost everything, but says yes too readily.** 45 of its false alarms are a teal bin behind a sofa that it calls the "blue bottle", the same bin that fooled the cloud model. YOLOE + CLIP never fires on it.
- **The rule set beforehand was not met.** Gemma had to find at least 10 points more target frames at the same number of false alarms. Even letting YOLOE + CLIP accept everything it scores (47 false alarms), Gemma is only 7.7 points ahead, with more false alarms and 72 times slower.
- **The split that results:** for naming everything, the vision models beat YOLOE + CLIP. For finding one named thing, YOLOE + CLIP is the better tool, and it stays.

## Stepping back: remember what things look like, not what they are called

The inventory exists to answer one question: "where did I last see X?" That needs no names. So every object YOLOE boxes is stored with its CLIP picture fingerprint (an embedding, 4 KB). When you ask for X, your words are compared against every stored fingerprint, and the robot starts its search at the best match. Tested free, on the six walks above and then on 15 walks it had never seen.

| | Six walks | 15 unseen walks |
|---|---|---|
| Best match shows the target | **6 of 6** | **5 of 5** |
| Top-5 matches that show it | 25 of 30 | 23 of 25 |
| Time to look up | 7–10 ms | 13–15 ms |
| Target frames found, memory vs live search | 84% vs 81% | 64% vs 78% |
| False alarms, memory vs live search | 13 vs 0 | 11 vs 5 |

- **Looking up works.** The right object came first for all 11 targets, and the memory even found the shoes and the laundry basket on walks recorded for other targets.
- **Frame by frame it falls short.** A memory is made before anyone asks, so it holds only what YOLOE boxes without a target in mind. That misses the bottle, the basket and the cable on many frames the live search, told the target, catches.
- **The rule set beforehand needed both,** so nothing is built. Accepting the lookup alone would mean choosing the test after seeing the result; that is the owner's call.

## Decision: no namer, and the lookup alone has not met its bar

- **Failed:** Qwen3.5-4B (64.1%), Gemma 4 E2B (41.0%, then 60.0% with the cleaner prompt) and Gemma 4 E4B (63.5%, and too big while driving).
- **Lookup by appearance:** right first every time, but misses too many target frames against the live search; stopped by its own rule.
- **Still waiting:** YOLOE limited to 11 reliable names (90.5% right, but under one object a frame) needs the owner's 150-frame check.

### What grading cost

Each run was approved first, with an estimate: Qwen3.5-4B about $4 (stopped by cloud overload at 231 of 300 frames, the result already settled), Gemma E2B $2.11 (209 of 244 frames; the rest could not lift it past 48%), and the 40-frame pilot of both Gemmas $0.75. The lookup tests cost nothing. All figures are estimates from token counts.

## Sources

- [Gemma 4 model card](https://ai.google.dev/gemma/docs/core/model_card_4) (parameter counts, per-layer embeddings)
- [Announcing Gemma 3n](https://developers.googleblog.com/introducing-gemma-3n/) (2 GB and 3 GB memory figures)
- [LiteRT-LM #2001: GPU backend on linux_aarch64](https://github.com/google-ai-edge/LiteRT-LM/issues/2001)
- [LiteRT-LM #2570: GPU backend cannot run Gemma 4 E2B on Jetson](https://github.com/google-ai-edge/LiteRT-LM/issues/2570)
- "Running Gemma 4 on a Jetson Orin Nano", a community blog post (llama.cpp, whole board)
- Community GGUF builds of Qwen3.5-4B, Gemma 4 E2B and Gemma 4 E4B on Hugging Face

Measurements by Claude on the project's own recorded walks. Graded numbers use a cloud judge; the side-by-side is an impression from eight frames.

</details>
