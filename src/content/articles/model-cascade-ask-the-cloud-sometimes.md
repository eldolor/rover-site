---
title: "Model cascade: Why does our robot ask the cloud only some of the time?"
description: "A free check on the robot's own computer runs on every photo; the paid cloud model is asked only when something changes. Why, in cost, delay and wrong answers, with each number's source."
date: 2026-12-09
tldr:
  - "The robot runs a free check on every photo, taking a median of 61 milliseconds on its Jetson computer, and asks a paid cloud model, Claude Opus 4.5, only when something changes."
  - "On recorded phone walks one cloud answer took a median of 2.9 seconds, and on one walk 34 of the cloud's 44 sightings of a blue bottle were a teal storage bin, which the free check turned down every time."
  - "A replay of 8 recorded walks showed that driving on while the cloud answers let the cloud look at 14 of 15 sightings against 12 when the robot waited, with 94 calls against 100."
  - "In 21 simulated houses, a small model on the Jetson plus a map-led search cut cloud calls from 765 to 6 and raised arrivals at the target from 2 to 16, but that search is switched off by default and no search on the real Rover has yet ended in a find."
---

By September 2026 the robot's search had a clear shape. It worked in a loop. It took one still photo, looked at it, decided, made one short move and took the next photo.

The cleverest thing it can consult is a large vision language model in the cloud, a model that reads a picture and answers in words. At the time that was Claude Opus 4.5. It knows rooms, doorways and objects, so it can say where to look next as well as what it sees.

The obvious design is to ask it about every photo. For a robot that has to find a bag in a strange house, a better answer on every step sounds like a better search.

A hospital ward works the other way. A nurse checks every patient on every round, and pages the specialist only when a reading changes.

The specialist knows more, but is slower to reach and costs more. Paging them for every normal reading would waste both.

Our robot does the same. A free check on its own computer runs on every photo, and the cloud is asked only when something has changed. Asking it every time would be slow and costly, and on our recorded walks it was also sometimes wrong.

The timings below come from the Jetson, the robot's on-board computer. The cloud's speed and mistakes come from recorded phone walks, and the call counts from the simulator.

## Every photo gets a free check on the robot

The first check is two small models working as a pair. YOLOE, a detector, is given the target's words ("red backpack") and draws a box around anything in the photo that might match.

CLIP, a model that scores how well a picture matches a description, then checks each box against those words and against decoys such as "a wall" and "a floor". Only a confident winner counts as a sighting.

Measured on the Jetson, the pair needs a median of 61 milliseconds a photo, or 83 milliseconds while all the robot's other software runs too. The budget is 250. A full turn of the loop, short move included, is a quarter to half a second.

The check is free. It runs offline and adds nothing to the bill.

## Asking the cloud on every photo would be slow, costly and sometimes wrong

Three reasons ruled it out. Each has a number behind it.

The first is cost. One cloud answer costs about a cent, about $0.012 on Opus 4.5 at the rates billed in September 2026. A search is allowed 20 minutes, which at the loop's pace is more than a thousand photos.

A question per photo would then cost $12 or more a search, at those September 2026 rates. That is an estimate from the time limit. I measured no such search.

The second is delay. One answer took 2.9 seconds at the median in a test of 452 recorded pictures, and the slowest of 98 calls in a separate check of the cloud took 6.8 seconds.

By the time an answer lands, the robot has taken three or four more photos. The answer is about a picture that is already out of date.

The third is wrong answers. The cloud guesses when unsure. On one recorded walk looking for a blue bottle, it said it saw the bottle on 44 photos, and 34 of them were a teal storage bin in another room.

YOLOE and CLIP turned down all 34. That changed how I thought about the design. The cheap check saves money, and it also guards against the expensive model's confident mistakes.

## The cloud is asked when something changes

So the robot asks the cloud on a trigger, never on a timer, and keeps only one question in flight. There are four triggers.

- The start of a mission (first photo). The robot has no idea where to go yet.
- A new sighting (2 photos). YOLOE and CLIP agree on the target in two photos in a row, after not seeing it. Asking for two in a row (hysteresis) keeps one flickering photo from firing a call.
- A cold search (6 photos). Six photos without the target since the last answer arrived.
- Stale advice (8 photos). Eight photos since the last answer, whatever happened.

When an answer arrives, the robot keeps only the direction it suggests, as a standing hint. Its choice of move then follows a fixed order.

If it sees the target, it turns toward it. If not, it follows the cloud's last hint. If there is no hint, it turns 45 degrees on the spot and looks again.

The safety layer in the robot server comes after all three and can refuse any move. The cloud's advice decides where the robot looks next. The safety layer decides how the wheels move.

## Driving on during the answer saw more

Until September 12, 2026 the robot stopped and waited for each cloud answer. It stood still, seeing nothing new, for 2.9 seconds at the median and up to 6.8 seconds.

We replayed all eight labeled recorded walks both ways. One way waited. The other carried on (an asynchronous call), and picked up the answer on whichever photo was current when it landed.

In the table, a sighting is a stretch of photos with the target in view, and the delay is how many photos passed before the cloud was asked about it.

| 8 recorded walks | Wait | Drive on |
|---|---:|---:|
| Sightings looked at, of 15 | 12 | 14 |
| Cloud calls | 100 | 94 |
| Worst delay, photos | 4 | 2 |

Driving on won on every count, and it became the default.

There is one exception. At arrival the robot is already stopped beside what it thinks is the target, and the identity check decides the mission. So there it does wait, up to 8 seconds for the cloud.

If the cloud cannot be reached, the mission ends "arrived, unconfirmed", never "found".

## A free local model cut the calls further, and the cloud kept its sense of direction

In October 2026 a third tier arrived. It is a small vision language model, Qwen2.5-VL-3B, running on the Jetson itself.

With it switched on, every trigger goes to Qwen first. It goes to the cloud only when Qwen cannot decide or is down. We then tried two ways of using it, each over the same 21 houses in the simulator.

- Qwen for every question, the cloud for none. Cloud calls fell from 765 to 0. Finds also fell, from 2 to 0. With the target out of sight, nothing on the robot could suggest a direction, and it spun on the spot until its time was up.
- A map-led search, with the models only judging what is seen. An explorer that heads for the edge of the mapped area picked each place to look. Cloud calls fell from 765 to 6, and arrivals at the true target rose from 2 to 16, with no collisions.

Taking the cloud away saved every call and lost every find. On its own, the robot had no sense of where to look next.

These are simulator results. In the simulator a model's identity answers came from the simulator's own report, and no real photos were involved.

The map-led search is built but switched off by default. The local model has been on by default on the Jetson since October 26, 2026.

In December 2026 a later model comparison was stopped early. One reason recorded was that under this tiered search the cloud is rarely asked to steer.

All of these numbers come from the simulator, the Jetson or recorded walks. No search on the Rover has yet ended in a find.

## What it led to

The rule held. Cheap checks run on every photo, a free local model comes next, and a paid cloud model is asked only when something has changed.

The cloud model itself stayed the same, and Opus 4.5 stayed in use. The whole design, tier by tier, is in [Model cascade: How the robot's models share the work](../../articles/model-cascade-perception-on-the-car/).

It left a narrower question. If a small model on the robot can take the questions first, can it answer the most important one ("is this really the target?") better than the cloud? That is [Vision-language models: Did a small one on the robot say 'yes, that's it' more carefully than the cloud?](../../articles/vision-language-models-small-model-yes-no/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The free check: YOLOE-11s-seg proposes crops from the target's words, and CLIP RN50 scores each crop against those words and the decoys. A crop counts as a sighting at a match probability of 0.8 or more. On the Jetson at 15 W: a median of 61 ms a frame, and nine in ten frames took 110 ms or less (the p90).
- The triggers, from the robot's configuration: `tier_consecutive_frames: 2`, `tier_cold_search_after: 6`, `tier_stale_after: 8` and `tier_async_cloud: true`. The cold-search and staleness counts start when the last answer landed. With a local VLM configured, the cold-search count drops to 1 (`tier_local_cold_search_after`), because its questions are free.
- Arrival: `arrival_confirm_timeout_s: 8.0`, set above the slowest cloud call recorded (6.78 s of 98). The search limit is `mission_time_limit_s: 1200`.
- The wait-or-drive-on replay: 8 labeled walks, 610 frames, 15 spans with the target in view. The cloud was stubbed, with no paid calls, and each call held outstanding for four frames, since the trigger rules do not read the cloud's answer.
- Code and records on GitHub: the [tiered policy](https://github.com/eldolor/physical-ai-rover/blob/main/brain/tiered.py), the [free check](https://github.com/eldolor/physical-ai-rover/blob/main/brain/perceive.py), the [configuration](https://github.com/eldolor/physical-ai-rover/blob/main/config/robot.yaml) and the [replay](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/gpu/pacing).

</aside>

The records behind these numbers are in the notebook entry, [Model cascade: Why does our robot ask the cloud only some of the time?](../../notebook/model-cascade-ask-the-cloud-sometimes/).

Update, December 2026. The cloud model in this article was Claude Opus 4.5. On December 17 the live /navigate route moved to Claude Opus 5.5, and Opus 4.5 is now the previous model.

The cloud answer of 2.9 seconds and the cost of about $0.012 a call here are Opus 4.5 measurements.
