---
title: "A thousand practice houses: how the robot learned where to look"
description: "From four hand-drawn test houses to 1,000 imported floor plans, the misses they exposed, and a learned model that now picks where to look next. Search results from the simulator."
date: 2026-11-23
tldr:
  - "Until October 2026 the robot's search had been tested in four hand-drawn houses. We imported 1,000 floor plans from ProcTHOR and checked our copies against the originals before trusting any result."
  - "The first test in 100 new simulated houses found the target in 84, against a goal of 90. After we fixed the misses it exposed, the robot found it in 99 of 100, and in 100 and 99 on two fresh sets."
  - "A small learned model replaced the hand-written rule that picks where to look next. With no room names it needed a median of 6 trips against the rule's 7 for everyday objects, and 7 against 9 for the backpack, in the simulator. It drives about 10% further on average."
  - "On the Jetson, the robot's on-board computer, nine in ten of its choices took about 0.095 s or less in a benchmark, under the 0.1 s limit. Choices in live runs can run past it."
  - "Every search result is from the simulator. The real robot had not yet run a search when this was written."
---

Until October 2026, the robot's search had been tested in four houses. Each was drawn by hand to test one thing.

A search strategy can pass four houses and still fail in the fifth. Every fix for a failure in one of them teaches it a little more about those four houses and a little less about houses in general. It is like a student who has seen the exam questions in advance.

That is no use for a robot meant to find things in a home it has never seen. The cure is a test set too large to memorize.

So we borrowed a thousand floor plans, checked our copies against them, and sent the robot in. In the simulator it now finds its target in 99 of the 100 houses we tuned on, and in 100 and 99 on two sets of 100 it never saw. A small learned model now picks where it looks next.

Every search result here comes from the simulator. The timings come from the Jetson, the robot's on-board computer. The real robot had not yet run a search when this was written.

## The simulator is a paper map, on purpose

A simulator is a house made of software. The robot's brain drives it as it will drive the real robot, and it answers with what the sensors would see.

Ours is deliberately simple, a top-down map of 30 cm squares, like a floor plan on graph paper.

It models walls, furniture, doors, sensor noise, and moving people and pets. It leaves out physics such as wheel slip or braking, and its camera images look like cartoons. In return it runs hundreds of searches in minutes.

## A thousand floor plans, checked before they were trusted

The houses came from ProcTHOR, a collection of 10,000 computer-generated furnished houses from the Allen Institute for AI. We took only their floor plans, meaning rooms, walls, doors and what stands on the floor.

Each is redrawn onto our 30 cm squares, so it runs through the same sensors and safety rules as any other house. The target, a red backpack, is hidden in a room the robot does not start in.

We checked the copies against the originals first, so a copying mistake, such as a door bricked up by accident, could not pass for a robot mistake.

The goals below were written down before anything was built. The last check asks whether a body the real robot's size reaches every room, in homes of three rooms or more.

| Check | Goal | Result |
|---|---|---|
| Rooms connect as in the original | 95% | 1,000 of 1,000 |
| Outline within 5% | 95% | 97.4% |
| Floor furniture placed | 98% | 99.85% |
| Robot reaches every room | 80% | 570 of 570 |

The first furniture count came out at 87.5%, well short. ProcTHOR's walls are infinitely thin, and its furniture stands flush against them.

Our walls are a full 30 cm square thick, so a wall drawn on top swallowed shallow pieces like bins and TV stands. Moving each to the nearest open square lifted the count to 99.85%.

The doors were a second puzzle. ProcTHOR gives each door's position as a distance along its wall, but not which end to measure from.

ProcTHOR keeps doorways clear, so the furniture settled it. Under one reading, 17 doorways had furniture in them. Under the other, 465 did.

## The first test failed, and the failures were the useful part

The first sweep sent the robot into 100 new houses. A sweep is the same test run over many cases, so the result is a number rather than an anecdote.

The robot found the backpack in 84. The goal was 90, so the test was recorded as failed. We locked 84 into the automated tests as a floor, so a later change that does worse fails them.

All 16 misses were the search strategy's own, in four kinds the hand-drawn houses had never set up.

- Seen only while looking sideways (8). The robot glimpsed the backpack with its camera turned aside and never turned back to look.
- Close, and never arrived (4). Furniture blocked the near side, so the robot stopped about 60 cm away, outside the 40 cm it needs to call the target found.
- The laser measured the wall behind (2). The backpack sat at the picture's edge, so the lidar (a spinning laser that measures distance) passed beside it and hit a wall behind.
- Never seen at all (2). The robot counted the area as searched, yet the backpack never appeared in a picture.

The robot now turns back to look at sideways glimpses, approaches from wherever furniture allows, and distrusts laser readings at the picture's edge. The two never-seen cases are still unexplained.

On the same 100 houses it then found 99. On two more sets of 100, never used for tuning, it found 100 and 99.

## A small model replaced the rule that picks the next place

With the misses fixed, the next question was speed. Each time the robot reaches one place, it must pick the next, and each place it is sent counts as a trip.

A hand-written rule made that choice, taking the nearest big gap in the map first (a frontier).

We spent two weeks teaching a model to make that one choice instead. The route planner still works out the path, and the safety layer (the code that vetoes unsafe moves) can still refuse any move.

The model scores each possible next place from a handful of facts (features), each one number, such as its distance or how much unmapped space lies around it. The robot goes to the highest score.

Each search earns a score to learn from (the reward), +1 for finding the target, minus 0.02 for every trip and minus 0.01 for every meter driven.

The bar was written before each round. On houses the model never trained on, it had to make at least 20% fewer trips or drive 20% less than the rule, and find the target as often. Trips are counted as a median, the middle search of the set.

The first model was ten weights, one per fact, saying how much each fact counts. They were found by breeding many sets and keeping the best as parents of the next batch (the cross-entropy method). The second was a small neural network trained by trial (with PPO), which can combine facts where weights only add them up.

The table gives each round's trips saved against the rule, on houses it never trained on. Where a cell shows two figures, the first is on 200 test houses and the second on 613 fresh ones no version had seen. Rounds 3 to 7 ran on 588 fresh houses, and "tied" means no better than round 3.

| Round | Change | Trips saved | 20% goal |
|---|---|---|---|
| 1 | Ten bred weights | 18%, then 11% | missed |
| 2 | A network | 27%, then 11% | missed |
| 3 | Room facts | 43% | met |
| 4 | 42 facts | 43% | met, tied |
| 5 | Bred, more facts | 0% to 14% | missed |
| 6 | Network sizes | 43% | met, tied |
| 7 | Goals compared | 43% | met, tied |

The turning point was round 2. The network looked like a clear win on its 200 test houses, then saved 11% on the 613, the same as the ten weights.

So the ten facts were the limit, not the learning method.

Round 3 added seven facts about rooms. They say whether the robot has entered the room, how big it is, and whether this kind of object is usually found there.

It also trained on 5,464 houses instead of 270. And it first copied the choices of an oracle, a cheat that knows where the target is (imitation learning), before improving by trial. It was the first model to clear the goal, by more than double.

After that, every round tied it or fell behind.

The oracle scores 0.78, where the best real model scores 0.56. Almost all of that gap is extra driving rather than missed houses. Six more experiments did not close it.

The models lack information about where the target is likely to be, and that work now waits for real robot data.

## The learned chooser became the default

Round 3's model had been tested with room names, and a search on the robot usually has none. So on October 31 it ran once without them on the 588 unseen simulated houses, with pass marks written first.

These tests also use everyday objects as the target, such as a basketball. The model needed a median of 6 trips against the rule's 7 for those, and 7 against 9 for the backpack. It found as many within 1%, and the same day it replaced the rule as the default.

A choice must also take under 0.1 s on the Jetson, and the model first took about 0.31 s there. After the map work behind it was rewritten, nine in ten choices took about 0.095 s or less in a benchmark (the p90).

In live runs on the full system the map holds more of what the camera has seen, and a choice can run past 0.1 s. We have not yet measured how often.

On average, though not at the median, it drives about 10% further than the rule for everyday objects, because a few of its searches run long.

## Room knowledge runs out, and a cloud model can fill it in

The model's most useful room fact is whether a kind of object is usually found in a kind of room. The robot answers it from a table counted from ProcTHOR's own houses.

Those houses hold only ten kinds of thing on the floor, so for anything else the table is empty.

So we asked a cloud model the same question, once per object. Against no table at all, its answers found the same simulated houses with 19% less driving at the median. A deliberately wrong table cost a little but lost no search.

The feature is built, switched off by default, and works only on a map whose rooms have names.

In two live searches in the simulator, through the full software stack, the robot found the target without touching anything. However, in both its first trip skipped the likeliest room.

## What it led to

The thousand houses took a strategy that fit four houses and made it find the target in nearly every unseen simulated house.

The remaining gain is in knowing which room an object is likely to be in. That handed a narrower question to the next entry, [Which AI model should guess the room an object is in?](../../notebook/room-prior-models/)

Real wheel slip and braking, and the camera on real pictures, still wait for the robot.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Houses: ProcTHOR-10K floor plans. The first 1,000 came from its `val` split and were redrawn onto a grid of 30 cm squares (floor, wall or furniture). Later rounds trained on 5,464 houses of its training split, chose between versions on 100 others, and were tested once on 588 from a part no model trained on.
- Models: the rule is a frontier chooser. Round 1 is a weighted sum of 10 features, tuned by the cross-entropy method (24 weight sets a generation, the best 6 kept, 20 generations). The default model takes 17 features (10 about the goal, 7 about its room) into a network with two hidden layers of 32 units, and scores each candidate goal on its own.
- Training: the default model first copies the oracle's choices (behavior cloning), then PPO refines it with a clip of 20% and a per-house baseline from 8 searches per house each round.
- Metrics: a search's reward is +1 for a find, minus 0.02 per goal sent and minus 0.01 per meter. A trip is one goal sent; trips and meters are medians over the searches that found the target. The score is the mean reward over the 588 test houses.
- Setup: every search runs in our grid simulator. Training searches and the first sweep use a stand-in route planner that knows the true floor plan. The timing is the whole goal choice on the Jetson Orin Nano Super at 15 W with the full robot software running: 95.2 ms at the p90.
- Records and code on GitHub: the [house import and first sweep](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/procthor-366), the [training and test harness](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/goal-learn-396) and the [timing on the Jetson](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/choice-3131).

</aside>

The records behind these numbers are in the notebook entry, [A thousand practice houses: how the robot learned where to look](../../notebook/a-thousand-houses/).
