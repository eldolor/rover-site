---
title: "Why the robot never asks an AI model whether the way is clear"
description: "Every model we tried could spot the target. Asked whether the path ahead was blocked, they answered from 0% to 100% on the same pictures. So the laser decides."
date: 2026-12-08
tags: [safety, perception, cloud-models, design-decisions]
---

In August 2026 the robot's brain was a large AI model in the cloud. Every time the camera took a picture, the robot sent it off with two questions. Is the thing we are looking for in this picture? And is there an obstacle directly ahead? The first answer told the robot where to go. The second told it whether it was safe to drive forward.

Imagine asking four people to look at the same photo of a hallway and say whether the way is clear. You would expect small disagreements. What we got was one who said "blocked" to almost every photo and another who said "clear" to almost every photo, while all four agreed on what was in the pictures. A robot that trusts the first never moves. A robot that trusts the second drives into walls.

So we made a rule that still holds: an AI model may say what it sees, and whether it is the thing we are looking for, but it never decides whether the robot may move. The lidar (a spinning laser that measures the distance to everything around the robot) decides that, on every move, every time. Every result in this entry comes from recorded walks replayed through the models, not from the real robot, which was not built yet.

## Every model found the backpack; none agreed on the floor

The test needed no robot. A phone was carried along the route a robot would take, filming as it went, and each picture (a frame) was later sent to four vision models: AI models that read a picture and answer questions about it in words. They were Claude Opus 4.5, Claude Sonnet 4.5, Qwen3-VL and Amazon Nova Lite. Sending the same recorded frames to every model is called a replay, and it makes the comparison fair: every model sees exactly the same thing.

Recognition was never the problem. All four picked out the red backpack we were searching for.

The obstacle question split them. On the same frames, Opus answered "obstacle ahead" about 100% of the time and Qwen about 0%. One frame showed nothing but a wall, straight ahead. Opus and Sonnet chose to turn away; Qwen and Nova chose to drive straight into it.

Reading their answers explained why some models never reached the backpack. They were not confused about the backpack. They refused to cross open floor, because they read "is there an obstacle directly ahead?" as "is there furniture anywhere in front of me?" In a home, there almost always is.

## Rewording the question only moved the failure

The obvious fix was a better question. The words sent with each picture are called the prompt, and small changes to a prompt can change a model's answers a lot. So we wrote new versions that asked about the next step only, and replayed the same 22 frames through every model and every version. The number that matters is how often each model chose to drive forward:

| Model | Original question | "Obstacle in the next step?" | "Next step, and walls?" |
|---|---|---|---|
| Claude Opus 4.5 | 59% | 32% | 45% |
| Claude Sonnet 4.5 | 0% | 100% | 95% |
| Qwen3-VL | 77% | 100% | 100% |

Look at Sonnet's row. One new wording took it from never driving forward to always driving forward. Neither is safe: a robot that never moves is useless, and a robot that always moves will hit something. In all, four wordings were measured. Two produced robots that never went forward, and two produced robots that always did. None produced a robot that went forward when the floor was clear and stopped when it was not.

One more test was a small piece of detective work. If a model really used the obstacle question, removing it from the prompt should change some of its choices. We removed it from Qwen's prompt and replayed every frame again. Nothing changed: the same choices, frame for frame, in every number we recorded. Qwen had never been answering the question at all.

## The models agreed on the picture and disagreed on the line

The most useful result came from looking closely at where two models disagreed. On 95 frames, Opus called the path blocked 66% of the time and Qwen 5%. That looks like two models seeing different things. They were not.

- Every frame Opus called open, Qwen called open too.
- Of the 63 frames Opus called blocked, Qwen called 58 open.

So they never disagreed the other way round. Both models ranked the pictures in the same order, from clearly open to clearly blocked. They simply drew the line between "go" and "stop" in very different places.

Think of two people asked whether a glass is full. They agree on which glasses hold more water. One calls a glass full at half, the other only at the brim. That cut-off is called a threshold, and it is a number, not an idea. You cannot reword your way to the right number, because the model has no way to know where you meant the line to be. That is why we stopped writing new wordings after the fourth.

One caveat matters. Those early walks were filmed from standing height, often with the target on a table or a chair, which is not what a robot near the floor sees. We later threw that whole set of walks out and started again with a phone on a rig at floor height. The lesson about the obstacle question did not depend on what the pictures showed. It was about how the models answer a yes-or-no question about distance, and it held.

## What the robot does instead

The lidar became the only obstacle sensor that counts. It measures distances all the way around the robot many times a second, and its readings are numbers in centimetres, not opinions.

Every move goes through one safety check in the robot's own server, the program that drives the motors, whoever asked for the move: the robot's brain, a person driving from the phone, or the navigation software. The check works out the strip of floor the robot's body would sweep through on that move and compares it with the lidar's latest scan. If anything is too close, the move is refused. A person pressing Stop always wins.

The robot cannot even decide it has arrived on the camera's word. Arrival needs the target centred in the picture and the lidar reading under 40 cm, for two frames in a row.

The vision models kept the job they are good at: judging what things are. Today the first look happens on the robot itself. A small detector and a matcher check every frame for anything that might be the target, in about 60 ms a frame on the Jetson, the robot's on-board computer. A small vision-language model, also on the robot, then answers "is this really it?" A cloud model is asked only when that one cannot decide. A model's opinion of the floor can still appear in its reply. Nothing in the robot reads it.

## What it led to

The rule split the robot's thinking in two: models judge what things are, and sensors judge where things are. Everything after it was built on that split, from a safety check that every move must pass, to small models on the robot that only recognise things. It also raised the next question: if a vision model cannot be trusted with distance, what should the robot ask it, and when is it worth paying a cloud model to ask? That is the subject of [Which cloud model should the robot ask when it is unsure?](../which-vision-model/)
