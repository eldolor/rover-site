---
title: "How the robot's models share the work"
description: "A cheap check on every photo, a small model on the robot when that is unsure, and a paid cloud model as the last resort: who answers what, and what is still switched off."
date: 2026-12-02
tags: [perception, vlm, jetson, simulator]
sourceArtifact: "cd0e35d4-d08d-4875-a802-ed4ed5a920f9"
---

Ask the robot to find your red backpack, and it has to answer three questions over and over: is it in this picture, which way is it, and is that really it? No single AI model answers all three well enough, fast enough and cheaply enough to run on every picture. A big cloud model is clever but slow and paid for per call. A small model on the robot is free but less sure. And no camera model can be trusted to say how far away something is.

So the robot splits the work into tiers, like a shop where a junior assistant handles most questions, a senior colleague handles the tricky ones, and the expensive specialist is phoned only when both are stuck. Every picture gets a cheap check on the robot. A small local model is asked when that check is unsure. The cloud is the last resort. And a separate sensor, the lidar (a spinning laser that measures distance), decides how close things are and whether a move is safe.

That design is built, and much of it is measured on the robot's computer, an NVIDIA Jetson. Some of it is switched off until it is measured on the board, and some results come only from the simulator or from recorded phone walks. This entry says which is which.

## The robot takes one photo at a time

The robot does not watch video. It works in a loop: take one still photo, look at it, decide, make one short move, then take the next photo. Every loop goes through the same first tier, which runs on every photo, for free, on the Jetson.

That tier is two models working as a pair.

1. **YOLOE, the spotter.** Given your words ("red backpack"), it scans the whole photo once and draws boxes around anything that might match. It casts a wide net on purpose: its bar for a candidate is very low, so it rarely misses one.
2. **CLIP, the judge.** It looks at each boxed crop and scores how well it matches your words, against six decoys such as "a wall", "a floor" and "a piece of furniture". The decoys give a crop of plain wall somewhere better to go. Only when your words win with 80% or more does the crop count as a sighting.

Each photo ends in one of three states. *Detected* comes with a direction to turn. *Absent* means the photo was fine and the target is not in it. *Unavailable* means there was no usable photo. The last two are kept apart everywhere, because a dead camera must never look like an empty room.

On the Jetson this pair takes 61 milliseconds per photo at the median, and 83 milliseconds with the whole robot stack running beside it, against a budget of 250. The whole loop, including a short move, takes about a quarter to half a second per photo.

## The cloud is asked only when something has changed

The third tier is a large vision language model in the cloud: a model that reads a picture and answers questions about it in words. At the time this was written it was Claude Opus 4.5, reached through Amazon Bedrock. It understands rooms, doorways and objects, so it can suggest where to look next, not just say what it sees. But one answer takes about 3 seconds and costs about a cent.

Why not ask it about every photo? A 20-minute search is over a thousand photos, so cost adds up fast. In 3 seconds the robot can travel about a metre, so a cloud answer is always late. And the cloud guesses when unsure. On one recorded walk it said "blue bottle" on 44 frames, and 34 of them were a teal storage bin in another room. YOLOE and CLIP rejected all 34. The cheap tier is a check on the expensive one, not only a saving.

So the cloud is asked only on a trigger: at the start of a mission, when YOLOE and CLIP first see the target two photos in a row, after six photos without the target, or when its last advice is eight photos old. Only one question is ever in flight. The robot keeps driving while it waits; when the answer lands, the suggested direction becomes a standing hint. We chose not to wait after replaying eight recorded walks: not waiting gave 14 of 15 target sightings a cloud look instead of 12, with fewer calls.

When choosing a move, the robot follows a simple order. If it sees the target, it turns toward it. If not, it follows the cloud's last hint. If there is no hint, it pivots 45 degrees on the spot and looks again. The safety layer in the robot server sits after all three and can refuse any move. The cloud never steers the wheels directly; it only shapes where the robot looks next.

## Arriving takes two yes answers from two kinds of sensor

A robot that drives up to the wrong bag has found nothing. So arriving takes two separate yes answers. First, YOLOE and CLIP must see the target straight ahead and the lidar must read 0.40 metres or less in that direction, on two photos in a row. Then an identity check looks at that photo, and only a clear "yes" ends the mission as found.

If the identity check cannot be reached, the robot is parked at the target but the mission ends "arrived, unconfirmed", never "found". If it says no, the robot stops trusting that spot and keeps searching.

## A small model on the robot can answer first

The middle tier is the newest. It is Qwen2.5-VL-3B, a small vision language model that runs on the Jetson itself, with no network and no cost per question. With it switched on, the arrival check asks Qwen first and the cloud only when Qwen cannot decide or is not running.

On the hardest question, "is this really the target?", Qwen turned out to be more trustworthy than the cloud: on the same 299 frames, it was right 97.2% of the times it said yes, against 67.9% for the cloud. These accuracy numbers come from recorded phone walks, not the robot; the timings and memory are from the Jetson with the whole robot stack running.

| Is this really the target? | Cloud model | Qwen, first try (llama.cpp) | Qwen, trimmed (TensorRT) | Goal |
|---|---|---|---|---|
| Right when it says yes (precision) | 67.9% | 97.1% | 97.2% | 95% |
| Time to its yes or no, 90th percentile | about 3 s (median 2.9 s) | 3.64 s, missed | 1.32 s, met | 3.6 s |
| Smallest free memory on the Jetson | not on the robot | 296 MB, missed | 606 MB, met | 0.5 GB |

The first program we used to run Qwen, llama.cpp, was accurate but too slow and too big beside the rest of the robot. NVIDIA's TensorRT Edge-LLM, with a trimmed version of the model, passed both. One trim was simple: the model's vocabulary of about 150,000 word pieces was cut to 17,920, the ones it actually uses. The trims saved about 0.8 GB and changed no answer's precision. Qwen also runs in its own process, set so that if memory runs out the system kills it first; a missing Qwen simply hands its questions to the cloud.

We also tried nine other small models against it, and then every model of October 2026 that can draw a box around what it is asked about. None replaced it.

## The small model can judge, but not search

Then we sent every question through Qwen first, and found its limits. These results are from 21 houses in the simulator.

With every question on Qwen and none on the cloud, cloud calls fell from 765 to 0, but successful finds fell from 2 to 0. Neither local tier can say where to go when the target is out of view, so the robot turned in place until time ran out. Asked "left, right or forward?" on 40 real photos, Qwen said "forward" every time; that question is now switched off.

What worked was a different split. Let the map-based explorer, which drives to the edges of the unmapped area, decide where to look, and let the tiers decide what the robot is seeing. Over the same 21 simulated houses, cloud calls fell from 765 to 6 and arrivals at the true target rose from 2 to 16, with no collisions. And when we blinded YOLOE and CLIP on purpose, Qwen's own box led the robot to the target in 17 of 21 simulated houses. On the Jetson, asking Qwen on every photo kept perception within its time budget (171 milliseconds against 250 at the 90th percentile) and left 823 MB free.

All of this is built and switched off by default, until it is measured on the board. One known bug is recorded alongside it: pressing Stop at the wrong moment during a Qwen-led arrival can still end the mission as found.

## Some answers exist only in the simulator

The same models also serve the robot's second job, a survey: no target, just drive until the whole house is mapped, naming rooms and objects along the way. In the simulator, surveys mapped 100 of 100 imported houses. But only 46 of 90 rooms were named well enough, against a goal of all of them, and that is recorded as failed.

On the real car, some of this has no source yet. The simulator simply knows each room's name and each object's identity; a real camera does not. Room names on the car need a cloud question that is specified but not yet wired in. The object list stays empty, because no small model passed the naming test in the previous entry. And the angle the robot turns toward a sighting depends on the camera's field of view, which has not been measured on the Rover's camera yet.

## What it led to

The tiers gave the robot a clear rule: cheap checks every photo, a free local model next, a paid cloud model only when something has changed, and distance only from the lidar. The next step is measuring the local tier on the board and switching it on. That left one tier to choose carefully, the one that costs money and still has the last word when the others cannot decide. The next entry, "Which cloud model should the robot ask when it is unsure?", compares the candidates.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

Four models look at the same camera frame, and each answers a different question. This page shows which model answers what, when the robot pays for an answer, and what is still a plan.

**Status at a glance**

- YOLOE + CLIP: every frame, 61 ms median on the Jetson
- Cloud VLM: on triggers and at arrival
- Local Qwen tier: built, off by default
- Survey: 100 of 100 houses mapped (simulator)
- Room names: 46 of 90 rooms in the simulator (goal: all)

## TL;DR

- **The design:** four models, each answering one question. YOLOE proposes boxes, CLIP checks them, a cloud VLM is asked only on triggers and at arrival, and a local Qwen gives a free second opinion. Only the lidar judges distance and safety.
- **Every frame:** YOLOE + CLIP run at 61 ms median on the Jetson; a cloud answer takes about 3 s and costs about a cent.
- **Local Qwen:** built and asked first at arrival, and more precise than the cloud on the same 299 frames (97.2% vs 67.9%), at 1.32 s with 606 MB to spare on the Jetson. Off by default until measured on the board.
- **Surveys:** 100 of 100 imported houses mapped in the simulator, but only 46 of 90 rooms named (goal: all), recorded as failed.
- **Simulator-only gaps:** on the car, room names have no source yet, the object list stays empty because no namer passed, and the camera's field of view is unmeasured.
- **Next:** measure Qwen on the board and switch it on; when the Rover arrives, measure its camera, rerun timing and reopen the object namers on its pictures.

## The project in brief

> "Go find my red backpack."

vision-picar is a small robot you can ask to find something in your house. It explores rooms it has never seen, recognizes the object from your words, and parks beside it without bumping into anything.

The robot can do two jobs. A **mission** looks for one named thing and ends when the robot is parked beside it. A **survey** has no target: the robot drives until the whole house is mapped, and names the rooms and the things in them as it goes.

| Part | What | Notes |
|---|---|---|
| The body | Waveshare UGV Rover | A skid-steer chassis with a 360° lidar and a camera about 10 cm off the floor. Due between Oct 19 and Nov 11. |
| The computer | Jetson Orin Nano Super | Runs the robot, the decisions and the on-board models, at 15 W. In hand and measured. |
| The cloud | A large vision model | On Amazon Bedrock. It is slow and paid for per call, so the robot asks it only when something has changed. |

Everything on this page is built and measured in the simulator first. For the full introduction, read *Teaching a Car to Look*. For how the search is tested, read *A Thousand Houses*.

## Four models, four questions

No single model is fast, cheap, accurate and able to measure distance. So the work is split. Each question goes to the cheapest thing that can answer it reliably.

1. **YOLOE** (every frame, on) — **Where might it be?** A detector that takes your words ("red backpack") and draws boxes round anything that might match. It casts a wide net on purpose. *YOLOE-11s-seg, on the Jetson's GPU.*
2. **CLIP** (every frame, on) — **Is it really the backpack?** Scores each box against your words and against "a wall", "a floor" and other decoys. Only a confident winner counts as a sighting. *CLIP RN50, on the Jetson's GPU.*
3. **The cloud VLM** (on a trigger, on) — **What should I do here, and is this really it?** A large model that reads the whole picture. It takes about 3 seconds per answer and costs about a cent each time. *Claude Opus 4.5 on Bedrock.*
4. **Local Qwen** (built, off by default) — **A free second opinion, without the network.** A small vision-language model on the Jetson itself. With its tier switched on, every question goes to it before the cloud, and its box can steer the last stretch. It is more precise than the cloud on the hardest test, and answers in about 1.3 s. *Qwen2.5-VL-3B "VE", TensorRT Edge-LLM.*

A fifth sensor sits under all of them. The **lidar** measures distance. No model on this page is ever trusted to say how far away something is, or whether a move is safe.

### Two jobs: mission and survey

The same robot and the same models do two different jobs. A **mission** answers "where is my backpack?" and stops as soon as it can say "here". A **survey** answers "what does this house look like?" and stops only when there is nothing left to map. So a mission spends its models on one object, and a survey spends them on the whole house.

| | Mission (`job: "find"`) | Survey (`job: "survey"`) |
|---|---|---|
| You give it | A target in words: "red backpack" | Nothing. A target is refused |
| Search policy | `tiered` (this page), `vision` or `explore` | `explore` only |
| How it moves | Tiered: short checked moves, steered by sightings and cloud hints. No map goals | nav2 drives to the edges of the map (frontiers) until none are left |
| Models on every frame | YOLOE + CLIP, looking for the target | Detections for the object list (simulator only today) |
| Cloud calls | On triggers, plus one at arrival. No cap for tiered | Room names only: every 2 m and after each doorway, at most 60 |
| Time limit | 1,200 s (20 min) | 1,800 s (30 min) |
| Good ending | `found`: parked within 0.40 m and confirmed by the cloud | `exhausted`: nothing left to map. Never `found` |
| What you get | The robot beside the object, plus a report (rooms entered, goals, m² mapped) | A map, room names painted on it, and a list of objects with positions |
| Started from | The phone or the brain's API | The brain's API. The phone button is not built yet |

The table below follows each question through both jobs.

| Question | Mission | Survey |
|---|---|---|
| Is the target in this picture, and which way? | YOLOE + CLIP, every photo. *(Built, off)* Qwen too when YOLOE + CLIP are unsure or see nothing | No target |
| Where should I go when I can't see it? | The cloud's hint, or a 45° scan (`tier_search: cloud`, the default). *(Built, off)* the map's frontiers (`tier_search: explore`) | The map's frontiers (explore) |
| How far away is it? | Lidar | Lidar |
| Am I really looking at the target? | The cloud, once, at arrival. *(Built, off)* local Qwen first; the cloud only if Qwen can't decide or is gone | Not asked |
| Which room am I in? | The cloud's `room_guess`, recorded only | Simulator: the map's own room. Car: a cloud ask, not wired yet. *(Planned)* CLIP, then Qwen, then cloud |
| What objects are in this room? | Inventory *(simulator only)* | Inventory *(simulator only)* |
| Can I move without hitting something? | Lidar and depth camera, in the robot server's safety layer. Never a model. | Same |

### The models, one by one

The four models differ by about a thousand times in size, and by about fifty times in speed. The table puts them side by side; the sections below explain how each one works and how this project uses it.

| | YOLOE-11s-seg | CLIP RN50 | Qwen2.5-VL-3B | Cloud VLM |
|---|---|---|---|---|
| Kind | Open-vocabulary detector | Image–text matcher | Small vision-language model | Large vision-language model |
| From | Tsinghua, 2025, on Ultralytics YOLO11 | OpenAI, 2021 | Alibaba Qwen team, 2025 | Anthropic: Claude Opus 4.5 |
| Size | ≈10 M params | ≈102 M params | ≈3.8 B params | not published |
| Looks at | Whole frame, shrunk to 640 px wide (frames arrive up to 1280) | One crop cut from the full-size frame, resized to 224 × 224 | Whole frame, 128–512 image tokens of 28 × 28 px (1280 × 720 is seen at 840 × 448) | Whole frame |
| Answers with | Boxes | A score per text | Words, with probabilities | Words (JSON) |
| Runs on | Jetson GPU, PyTorch | Jetson GPU, OpenCLIP | Jetson GPU, TensorRT Edge-LLM, its own service | Amazon Bedrock |
| Time here | 61 ms together, median (on the Jetson) | (with YOLOE) | 1.32 s to its yes/no (90th pct, under load, on the Jetson) | 2.9 s median |
| Cost per look | free | free | free | ≈ $0.012 |
| Status | on, every frame | on, every frame | built for arrival, off by default | on, on triggers |

### YOLOE, the detector

**In short:** YOLOE looks at the whole picture once and draws boxes around anything that might match your words.

Older detectors could only find a fixed list of things they were trained on, such as the 80 everyday objects in the COCO set. "Backpack" is on that list; "woven laundry basket" is not. YOLOE (Tsinghua University, 2025) removes that limit: any phrase can be what it looks for.

**How it works, step by step**

1. **Read your words once.** At the start of a mission your words ("red backpack") become a list of numbers that captures their meaning, and that list is built into the detector.
   *Technical:* A MobileCLIP text encoder embeds the prompt. RepRTA, a small auxiliary network trained with YOLOE, refines that embedding for the detector. At inference it is re-parameterized into the weights of the classification head, so the head's output for that class is just a convolution, with zero extra cost per frame. In code: `set_classes([text], get_text_pe([text]))`.
2. **Resize the frame.** The picture is shrunk to 640 pixels on its long side and padded to a square.
   *Technical:* Ultralytics letterboxing to 640 × 640 (no `imgsz` is passed). Frames arrive at up to 1280 px; the boxes are mapped back to the original pixels afterwards.
3. **Look at the whole picture, at three levels of detail.** One pass of a convolutional network builds summaries of the image at coarse, medium and fine scales, so large and small objects both register.
   *Technical:* A YOLO11-s backbone (C3k2 blocks, an SPPF layer and C2PSA attention) feeds a feature pyramid neck. That produces maps at strides 8, 16 and 32: 80 × 80, 40 × 40 and 20 × 20 cells at 640 px.
4. **Propose boxes.** At every cell of every scale, the head predicts a box and a fingerprint of what is there. The fingerprint is compared with your words.
   *Technical:* Anchor-free, decoupled head. Box regression uses distribution focal loss. The region embedding's dot product with the folded text embedding gives the class score. The `-seg` variant also predicts mask coefficients against prototype masks; this project does not read them.
5. **Keep the plausible ones.** Weak guesses are dropped and overlapping boxes merged. Then the largest 16 go to CLIP.
   *Technical:* Confidence threshold 0.05, against Ultralytics' 0.25 default, so recall is the priority. Non-maximum suppression removes duplicates. YOLOE's own scores are then discarded, because the decision belongs to CLIP. In practice it proposes about one box per frame.

| Term | What it means |
|---|---|
| YOLO | "You Only Look Once": detectors that read the whole picture in a single pass, which makes them fast |
| 11s-seg | Built on YOLO11, small size, with an extra output that outlines each object's pixels (unused here) |
| RepRTA | The part that turns your words into the detector's target and folds it in, so text costs nothing per frame |
| MobileCLIP | A small text-and-image model YOLOE uses to read your words |
| Other modes | YOLOE can also search from an example photo, or with no prompt using its own list of over a thousand names. That mode named only 29.7% of objects correctly here |

**How this project uses it**

- `set_classes([text])` with your exact words as the only class, once per mission.
- Confidence bar 0.05, far below the usual 0.25, so it rarely misses a candidate. Its own scores are then thrown away: its job is to propose, not to decide.
- Only the boxes are used. The masks are not read.
- It was preferred to YOLO-World because its scores keep the target and look-alikes further apart (plan P22–P24).

### CLIP, the judge

**In short:** CLIP looks at one cut-out from the picture and says how well it matches each of several descriptions.

CLIP (OpenAI, 2021) learned from 400 million pictures and their captions on the web. It was trained to put each picture next to its own caption and away from everyone else's. The result is a single "meaning space" where a photo of a red backpack and the words "red backpack" land close together.

**How it works, step by step**

1. **Prepare the crop.** The box is cut from the full-size frame and resized to the square CLIP expects.
   *Technical:* 224 × 224 for RN50, bicubic resize with center crop, then normalized with CLIP's per-channel mean and standard deviation. Resizing on the GPU instead of with PIL moved scores by up to 0.41 in 3.41, which is one reason torch preprocessing stays.
2. **Turn the crop into numbers.** The image half of CLIP reduces the crop to 1,024 numbers that capture what it shows.
   *Technical:* A modified ResNet-50: a three-convolution stem, anti-aliased average pooling, and a final attention-pooling layer in place of global average pooling, which outputs a 1,024-d vector. About 38 M parameters.
3. **Turn each description into numbers.** The text half does the same for your words and six decoys. This runs once per mission and is cached.
   *Technical:* Byte-pair-encoded text (49,152-token vocabulary, 77-token context) through a 12-layer, 512-wide, 8-head transformer, about 63 M parameters, projected to 1,024-d. The texts are bare: no "a photo of" template. Decoys: "a wall", "a floor", "a piece of furniture", "a doorway", "an empty room", "a household object".
4. **Compare.** It measures how closely the crop's numbers point the same way as each description's.
   *Technical:* Both vectors are L2-normalized, so their dot product is the cosine similarity, from −1 to 1. Matching pictures and captions typically score only 0.2–0.35, so the raw numbers look small.
5. **Share out 100%, then gate.** The similarities become probabilities that add up to 100%. If your words get 80% or more, the crop is a sighting.
   *Technical:* Softmax over [target + 6 decoys] of cosine × 100, CLIP's learned logit scale, the inverse temperature. The ×100 turns small cosine gaps into decisive probabilities. Gate: `perception_match_probability` → 0.8.

The decoys matter. With only one description, the softmax would give it 100% every time. The decoys give a crop of plain wall somewhere better to go.

| Term | What it means |
|---|---|
| RN50 | The version whose image half is a ResNet-50, a classic picture network. About 102 M numbers in total, the smallest CLIP |
| Contrastive training | Learning by pulling matching pairs together and pushing mismatched ones apart |
| Cosine similarity | How closely two lists of numbers point in the same direction, from −1 to 1 |
| Softmax | The step that turns scores into probabilities adding up to 100%. CLIP multiplies the scores by 100 first, which makes the winner stand out |

**How this project uses it**

- **Search:** scores each of up to 16 YOLOE crops. The best must reach P ≥ 0.8.
- **Rooms (studied, not wired in):** the whole-frame vector is compared with saved example frames of each room. This is few-shot classification: 81% per frame with 10 examples, within 1.1 points of the cloud on the same frames.
- **Object memory (studied, not built):** store each object's crop vector and match your words to it later. It put the right object first for 11 of 11 targets.
- RN50 is the oldest and smallest CLIP. It was kept because it is fast on the Jetson and its probabilities are what the 0.8 gate was set on.

### Qwen2.5-VL-3B, the local VLM

**In short:** Qwen is a small chatbot that can see. It answers a question about the picture in words, on the Jetson, with no network.

Qwen2.5-VL (Alibaba's Qwen team, 2025) is a family of open vision-language models. The 3B version, with about 3.8 billion numbers, is the smallest. Where CLIP can only score descriptions it is given, Qwen can read the whole scene and answer a question in words.

**How it works, step by step**

1. **Cut the picture into tiles at its own size.** The frame is split into 14 × 14-pixel tiles without squashing it to a fixed shape, so a wide frame stays wide.
   *Technical:* Native dynamic resolution: height and width are rounded to multiples of 28, and a pixel budget caps the total; on the board the engines cap it at 128–512 image tokens, so 640 × 480 is seen at 644 × 476 (about 390 tokens). Each patch is linearly embedded. Positions are encoded with 2D rotary embeddings, so the model knows each tile's row and column.
2. **Read the tiles.** A vision network reads all the tiles together, mostly looking at nearby tiles to save time.
   *Technical:* A 32-layer vision transformer (about 0.67 B parameters, width 1,280). Most layers use window attention over 112 × 112-pixel windows (8 × 8 patches). Four layers use full attention across the image. It uses RMSNorm and SwiGLU, as in the language model.
3. **Merge tiles into image tokens.** Each group of 2 × 2 tiles becomes one "image token", so a picture costs a few hundred tokens.
   *Technical:* A two-layer MLP merger concatenates four neighboring patch features and projects them into the language model's 2,048-wide space. One token per 28 × 28 pixels.
4. **Read the question with the picture.** The language half reads the image tokens, then the question, all at once.
   *Technical:* Qwen2.5-3B: 36 decoder layers, grouped-query attention (16 query heads, 2 key-value heads), with multimodal rotary positions (M-RoPE) so image tokens carry 2D positions. This "prefill" pass is about 1 s of the 1.3 s on the Jetson.
5. **Answer, and stop at the deciding token.** It writes the answer one token at a time with a probability for each. The first answer token already says yes or no, so the robot stops there.
   *Technical:* Each decode step is one forward pass. The score is the yes/no ratio from that token's log-probabilities (`p_localised`). Stopping there changed no answer and cut the full ~2.5 s reply under TensorRT to its decision. The engine "VE" runs the LLM weights at INT4 AWQ, a vocabulary of 17,920 tokens and an FP8 embedding, with a 1,024-token KV cache.

| Term | What it means |
|---|---|
| VLM | Vision-language model: reads a picture and a question, answers in words |
| Token | A piece of text or picture the model reads or writes, roughly a word or a tile |
| Logprob | The model's own probability for each word it writes. Used here as the yes/no score |
| INT4, FP8 | Storing each number in 4 or 8 bits instead of 16, to save memory. Usually costs little accuracy |

**How it runs here (plan 3.78, decided 2026-10-14)**

- **TensorRT Edge-LLM v0.9.1**, NVIDIA's runtime for small language models on Jetson, driven by a small C++ program (`tools/jetson/edgellm_identity.cpp`). It needed four local patches to run on JetPack 6.2.
- **The engine "VE":** the language model at INT4 (AWQ), a vocabulary cut from about 150,000 tokens to 17,920, an FP8 embedding table, and a 1,024-token context. The trims saved about 0.8 GB and changed no precision.
- **Against llama.cpp:** 2.6× faster to its decision, 1.13 s against 2.95 s at the 90th percentile. TensorRT was at first rejected for using 1.28 GB more memory. The trimmed VE engine fixed that.
- **Beside the whole robot stack on the Jetson:** 1.32 s at the 90th percentile and at least 606 MB free. That passes the project owner's floor of 0.5 GB (set 2026-10-14) by about 100 MB.
- **Its own process.** `service/local_vlm` on `127.0.0.1:8005`, a systemd unit set so the kernel kills it first when memory runs out (`oom_score_adj` 1000; the robot stack runs at −900). A killed Qwen counts as absent, and the cloud takes over.
- **Other models failed:** Qwen3-VL-4B and Qwen3.5-4B said yes on almost every teal-bin frame, under both runtimes.
- **Uses (all built, off by default):** the arrival check (3.80.C), every search question and unsure CLIP score (3.80.D), and steering the last stretch with its box when YOLOE + CLIP see nothing (3.80.O). Its direction answer is switched off: it said "forward" on every photo (3.80.F). Planned for survey room names (3.70.S6).
- **Nine challengers, none better (3.80.I–N):** RoboBrain2.0-3B, InternVL3.5-2B and 4B, Youtu-VL-4B and MiniCPM-V 4.0, under llama.cpp and Edge-LLM. InternVL3.5-4B steers best with its box (50 of 60) but says yes too easily at arrival (82.8% precision) and needs 3.7 GB. MiniCPM-V 4.0 matches VE on identity but steers poorly (8 of 60). VE stays.
- **Every grounding model of 2026-10-18 (3.80.R):** none replaces VE. Bonsai 2 2B came closest, one false yes short of the 95% bar, in 1.2 GB. Florence-2-base steers best of all (56 of 60, 0.58 s) but draws a box on every frame, even all 40 without the target.
- **Florence behind a YOLOE + CLIP gate (3.80.S, 2026-10-20):** Florence is asked only when YOLOE + CLIP detected the target in one of the 3 frames before this one but not in this one. That steers 53 of 60, answers on 2 of 40 empty frames, in 0.81 s. Measured the same way, Florence beside YOLOE + CLIP uses about 2 GB less than VE beside it (3,118–3,372 MB against 5,063 MB). But Florence can't check identity, and Florence plus VE plus YOLOE + CLIP does not fit: free memory fell to 25 MB and the kernel killed Florence. So the board holds one or the other. Not adopted; decided on the Rover's frames.
- **PaliGemma 2 at 4 bits (3.80.T, 2026-10-20):** the best identity checker on the Mac (97.4% precision at full size) was shrunk to 4 bits to fit the board. It lost the identity score (93.7%, and 92.5% with its image encoder left at full size): it began saying yes on empty frames of one walk. It also needs 3,398 MB alone, takes 2.76 s (p90), and beside YOLOE + CLIP it left only 137 MB free. It still steers 55 of 60. It does not replace VE.

### The cloud VLM

**In short:** a large AI model in the cloud that reads the whole scene and answers in a few seconds, for about a cent.

Today it is Claude Opus 4.5, from Anthropic, reached through Amazon's Bedrock service. It works like Qwen, but is far larger and can't run on the robot. It knows rooms, doorways and objects and how they relate, so it can suggest where to go next as well as say what it sees.

**How a call works, step by step**

1. **The brain sends the frame and your words** to the project's `/navigate` address, a small AWS Lambda function.
   *Technical:* An HTTPS POST from `brain/navigate.py` with the frame as base64 JPEG, the target and the mission context. The brain waits at most 20 s while searching, and 8 s at arrival.
2. **The function asks Bedrock.** It signs the request with its own AWS role, so no key lives on the robot.
   *Technical:* Bedrock's Converse API, SigV4-signed with the Lambda's IAM role. Model id `us.anthropic.claude-opus-4-5-20251101-v1:0`, a US cross-region inference profile. Bedrock refuses images over 3.75 MB or 8,000 px a side.
3. **The model reads the picture and the instructions.** The message holds the image, then text asking for a fixed JSON reply.
   *Technical:* An image block and a text block, with a prompt that defines each field. About 1,800 input tokens, most of them the image. The output limit is 300 tokens.
4. **It replies in a fixed format.** Is the target visible, which way, have we reached it, which room, what to do next, and why.
   *Technical:* About 85 output tokens on Opus 4.5. Fields: `target_visible`, `target_direction`, `target_reached`, `obstacle_ahead` (ignored), `room_guess`, `distance_estimate` (ignored), `reasoning` and an action. A reply that won't parse is an error, not an outage.
5. **The brain keeps only what it trusts.** While searching, the suggested direction becomes a hint. At arrival, only a clear "visible" confirms.
   *Technical:* The direction is held as `_held_direction` and annotated `executed=False`. Its `target_reached` is never applied. Transport errors, 5xx, 408 and 429 count as "unreachable" (`CloudUnavailable`). Three failures in a row end the mission (B3.2).

| Term | What it means |
|---|---|
| Bedrock | Amazon's service for calling large AI models, including Anthropic's |
| Lambda | AWS code that runs only when called, so nothing is billed while the robot is idle |
| Model id | Which model answers: `us.anthropic.claude-opus-4-5-20251101-v1:0`. A mission can pick another from an allowed list |
| Limits | Bedrock refuses pictures over 3.75 MB or 8,000 pixels a side. The robot reports that as an error, not as the cloud being down |

**Measured (452 recorded frames, 2026-09-22)**

| Model | Recall (212 frames) | False yes (157 empty) | Per call | Median time |
|---|---|---|---|---|
| Opus 4.5 (default) | 88% | 2 | ≈ $0.012 | 2.9 s |
| Opus 5 | 92% | 0 | ≈ $0.014 | 3.0 s |
| Fable 5.1 (us-east-1 only) | 100% | 1 | ≈ $0.027 | 4.2 s |
| GPT-6 Astra (on Bedrock) | 99% | 5 | ≈ $0.017 | 4.3 s |
| Opus 5.5 | not measured | not measured | ≈ $0.015 (est.) | 6.4 s (2 calls) |

A false yes matters most at arrival, where it turns into a wrong `found`. All of GPT-6 Astra's five came on one walk with no target in it. Opus 5.5 has had only two calls, for room labels. It wrote about three times Opus 4.5's output, and one reply was cut off at the 300-token limit.

- A mission may pick another model from the service's allowed list, including Sonnet 4.5 and the open `qwen.qwen3-vl-235b-a22b` hosted on Bedrock.
- Survey room labels are planned on Opus 5.5, the project owner's choice. An estimate from two real calls is about $0.015 a call; Opus 5.5 writes about three times Opus 4.5's output.
- **Its blind spot:** it guesses when unsure. On the teal-bin walk, 34 of its 44 sightings were wrong. That is why the local tier, not the cloud, decides when the robot has seen something.

### Why not send every frame to the cloud

- **Cost.** A 20-minute search is over a thousand frames. At about $0.012 a call on Opus 4.5, that is $12 or more per search.
- **Delay.** One call takes about 3 seconds (2.9 s median in a 452-frame test; the slowest of 98 calls was 6.8 s). At walking pace the robot travels a meter in that time, so a cloud answer can never steer the wheels directly.
- **Correctness.** On one recorded walk the cloud said "blue bottle" on 44 frames, and 34 of them were a teal storage bin in another room. YOLOE + CLIP rejected all 34. The local tier is a check on the cloud as much as a saving.

## What happens to one photo

The robot does not stream video. It works in a loop: take one still photo, look at it, decide, move, then take the next. One photo, one decision.

1. **Take a photo.** The brain asks the robot server for the latest still (`GET /frame`).
2. **Find candidates.** YOLOE looks for your exact words, with a very low bar, and boxes anything that might match.
3. **Judge them.** The 16 largest boxes are cut out. CLIP scores each against your words and six decoys.
4. **Decide.** The best crop counts only at a probability of 0.8 or more. The photo ends *detected*, *absent* or *unavailable*.
5. **Act and move.** Turn toward the target, follow the cloud's last hint, or scan. The safety layer can refuse. Then back to 1.

### When the local tier can't settle it

Steps 1–5 run on every photo. Some photos are also handed off the loop to the slower tiers, in a strict order: local Qwen first, then the cloud (plan 3.80, merged 2026-10-17). The loop keeps running while they think. All of this applies only with the local tier switched on (`tier_local_vlm_url`); with it off, every question goes straight to the cloud as before.

- **A. A trigger fires** (on the Jetson, on today). The robot has arrived; or a new sighting, an unsure CLIP score, a photo without the target, or stale advice.
- **B. Local Qwen** (built, off by default). Free, on the Jetson, about 1.3 s. Yes at 0.5 or above, no at 0.1 or below, otherwise undecided.
- **C. The cloud** (paid). About 3 s. Only after 2 undecided answers, or if Qwen isn't running.
- **D. The answer lands.** On whichever photo is current by then. It confirms, refuses, or leaves a box to steer by.

| Question | Local tier off (default) | Local tier on (built) |
|---|---|---|
| Arrival: is this really the target? | The cloud | Qwen, then the cloud. An arrival Qwen's own box led to is confirmed by the cloud only |
| Start, new sighting, stale advice | The cloud | Qwen first |
| A photo without the target | The cloud, every 6th | Qwen on every one (`tier_local_cold_search_after: 1`); anything handed on to the cloud still waits 6 |
| CLIP unsure: best crop between 0.5 and 0.8 | Counts as absent | Asked of Qwen, and YOLOE + CLIP steer toward that crop meanwhile |
| Survey room name | Simulator: read from the map. Car: a cloud ask, not wired yet. Planned: CLIP examples, then Qwen, then the cloud (3.70.S6) | Same |

### The same photo in a mission and a survey

The robot does two jobs.

- **Mission (`job: "find"`): find one thing.** You name a target: "red backpack". The robot searches until it is parked within 0.40 m of it and the identity check says yes. Then it stops, `found`. Up to 20 minutes. Every photo is a chance to see the target, so the photos do the steering.
- **Survey (`job: "survey"`): learn the house.** No target. The robot drives to the edge of what it has mapped, again and again, until no edge is left, then stops, `exhausted`. Up to 30 minutes. It leaves behind a map with room names and a list of objects. The map steers; the photos only label it.

So the two jobs ask different questions of the same photo. A mission asks "is my target here, and which way?". A survey asks "which room is this, and what is in it?". The table follows one photo through each.

| Step | Mission (tiered) | Survey (explore) |
|---|---|---|
| 1. Take a photo | One per decision | One per decision, plus one each time a room name is asked for |
| 2–4. YOLOE + CLIP | Look for your target on every photo | No target. Detections feed the object list (simulator only today) |
| Off the loop | Arrival check, then search triggers (A–D above) | "Which room is this?" every 2 m and after each doorway, at most 60 asks |
| 5. Act and move | The photo steers: turn toward the target, follow a hint, or scan | The photo does not steer. nav2 drives to the edge of the map |
| The photo that ends it | Confirmed at arrival: `found` | None. It ends `exhausted` when the map has no edges left |

### How long one loop takes

| Part of the loop | Time | Note |
|---|---|---|
| Steps 2–4, YOLOE + CLIP on the Jetson | 61 ms median, 110 ms at the 90th pct | 83 / 138 ms with the whole robot stack running. Budget 250 ms |
| Step 5, one move | about 0.5 s | A short checked verb: a step forward, or a turn by an angle |
| Pacing between loops | 0.25 s | `tick_interval_s` in `robot.yaml` |
| The whole loop | about 0.25–0.5 s per photo | The step limit assumes one photo every 0.5 s; 3.41 measured the loop at about 4 per second |

**A cloud call doesn't hold this loop up while searching, by choice.** It runs on its own thread (`tier_async_cloud: true`), and its answer is picked up on whichever photo is current when it lands, about 3 s later. Until 2026-09-12 the loop did wait. It was switched after a replay of all 8 labeled walks: not waiting gave 14 of 15 target sightings a cloud look instead of 12, with fewer calls (94 against 100) and half the worst-case delay (2 photos against 4). Waiting also means 3–7 s of the robot standing still and seeing nothing new each time it asks.

**The one place it does wait is arrival.** The robot is already stopped beside the target, and the identity check decides the mission, so the loop holds for it: up to about 1.3 s for local Qwen, or up to 8 s for the cloud (a 10 s guard around it).

### Where the photo comes from

- **Simulator: drawn on request.** A first-person view of the simulated house, rendered when the brain asks, with the target's position attached for the simulator-only paths.
- **Phone walk: pushed by the phone.** The phone sends a still to the robot server at most every 500 ms. The brain takes the newest. A photo too old counts as *unavailable*.
- **The Rover: not wired yet.** The motor-board driver has no camera yet. The OAK-D Lite driver comes with the Rover, along with its real resolution and field of view.

### Why two models, and three outcomes

YOLOE is good at finding regions but would say "backpack" about many things. CLIP never searches the picture, but it is good at comparing one crop with a description. The pair was chosen on recorded walks at robot height (plan P22–P24) and timed on the Jetson in 3.33.

Each photo ends in one of three states. **Detected** carries a direction. **Absent** means the photo was good and the target is not in it. **Unavailable** means there was no usable photo. The last two are never confused: a dead camera must not look like an empty room.

### The exact rules

| Stage | Rule | Where |
|---|---|---|
| Photo | Base64 JPEG with its metadata, from `get_camera_frame()`. Phone walks: a still older than the stall limit raises a stall, read as *unavailable* | `GET /frame` · `robot/interface.py` |
| Detector | `yoloe-11s-seg.pt`. Its only class is your raw words, set with `set_classes([text])`. Confidence bar 0.05, and its own scores are thrown away | `perceive.py` · `perception_detector` |
| Crops | Sorted by area, largest first, at most 16. No padding, no minimum size. Why 16: on all 1,234 labeled photos, 4 → 16 found 7 more targets (251 → 258) with the same 2 false alarms, for 12 ms more. 16 and 48 gave identical answers, because YOLOE proposes about one box per photo, so the cap almost never binds (P20, P23) | `DEFAULT_MAX_CROPS` |
| Scorer | OpenCLIP `RN50`, OpenAI weights. Text vectors are encoded once per mission | `perception_clip_model` |
| Texts | Your words, then "a wall", "a floor", "a piece of furniture", "a doorway", "an empty room", "a household object". No "a photo of" template | `DISTRACTORS` |
| Gate | Softmax over the 7 texts of cosine × 100. Best crop needs P(target) ≥ 0.8 | `perception_match_probability` |
| Direction | (box center ÷ width − 0.5) × 66° + camera pan. Center band ±10° for the scene; steering band 3° | `hfov_deg` |
| Floor mask | SegFormer-B0 on walkable floor. **Off**: it cost 836 ms against 139 and lost on 9 of 11 checks | `perception_floor_mask: false` |

**Speed on the Jetson (60 pinned photos)**

| Condition | Median | 90th pct |
|---|---|---|
| 15 W, alone | 60.6 ms | 109.9 ms |
| 25 W, alone | 64.2 ms | 120.4 ms |
| 15 W, whole robot stack running | 83 ms | 138 ms |
| Budget | — | 250 ms |

TensorRT was tried (3.41) and not adopted. It changed CLIP's probabilities by up to 0.052 against a bar of 0.01, and was only 20–25% faster.

The 66° field of view is the old phone camera's. The Rover's OAK-D Lite has not been measured yet, so turn sizes may be slightly off until it is.

## When the cloud is asked

The cloud is never asked "what now?" on a timer. It is asked when something has changed, and only one question is ever in flight at a time.

| Trigger | When |
|---|---|
| Mission start | The first frame. The robot has no idea where to go yet. |
| A new sighting | YOLOE + CLIP agree on the target for 2 frames in a row, after not seeing it. |
| Cold search | 6 frames without the target since the last answer arrived. |
| Stale advice | 8 frames since the last answer, whatever happened. |

The robot keeps driving while the cloud thinks. When the answer arrives, the robot keeps only the direction it suggests, as a standing hint. That hint is the lowest priority that still counts:

1. **Local sighting.** Turn toward the target's angle, or drive forward if it is within 3°.
2. **Cloud's hint.** Follow the last direction the cloud suggested.
3. **Scan.** Pivot 45° right on the spot, without driving forward, and look again.

The safety layer in the robot server sits after all three and can refuse any move.

> **A turn here is a pivot on the spot, not a curve.** The Rover is skid-steer: to turn, it drives its left and right wheels in opposite directions at about 1.2 rad/s of body rotation, so 45° takes about 0.65 s and it does not move forward while turning. The safety layer slows any pivot that brings the body within 1.3 cm of something, and the body needs about 17 cm of clear radius at its corners to pivot at all.
>
> Why 45°: the camera sees about 60–66° across, so 45° steps overlap by 15–21° and one full circle leaves no blind gap. A 90° step once left a gap where a target sat, unseen, through eight turns.
>
> **Not yet measured on the real Rover:** how far a commanded pivot actually turns on a real floor. Skid-steer wheels slip sideways, especially on carpet, so `track_scrub` is a placeholder (1.0) until it is measured on arrival. If the Rover can't pivot 45° cleanly, the scan size is one setting (`SCAN_TURN_DEG`).

With the local tier switched on (plan 3.80.D, built, off by default), each of these triggers goes to local Qwen first, and to the cloud only after 2 undecided answers or if Qwen isn't running. Qwen is then asked on every photo without the target, not every 6th, because its answers are free.

### The trigger rules, exactly

| Setting | Value | What it does |
|---|---|---|
| `tier_async_cloud` | true | Calls run on one worker thread; the robot keeps moving |
| `tier_consecutive_frames` | 2 | Frames in agreement before a sighting fires |
| `tier_cold_search_after` | 6 | Absent frames counted from the last answer's landing, not consecutive |
| `tier_stale_after` | 8 | Frames since the last answer |
| `tier_max_calls` | 0 | No cap on tiered calls. (`vision_max_calls` 120 applies to the `vision` policy only) |
| `tier_spin_guard_after` | 8 | 720° of turning with no sighting forces one step forward |
| `tier_hold_goal` | true | Keep the cloud's last direction as a hint |
| `tier_hold_bearing` | false | Off: it would steer by an angle with no range |

- **A sighting while a call is in flight** is held and fires as soon as that answer lands, so it is never lost and never doubles up.
- **Counts restart when an answer lands**, not when it is sent (3.76 E4). A slow call no longer buys a second one straight after.
- **Unavailable frames** fire nothing and count toward nothing.
- **What the cloud returns:** `target_visible`, `target_direction`, `target_reached`, `room_guess`, a suggested action, and a short reason. Its `obstacle_ahead` and distance guesses are ignored: they ranged from 0% to 100% across models on the same frames.
- **A cross-check is recorded, not acted on.** Each answer is marked as agreeing or not with the local tier (rule 1.11a). Nothing uses that mark yet.
- **On Stop**, the pool is shut and any answer still coming is thrown away. A call already on the wire is still billed; a frame that was mid-perception never sends its call.
- **Planned, not built:** triggers for a goal reached, a goal impossible, and a room change.

## A mission, start to finish

Here is how the models take turns in one short search. The local tier answers every frame. The cloud is asked four times. The lidar decides when the robot is close enough.

*An illustrative example, drawn to the real rules (not a recorded run):*

| Frames | Local (YOLOE + CLIP, every frame, free) | Cloud (`/navigate`, on a trigger, paid) | Arrival (lidar, then 1 call) |
|---|---|---|---|
| 0–4 | Absent | `mission_start` call in flight (frames 0–4) | — |
| 5–9 | Absent | — | — |
| 10–11 | Absent | `cold_search` call sent at frame 10 (in flight 10–14) | — |
| 12–13 | Detected: steer by bearing | Sighting waits for the cold-search call in flight | — |
| 14–18 | Detected | `candidate_sighting` call fires as the cold-search answer lands (14–18); its direction is kept as a hint | — |
| 19–22 | Detected | — | — |
| 23–24 | Detected | — | ≤ 0.40 m, centered, 2 frames |
| 25–27 | Absent | — | One confirmation call |
| 28 | — | — | Mission ends `found` |

Each cloud call takes about 3 to 4 frames.

When the robot is not yet close to the target, two rules work together. While it can see the target, YOLOE + CLIP steer it, frame by frame, at no cost. While it cannot, the cloud's last hint and a 45° scan move it on. The cloud is never in the steering loop. Its answers arrive seconds late, so they only shape where the robot looks next.

### How a mission ends

Every mission ends in one of four ways, or in a fault (3.70).

| End | When |
|---|---|
| `found` | Arrival held and the cloud confirmed the target. Only a mission can end this way. |
| `exhausted` | Nothing left to search. In practice, explore and surveys. |
| `out_of_budget` | Time limit (`mission_time_limit_s` 1200 s), or the battery below 10.5 V twice. |
| `cancelled` | Stop pressed, or a person took the D-pad (`cancelled_by`). |
| `arrived_unconfirmed` | A fault: at the target, but the cloud could not be reached to confirm. Never `found`. |
| `failed`, `blocked` | Faults: repeated cloud failures, or stuck in front of something. |

Three failsafes run beside the models. The robot's watchdog stops the motors if commands stop. The mission runner gives up after 3 cloud failures in a row (20 s each). The brain server catches a decision that never returns (30 s).

### Tiered and explore are different searches

There are three mission policies. `vision` asks the cloud on every step. `tiered` is the one on this page. `explore` drives to map frontiers through nav2 and approaches the target when it sees one.

By default (`tier_search: cloud`) tiered does not use the map or nav2. It moves by short verbs (forward, turn by an angle), each checked by the safety layer, and the cloud's hint or a scan decides where to look.

Since plan 3.80.G there is a second way: `tier_search: explore`. Explore's nav2 goals decide where to look, and the tiers decide what the robot is seeing and drive the last stretch. It needs nav2 and the local tier. Explore is also the search the 1,000-house simulator tests grade, and how surveys drive.

The plain `explore` policy still sees the target only through detections the simulator supplies, so on its own it can't find a target on the car. `tier_search: explore` is the combination that gives explore real eyes, but it has been measured only in the simulator so far.

## Arriving: the lidar says near, the cloud says which

A robot that drives up to the wrong bag has not found anything. So arriving takes two separate yes answers, from two different kinds of sensor.

1. **Centered.** YOLOE + CLIP see the target within 3° of straight ahead, with the camera facing forward.
2. **Close.** The lidar, at that angle, reads 0.40 m or less, and it isn't the edge of something.
3. **Twice.** Both hold on 2 frames in a row.
4. **Confirm** (paid). One cloud call on that frame. Only a clear "yes, it's visible" ends the mission `found`.

With the local tier switched on (plan 3.80, off by default), step 4 asks Qwen on the Jetson first, and the cloud only when Qwen can't decide or isn't running. If YOLOE + CLIP never saw the target and Qwen's box led the robot there, only the cloud may confirm it. See "Where Qwen stands" below.

If the cloud says no, the robot stops trusting that spot and keeps searching. If the cloud cannot be reached, the mission ends `arrived_unconfirmed`. It is parked at the target, but it is never reported as found.

> **A late answer is still useful.** After an unconfirmed arrival, the brain keeps the frame and checks the cloud's free health route every 15 s for up to 10 minutes. When the cloud is back, it asks once and shows the answer on the phone as a late confirmation. It never moves the robot and never rewrites the outcome.

### Timings and what counts as "unreachable"

- **Arrival rule** (`brain/arrival.py`): median lidar return over ±2 beams, measured from the body center with the lidar 4 cm ahead. Within 0.10 m spread and no missing returns, so a doorway edge doesn't count. 0.40 m was chosen from measurement: one move out reads 0.465 m, the safety collar 0.165 m.
- **Order:** wait for any trigger call already in flight, then send the confirmation through its own client.
- **Deadline:** `arrival_confirm_timeout_s` 8 s on the HTTP call, a 10 s guard around it. A hanging cloud parks the robot in about 25 s.
- **Unreachable** means a transport error or timeout, a 5xx, 408 or 429 (`CloudUnavailable`). Any other refusal is a fault, not an outage.
- **Late check:** `reconfirm_probe_s` 15, `reconfirm_window_s` 600, at most 2 paid attempts. Recorded as `status.late_confirmation`.
- **No lidar, no arrival.** A phone walk has no scan, so tiered walks on the phone end `out_of_budget` even when they reach the target. Don't read them as navigation results.

## Surveys: a map with names on it

A survey asks the robot to learn the house, not to find one thing. It explores until there is nothing left to map, then stops. It can never end `found`. All survey results below are from the simulator.

| Test (simulator) | Result | Notes |
|---|---|---|
| Hand-drawn houses | 9/9 | Every survey finished, with a median of 99.9% of the floor mapped. |
| Imported houses | 100/100 | ProcTHOR houses 200–299. The goal was 90. |
| The live run | 1 fail | The full system in the furnished simulator house ran out of its 30 minutes with 26 openings left. It mapped 95.2% and touched nothing. |

While it drives, a survey does two more things with what the camera sees.

- **Which room is this?** *(Simulator; the car's ask is not wired.)* Every 2 m of travel, and again after each doorway, the robot asks for the room's name. The answer is painted onto the map around where it was asked, at most one doorway further. At most 60 asks per survey.
- **What is in it?** *(Simulator only.)* Each detection is given a position by the lidar, and repeated sightings from new viewpoints raise confidence. On camera frames nothing yet names the objects, so on the car the list stays empty.

| Room names, 9 simulator houses | Asks (median) | Rooms ≥ 95% named | Goal |
|---|---|---|---|
| One ask per room | 10 | 22 of 90 | every room |
| Every 2 m | 28 | 36 of 90 | every room |
| Every 2 m, plus each doorway (default) | 29 | 46 of 90 | every room |

The room test is recorded as failed. Even asking at every stop tops out at 57 of 90, because open-plan spaces and rooms the robot never entered can't be named from inside them. On 505 imported simulator rooms the default reaches 358.

### How the map is cut into rooms

- **`segment()`** fills free floor widest-first. Two pieces stay apart where the joining cell's clearance is under 0.75 of the smaller piece's widest point: that is a doorway. Pieces under 0.5 m² join their neighbor. It takes 0.2–1.1 s on the laptop and runs at most every 5 s. It has not been timed on the Jetson yet.
- **An answer is stored by position**, never by room number, because the cut changes as the map grows. Each map cell takes the nearest answer within 6 m of walking.
- **Settings:** `job: "survey"` (policy `explore`, no target), `survey_time_limit_s` 1800, `room_label_mode: spacing`, `room_label_max_calls` 60.
- **Cost on Opus 5.5** (the project owner's choice for labels; an estimate from two real calls at third-party prices): about $0.015 a call, $0.43 a typical survey, $0.88 at the cap.
- **On the car today** the label source reads the simulator's own room. With a camera frame it reports no source and stops asking. The paid cloud ask is specified but not wired in.
- **Objects in a survey:** 20 simulator surveys in the complex house found 92.4% of objects, 96.7% of reports correct, placed within 3 cm at the 90th percentile. Duplicates were 1.30 per object against a goal of 1.2, so that test is recorded as failed.

## Naming rooms without paying every time

*Planned; written 14 Oct 2026.*

A survey asks "which room is this?" about 29 times. The plan is to let free, local models answer most of those, and pay the cloud only when they can't.

This is where all four models would work as one chain. Each rung either answers confidently or passes the question on. Nothing in this section is built or measured yet. The goals below were written down first, as the project's rules require.

1. **Few-shot CLIP (free, already loaded).** Compare the whole picture with saved example pictures of this house's rooms. Answer if the best room clearly beats the runner-up. In a new house there are no examples yet, so this rung can't answer at first.
2. **Local Qwen (free, on the Jetson).** Ask a small vision-language model to pick from a closed list of room names. Answer if its own probability is 0.8 or more. A slow, garbled or unsure reply passes on.
3. **Wait (free).** Leave the space marked "unclear" and try again at the next ask point, from another viewpoint.
4. **The cloud (paid).** Only after 2 failed asks in a row in the same space. A short prompt that returns just a room name, about a third of the usual output. The cap of 60 stays.
5. **Learn from every confident answer.** Each cloud answer, and each Qwen answer at 0.8 or more, becomes a new CLIP example for that room (up to 20 per room). The cloud is needed most in the first minutes, less as the survey goes on, and even less on the next survey of the same house.

| Goal (written before measuring) | Bar | State |
|---|---|---|
| R1 · Accuracy on 191 real frames of three rooms | within 5 points of the cloud's 88.4% | not run |
| R2 · Share of asks the cloud answers, from a cold start | 20% or less | not run |
| R3 · Cloud calls per survey in the simulator | 60% fewer, rooms named no worse | not run |
| R4 · One local ask on the Jetson, beside the whole stack | 2.0 s at the 90th pct, 0.5 GB free | not run |

> **What it rests on now exists.** The local model service (3.80.B) and the Qwen engine, VE (3.78), were merged on 14 Oct for the arrival check. Qwen has never been measured on rooms. If Qwen doesn't help R1 or R2, the plan drops it, and the chain becomes CLIP, then wait, then the cloud.

### Why CLIP gets the first word on rooms

CLIP was tested on rooms twice, on real recorded frames.

| Method | Per frame | Note |
|---|---|---|
| Zero-shot: room names as text | 67.0% | 3.51, failed |
| Few-shot: 10 example pictures per room | 81.0% | 3.54 |
| Few-shot vs the cloud, same 189 frames | 87.3% vs 88.4% | within 1.1 points |
| Few-shot, 30 examples | 83.8% | more examples help |

Its cost failed on the laptop CPU (119 ms at the 90th percentile against 62 ms), but on a GPU it took 59 ms. On the robot it shares the CLIP model already loaded for search. Its catch is the cold start: it needs examples, which the cloud and Qwen supply.

## Inside Qwen: from a photo to an answer

A vision-language model is a language model with an extra way in. The photo is cut into small squares, a vision encoder reads them together, and a small adapter turns the result into vectors of the same kind the language model uses for words. Then the language model reads the picture and the question as one sequence and writes its answer.

[Figure: an illustrative 1280 × 720 Rover frame of a room with a red backpack, resized to 840 × 448 and overlaid with a grid of 28-pixel squares (30 across, 16 down: 480 image tokens). One square on the backpack is outlined and split into four 14-pixel patches, with a magnified copy. The frame becomes 60 × 32 = 1,920 patches, which become 30 × 16 = 480 image tokens. Drawn to scale.]

**Two refinements to the simple picture:**

1. **A square doesn't turn straight into a token.** Each 14-pixel square first becomes a *patch vector* (1,280 numbers). The encoder then reads all the patches *together*, so each vector picks up its context: a patch on the strap ends up carrying "part of a red bag, on the floor, near a sofa". Only after that are four neighbouring patches merged into one image token.
2. **"Fusing" means putting image vectors into the word sequence.** The two streams aren't blended. The prompt's text contains placeholder tokens, and the image vectors are written into those slots. From then on the language model handles picture tokens exactly as it handles word tokens. Image tokens never pass through the text vocabulary: they arrive as vectors, not as word IDs.

### The stages, one frame through the pipeline

| Stage | What happens | Runs in |
|---|---|---|
| 1. Resize | Each side to a multiple of 28, total held to 128–512 tokens | brain + engine |
| 2. Patches | 14 × 14 px squares, each a vector of 1,280 | vision engine (Edge-LLM's `visual` engine, FP16) |
| 3. Encode | 32 transformer layers let patches read each other | vision engine |
| 4. Merge + project | 2 × 2 patches → one token of 2,048, the LLM's width | vision engine |
| 5. Fuse | Image tokens fill the placeholders in the prompt | llm engine (INT4) |
| 6. Prefill | 36 layers read the whole sequence at once | llm engine |
| 7. Decode | One token at a time; we stop at the deciding one | llm engine |

1. **Resize, keeping the shape.** Qwen doesn't squash every image to one fixed square. It rounds each side to a multiple of 28 and scales the whole picture until the token count fits the engine's range, 128–512 on our board. A 1280 × 720 Rover frame becomes 840 × 448; a 320 × 200 simulator frame is enlarged to 420 × 252.
   *Technical:* `smart_resize` in Qwen's processor; the brain repeats it in `model_size()` (`brain/local_vlm.py`) so it can read Qwen's boxes back. The bounds were set when the visual engine was built (`--minImageTokens 128 --maxImageTokens 512`).
2. **Cut into patches and turn each into numbers.** The picture is cut into 14 × 14-pixel squares. Each square's 588 pixel values (14 × 14 × 3 colours) are multiplied by one learned matrix to make a vector of 1,280 numbers. Each patch also gets its row and column, so the model knows where it sits.
   *Technical:* A 3-D convolution with kernel 2 × 14 × 14 and stride equal to the kernel: Qwen2.5-VL is built for video, so a still photo is repeated as two frames (2 × 588 = 1,176 inputs per patch). Positions use 2-D rotary embeddings (RoPE) on row and column.
3. **The vision encoder reads the patches together.** This is a transformer, like the language model but for pictures. In each of its layers, every patch "attends" to other patches: it measures which ones are relevant and mixes in what they hold. After 32 layers, each vector describes its square in the context of the scene, not just its pixels.
   *Technical:* About 670 M parameters, width 1,280. To save time, 28 layers use window attention (each patch sees an 8 × 8-patch window, 112 × 112 px); four layers (8th, 16th, 24th, 32nd) use full attention across the whole image, which is how far-apart parts get linked. RMSNorm and SwiGLU, as in the language model.
4. **Merge four patches into one image token, in the language model's format.** This is the step that "converts the tokens into a format the LLM understands". The four vectors of each 2 × 2 block are laid end to end (5,120 numbers), and a small two-layer network (the *merger* or *projector*) maps them to 2,048 numbers, the width the language model uses for every word. Training put these vectors where the matching words' vectors are: an image token showing a red bag lands near what the words "red bag" mean to the model. 1,920 patches become 480 tokens, so the language model has four times less to read.
   *Technical:* Concatenate 4 × 1,280 → RMSNorm → Linear 5,120 → 5,120 → GELU → Linear 5,120 → 2,048. On our board stages 2–4 are Edge-LLM's `visual` engine at FP16 (about 1.3 GB), which outputs these 2,048-wide vectors.
5. **Turn the question into tokens, and fuse.** The text goes through the usual route: a chat template wraps it, a tokenizer splits it into pieces with ID numbers, and each ID looks up its row in the embedding table, a vector of 2,048. The template puts the picture where you'd expect:

   ```
   <|im_start|>user <|vision_start|><|image_pad|> × 480 <|vision_end|>Output the bounding box of the red backpack as JSON… <|im_end|><|im_start|>assistant
   ```

   The 480 `image_pad` slots are then overwritten with the 480 image vectors. That single sequence is the "fusion".
   *Technical:* Embedding table 151,936 × 2,048, stored as FP8 on our board (`--fp8-embedding`). Only text tokens use it; image tokens skip it entirely. Positions use M-RoPE: each token gets a (time, row, column) position, so image tokens keep their 2-D layout and the text after the picture continues from the largest position used.
6. **Prefill: the language model reads everything at once.** All tokens go through the 36 layers in one pass. Because the question comes after the picture, every question token can attend to every image token: this is where "red backpack" gets matched against what each image token shows. Each layer stores its keys and values (the KV cache) so they are never computed again. It's the expensive part, and it grows with the number of image tokens.
   *Technical:* Qwen2.5-3B: 36 decoder layers, width 2,048, 16 query heads sharing 2 key-value heads (grouped-query attention), causal attention. KV cache: 36 layers × 2 heads × 128 × 2 (K and V) × 2 bytes ≈ 36 KB per token, built for 1,024 tokens. Weights INT4 AWQ (the `llm` engine, 1.52 GB). Compute-bound, so it gets slower roughly in step with the token count.
7. **Decode: write the answer one token at a time.** The last position's output is turned into a score for every possible next token, the highest is chosen, appended, and the model runs one more step for it alone, reusing the cache. Our question's answer is decided by the very first meaningful token: `{` opens a box (yes, it's there), `]` closes an empty list (no). The brain reads that token's probabilities and stops.
   *Technical:* Greedy (top-k 1), top-20 logprobs read for the score (`p_localised`). The output layer is cut to 17,920 tokens on our board. Each step reads all the weights again for one token, so it's memory-bound: about 25 ms a token here. A "yes" read on for its box costs about 1.2 s more.
8. **Read the box back.** When Qwen writes a box, the numbers are pixels of the *resized* picture (840 × 448), not of the camera's frame. The brain divides by that size to get fractions of the frame, and from those a bearing to steer by.
   *Technical:* `_box_frac()` in `brain/local_vlm.py`. Before the brain used the engine's real bounds, every box on a 1280 × 720 frame read at 0.65 × its true position (3.80.I).

### What the language model reads, to scale

| Frame | Chat template | Image tokens | Question and reply's opening | Total |
|---|---|---|---|---|
| A Rover frame, 1280 × 720 | ≈ 20 | 480 | ≈ 40 | ≈ 540 tokens |
| A phone walk photo, 640 × 480 | ≈ 20 | 391 | ≈ 40 | ≈ 451 tokens |
| A simulator frame, 320 × 200 | ≈ 20 | 135 | ≈ 40 | ≈ 195 tokens |

The picture is nearly all of what Qwen reads, which is why the image size sets the time. The text counts are approximate; the image counts are exact. A simulator frame is cheap to read, so every board timing so far is optimistic for the Rover. Plan 3.308 measures the difference.

| Frame | Seen as | Patches (14 px) | Image tokens (28 px) | Note |
|---|---|---|---|---|
| Simulator, 320 × 200 | 420 × 252 | 30 × 18 = 540 | 135 | Enlarged to reach the 128 floor |
| Phone walk, 640 × 480 | 644 × 476 | 46 × 34 = 1,564 | 391 | What every accuracy figure was measured on |
| Rover, 1280 × 720 | 840 × 448 | 60 × 32 = 1,920 | 480 | Shrunk to fit the 512 cap |

### How the parts learned to fit together

- **Three parts, trained in stages.** In broad terms, Qwen2.5-VL's vision encoder is first trained on its own with the merger on image–text data, so its outputs line up with the language model's words. Then everything is trained together on mixed image, video and text data, and finally tuned on question-and-answer examples so it follows instructions.
- **Why the projector works:** the language model was never changed to "see". It was taught, through the projector, to accept vectors that sit in its own word space. That's why any LLM can in principle get a vision encoder attached, and why the projector is small next to the other two parts.
- **Why grounding needs pixels:** Qwen2.5-VL was trained to write boxes in absolute pixel coordinates of the image it was shown. More image tokens means finer positions and more detail on small things. llama.cpp warns that it wants at least 1,024 for grounding; we give it at most 512, for speed and memory (3.78, 3.308).
- **Same pattern elsewhere:** the cloud model, CLIP and others follow the same outline: an image encoder, a bridge into a shared vector space, then either a comparison (CLIP) or a language model (VLMs). What changes is the patch size, how many tokens a picture costs, and how the bridge is built.

## Where Qwen stands

The goal, in the project owner's words: replace the cloud VLM with Qwen running on the rover. The first job, confirming the target at arrival, is now built. It is off by default until it is measured on the board.

### Job 1: confirming the target at arrival

**97.2% precise** (the cloud: 67.9%, on the same 299 frames).

Qwen2.5-VL-3B is more trustworthy than the cloud on this question. The first runtime tried, llama.cpp, was accurate but failed on time and memory. TensorRT Edge-LLM, with a trimmed engine, passes both.

| Qwen2.5-VL-3B, on the Jetson at 15 W, whole stack running | llama.cpp (3.48, 3.58) | TensorRT, VE (3.78) | Goal |
|---|---|---|---|
| Precision | 97.1% (met) | 97.2% (met) | 95% |
| Recall | 89.2% | 94.6% | 50% |
| Teal bin said yes | 0 of 34 (met) | 1 of 34 | 0, waived by the project owner |
| Time to its yes/no (90th pct) | 3.64 s (missed) | 1.32 s (met) | 3.6 s |
| Smallest free memory | 296 MB (missed) | 606 MB (met) | 0.5 GB (was 1 GB) |

The teal-bin frame VE says yes to scored 0.569, just over the 0.5 line. The project owner waived that bar: "I am not worried". The memory floor moved from 1 GB to 0.5 GB on the condition that the kernel kills Qwen first.

### How the arrival check now runs (plan 3.80, merged 2026-10-14)

The order is strict: YOLOE + CLIP, then local Qwen, then the cloud. The cloud no longer gets the first word. It decides only what Qwen could not, because Qwen is the more precise of the two.

1. **Qwen says yes (score ≥ 0.5).** The mission ends `found`. No cloud call. This works with the network down.
2. **Qwen says no (score ≤ 0.1).** Refused for the rest of this arrival, as a cloud "no" is. No cloud call.
3. **Qwen can't decide.** A score between 0.1 and 0.5, a garbled reply, busy, or over its 3 s limit. The arrival shows `checking` and asks again on the next frame.
4. **The cloud.** After 2 undecided answers in one arrival, or at once if the Qwen service is gone. Its answer decides, and if it can't be reached the mission ends `arrived_unconfirmed` as before.

### Beyond arrival: the whole search (plan 3.80 D–P, merged 2026-10-17)

The arrival check was only the first question. The rest of 3.80 sent every question through Qwen, then found out what a local tier can and can't do.

- **3.80.E, failed — Qwen alone can't search.** With every question on Qwen, cloud calls fell from 765 to 0 over 21 simulated houses, but finds fell from 2 to 0. Neither local tier says where to go when the target is out of view, so 19 simulator missions turned in place until time ran out.
- **3.80.F, failed — Qwen's direction is useless.** Asked "left, right or forward?", Qwen said forward on every one of 40 real photos, and on 142 more in a later test. That question is switched off. YOLOE + CLIP steering toward an unsure crop is kept: the target was in view on 26 of 27 such photos.
- **3.80.G, met — Explore searches, the tiers judge.** With `tier_search: explore`, explore's map goals pick where to look. Over 21 simulator houses: cloud calls 765 → 6, arrivals at the true target 2 → 16, no contacts.
- **3.80.O, met at pace 1 — Qwen's box finishes the approach.** With YOLOE + CLIP blinded on purpose, Qwen's box led the robot to the target in 17 of 21 simulator houses when asked on every photo (12 at every 6th; 0 before). None was confirmed away from the target.

| On the Jetson, Qwen asked on every photo (3.80.P) | Measured | Goal |
|---|---|---|
| Perception time, 90th pct | 171 ms (met) | 250 ms |
| Smallest free memory | 823 MB (met) | 500 MB |
| Out-of-memory kills | 0 (met) | 0 |
| Qwen answers a minute | 64 | (11 at every 6th) |

| Step | What | State |
|---|---|---|
| 3.80.B–C | The local VLM service; arrival asks Qwen first | merged |
| 3.80.D, F, G, O, P | Every question through Qwen; candidate steering; explore-led search; Qwen's box finishes the approach; every-photo pace | merged, off by default |
| 3.80.I–N | Steering compared across tiers; nine more local models tried. None replaces VE | done |
| 3.80.I, cloud arm | Opus 4.5's steering on the same photos ($2.45); Opus 5.5 and GPT-6 Astra the same day | done |
| 3.80.Q–R | Astra as the identity check (fails, 56.1% precision); every grounding model of 2026-10-18 against VE | done, VE stays |
| 3.80.S | YOLOE + CLIP gates Florence-2: steers 53 of 60, 2 GB less than VE beside perception, but can't check identity and doesn't fit beside VE | done, not adopted |
| 3.80.T | PaliGemma 2 at 4 bits on the board: steers 55 of 60, but identity drops to 93.7% and it does not fit beside YOLOE + CLIP | done, failed |
| 3.80.E | Board measurements, then switching the local tier on | open |

> **Still off by default.** It switches on with `tier_local_vlm_url` (or `LOCAL_VLM_URL`); explore-led search also needs `tier_search: explore` and nav2. The `picar-local-vlm` service is installed on the Jetson but not started at boot. Until it is switched on, a mission behaves exactly as before.
>
> **Known open bug:** a D-pad Stop pressed while the cloud is confirming a Qwen-led arrival can still end the mission `found`. The simulator results above judged identity by the simulator's own report, not by real photos.

### Larger teachers, measured first (plan 3.214, 2026-11-23)

One way to make Qwen better is to train it on the answers of a much larger model, a **teacher**. Before any training used one, two candidates were asked the same questions on the same pinned frames, with the bars written down first. They ran on a rented 80 GB GPU, billed by the minute, for about $8.15 in all.

- **Qwen2.5-VL-72B (2 of 6 bars met): half VE's mistakes, four bars missed.** 40 mistakes on 2,261 frames against VE's 79, almost all of the gain in frames VE missed. But precision 94.92% against a 95% bar, the teal bin 1 of 34, 8 new false yeses on the laundry basket, and steering 54 of 57 kept frames right against 95%.
- **Alpamayo 2 Super (0 of 3 bars met): a driving model, cautious on our frames.** NVIDIA's 34-billion-parameter self-driving model. 17 mistakes on the 299 arrival frames against VE's 6, nearly all misses. Asked for a box, it drew one on all 40 frames without the target.
- **Alpamayo at 800 image tokens (0 of 3): more pixels made it worse.** Four times the detail (777 tokens a frame, not 192): 21 mistakes, and boxes right on 30 of 60 against 47 at its own size. So "it saw too little" is not why it failed here.

> **Were the 72B's misses just chance?** Two were. Precision misses 95% by one false yes in 551 (chance moves it about ±0.9 points), and steering by one frame in 57 (about ±3 points). The teal bin is a tie with VE. The laundry basket is not chance: 8 changes all one way has odds of about 1 in 125.
>
> The project owner's view (2026-11-23): the narrow misses are a pass. The record keeps them as failed, with that view beside them. On the project owner's word the 72B became a candidate teacher for Qwen's steering (3.206, amendment 1), not for identity, which the basket still blocks.

### Steering teachers compared (plan 3.206.B0–B1, 2026-11-23)

A steering teacher only labels frames people already marked "in view", so drawing a box on an empty frame doesn't rule a model out. Five teachers and two pairs were scored on the same 60 in-view frames, each also mirrored. A label counts only when the mirrored answer is the original flipped. The bar: 95% right on the labels kept, with at least 70% kept.

| Teacher | Kept | Right on kept | Box on 40 empty frames | Runs where |
|---|---|---|---|---|
| Florence-2-large | 59 | 94.9% (missed) | 40 | anywhere, MIT, tiny |
| Florence-2-base | 58 | 94.8% (missed) | 40 | anywhere, MIT, tiny |
| Qwen2.5-VL-72B | 57 | 94.7% (missed) | 1 | rented 80 GB GPU, Qwen licence |
| Qwen3-VL-235B | 59 | 93.2% (missed) | 0 | Bedrock, Apache 2.0, $0.0005 a frame |
| Any pair of these | 56–58 | 94.6–94.8% (missed) | — | they share their misses |

> **Every miss, for every model, is on a frame where the target sits on a dividing line.** The people's labels flag 15 of the 60 frames that way. On the other 45, every model is right on every frame it keeps. One label (basket frame 0184) contradicts its own recorded position. So the bar may be measuring label ambiguity as much as the teachers; how border frames count is to be decided before the next test set is measured. All arms stay recorded as failed.

### The teacher chosen (plan 3.206.B2, amendments 5–6, 2026-11-23)

Qwen3-VL-235B was to be the teacher if it passed an identity check on all 2,268 pinned frames ($1.05). It did not. Its clean record on the 40 empty steering frames did not hold on the larger set.

| Same 2,268 frames, same question | Qwen2.5-VL-72B | Qwen3-VL-235B | VE (on the board) |
|---|---|---|---|
| False yeses | 28 | 46 | 26 |
| Teal bin said yes, of 34 | 1 | 8 | 1 |
| In-view frames with a box, of 535 | 523 | 518 | 482 |

- **The teacher is the 72B** (the project owner's choice), drawing boxes only on frames people marked "in view", so its false yeses can never become labels. Its boxes on those frames were already bought in 3.214.
- **A 72B box is kept only when the 235B's recorded box on the same frame overlaps it.** The check costs nothing and sends no frame anywhere.
- **Next:** 140 new test frames, labelled by the working session and spot-checked by the project owner on 20. If the local order is already right on 90% of the clear-cut frames, the training stops there as not needed.

### Why a self-driving model fared worse here

- **What it was trained for:** road scenes from six car-height cameras; questions about vehicles, lanes, signs and the car's next move. Its main output is a trajectory, from a separate diffusion head that was not used here.
- **What it was asked:** "Is there a white phone charger cable?" in a living room, from one camera about 10 cm off the floor. Far from anything it saw in training.
- **Two habits:** cautious on yes/no (1 false yes in 225 empty frames, but 16–20 misses against VE's 4), and a box whenever asked, target or not. Driving data probably taught it that what it is asked about is always there.
- **Specialising narrows:** it is built on a Qwen3-VL-class model tuned for driving, which makes it better at roads and worse at open-ended household objects. The result says nothing against its driving claims; it is the wrong teacher for an indoor search.

### Image size, and the Rover's cameras

| | VE on the board | Alpamayo, shipped | Alpamayo-800 |
|---|---|---|---|
| Cap | 128–512 tokens | about 192 tokens | about 800 tokens |
| 640 × 480 seen at | 644 × 476 | 512 × 384 | — |
| 1280 × 720 seen at | 840 × 448 | — | 777 tokens |

- **More detail helps small or distant things** (a cable across a room may cover a few patches) and costs time: the board's time per question grows with the image tokens. 512 was set for speed in 3.80.
- **More is not better for every model:** Alpamayo's boxes got worse at four times its own budget. Raising VE's cap would be a measured test on the board, timing included.
- **The Rover's cameras have far more pixels than any cap:** the pan-tilt camera is 5 MP; the OAK-D Lite's colour camera 13 MP (4208 × 3120, from Luxonis' published specs) and its depth pair 640 × 480. 512 tokens is about 0.4 MP, so the camera is not the limit. To use its detail, send Qwen a crop around a candidate rather than a bigger whole frame. Not yet tried.

### Job 2: naming the objects in a frame

For the survey's object list, something has to name what YOLOE finds on real camera frames. Seven namers were tried against a 75% goal. None passed, and the project owner closed that work on 10 Oct.

| Namer | Names right | Fits beside the stack? |
|---|---|---|
| YOLOE, no prompt | 29.7% | yes |
| Gemma 4 E2B | 41.0% | yes, 2.67 GB |
| CLIP checking YOLOE | 54.6% | yes |
| Qwen2.5-VL-3B (full precision) | 58.9% | no, 7.5 GB |
| Gemma 4 E4B (pilot) | 63.5% | no, 4.07 GB |
| Qwen3.5-4B (3-bit) | 64.1% | not measured |

A different idea did better: skip names, store each object's CLIP fingerprint, and match your words against those later. It put the right object first for 11 of 11 targets, but missed too many frames on held-out walks (64% against 67.5%). It is not built.

### The Qwen setup

- **Model:** Qwen2.5-VL-3B-Instruct. First run as Q4_K_M weights (1.93 GB) plus a Q8_0 vision projector (0.84 GB) under llama.cpp; now as engine VE under TensorRT Edge-LLM (4.05 GB resident). Its engines were exported on a rented GPU for about $4.60 and built on the board in about 4.5 minutes.
- **Timing (on the Jetson):** both runtimes stop at the deciding token, which changes no answer. llama.cpp: 2.95 s idle, 3.64 s loaded. TensorRT VE: 1.08 s idle, 1.32 s loaded; through the HTTP service 1.17 s idle. Loading takes about 8 s.
- **Others tried for identity:** Cosmos-Reason2, Qwen3-VL and LFM2 made things up. No Nemotron VL fits the Jetson.
- **In the code:** the brain's client is `brain/local_vlm.py`, called from `TieredVision.confirm_local`; the service is `service/local_vlm/`. The status says which tier answered (`identity.tier`). Benches live in `tools/jetson/`. `qwen.qwen3-vl-235b-a22b` is also on the cloud's list of selectable models for `/navigate`; that is a large cloud model, not this one.

## What only works in the simulator

The simulator hands the brain some answers that the real camera won't. These are the places where that matters, and each is a known, recorded gap.

| Part | In the simulator | On the car today |
|---|---|---|
| Tiered search | Detections drawn from the map | **Works:** YOLOE + CLIP on real frames |
| Explore finding a target | Detections drawn from the map | **Blind** on its own. With `tier_search: explore` the tiers supply the eyes, measured only in the simulator |
| Survey room names | The map's own room | **No source:** cloud ask specified, not wired |
| Object list | Detections drawn from the map | **Empty:** no namer passed |
| Turn sizes from a sighting | Exact | **Approximate:** camera field of view not yet measured |

## What comes next

- **Sep – Oct 2026 — YOLOE + CLIP on the Jetson.** The pair chosen on recorded walks (P22–P24), then timed on the board: 61 ms median at 15 W (3.33).
- **9 Oct 2026 — Arrival without a network.** `arrived_unconfirmed`, and the late confirmation when the cloud returns. Qwen measured at arrival: accurate, but too slow and too big.
- **10 Oct 2026 — Object namers closed.** No namer reached 75% on real frames. Reopen on the Rover's own pictures.
- **13–14 Oct 2026 — Surveys and room names.** 100 of 100 imported houses mapped in the simulator. Room names 46 of 90, recorded as failed. The CLIP → Qwen → cloud ladder written down with its goals.
- **14 Oct 2026 — Qwen on TensorRT, asked first at arrival.** TensorRT Edge-LLM with the trimmed VE engine: 1.32 s, 606 MB free beside the stack on the Jetson (3.78). The local service and the arrival check merged, off by default (3.80 B–C).
- **14–17 Oct 2026 — Qwen for every question; explore searches.** Every question through Qwen first (3.80.D). Qwen alone couldn't search in the simulator (E failed), and its direction answer said forward every time (F). Explore-led search in the simulator: cloud calls 765 → 6, arrivals 2 → 16 (G). Qwen's box finishes the approach (O). 171 ms and 823 MB free on the Jetson (P). All off by default.
- **Now — Measure on the board, then switch it on.** 3.80.E. The room-name ladder (R1–R4) uses the same service.
- **Rover, Oct 19 – Nov 11 — Real frames, real camera.** Measure the OAK-D Lite's field of view, rerun perception timing on the car, and reopen the object namers on its pictures.

## Lessons that apply to any robot

| What happened | Why | Lesson |
|---|---|---|
| The cloud called a teal bin a blue bottle 34 times | A big model guesses when unsure | A cheaper check can also be a stricter one. Use it to veto, not only to save money |
| Models disagreed from 0% to 100% on "obstacle ahead" | A picture doesn't contain distance | Never let a model's opinion stop or start the wheels; measure distance |
| Cloud answers arrive a meter late | 3 s round trips | Let slow models set direction, and fast ones steer |
| Arrival needs a lidar and a cloud yes | Each can be fooled alone | Ask two sensors that fail in different ways |
| A dead camera once looked like an empty room | Two meanings shared one state | Keep "absent" and "unavailable" apart everywhere |
| Qwen won on accuracy and lost on memory, then passed on a trimmed engine | The Jetson runs everything else too; most of a 150,000-word vocabulary is never used | Measure a model beside the whole stack, then cut what it never uses |

## Words you will hear

- **Tier:** One level of the chain. Cheap and fast tiers answer first; the paid cloud tier only when needed.
- **YOLOE:** An object detector that accepts words. Given "red backpack", it draws boxes round things that might be one.
- **CLIP:** A model that scores how well a picture matches a piece of text. Here it judges YOLOE's boxes.
- **VLM:** Vision-language model. Reads a picture and answers in words. The cloud model is a large one; Qwen is a small one.
- **Qwen:** A family of open models. Qwen2.5-VL-3B is small enough to run on the Jetson.
- **llama.cpp:** A program that runs compressed language models on small computers. Tried first for Qwen.
- **TensorRT Edge-LLM:** NVIDIA's runtime for small language models on Jetson boards. Chosen for Qwen: 2.6× faster than llama.cpp.
- **Escalate:** Pass a question up to the next, more expensive tier because this one could not decide.
- **Frame:** One still photo, pulled by the brain once per decision, not a frame of a video stream. "Every frame" on this page means every photo.
- **Crop:** A box cut out of the picture and handed to CLIP to judge.
- **Gate:** The confidence a sighting must reach to count: 0.8 here.
- **Bearing:** An angle to steer by, read from where the box sits in the picture.
- **Trigger:** An event that is worth a paid cloud call: a start, a new sighting, a long search, stale advice.
- **Few-shot:** Teaching by a handful of examples, here saved pictures of each room.
- **Precision:** Of the times something said "that's it", how often it was right.
- **Recall:** Of the times the target was really there, how often it was found.
- **90th percentile:** The time nine calls in ten beat. It shows the slow cases a median hides.
- **Lidar:** A spinning laser that measures the distance to the nearest thing in every direction.
- **Survey:** A job with no target: map the house, name its rooms, list what is in them.
- **Image token:** One patch of a picture as a vision-language model reads it: 28 × 28 pixels for Qwen2.5-VL. The board's Qwen reads 128–512 per photo.
- **Patch:** A 14 × 14-pixel square of the picture, the smallest piece Qwen's vision encoder reads. Four patches make one image token.
- **Vision encoder:** The part of a VLM that reads the patches together and gives each one a vector describing it in the context of the scene.
- **Projector:** The small network (Qwen calls it the merger) that turns the vision encoder's output into vectors the language model can read alongside words.
- **Prefill:** The language model's first pass, reading the whole prompt, picture included, at once. Most of a Qwen call's time.
- **KV cache:** What each layer remembers about the tokens already read, so writing the answer never re-reads the prompt.
- **Teacher model:** A much larger model whose answers are used to train a smaller one. Measured on this project's own frames before any training uses it (3.214).
- **Frontier:** The edge between mapped and unmapped floor. Explore drives to these.

## Further reading

- *Teaching a Car to Look*: the whole project, in plain language
- *A Thousand Houses*: how the search is tested
- In the repository: `brain/tiered.py`, `brain/perceive.py`, `brain/arrival.py`, `brain/room_labels.py`; plans `3.47`, `3.48`, `3.53`, `3.54`, `3.58`, `3.70`, `3.78`, `3.80`, `3.214` in `docs/plans/ros-alignment/`; `docs/evaluations/INVENTORY-NAMERS-2026-10-10.md`

*Updated 2 December 2026 (a section on how Qwen turns a photo into an answer added; 23 November: 3.214's larger teachers and 3.206's steering teachers).*

</details>
