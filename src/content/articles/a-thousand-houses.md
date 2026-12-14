---
title: "A thousand practice houses: how the robot learned where to look"
description: "From four hand-drawn test houses to 1,000 imported floor plans, the misses they exposed, and a learned model that now picks where to look next. All results from the simulator."
date: 2026-11-23
---

Until October 2026, the robot's search had been tested in four houses, each drawn by hand to test one thing. A search strategy can pass four houses and still fail in the fifth. Every time it is adjusted to fix a failure in one of them, it learns a little more about those four houses and a little less about houses in general. It is like a student who has seen the exam questions in advance.

That is useless for a robot meant to find things in a home it has never seen. Real homes vary endlessly. The cure is a test set too large to memorise.

So I borrowed a thousand floor plans. We checked that our copies were faithful, then sent the robot into them. In the simulator it now finds its target in 99 of 100 houses it has never seen. A small learned model now chooses where it looks next, where a hand-written rule used to. Every search result in this entry comes from the simulator, and the timings from the Jetson. The real robot had not yet run a search when this was written.

## The simulator is a paper map, on purpose

A simulator is a house made of software. The robot's brain drives it exactly as it will drive the real robot, and the simulator answers with what the sensors would see. Ours is deliberately simple. It is a top-down map of 30 cm squares, like a floor plan on graph paper. It models walls, furniture, doors, sensor noise, and people and pets walking past. It leaves out physics such as wheel slip or braking, and its camera images look like cartoons.

It runs hundreds of searches in minutes. I turned down Gazebo, the best-known robot simulator, with full 3D physics, twice. Its physics answers how the wheels behave, and our question was where the robot goes. At roughly real-world speed the same check would also take days.

## A thousand floor plans, checked before they were trusted

The houses came from ProcTHOR, a collection of 10,000 computer-generated furnished houses from the Allen Institute for AI. We took only their floor plans, meaning rooms, walls, doors and what stands on the floor. Each house is redrawn onto our own 30 cm squares, so it runs through the same sensors and safety rules as every other house. The target, a red backpack, is hidden in a room the robot does not start in.

Before trusting any result, we checked the copies against the originals. A copying mistake, such as a door bricked up by accident, must not pass for a robot mistake. The goals were written down before anything was built.

| Check | Goal | Result |
|---|---|---|
| Rooms connect exactly as in the original | 95% | 1,000 of 1,000 |
| House outline within 5% of the original | 95% | 97.4% |
| Floor furniture placed | 98% | 99.85% |
| The real robot's size reaches every room (homes of 3+ rooms) | 80% | 570 of 570 |

The first furniture count came out at 87.5%, well short. ProcTHOR's walls are infinitely thin and its furniture stands flush against them. Our walls are a full square thick, so a wall drawn on top swallowed shallow pieces like bins and TV stands. Moving each such piece to the nearest open square lifted the count to 99.85%.

The second puzzle was the doors. ProcTHOR gives each door's position as a distance along its wall, and leaves out which end of the wall to measure from. The furniture settled it. ProcTHOR keeps doorways clear. Under one reading 17 doorways had furniture in them. Under the other, 465 did.

## The first test failed, and the failures were the useful part

The first sweep sent the robot into 100 new houses, chosen by a rule instead of by hand. It found the backpack in 84. The goal was 90, so the test was recorded as failed, and 84 was locked into the automated tests as a floor.

All 16 misses were the search strategy's own. The copies were clean. The misses fell into four kinds the hand-drawn houses had never set up.

- Seen only while looking sideways (8). The robot glimpsed the backpack while its camera was turned aside, ignored those glimpses, and never turned back to look.
- Close, and never arrived (4). Furniture left only the far side open, and the robot stopped about 60 cm away, outside the 40 cm it needs to call the target found.
- The laser measured the wall behind (2). The backpack sat at the very edge of the picture, so the lidar (a spinning laser that measures distance) passed beside it and hit a wall further back.
- Never seen at all (2). The robot counted the area as searched, yet the backpack never appeared in a picture.

The fixes followed the misses. The robot now turns back to look at sideways glimpses, approaches from wherever furniture allows, and distrusts laser readings at the picture's edge. On the same 100 houses it then found 99. On two more sets of 100 never used for tuning, it found 100 and 99.

## Teaching a model to choose where to look

With the misses fixed, the next question was how quickly the robot finds things. Each time it reaches one place it must pick the next. A hand-written rule made that choice. It took the nearest big gap in the map first, then patches of floor the camera had missed.

We spent two weeks teaching a model to make that one choice instead. Only the choice is learned. The route planner still drives, and the safety layer can still refuse any move. A search scores +1 for finding the target, minus 0.02 for every place it is sent (a trip) and minus 0.01 for every metre driven. The bar was written before each round. On houses the model never trained on, it had to make at least 20% fewer trips or drive 20% less than the rule, and find the target as often.

| Round | What changed | Trips saved on unseen simulated houses | 20% goal |
|---|---|---|---|
| 1 | Ten weights, found by breeding | −18% (200 test houses), then −11% (613 fresh ones) | missed |
| 2 | A small neural network, same ten facts | −27% (200 test houses), then −11% (613 fresh ones) | missed |
| 3 | Seven facts about rooms, 20 times more houses | −43% (588 fresh houses) | met |
| 4 | 42 facts in all | −43% | met, but no better than round 3 |
| 5 | Breeding, given the richer facts | 0% to −14% | missed |
| 6 | Four network shapes | −43% | met, but no better than round 3 |
| 7 | The candidates compare each other first | −43% | met, but no better than round 3 |

The turning point was round 2. The network looked like a clear win on its 200 test houses. On 613 fresh houses it saved 11%, the same as the ten weights. So the ten facts were the limit, and the learning method made no difference.

Round 3 gave the model facts about rooms. Has the robot entered it? How big is it? Is this kind of object usually found there? It also trained on 5,464 houses instead of 270, and first copied the choices of an "oracle", a cheat that knows where the target is. It was the first model to clear the goal, by more than double.

After that, every round tied it. The oracle shows what is left. It scores 0.78 where the best real model scores 0.56, and almost all of that gap is extra driving instead of missed houses. The models are short of information about where the target is likely to be. Six more experiments on how they use it failed to close the gap, and that work now waits for real robot data.

## The learned chooser became the default

A search on the robot usually has no room names. So on 31 October the round 3 model ran once on the 588 unseen simulated houses without them, against the rule, with pass marks written first. It needed a median of 6 trips against the rule's 7 for everyday objects, and 7 against 9 for the backpack, finding as many within 1%. The same day it replaced the rule as the default.

A choice must also take under 0.1 s on the Jetson, the robot's on-board computer. The model first took about 0.31 s there. After the map work behind it was rewritten, nine in ten choices took about 0.095 s or less in a benchmark. Real missions carry more map state and can run past 0.1 s.

One cost comes with it. On average, though not at the median, it drives about 10% further than the rule for everyday objects, because a few of its searches run long.

## Room knowledge runs out, and a cloud model can fill it in

The model's most useful room fact is whether a kind of object is usually found in a kind of room. The robot answers it from a table counted from ProcTHOR's own houses, which leave only ten kinds of thing on the floor. Ask for anything else, and the table is empty.

So we asked a cloud model the same question, once per object. Against no table at all, its answers found the same simulated houses with 19% less driving. A deliberately wrong table cost a little but lost no search. The feature is built and switched off by default. In two live searches in the simulator it found the target without touching anything. However, it skipped the likeliest room at first. The learned chooser still weighs distance and size, and a near doorway can outrank a likely room.

## What it led to

The thousand houses took a strategy that fit four houses and made it find the target in nearly every unseen simulated house. They also replaced a hand-written rule with a learned one. The remaining gain is in knowing which room an object is likely to be in. That handed a narrower question to the next entry, Which AI model should guess the room an object is in? What the simulator cannot answer still waits for the robot. That means real wheel slip and braking, the camera on real pictures, and the oddities of a real home.

The records behind these numbers are in the notebook entry, [A thousand practice houses: how the robot learned where to look](../../notebook/a-thousand-houses/).
