---
title: "The best model for finding things would not fit on the cheap chip"
description: "We scored eleven vision models on 610 real photos taken from floor height. The best searcher could not run on the cheap accelerator we planned to buy, and that changed the robot's computer."
date: 2026-09-09
tags: [perception, benchmark, hardware, owlv2]
sourceArtifact: "f3dd0506-0e26-4cd2-aea9-e64998966380"
---

A robot that searches a house for one object has to recognize that object in its own camera, frame after frame, using a computer small enough to ride on it. In September 2026, before we had bought a robot, we asked the obvious first question. Which small computer, and which AI model, can do that well enough? Think of looking for your keys while walking through the house. You must recognize them across a room, at a glance, without stopping.

It matters because the easy alternative, sending every camera frame to a large AI model in the cloud, is too slow to steer by and too costly to run all the time. And, as this test showed, the cloud model can be confidently wrong in a way that only a second, independent pair of eyes on board can catch.

Of the eleven setups we tried, a model called OWLv2 was the best at spotting the target, by a wide margin. However, it failed to run on the cheap accelerator chip the plan had been built around. That one result moved the project from a Raspberry Pi to an NVIDIA Jetson.

None of this ran on a robot. Accuracy was scored on recorded photographs, and speeds came from a laptop or a rented cloud computer, as each part below says.

## The robot was driving past what it was looking for

A camera on this robot has three jobs. It must avoid hitting things, steer toward the target, and find the target in the first place. The first two worked. The third failed.

The detector we had at the time worked in two steps. A standard detector, trained on 80 everyday categories, drew boxes around likely objects. Then CLIP, a model that scores how well a picture matches a phrase such as "blue shoes", checked each box. Close up, it caught 86% of sightings. At a distance, 6%. On the one walk recorded as a genuine search, it found the target in 1 of the 23 frames where the target was in view.

With the on-board search effectively silent, the robot fell back to asking the cloud on a timer. It could drive past its target indefinitely.

We had three measured reasons to ask the cloud only some of the time.

* Cost. A five-minute walk is hundreds of frames. With calls only on triggers, a measured mission spent 4 paid calls over 18 steps.
* Speed. A cloud round trip took about 3.5 seconds. At 0.3 meters a second, the robot covers a meter in that time, so the cloud can suggest a goal but cannot steer.
* Being right. On one walk, a rack of storage bins convinced the cloud model it had found the target. Only 23% of its 44 claims there were correct. The on-board check rejected all 34 bin frames.

That last point turned on-board vision from a way to save money into a requirement. The question became whether a small model could search for any named object, and what computer it would need.

## Real photos, taken from where the robot's eye will be

A detector has to see real pixels, so this is one test the simulator could not do. We pushed a phone on a wheeled rig across a real floor, 10 to 13 cm up. Then we labeled every frame by hand: is the target visible here or not? The targets were a red backpack, a blue bottle, blue shoes and a woven laundry basket. Two of those are everyday categories a standard detector already knows. Two deliberately are not.

An earlier set of 39 walks was deleted on purpose. The pictures showed the camera at standing height, looking down at furniture, a view a floor robot never gets.

Three rules for scoring each came from a number we had believed and then had to take back:

* Ask the model to point instead of saying yes. One model gave 0.884 odds that a basket was in a frame, then refused to draw a box around it. A yes can be a guess from context. A box is a claim about where, and cannot be bluffed.
* Compare models at the same number of false alarms. Recall is the share of real sightings a model catches. Any model can raise it by flagging more frames, so we compared recall at a fixed number of false positives (frames flagged where the target is not there).
* When a model keeps disagreeing with the labels, check the labels. A model flagged five frames in a row that we had marked empty. When we opened them, the basket was plainly visible through a doorway. Fixing the labels moved the old detector's distant score down, from 6% to 4%.

## One small model stood out, and a counting mistake hid by how much

We tested two kinds of model. Open-vocabulary detectors take the target's name in words and draw boxes for it. General vision-language models, which read an image and answer in text, can also be asked to point.

Our first report scored only four of the eight labeled walks, and said OWLv2 caught 96%. On September 11 we re-ran every model on all eight walks, 610 frames with the target visible in 159. Every headline moved.

| Setup | Recall at 0 false alarms | Recall at 3 false alarms | Time, rented GPU |
|---|---:|---:|---:|
| OWLv2-large | 8% | 86% | 717 ms |
| OWLv2-base, half precision | 12% | 82% | 111 ms |
| Qwen2.5-VL-3B | 42% | 79% | 725 ms |
| InternVL3-2B | 3% | 75% | 625 ms |
| Our detector at the time | 8% | 58% | 1,210 ms |
| Grounding DINO | 50% | 55% | 226 ms |
| YOLO-World | 47% | 53% | 16 ms |

*Times measured on a rented cloud GPU, to compare the models with each other. The Jetson ran none of them.*

OWLv2 fell from 96% to 82%. Our old detector fell further, from 85% to 58%. So OWLv2's lead widened from 11 points to 24, at about a ninth of the time. Grounding DINO earned a different kind of credit. It was the best when no false alarm at all was allowed, which makes it a good second opinion.

On the walk with the storage bins, OWLv2 found all 10 real sightings and drew no box on any bin. Real sightings scored 0.73 to 0.76. The bins topped out at 0.035. The cloud model, on the same frames, found all 10 too, but with 23% precision (the share of its claims that were right).

## OWLv2 failed on the cheap chip

The plan then was a Raspberry Pi 5 with a Hailo-8L, a small accelerator chip that runs vision models very fast once they have been compiled into its own format. The chip's maker said models like OWLv2, built on a design called a transformer, would not fit.

We tested that instead of taking it on trust. Only the image half of OWLv2 had to run on the chip. The text half runs once per target on the main processor. We checked that the split gave the same answers as the whole model. Then we rented a computer to run Hailo's compiler. It took 3.1 hours and, in September 2026, cost $3.20.

The first three attempts all failed on one layer, the step that cuts the image into small patches. We rewrote that step by hand into an exact equivalent, and that error went away. Behind it was the real wall. There were 73 layer-normalization steps and 38 softmax steps, every place where the transformer combines numbers across a whole row. The compiler could not place any of them on the chip. That is a limit of the chip's design, separate from size, so no smaller image or setting would help.

| | Raspberry Pi 5 + Hailo-8L | Jetson (expected) |
|---|---|---|
| Fast detector for steering | compiles, runs | runs |
| OWLv2, the search model | does not fit on the chip | runs |
| Search recall, recorded photos | 4% | 74-100% |
| What happens | the robot can drive past its target | memory left for mapping and route planning |

*Recall was scored on recorded photos. The Jetson column is what we expected; none of it had run on a Jetson.*

The difference came down to one link, a model that can say "the target might be here" and so decide when to ask the cloud.

## A bigger board brings its own problems

The Jetson is a small NVIDIA computer with a graphics processor (GPU) built in. Earlier plans had it running a vision-language model with billions of parameters (the numbers a model learns in training), too big to share its 8 GB of memory with the mapping and route-planning software. OWLv2 has about 150 million parameters, so that worry went away.

New ones arrived. OWLv2 took 2.1 seconds a frame on a laptop. At 0.3 meters a second, that is 63 cm of travel between looks, far too slow to steer by. So a fast detector, YOLO, keeps the steering job, 15 to 30 times a second. On the Jetson both models must then share one GPU, and one OWLv2 look lasts as long as 63 steering frames.

A rented GPU run filled in more. Half precision cost no accuracy and ran 1.8 times faster. A projection for the Jetson, worked out from the rented-GPU measurements, moved from 51 ms to 124 ms a frame once we measured its parts instead of assuming them. For a large photo, resizing cost more than detecting (229 ms against 36 ms).

The 124 ms assumed an 8-bit version of OWLv2. Measured on September 12, 2026, that version's recall at three false alarms fell from 82% to 7%. So the 124 ms was withdrawn, and the half-precision projection, 205 ms a frame, replaced it. All these Jetson figures were projections. None ran on a board.

Update, December 2026: the on-board check the project went on to use (a faster detector, YOLOE, plus CLIP) measured 61 ms a frame at the median and 110 ms at the 90th percentile on the Jetson, the robot's computer, at 15 watts, in October 2026.

## What it led to

The recommendation was a Jetson Orin Nano, sized for a small search model instead of a large language model. It left open how two models share one GPU. One road was still worth a last look before the money was spent, a newer Hailo chip with its own memory. The next entry, "The road not taken: a Raspberry Pi with a Hailo chip", prices it. That road, and the whole Hailo path, was closed on September 19, 2026.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Bench report, phases P1–P6, September 7–9, 2026, with a correction of September 11, 2026 and a GPU re-run (P7).*

Eleven configurations scored on all eight adjudicated rig walks, one toolchain experiment that overturned the hardware plan, and the corpus error that moved every headline. What was measured, how, and what to buy.

| Corpus | Compile host | Records |
|---|---|---|
| 8 adjudicated walks, 610 frames, 159 visible | a rented r6i.4xlarge CPU instance, 3.1 h, $3.20 | `evaluations/`, `evaluations/hailo/` |

None of this ran on the robot. Accuracy was scored in PyTorch on recorded photographs; timings come from a laptop or a rented GPU, as each table says; the hardware compile ran on a rented CPU host.

## Recommendation

**Run OWLv2 as the search-proposal tier, on a Jetson Orin Nano, not on a Hailo-8L.** Across all eight labeled walks it reads **82% at three false positives** against the shipped pipeline's 58%, at a ninth of the latency, beating four VLMs and four other open-vocabulary detectors at ~150M parameters. Per walk, tuned per walk, it reaches 68 of 68 visible frames at zero false positives: a different measurement, and the difference matters: one gate per walk is not one gate for a house.

It does **not** compile to a Hailo-8L. The image tower translates and quantizes cleanly; it fails at hardware allocation on 73 layernorm and 38 softmax layers: every per-token reduction in the transformer. That is an allocator limit, not a capacity limit, so no smaller input and no compiler flag moves it.

The upside: this is a much lighter job for the Jetson than previously planned. The board was going to be bought to run a 2–4B VLM at INT4 in 8 GB. It is now bought to run a **150M ViT**, which leaves the memory for SLAM and nav2, removing the main objection to the Jetson rather than paying for it.

## Orientation: the system this was measured for

An indoor autonomous robot car. A differential-drive chassis carrying a camera, a 360° lidar and a single-board computer, driving itself around a house looking for a named object ("find the woven laundry basket") with a vision LLM in the cloud for the reasoning it cannot do on board.

Four parts, four different questions. The whole engineering problem is deciding which part answers which, because they differ by three orders of magnitude in speed and by real money per call.

[Diagram, as planned in September 2026: inside the car (differential drive, ~0.15–0.5 m/s), a Camera Module 3 (30 fps, 10–13 cm off the floor: "what is in front of me") and an RPLidar C1 (360° metric range ring: "am I about to hit something") feed an on-board "AI at the edge" board (reactive detector, open-vocabulary search, safety collar; free, every frame: "is the target here"), which drives the motors ("where do I go now"). Over Wi-Fi, about one call per four frames, on a trigger, goes to Claude Opus 4.5 on Amazon Bedrock (vision LLM, ~3.5 s round trip, costs money per call: "what should I do next"), which returns a goal, not a move.]

**Four parts, four questions.** The camera is the only sensor that can tell a laundry basket from a bin; the lidar is the only one trusted to stop the car. The edge board runs perception on every frame for free, and decides whether the cloud is worth waking. The cloud reasons about the whole scene and answers in seconds, so it returns a goal the drive loop can hold, never a move to execute now.

### Why the work is split at all

Sending every frame to the cloud would be simpler. Three measured reasons it is not done that way, and the third is the one nobody predicts.

- **Cost.** A five-minute walk is hundreds of frames. Paying a frontier model for each one turns a hobby robot into a metered service. With the trigger discipline in place, a measured mission spent **4 paid calls over 18 steps**.
- **Latency.** A cloud round trip is ~3.5 s. A robot moving at 0.3 m/s covers a meter in that time, so the cloud *cannot* sit in the driving loop. It returns an egocentric goal and the drive loop holds it; staleness is the cost, not stopping.
- **Correctness.** The surprise. On one walk a rack of storage bins convinced the cloud model it had found the target: **23% precision across 44 claims**. The on-board tier rejected all 34 bin frames. Nothing in the cloud tier can catch the cloud tier being wrong; only a second, independent pair of eyes can.

That last point is what turns on-board perception from an optimization into a requirement, and it is why the rest of this document is about finding a model good enough to hold that job, and a board that can run it.

Everything here is validated simulation-first: a digital twin drives the same control API the hardware will, so a change is proven on a phone before it is put on a car. The evaluation below is the exception that cannot be simulated: a detector has to see real pixels, so the corpus is real photographs from a rig pushed across a real floor.

## The question: what the robot cannot see

The robot has three jobs for a camera: *don't hit things*, *steer toward the target*, and *find the target in the first place*. The first two work. The third is where the system was failing, and it failed in a specific, measurable way.

The shipped on-board pipeline (a COCO detector proposing boxes, a floor-segmentation mask proposing more, and CLIP scoring each crop against the target string) recovers **86% of sightings at close range and 6% at distance**. On the one walk built as a genuine search, it found the target in **1 of 23 visible frames**.

That is not a weak tier; it is an absent one. With search proposal effectively silent, the architecture falls back to calling the cloud on a timer, and the robot can drive past its target indefinitely. So the question became: *is there a model that can do open-vocabulary search proposal at the edge*, and if so, what does it have to run on?

## P3, the instrument: the corpus, and the one that was deleted

Every number here is scored against **hand-adjudicated per-frame labels** (`labels.json`), never against the robot's own recorded claims. A walk without labels is refused by the scorer rather than scored on weaker evidence.

The corpus is eleven walks, 968 frames, recorded with a phone on a wheeled rig at floor height (10–13 cm), target on the floor, landscape locked. Four targets: a red backpack, a blue bottle, blue shoes, a woven laundry basket. Two are COCO nouns and two are deliberately not.

**An earlier corpus of 39 walks was deleted on purpose.** Reading the frames rather than the JSON showed the camera was at standing height looking *down* onto furniture, with the target on an ottoman or a console table: a position a floor robot cannot reach. Every number measured on it was answering a question about a task the robot cannot perform, from a viewpoint it will never have. An invalid corpus left in the bucket is how it gets scored against by accident.

> The instrument reproduced a previously published row exactly on first run: 62/74 at a gate of 0.8, three false positives.
> *The only validation a scorer can have.*

## Method: three rules that each cost a wrong answer

These are not style preferences. Each one was adopted after a measurement was published, believed, and then found to be an artifact of how it was taken.

### Score on grounding, never on yes/no

Asked "is the basket visible?", a VLM answered `P(yes) = 0.884` on a frame it then *refused to draw a box on*. A yes/no question can be answered from prior (a home gym plausibly contains a laundry basket), which is the cloud tier's own 23%-precision failure reproduced in a 3B model.

The score became *P(it localizes)*, read at the token where the model commits to a bracket. A box is a claim about a location and cannot be bluffed.

### Read recall only at a matched false-positive budget, and check separability

A recall figure without its false-positive count is how a detector run at low confidence looks like a win. Every row below is read at a matched budget.

The second half matters as much: one model's headline 91% rested on a separating margin of `4e-07`: scores of exactly 1.0 or 0.0, nothing between. That is saturation, not ranking. It yields one operating point, not a curve, and the scorer now reports `separable: false` for exactly this shape.

### A contiguous run of false positives is a labeling error until proven otherwise

A model flagged frames 0081–0085 that adjudication had marked absent. Opening them: the basket is plainly visible through a doorway, and the first labeling pass had missed the whole second span where the rig turns back.

The labels were corrected and everything was rescored, which moved the *baseline down*, from 6% to 4%. Reading a model's disagreements as a hypothesis about the labels, rather than only as the model's mistakes, is what caught it.

## P5, the bench: nine configurations, one that ranks

Two families were tested against the shipped pipeline: **open-vocabulary detectors**, which take the target string into the detector and emit boxes; and **general VLMs**, which reason about a whole scene and can be asked to ground their answer.

### The whole corpus: 610 frames, 159 visible, 11 models

**Corrected 2026-09-11.** This table previously read "299 frames" and reported 96% for OWLv2. Those were **four** of the corpus's **eight** labeled walks; nothing had ever been scored against all of it. Re-run on one GPU, every model on the same 610 frames:

Recall at matched false-positive budget, all eight adjudicated walks (ms measured on the rented GPU):

| Configuration | @ 0 FP | @ 3 FP | @ 16 FP | ms |
|---|---:|---:|---:|---:|
| OWLv2-large | 8% | 86% | 97% | 717 |
| **OWLv2-base fp16** | **12%** | **82%** | **92%** | **111** |
| Qwen2.5-VL-3B | 42% | 79% | 79% | 725 |
| InternVL3-2B | 3% | 75% | 89% | 625 |
| YOLO11s + floor + CLIP *(shipped)* | 8% | 58% | 70% | 1210 |
| Grounding DINO | 50% | 55% | 71% | 226 |
| YOLO-World | 47% | 53% | 74% | 16 |
| LLMDet | 11% | 18% | 72% | 276 |
| OmDet-Turbo | 7% | 7% | 13% | 49 |

**Every headline moved and the conclusion survived.** OWLv2 reads 82%, not 96%, but the shipped pipeline falls further, 85% to 58%, so OWLv2's margin *widens* from 11 points to 24, at 11× the speed. The four excluded walks were the hard ones, including 95 frames with nothing in them at all: a pure false-positive test that can only ever cost recall.

**Grounding DINO owns the zero-false-positive point**: 50% where the shipped pipeline gets 8% and OWLv2 gets 12%. That falsifies a published claim that the composed pipeline "dominates at every operating point," and suggests something useful: a model that is *never wrong* makes a better corroborator than one that is more often right. **And two models nobody had tried both lose**: the earlier bench tested the models this project happened to name, while HuggingFace's own zero-shot list had three untried families. OmDet-Turbo (7%) and LLMDet (18%) are real results, not null ones.

### The distant-target walk: 86 frames, 23 visible

This is the walk that defines the problem: a second room through a doorway, target visible on well under a third of frames, at range.

The failure case, recall at matched false-positive budget (s / frame on a laptop):

| Configuration | Params | s / frame | @ 0 FP | @ 3 FP |
|---|---:|---:|---:|---:|
| **OWLv2** | **~150M** | **2.1** | **74%** | **83%** |
| Qwen3-VL-2B | 2B | 8.4 | 22% | 39% |
| InternVL3-2B | 2B | 17% | 17% | 72% |
| YOLO11s + floor + CLIP *(shipped)* | ~9M | 1.2 | 4% | — |

Timings are laptop-relative and compare models to each other, never model to robot. Qwen3-VL-4B posted a higher headline here on grounding, but its score is non-separable (`4e-07` margin), so it has no curve to read at a matched budget; see rule two.

### Where it beats the cloud outright

On the 209-frame search walk, a rack of storage bins repeatedly convinced the cloud model it had found the target.

The storage-bin frames, 44 claims on one walk:

| Tier | Recall | Precision | Behavior on negatives |
|---|---:|---:|---|
| Claude Opus 4.5 (cloud) | 10/10 | 23% | Confident, specific, wrong |
| **OWLv2 (on-board)** | **10/10** | **100%** | Emits no box at all |

True sightings score 0.73–0.76; the bins top out at 0.035. A 20× gap with nothing in it. This is a *correctness* role for the on-board tier, not a cost role: nothing in the cloud tier can catch the cloud tier being wrong.

### Three targets, three capture resolutions, zero false positives

OWLv2, per-walk recall at a zero false-positive budget:

| Walk | Target | Capture | Recall |
|---|---|---:|---:|
| blue-shoes, 210511 | out of vocabulary | 1280 | 25/25, 100% |
| red-backpack, 144856 | COCO `backpack` | VGA | 33/33, 100% |
| blue-bottle, 185007 | the 209-frame search | VGA | 10/10, 100% |

A method note worth more than the result: OWLv2's *fixed-gate* table reads 3/25 on the shoes walk while its swept table reads 25/25: its confidence scale simply sits low. A single-threshold comparison would have discarded the best model in the bench.

## P6, the toolchain: can it compile? Four attempts

The accuracy result made the recommendation *Raspberry Pi 5 + Hailo-8L* (a $70 accelerator against a $400 board) and rested it entirely on one untested question: **can OWLv2 compile to a Hailo executable?** Hailo's own compatibility notes list OWLv2 under *"does not fit: anything attention-heavy… no efficient attention path and no memory for the weights."*

Only the image side needs to compile. The text tower stays on the CPU (it runs once per *target string*, not once per frame), so the graph is cut one operation before the text mixes in, and a five-tensor join happens on the host. That split was verified against the unmodified model before anything was rented: max Δscore `1.4e-05`, top-50 patch set identical.

Dataflow Compiler 3.34.0, hw_arch = hailo8l (run on the rented CPU host):

| Variant | Translate | Optimize | Compile | Failing layers |
|---|---|---|---|---|
| 960 px, stock graph | ok | ok | fail | `conv1` |
| 640 px (1600 tokens) | ok | ok | fail | `conv1` |
| 640 px + `automatic_reshapes=enabled` | ok | ok | fail | `conv1` |
| 960 px, patch conv factored | ok | ok | fail | 73 layernorm, 38 softmax |

### Translation and quantization were never the problem

The ViT-B/16 parses in 44–107 s and quantizes with no memory failure, at 3600 tokens *and* at 1600. The compiler carries a LayerNorm Decomposition pass, Matmul Equalization and MatmulDecompose, and used all three. The published "no memory for the weights" is simply false here.

### One convolution hid the real wall for three attempts

The first three variants all died on `conv1`: the *single* convolution in a 575-node graph, the 16×16-stride-16 patch embedding. Neither resolution nor the allocator's own reshape policy moved it:

```
Reshape is needed for layers: conv1, but adding a reshape has failed.
```

The compiler wants to rewrite that convolution as a space-to-depth plus a 1×1, and cannot place the reshape. So the rewrite was done in the export instead, where it is exact arithmetic rather than a heuristic: `3→48 k4s4` with one-hot weights (a space-to-depth by 4), then `48→768 k4s4` carrying the original weights re-indexed. A 16×16 patch is a 4×4 grid of 4×4 blocks, so the composition is an identity, verified at max Δscore `1.4e-05`.

It worked. `conv1` vanished from the error, and this appeared in its place:

```
Reshape is needed for layers: reduce_mean1_layer_normalization1,
ew_sub1_layer_normalization1, square1_layer_normalization1,
ew_mult1_layer_normalization1, precision_change25, reduce_max_softmax1,
ew_sub_softmax1, reduce_sum_softmax1, ew_mult_softmax1, matmul2, …
```

Layers named in the final failure:

| Layer kind | Count |
|---|---:|
| Layer normalization: reduce_mean / sub / square / mult | 73 |
| Softmax: reduce_max / sub / sum / mult | 38 |
| Precision change | 36 |
| Matmul | 9 |
| Convolution | 8 |

**Every per-token reduction in the transformer, not a subset.** The allocator cannot place the reshapes they require. That is an architectural property of the dataflow design rather than a size limit, which is exactly why no smaller input and no flag helped, and why the convolution failing first was actively misleading.

> A $400 question, answered for $3.20 in 3.1 hours, and re-runnable against a newer compiler in one command, which is the only thing that could reverse it.
> *The loop is the deliverable, not the verdict.*

## Architecture: where each model runs, and at what rate

Nothing here is one model doing everything. Three tiers run at three rates against three different questions, and the slow one is never allowed to block the fast one.

[Diagram of the recommended runtime on a Jetson Orin Nano. Continuous, safety: the RPLidar C1 feeds a safety collar (`path_clearance()`, no model) that can veto the drive loop. 15–30 Hz, reactive: the 30 fps camera feeds YOLO11s INT8 on TensorRT (86% close range), which gives the drive loop a bearing. 0.2–1 Hz, deliberation: the camera also feeds OWLv2 ViT-B/16 (image tower on the accelerator at 2.1 s/frame, text tower on the CPU once per target, joined as [3600×512]·[512×Q]), which feeds a trigger gate (mission_start, candidate_sighting, cold_search). The gate calls Claude Opus 4.5 in the cloud (event-driven, ~3.5 s, whole frame, not a crop) about once every four frames, and the cloud returns an egocentric goal to the drive loop, never a motor command. The drive loop holds a current goal and never blocks on a tier.]

**The recommended runtime.** Three tiers, three rates, one question each: the lidar answers *am I about to hit something* and is the only path that can stop the car; YOLO answers *which way to steer*; OWLv2 answers *have I found it* and decides whether the cloud is called at all. The cloud returns a bearing, not a move, which is why a 3.5-second round trip costs goal staleness rather than stopping the robot.

### What the compile result actually changed

| | Rejected: Pi 5 + Hailo-8L ($70) | Recommended: Jetson Orin Nano (~$400) |
|---|---|---|
| YOLO11s, reactive | compiles, 92 FPS (HEF) | same role, TensorRT |
| OWLv2, search | does not allocate (73 layernorm, 38 softmax) | runs, 2.1 s/frame, ~150M params, INT8 |
| Into the trigger gate | no signal; only cold_search fires (a timer) | candidate_sighting fires on evidence |
| Search proposal recall | 4% | 74–100% |
| Outcome | The robot can drive past its target. | 8 GB left for SLAM and nav2. |

**One missing edge is the whole decision.** Both boards run the reactive tier identically: YOLO compiles for the Hailo off the shelf. The difference is the single arrow from search proposal into the trigger gate: without a model that can serve it, `candidate_sighting` never fires on evidence and the system falls back to a timer. The board is not being bought for throughput; it is being bought for one arrow.

### Does YOLO survive the board change?

**Yes, but for one reason, and it is rate, not accuracy.** OWLv2 runs at 2.1 s/frame, which is 0.5 Hz. At 0.3 m/s that is **63 cm of travel between decisions**. Nothing steers on that. The reactive tier needs 15–30 Hz and OWLv2 cannot serve it at any input size.

It is worth being clear that this is *not* an accuracy argument. At close range OWLv2 is the better detector: 33/33 on the approach walk against the shipped pipeline's 86%. YOLO stays because it is fast, and only because it is fast.

**And its justification changes between the two boards, which the diagram above understates.** On Pi + Hailo, YOLO was the only detector that could run at all. On a Jetson it is a deliberate choice to spend a cheap model on the fast loop. Three concrete things change with it:

- **The runtime is not a HEF.** It becomes a TensorRT INT8 engine. The compile step still exists; it is a different toolchain, and a far less exotic one.
- **The 92 FPS figure does not transfer.** That is 10.9 ms per invocation measured on the Hailo-8 series. YOLO11s on an Orin Nano is *unmeasured in this project*. It will comfortably clear 30 Hz, but that is an expectation, not a number.
- **The 86% does transfer**: it is a property of the model and the corpus, not of the chip.

> Two models now share one processor, and one of them is 63× the other's frame budget.
> *The scheduling question the Hailo plan did not have.*

This is the real cost of consolidating onto one board, and it deserves naming rather than burying. On Pi + Hailo the accelerator ran the detector while the CPU stayed free for the text tower. On a Jetson, **YOLO and OWLv2 contend for the same GPU**. The reactive frame budget at 30 Hz is 33.3 ms; an OWLv2 inference is 2.1 s: **63 reactive frames long**.

Contention itself is not new (the Hailo plan already budgeted a detector, a floor mask and CLIP against one 33 ms frame), but the magnitude is: those were 7–50 ms jobs. A 2.1-second one needs a real answer: preemption, separate CUDA streams with priority, or simply accepting dropped reactive frames while a search inference runs. **There is no answer yet, and it is an open item, not a solved one.**

## P7, the re-run: what a rented GPU changed

Two A10G instances, 3.7 hours, $3.70, both torn down. It was run because of a **scope error**, not a hardware need: every figure above had been measured on four of the corpus's eight labeled walks.

- **fp16 costs no accuracy.** Identical true positives at every budget, gates matching to three decimals, **1.8× faster**. Every hardware argument here assumed a quantized ViT keeps its accuracy and none had measured it. **INT8 still has not been measured**, and the projections below assume it. That is now the load-bearing gap.
- **The Orin projection moved 2.4×.** From 51 ms to **124 ms** (8 Hz), once GPU and CPU were measured separately instead of derived. The derivation had been 65% wrong on the CPU term. Two independent estimates of the same quantity disagreeing is the signal that a fifth measurement is cheaper than a fourth assumption.
- **The bottleneck is not the model.** At INT8 on a 1280 capture an Orin spends **36 ms detecting and 229 ms resizing the photograph**: OWLv2's own anti-aliased resize, in Python, on the CPU. Fix the resize, not the input: VGA is *upscaled* to 960 and loses exactly the detail the distant targets need.

The Orin figures in this section are projections from the GPU and CPU measurements, not runs on a Jetson.

### And three things it reopens in the architecture

- **YOLO is not redundant.** At 8 Hz OWLv2 cannot serve a 15–30 Hz reactive tier. The claim that one model could replace three rested on the 51 ms figure and is withdrawn.
- **The out-of-vocabulary gap is an odometry problem, not a perception one.** YOLO has no COCO class for a laundry basket, so only OWLv2 can identify it, at 8 Hz. But the target is *static*: the only thing moving the bearing is the robot, which encoders and the IMU already measure. A detection becomes a goal pose; the reactive tier recomputes the bearing from odometry at 30 Hz and re-detection corrects drift.
- **Arrival must move off the cloud.** `target_reached` is read from the cloud reply today, so it lands ~5.6 s late: **1.7 m of overshoot** at 0.3 m/s, past the thing the robot was stopping at. It should be the lidar measuring range at the bearing OWLv2 supplies.

## Decision: what to buy, and what not to revisit

### The recommendation

A **Jetson Orin Nano**, sized for a 150M ViT rather than a 2–4B VLM. The board costs roughly $320–430 more than the Pi 5 plan it replaces.

**The case is materially cheaper than it was.** Every previous costing assumed the board existed to run a multi-billion-parameter VLM at INT4, which is what raised the objection that 8 GB shared with the GPU cannot hold SLAM, nav2, a detector and a VLM at once. Dropping the local VLM removes that objection rather than paying for it.

### Three things the compile result does not touch

- **The reactive tier's part.** YOLO11 n/s/m compile for the Hailo-8L off the shelf and measure 86% close range at 92 FPS. A two-board split (Hailo for reactive, a second board for search) stays a real option, and a worse one on power and cost than one Jetson doing both.
- **OWLv2's accuracy.** 82% at three false positives over the full 610-frame corpus (24 points clear of the shipped pipeline at a ninth of the latency) and, per walk, 68/68 visible frames at zero false positives with 100% precision against the cloud's 23% on the walk that broke the identity tier. Those are PyTorch numbers and they are why the model is worth a board at all.
- **The host/accelerator split.** Text tower on the CPU, five per-patch tensors joined with one matmul on the host. That division is correct on a Jetson too; only the accelerator changes.

### What is still open

- **Two tiers now share one GPU.** An OWLv2 inference is 63 reactive frames long. Scheduling that against a 15–30 Hz loop is unsolved, and it is a problem the two-chip Hailo plan did not have.
- **YOLO11s on an Orin Nano is unmeasured.** The 92 FPS everyone quotes is a Hailo-8 number. The expectation is comfortable, but a hardware-day benchmark should replace the expectation.
- **Nothing here was measured on silicon.** No executable was produced, so INT8 quantization effects on accuracy are unmeasured. That is a hardware-day item.
- **Calibration data is at the limit.** The compiler wants 1024 frames for its higher optimization levels; the entire corpus is 968. More calibration means more walks, not a bigger machine, and a statistics pass over the full corpus runs ~5.4 h per configuration on CPU, so a deployable build wants a GPU host.
- **A newer compiler could reverse this.** The limit is the allocator, not the model. The loop is one command from re-running, which is the reason it was built rather than the answer being looked up.

All figures are reproducible from the committed records: per-frame scores under `evaluations/`, compile reports and compiler logs under `evaluations/hailo/`. Scoring is `control/perception_eval.py`; the compile loop is `tools/hailo/`. Timings compare models to each other on one laptop, never model to robot.

</details>
