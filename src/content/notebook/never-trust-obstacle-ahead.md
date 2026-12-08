---
title: "Why the robot never asks an AI model whether the way is clear"
description: "Every model we tried could spot the target. Asked whether the path ahead was blocked, they answered from 0% to 100% on the same pictures. So the laser decides."
date: 2026-12-08
tags: [safety, perception, cloud-models, design-decisions]
---

In August 2026 the robot's brain was a large AI model in the cloud. Every time the camera took a picture, the robot sent it off with a few questions. The two that mattered most: is the thing we are looking for in this picture? And is there an obstacle directly ahead? The first answer told the robot where to go. The second told it whether it was safe to drive forward.

Imagine asking four people to look at the same photos of a hallway and say whether the way is clear. You would expect small disagreements. What we got was two of them at opposite extremes: one said "blocked" to almost every photo, the other said "clear" to almost every photo, while all four agreed on what was in the pictures. A robot that trusts the first never moves. A robot that trusts the second drives into walls.

So we made a rule that still holds: an AI model may say what it sees, and whether it is the thing we are looking for, but it never decides whether the robot may move. The lidar (a spinning laser that measures the distance to everything around the robot) decides that, on every move, every time. The model results below come from recorded phone walks replayed through the models in August and early September 2026, before the robot drove anywhere. The one speed figure near the end was measured on the robot's on-board computer.

## Every model found the backpack; none agreed on the floor

The test needed no robot. A phone was carried along the route a robot would take, filming as it went, and each picture (a frame) was later sent to four vision models: AI models that read a picture and answer questions about it in words. They were Claude Opus 4.5, Claude Sonnet 4.5, Qwen3-VL and Amazon Nova Lite, from three different companies. Sending the same recorded frames to every model is called a replay, and it makes the comparison fair: every model sees exactly the same thing.

Recognition was never the problem. All four picked out the red backpack we were searching for.

The obstacle question split them. On the same frames, Opus answered "obstacle ahead" about 100% of the time and Qwen about 0%. One frame showed nothing but a wall, straight ahead, the plainest test there is. Opus and Sonnet chose to turn away; Qwen and Nova would have driven straight into it.

Reading their answers explained why some models never reached the backpack. They were not confused about the backpack. They refused to cross open floor, because they read "is there an obstacle directly ahead?" as "is there furniture anywhere in front of me?" In a home, there almost always is.

## Rewording the question only moved the failure

The obvious fix was a better question. The words sent with each picture are called the prompt, and small changes to a prompt can change a model's answers a lot. So we wrote new versions and replayed the same 22 frames through three of the models with every version. The number that matters is how often each model chose to drive forward:

| Question | Opus | Sonnet | Qwen |
|---|---|---|---|
| The original question | 59% | 0% | 77% |
| "Obstacle in the next step?" | 32% | 100% | 100% |
| "Next step, and walls?" | 45% | 95% | 100% |
| "Is the centre third of the floor clear?" | 59% | 9% | 82% |
| No obstacle question at all | 59% | 59% | 77% |

Look at Sonnet's column. One new wording took it from never driving forward to always driving forward. Neither is safe: a robot that never moves is useless, and a robot that always moves will hit something. Of the four wordings that asked about obstacles, every one left at least one model at an extreme, either almost never going forward or almost always.

One small piece of detective work came first. If a model really used the obstacle question, removing it should change how it behaved. With the question removed, Qwen's results did not move at all: the same share of forward moves, the same collisions, the same score. Its answer to that question had effectively always been "no", so its choices were made on other grounds.

The last row is the fifth try, and the one that settled it. Instead of rewording the question, we deleted it. For the first time no model went to either extreme. But that row is not a robot that knows when to stop. It is a robot with no opinion about the floor at all, and the replay counted a possible collision on every forward move it checked. Deleting the question handed the job to something else. That something is the lidar.

## The models agreed on the picture and disagreed on the line

The most useful result came from looking closely at where two models disagreed. Across eight recorded walks, Opus called the path blocked on 66% of frames and Qwen on 5%. That looks like two models seeing different things. They were not.

- Of the 32 frames Opus called open, Qwen called all 32 open.
- Of the 63 frames Opus called blocked, Qwen called 58 open.

So they never disagreed the other way round. Both models ranked the pictures in the same order, from clearly open to clearly blocked: they agreed on which pictures were more blocked. They simply drew the line between "go" and "stop" in very different places.

Think of two people asked whether a glass is full. They agree on which glasses hold more water. One calls a glass full at half, the other only at the brim. That cut-off is called a threshold, and it is a number, not an idea. You cannot reword your way to the right number, because the model has no way to know where you meant the line to be. That is why we stopped rewording the question.

One caveat matters. Those early walks were filmed from standing height, often with the target up on an ottoman or a table, which is not what a robot near the floor sees. We later threw that whole set of walks out and started again with a phone on a rig at floor height. We have not repeated these comparisons on the new walks, so treat the numbers above as early observations, not settled measurements. The rule does not rest on them alone. A single camera picture cannot measure distance in centimetres, and a laser can.

## What the robot does instead

The lidar became the only obstacle sensor that counts. It measures distances all the way around the robot many times a second, and its readings are numbers in centimetres, not opinions.

Every move goes through one safety check in the robot's own server, the program that drives the motors, whoever asked for the move: the robot's brain, a person driving from the phone, or the navigation software that plans routes around furniture. The check works out the strip of floor the robot's body would sweep through on that move and compares it with the lidar's latest scan. If anything is too close, the move is refused. A person pressing Stop always wins.

The robot cannot even decide it has arrived on the camera's word. Arrival needs the target centred in the picture and the lidar reading under 40 cm, for two frames in a row.

The vision models kept the job they are good at: judging what things are. Today the first look happens on the robot itself. A small program draws a box around anything in the picture that might be an object, and a second checks whether a box looks like the target, in a median of about 60 ms a frame on the Jetson, the robot's on-board computer. A small vision-language model (an AI that answers questions about a picture), also on the robot, then answers "is this really it?" A cloud model is asked only when that one cannot decide. A model's opinion of the floor can still appear in a reply, but nothing the robot does depends on it.

## What it led to

The rule split the robot's thinking in two: models judge what things are, and sensors judge where things are. Everything after it was built on that split, from a safety check that every move must pass, to small models on the robot that only recognise things. It also raised the next question: if a vision model cannot be trusted with distance, what should the robot ask it, and when is it worth paying a cloud model to ask? That is the subject of [Which cloud model should the robot ask when it is unsure?](../which-vision-model/)
