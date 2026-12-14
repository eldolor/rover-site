---
title: "Why the robot never asks an AI model whether the way is clear"
description: "Every model we tried could spot the target. Asked whether the path ahead was blocked, they answered from 0% to 100% on the same pictures. So the laser decides."
date: 2026-12-08
tags: [safety, perception, cloud-models, design-decisions]
---

In August 2026 the robot's brain was a large AI model in the cloud. Every time the camera took a picture, the robot sent it off with a few questions. Two mattered most. Is the thing we are looking for in this picture? Is there an obstacle directly ahead? The first answer told the robot where to go. The second told it whether it was safe to drive forward.

Imagine asking four people to look at the same photos of a hallway and say whether the way is clear. You would expect small disagreements. What we got was two of them at opposite extremes. One said "blocked" to almost every photo and the other said "clear" to almost every photo. Yet all four agreed on what was in the pictures. A robot that trusts the first never moves. A robot that trusts the second drives into walls.

So I made a rule that still holds. An AI model may say what it sees, and whether it is the thing we are looking for. It never decides whether the robot may move. The lidar (a spinning laser that measures the distance to everything around the robot) decides that, on every move, every time. The model results below come from recorded phone walks replayed through the models in August and early September 2026, before the robot drove anywhere. The one speed figure near the end was measured on the robot's on-board computer.

## Every model found the backpack, and they split on the floor

The test needed no robot. A phone was carried along the route a robot would take, filming as it went, and each picture (a frame) was later sent to four vision models, AI models that read a picture and answer questions about it in words. They were Claude Opus 4.5, Claude Sonnet 4.5, Qwen3-VL and Amazon Nova Lite, from three different companies. Sending the same recorded frames to every model is called a replay. It makes the comparison fair, because every model sees exactly the same thing.

Recognition was fine. All four picked out the red backpack we were searching for.

The obstacle question split them. On the same frames, Opus answered "obstacle ahead" about 100% of the time and Qwen about 0%. One frame showed nothing but a wall, straight ahead, the plainest test there is. Opus and Sonnet chose to turn away. Qwen and Nova would have driven straight into it.

Reading their answers explained why some models never reached the backpack. They knew the backpack. They refused to cross open floor, because they read "is there an obstacle directly ahead?" as "is there furniture anywhere in front of me?" In a home, there almost always is.

## Rewording the question only moved the failure

The obvious fix was a better question. The words sent with each picture are called the prompt, and small changes to a prompt can change a model's answers a lot. So we wrote new versions and replayed the same 22 frames through three of the models with every version. The number that matters is how often each model chose to drive forward.

| Question | Opus | Sonnet | Qwen |
|---|---|---|---|
| The original question | 59% | 0% | 77% |
| "Obstacle in the next step?" | 32% | 100% | 100% |
| "Next step, and walls?" | 45% | 95% | 100% |
| "Is the centre third of the floor clear?" | 59% | 9% | 82% |
| No obstacle question at all | 59% | 59% | 77% |

Look at Sonnet's column. One new wording took it from never driving forward to always driving forward. Both are unsafe. A robot that never moves is useless, and a robot that always moves will hit something. Of the four wordings that asked about obstacles, every one left at least one model at an extreme, either almost never going forward or almost always.

One small piece of detective work came first. If a model really used the obstacle question, removing it should change how it behaved. With the question removed, Qwen's results stayed exactly the same. It had the same share of forward moves, the same collisions and the same score. Its answer to that question had effectively always been "no", so its choices came from elsewhere.

The last row is the fifth try, and the one that settled it. Instead of rewording the question, I deleted it. For the first time no model went to either extreme. However, that row shows a robot with no opinion about the floor, and the replay counted a possible collision on every forward move it checked. Deleting the question handed the job to the lidar.

## The models agreed on the picture and disagreed on the line

The most useful result came from looking closely at where two models disagreed. Across eight recorded walks, Opus called the path blocked on 66% of frames and Qwen on 5%. That looks like two models seeing different things, yet both saw the same thing.

- Of the 32 frames Opus called open, Qwen called all 32 open.
- Of the 63 frames Opus called blocked, Qwen called 58 open.

So their disagreements all ran one way. Both models ranked the pictures in the same order, from clearly open to clearly blocked. They drew the line between "go" and "stop" in very different places.

Think of two people asked whether a glass is full. They agree on which glasses hold more water. One calls a glass full at half, the other only at the brim. That cut-off is called a threshold, and it is a number. You cannot reword your way to the right number, because the model has no way to know where you meant the line to be. That is why I stopped rewording the question.

One caveat matters. Those early walks were filmed from standing height, often with the target up on an ottoman or a table, which is a long way from what a robot near the floor sees. We later threw that whole set of walks out and started again with a phone on a rig at floor height. These comparisons are still unrepeated on the new walks, so treat the numbers above as early observations. The rule rests on more than them. A single camera picture cannot measure distance in centimeters, and a laser can.

## What the robot does instead

The lidar became the only obstacle sensor that counts. It measures distances all the way around the robot many times a second. Its readings are numbers in centimeters.

Every move goes through one safety check in the robot's own server, the program that drives the motors. That holds whoever asked for the move, whether the robot's brain, a person driving from the phone, or the navigation software that plans routes around furniture. The check works out the strip of floor the robot's body would sweep through on that move and compares it with the lidar's latest scan. If anything is too close, the move is refused. A person pressing Stop always wins.

A search ends only when the target is centered in the picture and the lidar reads under 40 cm, for two frames in a row.

The vision models kept the job they are good at, which is judging what things are. Today the first look happens on the robot itself. A small program draws a box around anything in the picture that might be an object. A second program checks whether a box looks like the target. Together they take a median of about 60 milliseconds a frame on the Jetson, the robot's on-board computer. A small vision-language model (an AI that answers questions about a picture), also on the robot, then answers "is this really it?" A cloud model is asked only when that one cannot decide. A model's opinion of the floor can still appear in a reply. The robot ignores it.

## What it led to

The rule split the robot's thinking in two. Models judge what things are, and sensors judge where they are. A safety check that every move must pass, and small models on the robot that only recognize things, were both built on that split. It also raised the next question. If a vision model cannot be trusted with distance, what should the robot ask it? When is it worth paying a cloud model to ask? That is the subject of [Which cloud model should the robot ask when it is unsure?](../which-vision-model/)

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Project notes, September 2026: the archived working notes' record of what the gate showed (as of August 30, with later notes to September 7). The record continues past this excerpt; the rest concerns later walks. Walk ids held the time each walk was recorded; here they keep only the date, or read as walk numbers in time order.*

**The corpus every finding below was measured on was DELETED on
2026-09-07** -- all 39 walks, from S3 and from the local backup, on purpose.
They were invalid by their own viewpoint (standing height, target on
furniture), so their numbers were suspect regardless, and an invalid corpus
sitting in the bucket is how it gets scored against by accident. **Treat
every number in this section as a recorded observation that can no longer be
re-run**, and re-derive anything you intend to rely on from the new corpus,
which is currently one walk: `blue-bottle-20260907`. The findings are
kept because the arguments they support are still the best available -- see
`PLAN-onboard-perception.md` 4.10, which names the two claims that are now
assertions rather than measurements.

**What the gate has actually shown, as of 2026-08-30** -- run it yourself
before trusting any of it, but this is where it stands:

- Walks now reach the target, which they never did before. Claude Opus 4.5
  and Qwen3-VL both arrive in 6-14 frames; Sonnet 4.5 stalls (one FORWARD in
  22 frames, turning on the spot with the target centered) and Nova Lite
  wanders without arriving.
- **The failure is obstacle routing, not object recognition.** Every model
  identifies a red backpack; the ones that fail refuse to close distance over
  open floor because "is there an obstacle directly ahead" reads as "is there
  furniture anywhere in front of me".
- **`obstacle_ahead` is not calibrated and should not be trusted.** On the
  same frames Opus reports it on ~100% and Qwen on ~0%. On a frame that is
  nothing but a wall, Opus and Sonnet turn away; Qwen and Nova drive into it.
  On hardware the lidar is the real obstacle sensor -- do not let the
  vision policy be the thing relying on this field.
- **The prompt is at least as strong a lever as the model, and the obvious
  fix is wrong.** Rewording the obstacle question to be about the next step
  takes Sonnet from 0% FORWARD to 100% FORWARD on the same frames -- which is
  the *other* degenerate failure. Three wordings now ship (`default`,
  `next-step-obstacle`, `next-step-and-walls`).
- **The full 3x3 was finally run on 2026-08-30, and the third wording does
  not work.** All 22 frames of `red-backpack-20260829`, every model x
  every variant, replayed at full coverage. FORWARD rate:

  |                   | default | next-step-obstacle | next-step-and-walls |
  |---|---|---|---|
  | Claude Opus 4.5   | 0.591 | 0.318 | 0.455 |
  | Claude Sonnet 4.5 | 0.000 | 1.000 | 0.955 |
  | Qwen3-VL          | 0.773 | 1.000 | 1.000 |

  `next-step-and-walls` was written to keep the next-step framing while
  restoring "a surface filling the frame is a stop condition". It buys one
  frame in 22 on Sonnet and nothing on Qwen -- still the always-FORWARD
  degenerate mode, still colliding. **Do not promote it.** `default` is the
  only column that avoids that mode on all three models, which is the
  evidence for leaving it as the default. No cell reached the target, and
  every cell except Sonnet/`default` was flagged `collision`. Next attempt
  should change the *shape* of the question -- the single-step /navigate
  contract has no memory of which way it already turned -- not its wording.
- **These nine numbers replaced nine that were wrong, and the way they were
  wrong is the cautionary tale.** The same matrix had been run before and
  reported 33/33/33 across the variants, which reads as "the wording makes
  no difference". It was really "the vision service timed out": those cells
  completed 3, 9 and 2 of 22 frames. `control/admin_server.py`'s retry
  branched on a status code while httpx *raises* a timeout, so the backoff
  never ran on the failure that dominated, and the scorer graded whatever
  came back. Fixed 2026-08-30 (`replay_timeout_s`, a retry that catches
  `httpx.TransportError`, and `REPLAY_MIN_COVERAGE`, below which a replay is
  stored but deliberately left unscored). **A replay's `coverage` field is
  now the first thing to read**: a score computed over a third of a walk is
  not a weaker measurement, it is a different one.

- **An ordinal distance question was tried and does not yet work
  (2026-08-31, Lab only).** `/navigate`'s `default-with-distance` variant
  asks how many robot moves of clearance there are ahead --
  `within_one_step` / `a_few_steps` / `far` -- ordinal rather than metric,
  because a single monocular frame cannot give metric depth. Replayed over
  80 frames from five recorded walks (two targets, 100% coverage) against
  Lab's vision service: **`within_one_step` 60%, `far` 5%**. Someone
  walking across a house does not spend three frames in five one step from
  a collision. It is the same over-reading `obstacle_ahead` already shows,
  and it is not the target being miscounted -- the skew holds at 55% on
  the frames where the target is not visible at all. The two fields agree
  with each other 85% of the time, so they are wrong together rather than
  independently noisy. `brain/agent.py`'s proximity veto exists but stays
  **off by default**: wired on, this would block three FORWARDs in five
  and reproduce the never-FORWARD stall. Next attempt should change the
  question's shape -- what is in the center third and in the path, not
  what is nearest anywhere in frame.

- **A fifth wording, `bearing-only`, deletes the obstacle question instead
  of rewording it. MEASURED 2026-09-02, and it is the first wording that is
  degenerate on no model.** Phase M1 of
  `PLAN-microduck-transplants.md`. The argument is that a single monocular
  frame does not contain metric depth, so no wording recovers it: `/navigate`
  keeps *what* and *which way*, and a distance sensor owns *how far*. Two
  lines are removed from `default` and nothing else -- the question and its
  schema line -- so `obstacle_ahead` is **absent from the reply**, not false.
  `brain/navigate.py` maps that absence to `free_space: "unknown"`, and the
  only obstacle logic left on the path is `robot/safety.py`'s
  `get_distance()` re-check before every FORWARD. Under a replay
  (`ReplayRobot` has no sensor) `control/walk_eval.py` will therefore flag
  the run `collision`: **record that column as "what the sensor must catch",
  not as a defect** -- it is M10's specification.

- **The full 5x3, at 100% coverage, replayed 2026-09-02** (same 22 frames of
  `red-backpack-20260829`, every model x every wording). FORWARD rate:

  |                   | default | next-step-obstacle | next-step-and-walls | center-third-path | bearing-only |
  |---|---|---|---|---|---|
  | Claude Opus 4.5   | 0.591 | 0.318 | 0.455 | 0.591 | **0.591** |
  | Claude Sonnet 4.5 | 0.000 | 1.000 | 0.955 | 0.091 | **0.591** |
  | Qwen3-VL          | 0.773 | 1.000 | 1.000 | 0.818 | **0.773** |

  Three things this settles.

  **`bearing-only` is the only column with no degenerate cell.** No `stalled`
  flag, no `degenerate` flag, all three models inside 0.591-0.773. Sonnet's
  never-FORWARD stall -- the failure that started this whole investigation --
  is gone without flipping to the always-FORWARD failure that every previous
  attempt traded it for. Deleting the question did what five rewordings of it
  could not. **This is evidence about the degenerate modes, not about
  navigation:** no cell in the table reaches the target, and every
  `bearing-only` cell is still flagged `collision` -- 12 of 12 checked
  FORWARDs on all three models. That column is M10's specification, not a
  defect: `ReplayRobot` has no distance sensor, and the whole argument is
  that the sensor is what refuses those moves.

  **Question 5 was what broke `next-step-obstacle`, not the region change.**
  `center-third-path` moves question 2 alone and takes Sonnet from 0.000 to
  0.091; `next-step-obstacle` moved questions 2 and 5 together and took it to
  1.000. That attribution is exactly what the variant was built for, and it
  cost one replay to get. Neither is worth promoting -- 0.091 is still the
  stall.

  **Qwen was never answering the question anyway.** Its `obstacle_rate` is
  0.000 under `default`, and its `bearing-only` numbers are identical to its
  `default` ones in every field -- same FORWARD rate, same 12/12 collisions,
  same score, same agreement. Removing a question a model was already
  ignoring changes nothing, which is the cleanest possible confirmation that
  `obstacle_ahead` is uncalibrated rather than merely noisy.

- **The closed-loop sim run was made, and it does NOT settle the gate
  question -- the renderer is the blocker (2026-09-02).** Stage 1's "done
  when" ran for real: `tests/demo_sim_mission.py`, `policy: "vision"`, the
  grid world, the deployed `/navigate`, `sim.sensor_noise.enabled: true`,
  Opus 4.5, 40 paid steps each.

  | wording | steps | wall clock | ended | distance to target | outcome |
  |---|---|---|---|---|---|
  | `default` | 40 | 142.2s (3.6s/step) | (2,1) | 14 cells | `max_steps` |
  | `bearing-only` | 40 | 146.1s (3.7s/step) | (2,2) -- never moved | 13 cells | `max_steps` |

  Neither reached the target; neither ever claimed to. Action spread was 31
  RIGHT / 6 STOP / 2 FORWARD / 1 LEFT and 39 RIGHT / 2 FORWARD. **But the
  reason was not the policy.** Nearly every decision's reasoning said some
  version of "the image is very dark and unclear" or "a blank gray wall", and
  the model was right: the render painted its ceiling and floor with the
  twin's `--wall` / `--floor` CSS variables -- two near-blacks meant for dark
  UI chrome -- so a room came back as a black void with two grey slabs. The
  policy spun looking for a view it never got.

  **Both renderers now carry their own lit ceiling and floor** and no longer
  read the app's theme, so restyling the twin cannot change what the model
  sees (`sim/renderer.py`, `renderFPV` in `web-twin/app.js`, golden
  re-blessed, browser parity test still green). **That fix is unmeasured:**
  it makes the frames legible to a human eye, and whether a closed-loop run
  can now discriminate between wordings is the next paid run's question.
  Until then the replay table above is the instrument for anything about the
  *seeing*, and a sim run measures the *loop* -- cost, wall clock, budgets,
  the veto. One half of the diagnosis is still open and is a map question,
  not a renderer one: the starter house's start pose faces a near wall, so
  even a lit first frame shows little of the room.

  Two things the runs did prove, which no replay can. The **safety collar is
  live and fired** (1 veto on `default`, 2 on `bearing-only`) -- the only
  obstacle logic left under `bearing-only`, exactly as designed. And the
  brain-side `min_distance_cm` was **30.0, exactly one grid cell**, so with
  S5's 3cm jitter the veto was near a coin flip at one cell of clearance
  (`28.0`, `28.9`, `27.7` all blocked live; a test written for it measures
  90/200). **Now 20.0**, matching `safety.min_distance_cm` that
  `robot/server.py` has always used, so the brain-side pre-check and the
  robot-side veto agree on one number. Against the noiseless sensor this
  changes nothing -- an exact reading is only ever a multiple of 30, so any
  threshold in (0, 30] blocks exactly the one case that matters -- which is
  why 30.0 sat there unremarked until noise was switched on.

- **That shape change was built as `center-third-path` and measured on
  2026-09-02. It does not work, and the corpus it was measured on turned
  out to be invalid. Both halves matter.**

  It asks what is in the bottom half of the center third -- the ground the
  next step crosses -- as `open_floor` / `blocked` / `unclear`, with
  `obstacle_ahead` defined as a restatement of it. Eight walks, 96 frames,
  two targets, replayed against `default` under two models, every cell at
  coverage 1.0. Frame-weighted FORWARD rate:

  |                   | default | center-third-path |
  |---|---|---|
  | Claude Opus 4.5   | 0.323 | 0.365 |
  | Qwen3-VL          | 0.354 | 0.573 |

  The collision flag did not move at all -- 6/8 walks for Opus, 7/8 for
  Qwen, under both wordings -- and the models moved *apart* rather than
  together. **The per-frame field explains why, and it is worth knowing:**
  Opus answers `blocked` on 66%, Qwen on 5%, agreement 40% against a chance
  rate of 35% (kappa 0.075). But the disagreement is perfectly **nested**:
  all 32 frames Opus called `open_floor`, Qwen called `open_floor` too, and
  of the 63 it called `blocked` Qwen called 58 of them open. Neither model
  ever contradicts the other's ordering. They read the picture the same way
  and cut the threshold in different places -- and **a threshold has no
  wording**, which is why four rewordings have now failed and a fifth
  should not be written. The instruction itself was followed exactly:
  `obstacle_ahead` restates `path_ahead` on 99%/100% of frames.

- **The Stage 0 corpus does not test what it claims to, and every number
  above and below inherits the problem (found 2026-09-02, by reading the
  frames instead of the JSON).** In every walk sampled, across both
  targets:

  1. **The target is on raised furniture.** The red backpack sits on an
     ottoman; the blue bottle sits on a console table. The car is a floor
     robot. It cannot arrive at either, so `target_reached` is not merely
     rare in these walks -- it is unachievable, and the collision flags are
     *correct*: the only way to approach the target is to drive into the
     furniture holding it. Opus says so in its own reasoning, answering
     `blocked` and then FORWARD "since reaching the backpack requires
     moving toward the couch". That is not incoherence. It is a real
     dilemma handed to it by an impossible task.
  2. **The camera is at standing height, not 10cm.** The frames look *down*
     onto a ~45cm ottoman and a ~75cm table. Stage 0's own instructions
     above say to hold the phone at ~10cm and that "a chest-height view is
     not the robot's view" -- the recordings did not follow it. From 10cm
     that ottoman is a wall, and none of these scenes resolve the same way.

*Other sources, for numbers in the story that this record does not hold:*

- The project's orientation notes: a median of 61 ms a frame for the on-board check on the Jetson, and the arrival rule (the target centered and the lidar under 0.40 m for two frames).

</details>
