---
title: "Why does our robot ask the cloud only some of the time?"
description: "A free check on the robot's own computer runs on every photo; the paid cloud model is asked only when something changes. Why, in cost, delay and wrong answers, with each number's source."
date: 2026-12-09
tags: [perception, cloud-models, cost, jetson]
draft: false
---

By September 2026 the robot's search had a clear shape. It works in a loop: take one still photo, look at it, decide, make one short move, take the next photo. The cleverest thing it can consult is a large vision language model in the cloud, a model that reads a picture and answers in words. At the time that was Claude Opus 4.5. It knows rooms, doorways and objects, so it can say where to look next as well as what it sees.

The obvious design is to ask it about every photo. For a robot that has to find a bag in a strange house, a better answer on every step sounds like a better search.

A hospital ward works the other way. A nurse checks every patient on every round, and pages the consultant only when a reading changes. The consultant knows more, but is slower to reach and costs more. Paging them for every normal reading would waste both.

Our robot does the same. A free check on its own computer runs on every photo, and the cloud is asked only when something has changed. Asking it every time would be slow and costly, and on our recorded walks it was sometimes wrong. The timings below come from the Jetson, the robot's on-board computer. The cloud's speed and mistakes come from recorded phone walks, and the call counts from the simulator.

## Every photo gets a free check on the robot

The first check is two small models working as a pair. YOLOE, a detector, is given the target's words ("red backpack") and draws a box around anything in the photo that might match. CLIP, a model that scores how well a picture matches a description, then checks each box against those words and against decoys such as "a wall" and "a floor". Only a confident winner counts as a sighting.

Measured on the Jetson, the pair needs a median of 61 milliseconds a photo, or 83 milliseconds while all the robot's other software runs too. The budget is 250. A full turn of the loop, short move included, is a quarter to half a second. The check is free. It needs no network and runs up no bill.

## Asking the cloud on every photo would be slow, costly and sometimes wrong

Three reasons ruled it out, each with a number behind it.

- **Cost.** One cloud answer costs about a cent: about $0.012 on Opus 4.5, at the rates billed in September 2026. A search is allowed 20 minutes, which at the loop's pace is more than a thousand photos. That is an estimate from the time limit, not a measured search. A question per photo would then cost $12 or more each time.
- **Delay.** One answer took 2.9 seconds at the median in a test of 452 recorded pictures, and the slowest of 98 calls took 6.8 seconds. By the time an answer lands, the robot has taken three or four more photos. The answer is about a picture that is already out of date.
- **Wrong answers.** The cloud guesses when unsure. On one recorded walk looking for a blue bottle, it said it saw the bottle on 44 photos, and 34 of them were a teal storage bin in another room. YOLOE and CLIP turned down all 34.

The last point changed how we thought about the design. The cheap check saves money, and it also guards against the expensive model's confident mistakes.

## The cloud is asked when something changes

So the cloud is never asked on a timer. It is asked on a trigger, and only one question is ever in flight. There are four triggers:

- **The start of a mission (first photo).** The robot has no idea where to go yet.
- **A new sighting (2 photos).** YOLOE and CLIP agree on the target in two photos in a row, after not seeing it.
- **A cold search (6 photos).** Six photos without the target since the last answer arrived.
- **Stale advice (8 photos).** Eight photos since the last answer, whatever happened.

When an answer arrives, the robot keeps only the direction it suggests, as a standing hint. Its choice of move then follows a fixed order. If it sees the target, it turns toward it. If not, it follows the cloud's last hint. If there is no hint, it turns 45 degrees on the spot and looks again.

The safety layer in the robot server comes after all three and can refuse any move. The cloud's advice decides where the robot looks next, never how the wheels turn.

## Not waiting for the answer saw more

Until 12 September 2026 the robot stopped and waited for each cloud answer. It stood still, seeing nothing new, for 2.9 seconds at the median and up to 6.8 seconds. We replayed all eight labelled recorded walks both ways. One way waited. The other carried on, and picked up the answer on whichever photo was current when it landed.

| Replay of 8 recorded walks | Wait | Keep driving |
|---|---:|---:|
| Sightings the cloud looked at, of 15 | 12 | 14 |
| Cloud calls | 100 | 94 |
| Worst delay, in photos | 4 | 2 |

Not waiting won on every count, and it became the default. There is one exception. At arrival the robot is already stopped beside what it thinks is the target, and the identity check decides the mission. So there it does wait, up to 8 seconds for the cloud. If the cloud cannot be reached, the mission ends "arrived, unconfirmed", never "found".

## A free local model cut the calls further, but could not replace the cloud's sense of direction

In October 2026 a third tier arrived. It is a small vision language model, Qwen2.5-VL-3B, running on the Jetson itself. With it switched on, every trigger goes to Qwen first, and to the cloud only when Qwen cannot decide or is not running. We then tried two ways of using it, each over the same 21 houses in the simulator.

- **Qwen for every question, the cloud for none.** Cloud calls fell from 765 to 0, but finds fell from 2 to 0. With the target out of sight, nothing on the robot could suggest a direction, and it spun on the spot until its time was up.
- **A map-led search, with the models only judging what is seen.** An explorer that heads for the edge of the mapped area picked each place to look. Cloud calls fell from 765 to 6, and arrivals at the true target rose from 2 to 16, with no collisions.

These are simulator results. In the simulator a model's identity answers came from the simulator's own report, not from real photos. The map-led search is built but switched off by default. The local model has been on by default on the Jetson since 26 October 2026.

In December 2026 a later model comparison was stopped early. One reason recorded was that under this tiered search the cloud is rarely asked to steer. None of these numbers comes from the Rover, and no search on the Rover has yet ended in a find.

## What it led to

The rule held. Cheap checks run on every photo, a free local model comes next, and a paid cloud model is asked only when something has changed. Distance comes only from the lidar, a spinning laser that measures distance. The cloud model itself was not changed by this work, and Opus 4.5 stayed in use. The whole design, tier by tier, is in [How the robot's models share the work](../perception-on-the-car/).

It left a narrower question. If a small model on the robot can take the questions first, can it answer the most important one ("is this really the target?") better than the cloud? That is [Could a small model on the robot beat the cloud at one yes-or-no question?](../small-model-yes-no/)
