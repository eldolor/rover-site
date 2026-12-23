---
title: "Safety veto: Why the robot never asks an AI model whether the way is clear"
description: "Every model we tried could spot the target. Asked whether the path ahead was blocked, they answered from 0% to 100% on the same pictures. So the laser decides."
date: 2026-12-08
tldr:
  - "In August 2026 we asked four cloud vision models whether the target was in each picture from recorded phone walks, and whether the way ahead was blocked."
  - "All four found the red backpack. On the obstacle question they ranged from about 0% to about 100% \"blocked\" on the same frames, and rewording the question only moved the failure."
  - "Two models we compared closely ranked the pictures in the same order and drew the line between go and stop in different places. No wording tells a model where that line belongs."
  - "So a model may say what it sees. The lidar decides whether the robot may move, on every move."
---

In August 2026 the robot's brain was a large AI model in the cloud. Every time the camera took a picture, the robot sent it off with a few questions. Two mattered most. Is the thing we are looking for in this picture? Is there an obstacle directly ahead?

The first answer told the robot where to go. The second told it whether it was safe to drive forward.

Imagine asking four people to look at the same photos of a hallway and say whether the way is clear. You would expect small disagreements. What we got was two of them at opposite extremes. One said "blocked" to almost every photo, and the other said "clear" to almost every photo. Yet all four agreed on what was in the pictures.

A robot that trusts the first never moves. A robot that trusts the second drives into walls.

So I made a rule that still holds. An AI model may say what it sees, and whether it is the thing we are looking for. The lidar (a spinning laser that measures the distance to everything around the robot) decides whether the robot may move, on every move, every time.

The model results below come from recorded phone walks, replayed through the models in August and early September 2026, before the robot drove anywhere. The one speed figure near the end was measured on the robot's on-board computer.

https://youtu.be/2KL57IlpkrM

## Every model found the backpack, and they split on the floor

The test needed no robot. A phone was carried along the route a robot would take, filming as it went. Each picture (a frame) was later sent to four vision models, AI models that read a picture and answer questions about it in words.

They were Claude Opus 4.5, Claude Sonnet 4.5, Qwen3-VL and Amazon Nova Lite, from three different companies. Sending the same recorded frames to every model is called a replay. It makes the comparison fair, because every model sees exactly the same thing.

Recognition was fine. All four picked out the red backpack we were searching for.

The obstacle question split them. On the same frames, Opus answered "obstacle ahead" about 100% of the time and Qwen about 0%. One frame showed nothing but a wall, straight ahead, the plainest test there is. Opus and Sonnet chose to turn away. Qwen and Nova would have driven straight into it.

Their written answers explained why some models never reached the backpack. They knew the backpack. They refused to cross open floor, because they read "is there an obstacle directly ahead?" as "is there furniture anywhere in front of me?" In a home, there almost always is.

## Rewording the question only moved the failure

The obvious fix was a better question. The words sent with each picture are called the prompt, and small changes to a prompt can change a model's answers a lot.

One small piece of detective work came first. If a model really used the obstacle question, removing it should change how it behaved. With the question removed (the last row of the table below), Qwen's results stayed exactly the same. It had the same share of forward moves, the same collisions and the same score. Its answer had effectively always been "no", so its choices came from elsewhere.

Then we wrote new versions of the question and replayed the same 22 frames through three of the models with every version. The table shows how often each model chose to drive forward.

| Question | Opus | Sonnet | Qwen |
|---|---|---|---|
| The original question | 59% | 0% | 77% |
| "Obstacle in the next step?" | 32% | 100% | 100% |
| "Next step, and walls?" | 45% | 95% | 100% |
| "Is the centre third of the floor clear?" | 59% | 9% | 82% |
| No obstacle question at all | 59% | 59% | 77% |

<p class="table-note">We tested other models later. In September 2026 we compared three newer cloud models, Claude Fable 5.1, Claude Opus 5 and GPT-6 Astra, on <a href="../../articles/vision-language-models-which-vision-model/">finding the target</a> in recorded walks. In October 2026 we tested Qwen3.5-4B and two sizes of Google's Gemma 4, small models for the robot's own computer, on <a href="../../articles/vision-language-models-qwen-vs-gemma-on-the-jetson/">naming every object in a picture</a>. By then the obstacle question had been settled, so none of them was asked whether the way ahead was clear.</p>

Look at Sonnet's column. One new wording took it from never driving forward to always driving forward. Both are unsafe. A robot that never moves is useless, and a robot that always moves will hit something.

Of the four wordings that asked about obstacles, every one left at least one model at an extreme.

The last row is the fifth try. Instead of rewording the question, I deleted it. For the first time no model went to either extreme. However, that row shows a robot with no opinion about the floor, and the replay counted a possible collision on every forward move it checked. Deleting the question handed the job to the lidar.

## The models agreed on the picture and disagreed on the line

The reason rewording could never work showed up where two models disagreed. Across eight recorded walks, Opus called the path blocked on 66% of frames and Qwen on 5%. That looks like two models seeing different things. They saw the same thing.

- Of the 32 frames Opus called open, Qwen called all 32 open.
- Of the 63 frames Opus called blocked, Qwen called 58 open.

Their disagreements all ran one way. Both models ranked the pictures in the same order, from clearly open to clearly blocked. They drew the line between "go" and "stop" in very different places.

Think of two people asked whether a glass is full. They agree on which glasses hold more water. One calls a glass full at half, the other only at the brim. That cut-off is called a threshold, and it is a number.

You cannot reword your way to the right number, because the model has no way to know where you meant the line to be. That is why I stopped rewording the question.

One caveat matters. Those early walks were filmed from standing height, often with the target up on an ottoman or a table. That is a long way from what a robot near the floor sees. We later threw that whole set of walks out and started again with a phone on a rig at floor height.

These comparisons are still unrepeated on the new walks, so treat the numbers above as early observations. The rule rests on more than them. A single camera picture cannot measure distance in centimeters, and a laser can.

## The lidar decides, and the models judge what things are

The lidar became the only obstacle sensor that counts. It measures distances all the way around the robot many times a second, in centimeters.

Every move goes through one safety check in the robot's own server, the program that drives the motors. That holds whoever asked for the move, whether the robot's brain, a person driving from the phone, or the navigation software that plans routes around furniture. The check works out the strip of floor the robot's body would sweep through on that move and compares it with the lidar's latest scan. If anything is too close, the move is refused. A person pressing Stop always wins.

A search ends only when the target is centered in the picture and the lidar reads under 40 cm, for two frames in a row.

The vision models kept the job they are good at, which is judging what things are. Today the first look happens on the robot itself. A small program draws a box around anything in the picture that might be an object. A second program checks whether a box looks like the target. Together they take a median of about 60 ms a frame on the Jetson, the robot's on-board computer.

A small vision-language model (an AI that answers questions about a picture), also on the robot, then answers "is this really it?" A cloud model is asked only when that one cannot decide. A model's opinion of the floor can still appear in a reply. The robot ignores it.

## What it led to

The rule split the robot's thinking in two. Models judge what things are, and sensors judge where they are. The safety check every move must pass, and the small models on the robot that only recognize things, were both built on that split.

It also raised the next question. If a vision model cannot be trusted with distance, what should the robot ask it? When is it worth paying a cloud model to ask? That is the subject of [Vision-language models: Which cloud one should the robot ask when it is unsure?](../../articles/vision-language-models-which-vision-model/)

The records behind these numbers are in the notebook entry, [Safety veto: Why the robot never asks an AI model whether the way is clear](../../notebook/safety-veto-never-trust-obstacle-ahead/).
