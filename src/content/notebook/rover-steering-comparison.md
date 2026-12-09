---
title: "Can a vision model tell the robot which way to turn?"
description: "Small models on the robot and large ones in the cloud, asked the same steering question on the same frames. Turning toward a visible target is solved; knowing where to search is not."
date: 2026-10-20
tags: [perception, vision-models, evaluation, jetson]
sourceArtifact: "433a0a79-8780-4944-9ae5-5830c97658b2"
---

With the parts wired together, the robot could map a house and drive to any spot the brain picked. The brain still had to pick. Looking at one camera frame, which way should the robot turn? And if the thing it is looking for is not in the frame, which way should it go to find it?

Vision models, AI models that read pictures and answer questions about them, looked like the natural answer. We had small ones that run on the robot's own Jetson computer, for free and without a network, and large ones in the cloud that cost money per question and take seconds to reply. So in October 2026 we asked them all the same steering question, on the same frames, and scored the answers against labels written down before any model ran.

The answer came in two halves. Turning toward a target the camera can see is solved: the best combination on the Jetson, the robot's computer, was right 53 times out of 60 on recorded phone frames. Knowing where to search when the target is out of sight is not solved by any model, on the robot or in the cloud. That answer has to come from the map.

## The test: 60 frames with the target, 42 without

The frames with the target in view were 60 real photos, drawn at random from walks recorded with a phone. One person labelled each before any model ran, by which third of the frame held the target: left third means turn left, centre third means go forward, right third means turn right. The bar, set beforehand, was 80%: 48 of 60. A model that gave no answer counted as wrong. These were scored on a desk; no model drove the real Rover.

The frames without the target were 42 pictures from the simulator, two in each of 21 simulated houses. There, the right answer was the direction of the first metre of the shortest route to the hidden target. Always guessing the most common direction would score 43%, so the bar was 58%.

There was also a mirror test: ask again with the frame flipped left to right. A model that is really looking should swap left and right. One that is guessing will not.

## Asked "left, right or forward?", the small model always said forward

The first local model was Qwen2.5-VL-3B, a small vision-language model running on the Jetson. Asked "left, right or forward?", it said forward on all 142 frames, in two different builds of the engine. Four more small models were tried later, and all four said forward on every frame too. They could tell which side the target was on, faintly, but never enough to outweigh "forward".

Asking a different question changed everything. Asked "is the target here, and where?", Qwen drew a box around it, and the box pointed the right way on 90% of the frames where it answered. The best single tier on the Jetson was not a language model at all: YOLOE plus CLIP, a fast object finder whose crops are then matched against the words for the target. It steered right on 45 of 60, and on 92% of the frames where it answered. Neither reached the bar alone, because both sometimes stayed silent.

## The cloud models were better at looking than at deciding

The cloud models had the same test. Opus 4.5, the model the project used in the cloud, read the target's direction right on 46 of 60, and its chosen move on 42. Opus 5.5 was right every time it named a direction, but on 11 frames it said the target was not visible. GPT-6 Astra was the first model of any kind to reach the bar with the target in view: 56 of 60.

But steering is not the cloud's real job in this design. Its job is the final check: "is this really the target?", before the robot reports it found. On that question Astra said yes too readily. On 299 labelled real frames it was right on only 56.1% of its yeses, against Opus 4.5's 67.9%, with a bar of 77.9%. Fifty-seven of its 58 false yeses were the same mistake: a teal bin taken for a blue bottle. Opus 4.5 kept the job.

| With the target in view | Right of 60 |
|---|---:|
| Qwen, asked "left, right or forward?" | 28 |
| Qwen's box | 42 |
| YOLOE + CLIP | 45 |
| Opus 4.5, target direction | 46 |
| Opus 5.5, target direction | 49 |
| Florence-2 alone | 56 |
| GPT-6 Astra, target direction | 56 |
| Gate: YOLOE + CLIP, then Florence-2 | 53 |

Qwen's 28 "right" answers to the direction question are simply the frames where forward happened to be correct; it never chose a side.

## On the Jetson, a gate of two models reached the bar, and then ran out of memory

One more small model, Florence-2-base, steered better than any other on the Jetson: 56 of 60, in under a second. The catch was that it drew a box on every frame, including all 40 real frames that had no target in them. A model that always sees something cannot be trusted to say what is there.

So we built a gate. YOLOE plus CLIP runs on every frame. If it sees the target, its own box steers. If it saw the target in one of the last three frames but lost it now, Florence-2 is asked. On the Jetson, the gate was right on 53 of 60, answered on only 2 of the 40 empty frames, and on the frames where Florence-2 was asked, nine answers in ten came within 0.81 s. All three met their bars.

Then the memory test. Qwen's shrunk build is the model that checks identity at arrival, on the Jetson. With Qwen and Florence-2 both loaded, adding YOLOE plus CLIP left 25 MB free, and the system killed Florence-2 on its first request. The Jetson can hold one or the other: Qwen, which checks identity but steers less well, or Florence-2 behind the gate, which steers better but sends every identity check to the paid cloud.

A second problem showed up when the photos were shrunk toward the size the robot's own camera produces. At 640 pixels wide the gate dropped to 48 of 60, a fail, because YOLOE plus CLIP spotted the target less often. The gate was not adopted. That choice waits for frames from the Rover's own camera.

The test also caught a bug. The robot's client for Qwen had assumed the wrong image size, so on large phone frames every box landed at 0.65 of its true position. It was fixed, pinned by a test, and the scores above use the corrected boxes.

## Out of sight, no model knows where to look

The second half of the test was the one that mattered for a search. With the target hidden, every model scored below simply guessing the most common direction.

| Target out of view | Right of 42 |
|---|---:|
| Always guess the most common side | 43% |
| Opus 4.5 | 16 (38%) |
| GPT-6 Astra | 12 (29%) |
| Opus 5.5 | 9 (21%) |
| Qwen | 7 (17%) |

Under the mirror test, Opus 4.5's answer flipped consistently only 36% of the time. The lesson is that the answer is not in the picture. When the target is out of view, a single frame says nothing about where it is, so every model guesses. Seeing is solved; searching is not a vision question.

So the search does not ask the camera where to go. It drives to frontiers, the edges where the explored part of the map meets the unexplored. Choosing that way was already the design, and in the simulator it had lifted arrivals from 2 to 16 while cutting cloud calls from 765 to 6. A learned ranker that orders the frontiers saved 11% of goals, short of its 20% bar, so the simple rule stayed the default. Update, December 2026: a later learned chooser, given facts about rooms and far more practice houses, cut trips by 43% in the simulator when rooms were named, and by 14 to 22% at the median without names; the version without names became the default on 31 October; [A thousand practice houses](../a-thousand-houses/) tells that story. The next idea in line was a room prior: common sense such as "a charger is likelier in an office or a kitchen", added as one more input to that ranker.

## What it led to

This test closed the question of whether a vision model could steer the search, and handed it to the map. Where to look next in a house the robot has never seen, using frontiers, memory of where things were last seen and common sense about rooms, is the subject of the next chapter, Learning to search.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Steering comparison, updated 20 October 2026, with the newest update first.*

YOLOE + CLIP, Qwen2.5-VL-3B on the Jetson (the shrunk VE engine and the full engine), and Opus 4.5 on Bedrock, asked the same steering question on the same frames. Opus 4.5 ran on 2026-10-17 for $2.45; Opus 5.5 ($3.38) and GPT-6 Astra (about $1.29 or more) the same day.

The real frames are phone frames from recorded walks, scored offline; the out-of-view frames are simulator renders. No model drove the real Rover.

## Answer

**Local Qwen cannot steer with the direction question, on either engine.** Asked "left, right or forward?", it said **forward on all 142 frames** (60 with the target in view, 40 without, 42 simulator renders), on the shrunk VE engine and the full engine alike. Its left/right probabilities hold only a faint trace of the scene (the mirror test picks the right side on 21 of 32 frames, bar 24).

**Qwen's box steers well when it gives one.** Asked "is the target here, and where?", its box points the right way on 90% of the frames it answers, 42 to 44 of 60 overall. **YOLOE + CLIP is the best single local tier**: right on 45 of 60, 92% when it answers. No local tier reaches the 80% bar alone. Run in the shipped order (perception first, Qwen's box when perception is silent), the two are right on 51 of 60 (85%).

Out of view, no local tier gives a search direction. That is why 3.80.G lets explore choose where to look.

## Update, 2026-10-20 (newest): YOLOE + CLIP gates Florence-2 (3.80.S)

**Florence-2-base is the best local steerer measured (56 of 60, 0.58 s), but it draws a box on every frame**, including all 40 without the target (3.80.R). So it can only steer when something else says the target is there. 3.80.S built that gate out of YOLOE + CLIP.

**Also tried the same day (3.80.T): PaliGemma 2 at 4 bits on the board.** It steers 55 of 60 alone, but it draws a box on 28 of 40 frames without the target, and each answer takes 2.9 s beside YOLOE + CLIP (Florence: 0.6 s). As the gate's backup it gives the same 53 of 60 as Florence. It also failed its own test as an identity checker (93.7% precision; bar 95%), and beside YOLOE + CLIP it left 137 MB free. Florence stays the better backup steerer.

**How the gate works:** YOLOE + CLIP runs on every frame. If it detects the target, its own box steers. If it detected the target in any of the 3 frames before this one but not in this one, Florence's box steers. If neither, YOLOE + CLIP's unsure candidate steers if there is one; otherwise the frame gives no steer.

**Result on the board (15 W):** right on **53 of 60** in-view frames (YOLOE + CLIP alone 44; with VE's box as backup 51), only **2 of 40** answers without the target, 94.6% the same when mirrored, and **0.81 s** at the 90th percentile on the frames where Florence is asked.

| Phone frames, board, 15 W | In view, right of 60 | Out of view, answered of 40 | Mirror | p90 where asked |
|---|---:|---:|---:|---:|
| YOLOE + CLIP alone | 44 | 1 | 93.3% | 191 ms |
| **The gate: YOLOE + CLIP, then Florence** | **53** (met) | **2** (met) | 94.6% | **0.81 s** (met) |
| The gate with VE in Florence's place | 50 | 1 | 92.2% | 2.52 s |
| Florence alone | 56 | 40 (failed) | 96.7% | 0.75 s |
| VE's box alone | 42 | 0 | 97.7% | 2.37 s |

**Memory, measured the same way for both:** free memory sampled every second from before the second model loads, the same frames, YOLOE + CLIP loaded beside it.

| Beside YOLOE + CLIP | Free before | Median | Lowest | Drop to lowest |
|---|---:|---:|---:|---:|
| Florence, run 1 | 5,397 MB | 2,761 | 2,025 | 3,372 MB |
| Florence, run 2 | 5,449 MB | 2,718 | 2,331 | 3,118 MB |
| VE | 5,409 MB | 683 | 346 | 5,063 MB |
| Florence **and** VE | 5,358 MB | – | 25 (failed) | Florence OOM-killed |

The bar written beforehand was VE's own figure from 3.78 (2,978 MB), which came from a different benchmark; against it the gate failed (3,372 MB). Measured the same way, Florence beside YOLOE + CLIP uses about **2 GB less** than VE beside it. The two Florence runs differ by 254 MB, so the gap is not noise.

**But the two together do not fit.** With VE and Florence loaded, 1,059 MB was free. Loading YOLOE + CLIP took it down to 25 MB, and the kernel killed Florence on its first request. The twin stack was unharmed, because the bench servers are marked to be killed first. Since Florence cannot check identity at arrival (it boxes 40 of 40 empty frames), the board can hold one or the other:

- **VE:** checks identity, and its box steers 42 of 60 (50 behind the gate).
- **Florence behind the gate:** steers 53 of 60, and every arrival's identity check goes to the cloud.

**Smaller frames hurt YOLOE + CLIP, not Florence.** The phone frames are 1280×720 or 640×480. Shrunk to the depth camera's 640 width and to 320:

| Right of 60 | Phone frames | 640 wide | 320 wide |
|---|---:|---:|---:|
| YOLOE + CLIP alone | 44 | 42 | 21 |
| Florence alone | 56 | 56 | 51 |
| The gate | 53 | 48 (failed) | 27 |

At 640 the gate loses frames because YOLOE + CLIP detects less often, so the gate opens on 6 frames instead of 9. Frames only re-saved as JPEG (the 11 already 640×480) scored the same, so the loss is the resize. A shrunk phone frame does not show the Rover's lens or field of view; the OAK-D Lite's colour camera is 13 MP and its two depth cameras are greyscale. Not adopted; to be decided on the Rover's own frames.

## Update, 2026-10-18: should Astra replace Opus 4.5 as the identity check?

**No.** The cloud's real job in the tiered design is confirming "is this really the target?" before `found`. On 3.48's 299 labelled real frames (74 with the target), Astra said yes on all 74 true frames (recall 100%) but also on 58 frames without the target, so it was right on only **56.1%** of its yeses, against Opus 4.5's **67.9%**. The bar was 77.9%. 57 of its 58 false yeses were the teal bin mistaken for a blue bottle.

| Identity check, 299 frames | Precision | Recall | Teal bin yes (of 34) |
|---|---:|---:|---:|
| Opus 4.5 (recorded) | 67.9% | 97.3% | 34 |
| GPT-6 Astra | 56.1% (failed) | 100% | 29 |
| Qwen2.5-VL-3B, local (3.48) | 97.4% (met) | 51.4% | 0 |

Astra steers best and confirms worst: it says yes readily. Opus 4.5 stays. Cost about $2.23 as reported.

## Update, 2026-10-17: GPT-6 Astra and Opus 5.5 on the same frames

**GPT-6 Astra is the first model of any kind to reach the 80% bar with the target in view.** Its reading of where the target is was right on **56 of 60** frames (93%), and all 36 clear frames; its chosen move on **48 of 60** (80%, exactly the bar; 9 of its 12 misses were STOP). It was also the most consistent under the mirror test (95% in view).

**Opus 5.5 is right whenever it names a direction** (49 of 49), but on 11 in-view frames it said the target was not visible, so it scores 49 of 60 (82%, meets the bar) on direction and 44 of 60 (73%, fails) on its move.

**Out of view, neither has a search direction:** Astra 12 of 42 (29%), Opus 5.5 9 of 42 (21%, STOP on 19), both below always guessing the more common side (43%). So the design is unchanged: explore chooses where to look. Cost: Opus 5.5 $3.38; Astra $1.29 as reported, a floor, because Bedrock left the image out of its token count.

## Update, 2026-10-17: Opus 4.5 on the same frames

**The cloud steers no better than the local tiers.** With the target in view, Opus 4.5's own reading of where the target is (left, centre or right) was right on **46 of 60** frames, and its chosen move on **42 of 60**. The best local results were InternVL3.5-4B's box at 52–53 and YOLOE + CLIP followed by VE's box at 51. Eleven of its misses were STOP, the arrival answer its prompt gives when the target is close; on the 36 clear frames it was right on 34. Nothing reached the 80% bar.

**Out of view, it has no search direction either:** 16 of 42 renders (38%), below simply always guessing the more common side (43%). Mirrored, its out-of-view answer flipped consistently only 36% of the time.

That settles the comparison: no tier, local or cloud, says where to search, so explore choosing where to look (3.80.G) stays the design. The run cost $2.45.

## Update, 2026-10-17 (latest): the Jetson can afford asking VE on every free frame (3.80.P)

**Asking the local VLM on every free frame costs perception almost nothing.** On the Jetson at 15 W, with the robot stack, SLAM and nav2 running and YOLOE + CLIP checking real frames 4 times a second, VE answered 64 questions a minute through a 20-minute mission. Perception's slowest 10% of frames stayed at or under **171 ms** (the budget is 250). At today's pace (11 questions a minute) the figure was 139 ms.

**Memory held too:** the lowest free memory was **823 MB** (floor 500 MB), no process was killed for memory, VE was still alive at the end, and the wheel loop never ran late (0 of 14,598 ticks).

Before measuring, the branch was moved onto the latest `dev`. It applied without conflicts and changed no simulator result: 17 of 21 at every-frame pace, 12 of 21 at today's pace. Two rounds of review fixed four small leaks on refused or cancelled starts. The full test suite passes.

**Now the default when a local VLM is set up (the owner's option a):** such a mission asks VE on every free frame. A cloud-only mission keeps one question per 6 frames. Review caught one trap: a set-up but dead VE had been handing every one of those fast questions to the paid cloud. Now any question that falls through to the cloud waits the cloud's own pace of 6. In a test with VE down and the cloud failing, that was 10 cloud calls in 60 frames instead of 55, the same as a cloud-only mission.

### Perception under VE load (Jetson, 15 W, one 20-minute mission each)

| Pace | VE questions a minute | Perception p90 | Lowest free memory | Memory kills | Late wheel ticks |
|---|---:|---:|---:|---:|---:|
| Every free frame | 63.8 | 171 ms (met) | 823 MB (met) | 0 (met) | 0 |
| One per 6 frames (today) | 11.0 | 139 ms | 803 MB | 0 | 0 |
| Bar | – | ≤ 250 ms | ≥ 500 MB | 0 | – |

The simulator's own perception is ground truth and loads no model. So, as in 3.58, 3.78 and 3.81, the real YOLOE + CLIP load is one pipeline at 4 Hz on the 299 real frames, run beside the mission. Perception was blind to the target, so only VE could find it. The cloud was switched off (free), so an arrival ends "arrived, unconfirmed". The 20 MB difference in free memory between the two runs is within run-to-run noise (about 60 MB).

## Update, 2026-10-17 (later): InternVL3.5-4B on TensorRT, and the local box finishing the job

**InternVL3.5-4B built the way VE is (TensorRT, 4-bit, reduced vocabulary) is fast and fits, but still cannot confirm arrivals.** It answers in 0.6–0.8 s (llama.cpp: 5.9 s) and uses 2,968 MB (bar 3,000). But it says yes to almost anything: 58–68% precision on the 299 arrival frames (bar 95%; VE 97%), worse than under llama.cpp. The full-vocabulary build is the same, so the cut is not the cause. The build cost about $1.13.

**Its box is the best local steering measured: 52–53 of 60** (VE's box 42, YOLOE + CLIP 45), every clear frame right. The same eagerness shows here too: it draws a box on 11–12 of 40 frames without the target. VE stays.

**Bearing plus range now finishes the job on the local box (3.80.O).** With perception made blind to the target in the simulator, explore used to reach it in 0 of 21 houses. Now the local VLM's box steers the last half metre and judges the arrival, and the cloud alone confirms it. Asked at today's pace (one question per 6 frames), it reaches the target in 12 of 21 (bar 15: failed). Asked on every free frame, 17 of 21 (met). In every arm nothing was declared found away from the target. The local model never confirmed its own sighting. With the cloud down, arrivals ended "arrived, unconfirmed", never "found".

### The local box finishes the approach (simulator, 21 houses, perception blind)

| Arm | Reached the target | Found | Found away from it | Ended |
|---|---:|---:|---:|---|
| Before 3.80.O (today's code) | 0/21 | 0 | 0 | exhausted 20, out of time 1 |
| 3.80.O, asked every 6 frames (default) | 12/21 (failed) | 12 | 0 | exhausted 8, out of time 1 |
| 3.80.O, asked every free frame | 17/21 (met) | 17 | 0 | exhausted 4 |
| … with 5% false yes on furniture | 16/21 | 16 | 0 | exhausted 5 |
| … the cloud always says no | 17/21 | 0 | 0 | exhausted 20, out of time 1 |
| … the cloud down (5 houses) | 4/5 | 0 | 0 | arrived unconfirmed 4 |
| Perception seeing (reference) | 15/21 | 15 | 0 | exhausted 3, out of time 3 |

The local VLM and the cloud are stand-ins that read the simulator's report, so this measures the plumbing (approach, close-in, arrival, the cloud guard), not VE's eyes. Asking on every free frame would keep VE busy beside YOLOE + CLIP on the board; perception's latency under that load is measured before it becomes the default. Live, on the ROS stack against the simulator with perception blind, at today's pace: found in 6 of 8 houses, each arrival 0.51–0.54 m from the target with one cloud call, and **0 chassis contacts** (closest 6.7 cm).

## Update, 2026-10-17: four more local models (3.80.M)

**None of the four can replace VE.** InternVL3.5-2B, InternVL3.5-4B, Youtu-VL-4B and MiniCPM-V 4.0 ran under llama.cpp (4-bit) on the Jetson, beside the idle stack, on the same steering frames and the same 299 arrival frames. A replacement had to pass all three bars: arrival precision ≥ 95% and recall ≥ 85%, steering ≥ 34 of 60, and memory ≤ 3,000 MB. None did.

**All four say FORWARD on every frame** when asked for a direction, exactly as Qwen did. Their left/right probabilities do flip with the mirror (InternVL3.5-4B on 31 of 32 turn frames), so they see the side but never let it outweigh "forward".

**InternVL3.5-4B is the best local steerer yet:** its box turns the right way on **50 of 60** (83%; YOLOE + CLIP 45, VE's box 42) and it drew no box on any of the 40 out-of-view frames. But at arrival it says yes too easily (82.8% precision), it needs 3,677 MB, and it takes 5.9 s to decide.

**MiniCPM-V 4.0 matches VE at arrival** (97.3% precision, 97.3% recall, in 2,836 MB) but steers no better than Qwen's direction question (28 of 60).

DeepSeek was not run: DeepSeek-VL2-Tiny has no llama.cpp or TensorRT Edge-LLM support and no GGUF, and is about 6.7 GB in fp16; DeepSeek-OCR only reads text.

### The four new models against VE

| Model | Steer (box), of 60 | Arrival precision / recall | Memory | Decision p90 | Bars failed |
|---|---:|---:|---:|---:|---|
| InternVL3.5-2B | 17 | 100% / 20% | 2,117 MB | 3.6 s | steer, arrival |
| InternVL3.5-4B | 50 (met) | 82.8% / 97.3% | 3,677 MB | 5.9 s | arrival, memory |
| Youtu-VL-4B | 37 | 34.1% / 100% | 4,398 MB | 2.9 s | arrival, memory |
| MiniCPM-V 4.0 | 8 | 97.3% / 97.3% (met) | 2,836 MB | 3.2 s | steer |
| Qwen VE (shipped) | 42 | 97.2% / 94.6% | 2,978 MB | 1.1 s | – |

Steer = the box from the arrival question, its centre's third against the label; the direction question scored 28 of 60 for every model. Arrival is the better of two prompts (our JSON prompt for all four). Youtu-VL also drew boxes on 16 of 40 frames without the target. Youtu ships no 4-bit file; it was quantized on the board from the publisher's F16. Every file's SHA256 matched Hugging Face's.

## Update, same day: RoboBrain2.0-3B

**RoboBrain2.0-3B (BAAI) steers where Qwen does not.** It has Qwen2.5-VL-3B's architecture but was retrained for robots. Built the way VE is built (4-bit, the same 17,920-token vocabulary, FP8 embedding) and run through the same service, it turns the right way on **41 of 60** in-view frames (Qwen: 28, all FORWARD). On the 36 clear frames it gets 31 (86%), and on the Rover's own 640×480 frame size it gets 10 of 11.

**It fits like VE.** Under the same 20-minute mission beside the full stack, free memory bottomed at 2,484 MB (VE: 2,476), with no OOM kills and no late wheel ticks. Direction answers take 1.36 s p90.

**It cannot replace VE: it fails the arrival check.** Asked "is the target here?" on the 299 identity frames, it says yes too readily: 62.7% precision with a prompt in its own box format, 88.0% precision and 89.2% recall with our JSON prompt, against the bars of 95% and 85% (VE: 97.2% and 94.6%). No single cut-off reaches both bars. VE stays the local model.

**It is not reliable yet.** It misses the 80% bar (41/60), cannot say where to search (12 of 42 renders), and flips consistently under the mirror on only 63% of frames. The TensorRT build cost about $1.21.

### RoboBrain2.0-3B against Qwen

| Model, runtime | In view, right | Clear frames | Side right (turn frames) | Search renders | L / F / R answers |
|---|---:|---:|---:|---:|---:|
| RoboBrain, TensorRT (VE's recipe) | 41/60 | 31/36 | 24/32 | 12/42 | 7 / 25 / 28 |
| RoboBrain, TensorRT (full vocabulary) | 42/60 | – | – | 11/42 | – |
| RoboBrain, llama.cpp 4-bit | 36/60 | 23/36 | 29/32 | 17/42 | 11 / 10 / 39 |
| Qwen2.5-VL-3B, llama.cpp 4-bit | 28/60 | 20/36 | 0/32 | 7/42 | 0 / 60 / 0 |
| Qwen2.5-VL-3B, VE (shipped) | 28/60 | 20/36 | 0/32 | 7/42 | 0 / 60 / 0 |

Truth on in-view frames: 11 LEFT, 28 FORWARD, 21 RIGHT. Under llama.cpp RoboBrain leaned right; the TensorRT build says FORWARD more often and picks fewer sides. The vocabulary cut costs one frame (42 to 41).

## Two corrections to the question

- **"Full VE" is a mix of two engines.** VE *is* the shrunk engine: its vocabulary is cut to 17,920 tokens and its embedding is stored in FP8 so it fits beside the robot stack. The unshrunk one is the full engine. This test ran both.
- **The vocabulary cut was not the only reason Qwen said "forward".** F4's second pass already asked for `Move: <word>`, so the words VE kept (" left", " forward", " right") were all reachable and held 97-98% of the probability. It still said forward on 10 of 10. The full engine was still a fair test, because the cut renormalises every probability and FP8 blurs the embedding. It came out the same: forward on 142 of 142.

## Target in view: does the tier turn toward it?

60 real frames drawn at random from the 535 labelled "target visible" (at most 8 per walk), not from perception's detections. I labelled each frame before any model ran by which third of the frame held the target's centre: left third means LEFT, centre third means FORWARD, right third means RIGHT. The truth is 11 LEFT, 28 FORWARD and 21 RIGHT. A tier that gives no steer counts as wrong. The bar is 80% (48 of 60).

| Tier | Right steer | Wrong steer | No answer |
|---|---:|---:|---:|
| YOLOE + CLIP | 45 | 4 | 11 |
| Qwen full · box | 44 | 5 | 11 |
| Qwen VE · box | 42 | 4 | 14 |
| Qwen VE · direction | 28 | 32 | 0 |
| Qwen full · direction | 28 | 32 | 0 |
| Opus 4.5 · target direction | 46 | 12 | 2 |
| Opus 4.5 · action | 42 | 18 | 0 |
| Opus 5.5 · target direction | 49 | 0 | 11 |
| Opus 5.5 · action | 44 | 16 | 0 |
| GPT-6 Astra · target direction | 56 | 4 | 0 |
| GPT-6 Astra · action | 48 | 12 | 0 |
| Perception, then Qwen box | 51 | 4 | 5 |
| Florence-2-base alone (3.80.R) | 56 | 4 | 0 |
| PaliGemma 2 at 4 bits alone (3.80.T) | 55 | 5 | 0 |
| Gate: perception, then Florence (3.80.S) | 53 | 4 | 3 |

The direction question's 28 "right" answers are just the FORWARD frames: it never chose a side. "Perception, then Qwen box" combines two tiers; it was not a pre-stated arm, so it is recorded but not judged. The two Florence rows ran on the board later (3.80.R, S); Florence alone also answered on all 40 frames without the target, the gate on 2.

| Tier | Right | Answered | Right when answering | Turn frames right | I1 (≥ 80%) |
|---|---:|---:|---:|---:|---|
| YOLOE + CLIP | 45 (75%) | 49 | 92% | 22/32 | failed |
| Qwen full, box | 44 (73%) | 49 | 90% | 21/32 | failed |
| Qwen VE, box | 42 (70%) | 46 | 91% | 21/32 | failed |
| Qwen VE, direction | 28 (47%) | 60 | 47% | 0/32 | failed |
| Qwen full, direction | 28 (47%) | 60 | 47% | 0/32 | failed |
| Opus 4.5, target_direction | 46 (77%) | 58 | 79% | 20/32 | failed |
| Opus 4.5, action | 42 (70%) | 60 | 70% | 19/32 | failed |
| Opus 5.5, target_direction | 49 (82%) | 49 | 100% | 24/32 | met |
| Opus 5.5, action | 44 (73%) | 60 | 73% | 24/32 | failed |
| GPT-6 Astra, target_direction | 56 (93%) | 60 | 93% | 30/32 | met |
| GPT-6 Astra, action | 48 (80%) | 60 | 80% | 30/32 | met |

On the 36 frames whose target is neither near a third line nor filling the view, every box and detection that answered was right. All their misses are silence.

## Target out of view: where to search?

42 simulator renders, two in each of the 21 sweep houses, with the target out of view. The truth is the direction of the first metre of the shortest floor path to the target: FORWARD if within 30° of the heading, otherwise LEFT or RIGHT. That gives 17 LEFT, 7 FORWARD and 18 RIGHT. Always answering the most common direction would score 43%, so the bar is 58%. YOLOE + CLIP has no search answer by design.

| Tier | Right | Answers | Mirror test on probabilities | I2 (≥ 58%) |
|---|---:|---|---:|---|
| Qwen VE, direction | 7/42 (17%) | FORWARD × 42 | 21/35 | failed |
| Qwen full, direction | 7/42 (17%) | FORWARD × 42 | 19/35 | failed |
| Opus 4.5, action | 16/42 (38%) | RIGHT, LEFT and FORWARD mixed | 15/42 (answers) | failed |
| Opus 5.5, action | 9/42 (21%) | STOP × 19, LEFT 13, FORWARD 9, RIGHT 1 | 22/42 (answers) | failed |
| GPT-6 Astra, action | 12/42 (29%) | RIGHT 20, FORWARD 12, LEFT 8, STOP 2 | 28/42 (answers) | failed |

On 40 real frames without the target, YOLOE + CLIP stayed silent on 39 (one false LEFT). Both Qwen boxes stayed silent on all 40, and both direction answers were FORWARD on all 40.

## How we solve "where should I look?"

**The answer is not in the picture.** When the target is out of view, a single frame says nothing about where it is, so every model guesses, and the mirror test shows it. With the target in view the same models steer well (Astra 56 of 60): seeing is solved; searching is not a vision question. The answer has to come from what the robot knows beyond the frame.

| Source of the answer | What it adds | State |
|---|---|---|
| **A map of what's unexplored**: explore drives to the edges of the mapped space (frontiers) | the candidate places to go | built, the design (3.80.G: arrivals 2 → 16, cloud calls 765 → 6) |
| **A learned choice among those frontiers** (reinforcement learning, 3.65) | the order the candidates are visited in | built; default stays the rule (saved 11% of goals, bar 20%) |
| **Memory of where things were seen**: the object inventory (3.46) | each candidate's distance to where the target was last seen | built; empty until real frames name objects |
| **Common sense about rooms**: one cheap model call ranks rooms for the target ("a charger: office, kitchen") | each candidate's room prior | room recognition built (3.51), not wired; ranking not built |
| **What is visible toward a frontier**: a model rates how promising each unexplored edge looks | each candidate's visual promise | not built (the published object-goal navigation approach) |
| **A person's choices**: during a search a person taps the next frontier, and the ranker learns from the taps (imitation) | examples of a good order, as a warm start for the learned ranker | not built; raised 2026-10-20, no criteria yet |

**How reinforcement learning ties to the frontier map.** The frontier map supplies the candidates; RL only decides their order. The learned ranker scores each place the rules already allow (never one the robot could not drive away from) and explore sends the best. Today its ten inputs are all geometry (path length, turn, frontier size, unknown area nearby, past failures), and from geometry alone one frontier looks much like another, which is why it gained only 11%. The layers below it become new inputs to the same ranker: a room prior, an inventory distance, a visual promise sit beside the geometric facts, and training learns how much each is worth. The search gets smarter without a new policy or a new safety argument: a bad weight makes a search slower, never a move unsafe.

**Learning from a person (raised 2026-10-20).** A person's taps teach by **imitation**: copy the expert's choice, not chase a score. They would fill the same ranker's inputs, so they can warm-start it before RL trains on. Decided the same day: the taps are corrections, not takeovers; grabbing the D-pad or pressing Stop still ends the search (3.84). A few hundred taps fit the ten weights, not the network, and a person's reasons ("bins live in kitchens") are lost unless a room prior is among the inputs, which is one more reason to build (1) first.

**Next, in order:** (1) the room prior as a ranker input, trained and judged on the ProcTHOR houses (their imports carry room types) against today's rule, on goals and time to find; (2) the inventory distance, once real frames name objects; (3) visual promise only if a gap remains, since it costs a model call per frontier.

## What each tier costs on the Rover

| Tier | Latency, p90 | Cost a frame | Memory on the Jetson |
|---|---|---|---|
| YOLOE + CLIP | 110 ms (board, 3.33) | $0 | already resident |
| Qwen VE | 1.34 s direction, 2.45 s box | $0 | 2,988 MB; fits (about 1 GB free in normal running, 508 MB at a new target) |
| Qwen full | 1.41 s direction, 2.83 s box | $0 | 3,872 MB; does not fit beside the stack (about 110-210 MB left) |
| Florence-2-base (3.80.R, S) | 0.75 s box (0.81 s behind the gate) | $0 | 3,118–3,372 MB drop with YOLOE + CLIP (VE: 5,063 the same way); does not fit beside VE |
| Opus 4.5 (/navigate) | 3.1 s (p50 2.7 s) | $0.007-0.011 real, $0.0055 render | none on the board |
| Opus 5.5 (laptop, same code) | 4.9 s (p50 3.8 s) | about $0.012 | none on the board |
| GPT-6 Astra (/navigate) | 3.5 s (p50 2.2 s) | ≥ $0.0046 (image tokens not reported) | none on the board |

Qwen round trips went through an ssh tunnel and include 1280x720 frames. On the Rover's own 640x480 frames the direction question took 0.97 s (3.80.F). VE ran beside the idle twin stack; the full engine ran with that stack stopped.

## A bug this test found

The board's Qwen engines are built for 128 to 512 image tokens, so the model sees a 1280x720 frame at 840x448. The brain's client assumed the model's stock limits and divided every box by 1288. On those frames each box landed at 0.65 of its true position, and on 320x200 simulator renders at 1.36. The Rover's own 640x480 frames were never affected. The client is fixed, the fix is reviewed and pinned by a test, and the box scores above use the corrected size. Simulator results from 3.80.D, E and G that used render boxes were measured before the fix; they are flagged in the plan, not re-measured.

## How it was measured

- The criteria and frame sets were written into the plan, and the labels committed, before any model ran (`evaluations/tiered-380/I/`, seed 380).
- One person labelled the frames, by eye, with the thirds drawn. 15 frames have the target's centre within 5% of a third line, and 12 have it filling the view. Both are reported separately.
- YOLOE + CLIP is the shipped pipeline (P ≥ 0.8 a detection), run on the laptop CPU with the same models as the board. No frame fell in the uncertain band, so 3.80.F's candidate steer never fired.
- The mirror test asks every frame again flipped left to right. A consistent tier swaps LEFT and RIGHT and keeps FORWARD. An always-FORWARD answer passes it trivially, so the probability version is shown as well.
- Opus 4.5: 142 frames, each also mirrored, 284 fresh calls through the deployed /navigate, all answered by Opus 4.5; $2.45 against an estimate of $2.60. An action other than LEFT, FORWARD or RIGHT (11 STOPs, 1 REVERSE) counts as wrong, as written beforehand.

</details>
