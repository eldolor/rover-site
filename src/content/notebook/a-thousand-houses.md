---
title: "A thousand practice houses: how the robot learned where to look"
description: "From four hand-drawn test houses to 1,000 imported floor plans, the misses they exposed, and a learned model that now picks where to look next. All results from the simulator."
date: 2026-11-23
tags: [simulation, procthor, reinforcement-learning, search]
sourceArtifact: "29e395d4-35f8-44a3-8cbf-e2d945ba3c0f"
---

Until October 2026, the robot's search had been tested in four houses, each drawn by hand to test one thing. A search strategy can pass four houses and still fail in the fifth. Every time it is adjusted to fix a failure in one of them, it learns a little more about those four houses and a little less about houses in general, like a student who has seen the exam questions in advance.

For a robot meant to find things in a home it has never seen, that is the wrong kind of success. Real homes vary endlessly, and the cure is a test set too large to memorise. Drawing hundreds of houses by hand would take months.

So we borrowed a thousand floor plans, checked that our copies were faithful, and sent the robot into them. In the simulator it now finds its target in 99 of 100 houses it has never seen, and a small learned model, not a hand-written rule, chooses where it looks next. Every result in this entry comes from the simulator; the real robot had not yet run a search when this was written.

## The simulator is a paper map, on purpose

A simulator is a house made of software. The robot's brain drives it exactly as it will drive the real robot, and the simulator answers with what the sensors would see. Ours is deliberately simple: a top-down map of 30 cm squares, like a floor plan on graph paper. It models walls, furniture, doors, sensor noise, and people and pets walking past. It does not model physics such as wheel slip or braking, and its camera images look like cartoons.

That simplicity is what makes a thousand houses possible: it runs hundreds of searches in minutes. Gazebo, the best-known robot simulator, with full 3D physics, was turned down twice. Its physics answers how the wheels behave, not where the robot chooses to go, and it runs at roughly real-world speed, so the same check would take days.

## A thousand floor plans, checked before they were trusted

The houses came from ProcTHOR, a collection of 10,000 computer-generated furnished houses from the Allen Institute for AI. We took only their floor plans: rooms, walls, doors and what stands on the floor. Each house is redrawn onto our own 30 cm squares, in 6 ms a house, so it runs through the same sensors and safety rules as every other house. The target, a red backpack, is hidden in a room the robot does not start in.

Before trusting any result, we checked the copies against the originals, so that a copying mistake, such as a door bricked up by accident, could not pass for a robot mistake. The goals were written down before anything was built.

| Check | Goal | Result |
|---|---|---|
| Rooms connect exactly as in the original | 95% | 1,000 of 1,000 |
| House outline within 5% of the original | 95% | 97.4% |
| Floor furniture placed | 98% | 99.85% |
| The real robot's size reaches every room (homes of 3+ rooms) | 80% | 570 of 570 |

Two of those passes took detective work. The first furniture count came out at 87.5%, well short. ProcTHOR's walls are infinitely thin and its furniture stands flush against them; our walls are a full square thick, so a wall drawn on top swallowed shallow pieces like bins and TV stands. Moving each such piece to the nearest open square lifted the count to 99.85%. The second puzzle: ProcTHOR gives each door's position as a distance along its wall, but not which end of the wall to measure from. The furniture settled it. ProcTHOR keeps doorways clear, and under one reading 17 doorways had furniture in them; under the other, 465.

## The first test failed, and the failures were the useful part

The first sweep sent the robot into 100 new houses, chosen by a rule rather than by hand. It found the backpack in 84. The goal was 90, so the test was recorded as failed. The goal stayed at 90, and 84 was locked into the automated tests as a floor, so a later change that made things worse would fail.

None of the 16 misses was a copying mistake. All were the search strategy's own, in four kinds the hand-drawn houses had never set up:

- **Seen only while looking sideways (8).** The robot glimpsed the backpack while its camera was turned aside, ignored those glimpses, and never turned back to look.
- **Close, but never arrived (4).** Furniture left only the far side open, and the robot stopped about 60 cm away, outside the 40 cm it needs to call the target found.
- **The laser measured the wall behind (2).** The backpack sat at the very edge of the picture, so the lidar (a spinning laser that measures distance) passed beside it and hit a wall further back.
- **Never seen at all (2).** The robot counted the area as searched, yet the backpack never appeared in a picture.

The fixes followed the misses: turn back to look at sideways glimpses, approach from wherever furniture allows, and distrust laser readings at the picture's edge. On the same 100 houses the robot then found 99. On two more sets of 100 never used for tuning, it found 100 and 99.

## Teaching a model to choose where to look

With the misses fixed, the next question was how quickly the robot finds things. Each time it reaches one place it must pick the next, and a hand-written rule made that choice: the nearest big gap in the map first, then patches of floor the camera had not looked at.

We spent two weeks teaching a model to make that one choice instead. Only the choice is learned; the route planner still drives, and the safety layer can still refuse any move. A search scores +1 for finding the target, minus 0.02 for every place it is sent and minus 0.01 for every metre driven. The bar, written before each round: on houses the model never trained on, at least 20% fewer trips or 20% less driving than the rule, and find the target as often.

| Round | What changed | Trips saved on unseen simulated houses | 20% goal |
|---|---|---|---|
| 1 | Ten weights, found by breeding | −18% (200 test houses), then −11% (613 fresh ones) | missed |
| 2 | A small neural network, same ten facts | −27% (200 test houses), then −11% (613 fresh ones) | missed |
| 3 | Seven facts about rooms, 20 times more houses | −43% (588 fresh houses) | met |
| 4 | 42 facts in all | −43% | met, but no better than round 3 |
| 5 | Breeding, given the richer facts | 0% to −14% | missed |
| 6 | Four network shapes | −43% | met, but no better than round 3 |
| 7 | The candidates compare each other first | −43% | met, but no better than round 3 |

The turning point was round 2. The network looked like a clear win on its 200 test houses, but on 613 fresh houses it saved 11%, the same as the ten weights, finding the same houses. The learning method was not the limit; the ten facts were. Round 3 gave the model facts about rooms (has the robot entered it, how big is it, is this kind of object usually found there), trained it on 5,464 houses instead of 270, and first had it copy the choices of an "oracle", a cheat that knows where the target is. It was the first model to clear the goal, by more than double.

After that, nothing moved the needle. More facts, other network shapes, and letting the candidates see each other before scoring all landed level. The oracle shows what is left: it scores 0.78 where the best real model scores 0.56, and almost all of that gap is extra driving, not missed houses. What the models lack is information about where the target is likely to be, not a better way of using what they have. Six more experiments tried to close the gap and did not, and that line of work was closed until the real robot supplies data.

## The learned chooser became the default

On the robot, a search usually has no room names, so on 31 October the round 3 model ran once on the 588 unseen simulated houses with no room names at all, against the rule, with the pass marks written first. It needed a median of 6 trips against the rule's 7 for everyday objects, and 7 against 9 for the backpack, finding as many within 1%. The same day it replaced the rule as the default.

A choice must also take under 0.1 s on the Jetson, the robot's on-board computer. The model first took about 0.31 s there; after the map work behind it was rewritten, 0.095 s. One full search through the live software stack, in the simulator's furnished test house, found its target in 354 s with no contact. One cost is carried in: on average, not at the median, it drives about 10% further than the rule for everyday objects, because a few of its searches run long.

## Room knowledge runs out, and a cloud model can fill it in

The model's most useful room fact is whether a kind of object is usually found in a kind of room. The robot answers it from a table counted from ProcTHOR's own houses, which leave only ten kinds of thing on the floor. Ask for anything else, and the table is empty.

So we asked a cloud model the same question, once per object. Against no table at all, its answers found the same simulated houses with 19% less driving; a deliberately wrong table cost a little, not a search. The feature is built and switched off by default. In its two live searches in the simulator, the robot found the target with no contact, but did not go to the likeliest room first: the learned chooser still weighs distance and size, and a near doorway can outrank a likely room.

## What it led to

The thousand houses turned a strategy that fit four houses into one that finds the target in nearly every unseen simulated house, and replaced a hand-written rule with a learned one. They also showed where the remaining gain lies: knowing which room an object is likely to be in. That handed a narrower question to the next entry, Which AI model should guess the room an object is in? What the simulator cannot answer, real wheel slip and braking, the camera on real pictures, and the oddities of a real home, still waits for the robot.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

A robot that searches homes had been tested in four houses. This is how it got a thousand, and what they showed. Every result on this page comes from the simulator; the real robot has not yet completed a search.

**Status at a glance (all in the simulator):**

- 1,000 houses imported and checked
- Search: 99 of 100 found (goal 90)
- Learned chooser is the default
- Goal choice on the Jetson: 95 ms (limit 100)
- Best model 0.56, the cheat 0.78
- Cloud room table: beats no table, built, off by default

## TL;DR

- **Enough houses to trust a result.** Four hand-drawn houses were few enough to overfit. The simulator now runs 1,000 real floor plans from ProcTHOR, and every check that the copies are accurate passed.
- **The search works in the simulator.** It finds the target in 99 of 100 simulated houses it has never seen (goal 90). Every early miss was a fault in the search strategy, not in the copied houses, and all four kinds were fixed.
- **A small learned model now chooses where to look.** It replaced the hand-written rule because it needs fewer trips for the same finds: 6 against 7 for everyday objects and 7 against 9 for the backpack, with no room names. With rooms named it cuts trips by 43%. It decides in under 0.1 s on the robot's computer.
- **What helps is knowledge of rooms.** More facts of the same kinds, bigger or differently shaped networks, a second learning method and letting the goals compare themselves all ended level. A model that cheats by knowing where the target is scores 0.78 against the best real model's 0.56, and that gap is extra driving, not missed houses.
- **Room knowledge runs out at ten objects, and a cloud model can supply the rest.** The built-in table of where things are kept covers only what ProcTHOR's houses contain. One question to a cloud model at the start of a search fills it in for anything else. Against no table it found the same simulated houses with 19% less driving, and a deliberately wrong table cost little. It is built and switched off by default. In its two live searches (on the full software stack, in the simulator) the robot found the target, but did not go to the likeliest room first.
- **Still unproven: a real house.** Wheel slip and braking, the camera on real pictures, and real layouts all wait for the robot.

## The project in brief

> "Go find my red backpack."

vision-picar is a small robot you can ask to find something in your house. It explores rooms it has never seen, recognises the object from your words, and parks beside it without bumping into anything.

- **It has never seen your house.** There is no floor plan to start from. It maps as it goes.
- **It must decide where to look.** Which doorway next, and when a room has been seen well enough.
- **It must not hit anything.** A separate safety layer can refuse any move.

Everything is built and measured in a simulator first, then on the real robot. For the full introduction, read *Teaching a Car to Look*.

## Why the number of test houses matters

A search strategy tested in only four houses can pass all four and still fail in the fifth.

Think of a student who has seen the exam questions in advance. They can score well without understanding the subject. Every time the strategy is adjusted to fix a failure in one of four houses, it learns a little more about those four houses and a little less about houses in general.

The cure is a test set too large to memorise. Real homes vary endlessly: long corridors, open-plan kitchens, furniture against doorways, rooms within rooms. Drawing hundreds of them by hand would take months.

### The four hand-drawn houses

| House | What it tests |
|---|---|
| Starter house | The simplest case: a few rooms, narrow 30 cm doors. |
| Scaled house | Realistic 90 cm doorways, where route planning is judged. |
| First floor | A realistic furnished home, with dining chairs and open-plan rooms. |
| Complex house | A loop, dead ends and 16 small things lying on the floor. |

Each was drawn to test something specific. That is their strength and their weakness: they test what their designer thought of.

## What a simulator is, and why this one is home-made

A simulator is a house made of software. The robot's brain drives it exactly as it will drive the real robot, and the simulator answers with what the sensors would see.

This project's simulator is deliberately simple: a top-down map of 30 cm squares, like a floor plan on graph paper. That simplicity makes it fast enough to run hundreds of searches in minutes.

| | What | Detail |
|---|---|---|
| It models | Walls, furniture, doors | And what the laser and camera would see from any spot. |
| It models | Driving and sensor noise | Plus people and pets that walk across the robot's path. |
| It does not model | Physics | No wheel slip, no braking distance, no weight. |
| It does not model | Height and real pictures | The world is flat, and its camera images look like cartoons. |

### Why not a well-known simulator like Gazebo

Gazebo is the best-known robot simulator, with full 3D physics. It was considered twice and turned down both times. In one line: **it is built for a different question from the one being tested, and it is far too slow for a thousand houses.**

An analogy: you are grading a delivery driver's route choices, not the car's brakes. A paper map lets you try a thousand routes in an afternoon. A full driving simulator is more realistic, but every route takes as long as the real drive, and the extra realism is about brakes and tyres, which isn't what you are grading.

- **Wrong question.** What is being tested is the robot's decisions: which doorway next, when a room is done, never touching anything. A flat map answers that. Gazebo's strength is physics (slip, weight, braking), which affects how the wheels behave, not where the robot chooses to go.
- **Too slow.** Every change here is judged on hundreds of searches. This simulator does that in minutes. Gazebo runs at roughly real-world speed, so the same check would take days.
- **Two referees.** Every result is graded against the simulator's record of where things really are. With two simulators, a failure could be the robot's fault or the two simulators disagreeing about a wall, and time goes into working out which.
- **Guessed physics.** Gazebo's slip and braking would run on guessed friction numbers. This simulator plugs in exactly where the real robot's body will, so the real robot can take its place and give measured numbers instead.

So it is "not now" rather than "never". The gaps that remain (slip, braking, real pictures) are cheaper to measure on the real robot, which is on order, than to model with guesses. If a question comes up that only 3D physics can answer, a physics simulator (MuJoCo first, see the next section) comes back on the table.

## Our sim-to-real problem

Will the search decisions tuned in a flat, cartoon-like world still be good when the real robot drives a real house?

The simulator is deliberately a paper map. That is right for grading decisions: which doorway next, when a room is done, never touching anything. The risk lives in what it leaves out, and that falls into three parts.

| Part | Missing | Risk | Fix |
|---|---|---|---|
| 1. The body: physics | Wheel slip, braking distance, weight. | The safety margin and parking without contact hold in the simulator but not on carpet or hard floor. | Measure the real robot's slip and braking, then put those numbers in. |
| 2. The eyes: perception | Real pictures. The real camera sits near the floor and sees clutter, glare and half-hidden objects. | The backpack is missed or mistaken. | Habitat's scanned homes, used only to grade recognition. |
| 3. The house: layout | The oddities of real homes, like furniture across doorways and rugs. | The strategy fits generated houses, the trap the four hand-drawn houses fell into. | A phone scan of the actual home, and learning from a person's taps. |

**A warning sign already:** the neural-network ranker cut trips by 27% on the simulated houses it was tuned on, but only 11% on fresh ones. The simpler evolutionary version, checked later on the same fresh houses, also lands on 11%. If neither carries over from one set of generated houses to another, carrying over to a real house needs checking, not assuming.

What ties it together: the simulator plugs in exactly where the real robot's body does, so the real robot can take its place and replace guesses with measured numbers. The aim isn't to close every gap, only the ones that would change a decision. The next section lists which tool closes which gap.

## The other simulators we looked at

Each simulator is good at one question. The useful way to compare them is by the gap each one would fill.

1. **ProcTHOR (built).** 10,000 computer-generated furnished houses from the Allen Institute for AI. We take only their floor plans. Fills: too few test houses.
2. **Habitat with HM3D (later).** About 1,000 real homes, 3D-scanned, from Meta. Fills: testing the robot's eyes on realistic pictures.
3. **MuJoCo (after the robot arrives).** A fast physics engine. Fills: wheel slip and braking, once the real robot has been measured.

### Every option, and why it ranked where it did

| Option | Gap it fills | The catch |
|---|---|---|
| ProcTHOR | Too few test houses | Its pictures look like a video game, so only the floor plans are useful. |
| Habitat + HM3D | Realistic pictures for the robot's eyes | Licensed for non-commercial research. Scans blur at floor level, where this camera sits. |
| MuJoCo, Webots | Slip and braking | Friction numbers are guesses until the real robot is measured. |
| A phone scan of the real home | The actual house the robot will search | The most custom work of any option. |
| Flatland, Stage, nav2's test simulator | Nothing this project lacks | Useful only for cross-checks. |
| NVIDIA Isaac Sim | Almost everything | Needs a high-end graphics card, which can be rented on AWS by the hour. The bigger catch: it is heavy and slow per search, and would be a second referee competing with ours. Worth renting later for the eyes (realistic pictures), not for grading search decisions. |
| Generated-video "world models" (NVIDIA Cosmos) | Realistic pictures made from the simulator's own output | Looked at on 19 Nov 2026. Needs a data-centre graphics card. A generated picture can drop or invent the small things on the floor that the test is about, so a result would grade the generator as much as the robot. Worth another look once the real robot's pictures exist to check it against. |

One rule shaped the ranking: **give each tool one question it is trusted for**. Habitat would score how well the robot recognises objects, never whether it drives safely. ProcTHOR adds houses without adding a second simulator, which is why it came first.

**World models, in one paragraph.** The name covers three different things. A model that generates video could repaint simulator scenes as realistic pictures (the row above). A model that predicts the scene and the next action together is a learned driver, and the ones announced so far are built for arms and hands, which this robot does not have. A small vision-language model is the third kind, and NVIDIA's was already tried as the robot's on-board model in October: it said "yes" to the look-alike bin on all 34 test photos. None is adopted. NVIDIA's driving model, Alpamayo 2, was also measured on 23 Nov as a possible teacher for the on-board model. On single indoor photos it made more mistakes than the model it would teach.

## How a thousand houses came in

We borrowed ProcTHOR's floor plans, not its software. Each house is redrawn on our own graph paper, so it runs through the same sensors and safety rules as every other house.

1. **Download.** 1,000 houses, once, by hand.
2. **Check.** The files must match a recorded fingerprint, or they are refused.
3. **Keep the plan.** Rooms, walls, doors and what stands on the floor. Nothing else.
4. **Redraw.** Onto 30 cm squares, in 6 ms a house.
5. **Hide the backpack.** In a room the robot does not start in.

[Four example floor plans, drawn on the simulator's 30 cm grid, showing rooms, walls, furniture, the robot's start and the red backpack:]

| House | Rooms | Simulator result | Note |
|---|---|---|---|
| 13 | 4 | found | A small home. Tables appear as four dots, their legs, because the robot can drive under them. |
| 2 | 10 | found | Also the house used for the one run through the full live system. |
| 9 | 10 | found | Larger than any of the four hand-drawn houses. |
| 0 | 7 | missed | The backpack sat at the edge of the camera's view, and the laser measured the wall behind it. |

### The drawing rules

- **Walls** are drawn one square thick, with door openings cut out. Walls ProcTHOR marks as open-plan are left out. The front door stays shut, so the robot can't leave the house.
- **Furniture** counts if its bottom is lower than 25 cm, the height band the robot's body and laser meet. A painting or a wall-mounted TV is left out.
- **Tables and desks** become their four legs. Everything else is a solid footprint, turned to match its angle in the original.
- **The backpack** is placed by a random number fixed for each house, so the same house always hides it in the same place. It goes on open floor the robot can reach, never in a doorway.
- The downloaded files are reduced to one 450 kB file kept with the code, so tests never need the internet.

## Checking the copy against the original

Before trusting the robot's results in these houses, the houses themselves were checked against what ProcTHOR says they should be. All four checks passed.

If the copying were wrong, say a door bricked up by mistake, the robot would fail to find a backpack in a room it could never enter, and the robot would take the blame. Checking the copy first keeps copying mistakes from looking like robot mistakes.

| Check | Goal | Result |
|---|---|---|
| Rooms connect exactly as in the original | 95% | 1,000 of 1,000 (met) |
| House outline within 5% of the original | 95% | 97.4% (met) |
| Floor furniture placed | 98% | 99.85% (met) |
| The real robot's size reaches every room (homes of 3+ rooms) | 80% | 570 of 570 (met) |

Every goal was written down before anything was built, so the results could not shape the goals.

### Two problems found on the way

**The vanishing furniture.** The first furniture count came out at 87.5%, well short of the goal. The cause: ProcTHOR's walls are infinitely thin, and its furniture stands flush against them. Our walls are a full 30 cm square thick, so a wall drawn on top swallowed shallow pieces like bins and TV stands. Such a piece now moves to the nearest open square. The count rose to 99.85%.

**Which end of the wall?** ProcTHOR gives each door's position as a distance along its wall, but the files don't say which end of the wall to measure from. The two readings disagree on about half of the 2,226 inside doors. The furniture settled it: ProcTHOR's house generator keeps doorways clear. Under one reading, 17 doorways have furniture standing in them. Under the other, 465. The first reading is the right one.

## Sending the robot into 100 new houses

**84 of 100 found (goal 90), in the simulator.**

The search strategy found the backpack in 84 of 100 simulated houses it had never been tuned in. The goal was 90, so this test is recorded as failed.

Every one of the 100 searches ended properly, with no crash and no endless loop. The goal stays at 90. Lowering it to 84 after seeing the result would turn a test into a description. Instead, 84 is locked in as a floor: if a later change makes things worse, the automated tests fail.

### How the 100 houses were chosen, and the live run

The houses were chosen by a rule, not by hand: the first 100, in ProcTHOR's own order, that have at least three rooms and where the real robot's footprint, plus its safety margin, can reach every room. Choosing by hand would tend to favour easy houses without anyone meaning to.

Each search ran in the simulator with up to 200 decisions. Route planning was replaced by a stand-in that knows the true floor plan, so the test grades the search strategy's choices, not the route planner.

One more search ran through the whole live system, the same programs and network connections the real robot uses, in house 2 of the simulator. It ran out of steps without finding the backpack, which the test allowed: its job was to prove the houses work end to end.

## Why it missed 16 times

None of the misses was a copying mistake: every backpack sat on open floor the robot could reach. All 16 were the search strategy's own, in four kinds.

| Count | Kind | What happened |
|---|---|---|
| 8 | Seen only while looking sideways | The robot spotted the backpack while its camera was turned aside, ignored those glimpses, and never turned back to look. |
| 4 | Close, but never arrived | Furniture left only the far side open. The robot stopped about 60 cm away, outside the 40 cm it needs to call it found. |
| 2 | The laser measured the wall behind | The backpack was at the edge of the picture, so the laser beam passed beside it and hit a wall further back. |
| 2 | Never seen at all | The robot counted the area as searched, but the backpack never appeared in a picture. Not yet explained. |

The four hand-drawn houses never set up any of these situations. This is exactly what a larger test set is for.

### The measurements behind each kind

**Seen only while looking sideways (houses 12, 44, 67, 75, 77, 136, 169, 173).** The detector reported the backpack on one to four frames, all during a look-around with the camera panned. The strategy deliberately ignores panned sightings, because a direction measured with the camera turned is not the direction the body faces. The fix is to turn the body and look again, rather than to drop the sighting.

**Close, but never arrived (houses 98, 101, 132, 165).** The backpack's position was estimated to within 15 cm. The robot aims for a ring 35–60 cm from it. Where furniture blocked the near side of that ring, it stopped 60–67 cm away and never got within the 40 cm the arrival rule requires.

**The laser measured the wall behind (houses 0, 125).** In house 0 the backpack was 29.9° off centre, at the very edge of the camera's 30° half-view. The laser beam at that angle passed 19 cm beside it and hit a wall 4.4 m away, while the backpack was 2.7 m away. The robot drove to the wrong place, looked once, and gave up on that sighting.

**Never seen at all (houses 27, 108).** The strategy keeps its own record of which floor it has looked at. It marked the backpack's area as seen, yet no camera frame showed the backpack. The cause is still being investigated.

## Learning where to search

With the misses fixed, the robot finds the backpack in 99 simulated houses out of 100. The next question is how quickly. Each time it finishes one goal, it has to pick the next place to go, and a better choice means fewer trips and less driving.

Today a hand-written **rule** picks: the nearest big gap in the map first, then patches of floor the camera hasn't looked at yet. The project has spent two weeks teaching a model to make that one choice instead, in seven rounds. This section follows them in order. All of the rounds were trained and tested in the simulator.

### What is being learned

- **The choice: which goal next.** The rules offer a list of allowed goals. The model scores each one from facts about it (in machine-learning terms, *features*), and the robot drives to the top score.
- **How a search is scored: +1, minus costs.** +1 for finding the target, minus 0.02 for every goal sent, minus 0.01 for every metre driven. A typical search scores 0.3 to 0.6.
- **What it never touches: driving and safety.** The route planner drives and the safety layer can still refuse any move. Approaching the target, escaping a tight spot and deciding when to stop stay hand-written.

### The bar: 20% fewer trips

Every round is judged the same way, written down before it runs: on houses the model never trained on, it must send **at least 20% fewer goals** (median per search) than the rule, **or drive 20% less**, and find the target **at least as often** as the rule, within 1%. Houses used for training or for choosing between versions never count.

### The models, by name

| Name | What it is | Facts per goal | Trained on |
|---|---|---|---|
| **Rule** | The hand-written chooser the robot uses today | · | · |
| **Evolutionary** | 10 weights, one per fact, found by breeding the best of many guesses | 10 | 270 houses |
| **Network** | A small neural network trained by a gradient method (PPO) | 10 | 270 houses |
| **F-large** | The network with 7 facts about rooms, trained on 20 times more houses | 17 | 5,464 houses |
| **F-rich** | F-large plus 25 more facts, trained exactly the same way | 42 | 5,464 houses |
| **F-lean** | F-large's facts plus the one new fact that mattered (visible unmapped space), one layer of 64 | 18 | 5,464 houses |
| **F-pool** | F-lean plus an attention layer, so each goal is scored after seeing all the others; the smallest of three sizes (32 wide) was tested | 18 | 5,464 houses |
| **Oracle** | A cheat that knows where the target is. Never a candidate: it is the expert the later models first copy, and the ceiling | · | · |

"F" means the model works from a list of facts. Two other versions in round 3 also looked at a picture of the map around each goal; they did worse and were dropped.

### The seven rounds at a glance

| Round | Model | Trips saved on unseen simulated houses | 20% goal |
|---|---|---|---|
| 1 · 12 Oct | Evolutionary | −18% (200 test houses), then −11% (613 fresh ones) | missed |
| 2 · 12 Oct | Network | −27% (200 test houses), then −11% (613 fresh ones) | missed |
| 3 · 23 Oct | F-large | −43% (588 fresh houses) | met |
| 4 · 25 Oct | F-rich | −43% (588 fresh houses) | met, but no better than F-large |
| 5 · 25 Oct | Evolutionary, 17 and 42 facts | 0% to −14% (588 fresh houses) | missed |
| 6 · 26 Oct | F-lean, four network shapes | −43% (588 fresh houses) | met, but no better than F-large |
| 7 · 26 Oct | F-pool, the goals compared, three sizes | −43% (588 fresh houses) | met, but no better than F-large |
| Ceiling | Oracle | −71% (2 trips against the rule's 7) | not a candidate |

### Round 1 · the evolutionary model, 10 facts

**−18% trips on 200 test houses · goal −20% · missed**

The first model is 10 numbers, one weight per fact: how far the route is, how big the opening is, how much unmapped or unseen space is around it, and so on (the full list is under "The facts each goal is scored on" below). Its weights were found by breeding:

1. **Guess.** 24 sets of weights, scattered around the current best guess. The first guess copies today's rule.
2. **Try.** Each set picks the goals in the same 40 practice houses. Each search gets a score.
3. **Keep the best.** The 6 sets with the best average score survive.
4. **Breed.** Move the guess to their average and scatter less widely. Repeat 20 times.

That loop is the **cross-entropy method**, a kind of evolutionary search: like breeding, the best of each generation become the parents of the next. It needs only a final score for each search, never a reason why a choice was good, so it works even though the simulator is a black box to it. About 20,000 practice searches run on a laptop in a few hours, with no cloud and no graphics card.

Over 2 hours and 19,200 practice searches, it learned to send **18% fewer trips** than the rule (median 9 against 11) and drive 11% less, finding the target in 196 of 200 test houses against the rule's 197. Just short of the goal. In plain words, it learned: *go for big openings with unmapped space around them, don't go back where you've been, and save close-up looking for later.*

### Round 2 · a neural network, the same 10 facts

**−27% on the test houses · −11% on 613 fresh houses · missed**

Ten weights can only add facts up ("far is bad, big is good"). A small neural network can combine them ("far is fine *if* the area there is big and unmapped"). Trained by a gradient method, it cut trips by 27% on the same 200 test houses and passed. But those houses had now judged two models, so it was checked once more on 613 houses from ProcTHOR's separate test collection that no version had seen. There it saved only **11%**.

On 25 October the evolutionary model was finally run on the same 613 fresh houses. It also saved 11%, and found exactly the same houses. Two very different methods, 10 numbers and about 1,500, landed in the same place. **The learning method wasn't the limit; the 10 facts were.**

| 613 fresh houses | Rule | Evolutionary | Network | Goal |
|---|---|---|---|---|
| Found | 606 | 608 (met) | 608 (met) | at least 602 |
| Median trips | 9 | 8 (−11%, missed) | 8 (−11%, missed) | 20% fewer |
| Median metres | 25.8 | 27.0 (+5%, missed) | 28.2 (+9%, missed) | or 20% less |

### Round 3 · F-large: room facts and 20 times more houses

**−43% trips on 588 fresh houses · goal −20% · met**

Round 3 changed three things at once. It added **7 facts about rooms** (is the goal in a room the robot hasn't entered, how big is it, is the target's kind of object usually found in that kind of room). It imported all 10,000 ProcTHOR training houses and trained on **5,464** of them instead of 270. And it trained in two steps: first copy the oracle's picks, then improve by trial. It was tested on 588 fresh houses, once, both with the backpack and with real objects from each house placed where ProcTHOR puts such things.

F-large is the first model to clear the 20% goal on fresh simulated houses, by more than double: 7 trips down to 4 for real objects, 9 down to 5 for the backpack. With half the room labels hidden it still saved 29%. Versions that also looked at a picture of the map did worse, so the picture was dropped.

### Round 4 · F-rich: 42 facts

**+0.010 score over F-large · goal +0.020 · missed**

Since more facts helped, round 4 added 25 more, each worked out only from what the robot itself knows when it chooses: how roundabout the route is, how much unmapped space is visible from the goal (by casting rays across the map), how rooms connect, how much new floor the robot has covered lately, how far into the search it is, and how each goal ranks against the others. Everything else was kept identical to F-large. Because F-large already passes the 20% goal, the bar for F-rich was to **beat F-large**: score at least 0.02 higher, with no fewer houses found and no more trips. It trained overnight on 25 October.

### F-large and F-rich side by side

On the 588 unseen simulated houses. Savings are against the rule.

| 588 unseen houses | Rule | F-large (17 facts) | F-rich (42 facts) | 20% goal |
|---|---|---|---|---|
| Real objects: median trips | 7 | 4 (−43%) | 4 (−43%) | both met |
| Real objects: median metres | 19.7 | 14.7 (−25%) | 14.1 (−28%) | both met |
| Real objects: found (of 583) | 570 | 569 | 567 | both met (needs ≥ 564) |
| Backpack: median trips | 9 | 5 (−44%) | 5 (−44%) | both met |
| Backpack: median metres | 24.5 | 19.9 (−19%) | 18.9 (−23%) | met on trips; F-rich also on metres |
| Backpack: found (of 588) | 582 | 583 | 585 | both met (needs ≥ 576) |
| Overall score, real objects | 0.450 | 0.553 | 0.563 (missed) | round 4's bar: ≥ 0.573 |
| Overall score, backpack | 0.351 | 0.401 | 0.449 | reported |
| Searches that never ended | 0 | 1 | 0 (met) | none allowed |

- **Verdict: no better than F-large.** Same median trips, finds within 2 to 3 houses, and a score 0.010 higher where 0.020 was asked. A statistical check can't tell either score gap apart from luck: a few houses one model finds and the other misses outweigh everything else.
- **What did improve: shorter searches, more often.** It copies the oracle's choice 43% of the time, against 35% for F-large. In houses both find, it takes the shorter search in 199 against 121 (real objects) and 236 against 157 (backpack), and drives about 1.4 m less.
- **What it shows: one fact earns its place.** How much unmapped space is visible from a goal matters more than any of the earlier 17. Most of the other new facts do little, and computing all 25 doubles the time a choice takes.

### Round 5 · the evolutionary method on the same facts

**−0.15 score against its network twin, real objects · worse, beyond luck**

Round 2 found the two learning methods tied on 10 facts. Since then only the network had been given the room facts and the extra 25, so it was unclear whether its gains came from the facts or from the method. Round 5 bred plain weighted sums on exactly the same facts and houses, with the same number of practice searches (23,040 each), starting from the rule:

| Evolutionary arm | Facts | Trained on | Its network twin |
|---|---|---|---|
| **E-small** | 17 | 570 houses | F-small (never tested on these houses) |
| **E-large** | 17 | 5,464 houses | F-large |
| **E-rich** | 42 | 5,464 houses | F-rich |

| 588 unseen houses | Rule | E-small | E-large | E-rich | F-large | F-rich |
|---|---|---|---|---|---|---|
| Score, real objects | 0.450 | 0.421 | 0.406 | 0.434 | 0.553 | 0.563 |
| Median trips, real objects | 7 | 7 (0%) | 7 (0%) | 6 (−14%) | 4 (−43%) | 4 (−43%) |
| Median metres, real objects | 19.7 | 18.3 | 18.0 | 19.5 | 14.7 | 14.1 |
| Found, real objects (583) | 570 | 572 | 566 | 569 | 569 | 567 |
| Score, backpack | 0.351 | 0.340 | 0.336 | 0.420 | 0.401 | 0.449 |
| Median trips, backpack | 9 | 9 | 8 | 7 | 5 | 5 |
| Found, backpack (588) | 582 | 581 | 577 | 583 | 583 | 585 |

- **Verdict: well behind the network.** On real objects, E-large trails F-large by 0.147 and E-rich trails F-rich by 0.129, gaps a statistical check says are not luck. No evolutionary arm reaches the 20% goal. With the backpack the gaps are smaller and within the noise.
- **Why: breeding stalls past 10 numbers.** With 17 weights, breeding barely moved off its starting point, whether it trained on 570 houses or 5,464. The 42 facts helped it most, but its best training score (0.587) didn't hold up on the test houses (0.434).
- **What it settles: the network's recipe wins.** Copying the oracle first, then refining by trial with a small network, beats breeding once there are more than 10 facts. Which part of that recipe does the work isn't separated yet.

### The ceiling: how much is left to win

**0.78: the oracle's score, real objects · best model 0.56**

To see how much better any chooser could do, the oracle (which knows where the target is) ran on the same 588 simulated houses. It finds about as many as everyone else, but needs a median of only **2 trips and 8.4 m**, against F-rich's 4 trips and 14.1 m. Each model's gap to it splits into the three parts of the score:

| Gap to the oracle, real objects | Missed houses | Extra trips | Extra driving | Total |
|---|---|---|---|---|
| Rule | 0.007 | 0.125 | 0.201 | 0.333 |
| F-large | 0.009 | 0.066 | 0.155 | 0.230 |
| F-rich | 0.012 | 0.061 | 0.147 | 0.220 |
| E-rich | 0.009 | 0.116 | 0.224 | 0.349 |

Almost none of the gap is missed houses; nearly all of it is extra trips and, above all, extra driving. So a better chooser still has a lot to win, and the next round (section 3.103) goes after it: first the 17 facts plus the one that mattered, with a few network shapes, then a model that compares all the candidate goals with each other before choosing.

### Round 6 · does the network's shape matter?

**±1 point difference between four network sizes · shape is not the lever**

Every network so far had the same shape: two layers of 32 neurons, chosen in round 2 and never varied. Round 6 kept the facts to F-large's 17 plus the one fact round 4 showed matters (visible unmapped space), and tried four shapes:

| Shape | Numbers in the network | Copies the oracle's choice |
|---|---|---|
| One layer of 64 | 1,299 | 37.8% |
| Two layers, 32 and 32 (the usual) | 1,715 | 37.4% |
| One layer of 32 | 659 | 37.4% |
| Two layers, 64 and 32 | 3,347 | 36.8% |

A five-fold range in size moved the result by one point. The two best went through full training, and the better one, a single layer of 64 ("F-lean"), ran once on the 588 unseen simulated houses. Its goal was to beat F-large by a margin a statistical check could confirm:

| 588 unseen houses | F-lean | F-large | F-rich | Goal |
|---|---|---|---|---|
| Score, real objects | 0.512 (missed) | 0.553 | 0.563 | beat F-large |
| Found, real objects (583) | 573 (met) | 569 | 567 | at least 563 |
| Found, backpack (588) | 581 (met) | 583 | 585 | at least 577 |
| Median trips (objects / backpack) | 4 / 5 (met) | 4 / 5 | 4 / 5 | no more |
| Median metres (objects / backpack) | 16.8 / 21.0 | 14.7 / 19.9 | 14.1 / 18.9 | reported |
| Time per choice (this machine) | 102 ms (met) | 102 ms | 213 ms | no more than 112 ms |

- **Verdict: level, not better.** F-lean scored 0.041 below F-large, inside what luck can produce. It found the most houses of any learned model, but drove a little further.
- **What it shows: size isn't the limit.** Bigger or smaller, one layer or two, the network learns the same thing from the same facts. And the one extra fact can be computed without slowing F-large down.
- **What's left: compare the candidates.** Every model so far scores each goal on its own. The last planned step lets the model compare all the goals with each other before choosing, the one idea none of these rounds could test. Round 7, next, tries it.

### Round 7 · letting the goals see each other

**+0.043 score over F-lean · level with F-large · not enough to be sure**

Every model up to now scored each candidate goal on its own, without knowing what else was on offer. But choosing is a comparison: a doorway two metres away is a good bet when every other option is across the house, and a poor one when there is another doorway just as close that opens onto more unseen space. Round 7 adds a layer that lets each goal look at all the others before it gets its score. This is called **attention**: each goal asks "which of the others are like me, and what do they offer?", and its score takes the answer into account. The goals are not in any order, and the model gives the same scores however they are listed.

The attention layer has a width, the size of the summary each goal passes to the others. Three widths were trained the same way, and the smallest that scored as well as the best on the 100 houses kept for choosing went on to the 588 unseen houses:

| Width | Numbers in the network | Copies the oracle's choice | Best score on the choosing houses |
|---|---|---|---|
| 32 (tested) | 4,883 | 39.2% | 0.594 |
| 64 | 17,939 | 40.1% | 0.590 |
| 128 | 68,627 | 41.4% | 0.596 |

A fourteen-fold range in size moved the choosing score by less than 0.01, so width 32 was tested. (Had 128 pulled clearly ahead, a width of 256 was planned next. It didn't.) For scale, round 6's F-lean, with no attention, copied the oracle 37.8% of the time. Its goal was to beat F-lean by a margin a statistical check could confirm:

| 588 unseen houses | F-pool | F-lean | F-large | F-rich | Goal |
|---|---|---|---|---|---|
| Score, real objects | 0.555 (missed) | 0.512 | 0.553 | 0.563 | beat F-lean |
| Found, real objects (583) | 569 (met) | 573 | 569 | 567 | at least 567 |
| Found, backpack (588) | 580 (met) | 581 | 583 | 585 | at least 575 |
| Median trips (objects / backpack) | 4 / 5 (met) | 4 / 5 | 4 / 5 | 4 / 5 | no more |
| Median metres (objects / backpack) | 13.8 / 18.6 | 16.8 / 21.0 | 14.7 / 19.9 | 14.1 / 18.9 | reported |
| Time per choice (test machine) | 91 ms (met) | 91 ms | · | · | no more than 101 ms |
| Gap to the oracle | 0.228 | 0.271 | 0.230 | 0.220 | reported |

- **Verdict: better than F-lean, probably; not proven.** 0.043 above F-lean, but the 95% range runs from −0.007 to +0.091, so luck can't be ruled out. Against F-large it is level (+0.002), and against F-rich too (−0.008).
- **What did improve: the least driving.** A median of 13.8 m on real objects, the shortest of any learned model, and comparing the goals costs no time at width 32. The gain is all in driving: the share of the gap from extra metres fell from 0.190 to 0.158.
- **What it settles: the network isn't the limit.** 17, 18 or 42 facts, one layer or two, with or without attention, any size: every model since F-large lands near 0.55 against the oracle's 0.78. What is missing is information about where the target is, not a better way of using it.

### Where it stands

The hand-written rule is still what the robot uses. In simulation, F-large and F-rich both cut trips by more than 40%, well past the goal. What stands between either of them and the real robot is not trip savings:

- **Speed: too slow on the Jetson, then fixed.** A choice must take under 0.1 s on the robot's computer. F-large took about 0.31 s there, and F-rich about twice that. On 31 Oct, after the map work was rewritten, F-large's whole choice took 0.095 s.
- **Live runs: not yet on the real stack.** Neither has run a search through the full live system with the real route planner. That check comes before any switch.
- **Tried and settled: the network is not the lever.** More facts of the same kinds (round 4), other network sizes (round 6) and comparing the goals with each other (round 7) all land level with F-large. Closing the gap to the ceiling needs new kinds of information about where the target is likely to be, not a different model.

(This status was written before 31 October; see "After round 7" below, where the learned chooser became the default.)

### The 25 facts round 4 added

- **The route (6):** how roundabout the path is compared with a straight line; its rank among the goals; how much longer it is than the shortest; distance to the nearest other goal; how many goals lie within 2 m; distance from the goal to the nearest wall.
- **What it would reveal (5):** unmapped space visible from the goal within 3 m, found by casting 16 rays across the map; unseen floor the camera could see from there; the unmapped share within 2 m and within 4 m; unmapped space visible per metre of driving.
- **How rooms connect (4):** how many rooms away the goal's room is; whether that room is a dead end; how many rooms it connects to; how much of its floor the camera has seen.
- **This search so far (4):** how close the robot has already come to the goal; how much of its path passed within 1.5 m; goals sent since it last covered 3 m² of new floor; time since the map last grew.
- **The budget (3):** time since the search started; how many goals are on offer; how much of the map is known.
- **Compared with the others (3):** whether this is the rule's own pick; its rank on visible unmapped space; how many goals are both closer and more revealing.

Left out on purpose: half-seen glimpses of the target. The simulator's detector is exact, so the feature would need a made-up noisy detector, and the model could learn to trust a signal the real camera doesn't give. It waits for the robot's own pictures.

**Which ones mattered.** Each fact was shuffled in turn across 609 held-out choices, to see how much the model leaned on it. The visible-unmapped-space fact mattered most: without it the copy of the oracle lost 14 points of agreement, more than for any of the earlier 17. "Goals since new floor" came next (10 points). Distance to the nearest other goal, time since the map grew, room connections and distance to the wall did almost nothing.

### How F-large and F-rich were tested

- **Separate houses for each job.** Training: 5,464 houses. Choosing the best version during training: 100 other houses. Final test: 588 houses from a part of ProcTHOR no model trained on, run once.
- **Two kinds of target.** Real objects from each house (a basketball, a plunger, a laundry hamper), where the room facts can help; and the backpack in a random room, where they can't.
- **A gate before the test.** F-rich only went to the test houses because its best version beat F-large's on the choosing houses (0.644 against 0.574).
- **Same code, same numbers.** On 25 October the rule and F-large were rerun on the test houses with that day's code and gave exactly their 23 October results.
- **Checking for luck.** The score gaps were resampled 10,000 times over the houses. F-rich's +0.010 could be anything from −0.045 to +0.065, so it can't be told apart from no difference.

### How the two learning methods work

Both kinds of reinforcement learning learn the same thing: a policy, the rule for choosing the next goal. Both learn it the same way at heart, by trying it in practice houses and being scored. They differ in *how a score turns into a better policy*.

**Since round 3, learning starts with copying.** This part describes rounds 1 and 2, which used reinforcement learning alone. From F-large on, every network is trained in two steps. First it copies the choices of a guide that knows the true path to the target, in thousands of practice houses: ordinary supervised learning. Then reinforcement learning improves it on the real score. Copying alone searches badly, because the network sees only facts about each goal and not what the guide knows: the copied networks scored 0.20 to 0.40 on the houses kept for choosing, and reinforcement learning lifted the same networks to 0.54 to 0.64. There is nothing to pre-train on, since the inputs are a handful of measured facts rather than pictures or text, and the network is small enough to train from scratch in minutes.

- **Evolutionary: breed the best (tried first, finished).** Try many slightly different policies, keep the ones whose searches scored best, and make the next batch around them. It only ever looks at each search's final score. It never asks *which* choice helped. Here: the cross-entropy method, on 10 weights. Result: 18% fewer trips, short of the 20% goal. On the 613 fresh houses: 11%, the same as the gradient version.
- **Gradient: nudge each choice (tried second, passed, then failed on fresh houses).** Run one policy that picks a little randomly. After each search, look at every choice it made: make the choices in better-than-usual searches a bit more likely, and those in worse ones a bit less. Each nudge is a gradient step, the same maths that trains any neural network. Here: PPO, on a small neural network of about 1,500 numbers. Result: 27% fewer trips on the test houses, but 11% on 613 fresh ones (goal 20%).

| | Evolutionary (cross-entropy method) | Gradient (PPO) |
|---|---|---|
| What it adjusts | A whole set of weights at a time | The likelihood of each choice made |
| Feedback it uses | One total score per search | The score, shared out over the search's choices |
| Where variety comes from | Random changes to the weights | Random picks between goals, while training |
| Size it handles well | Tens of numbers | Thousands to millions |
| Main weakness | Blind guessing in many dimensions | Noisy credit: a lucky search makes every choice in it look good |
| Used here | 10 weights, 19,200 searches, 2 h | About 1,500 numbers, 10,240 searches, 76 min |

Gradient methods need a policy that picks with some chance attached. Here is what that means in the PPO version, one goal choice at a time.

**Score.** The 10 facts about each possible goal are the inputs to the small network (about 1,500 numbers). The network turns them into one score per goal.

**Turn scores into chances.** The scores are converted into chances that add up to 100% (a step called a *softmax*). Higher scores get bigger chances, but every goal keeps some.

| Example goal | Network score | Chance of being picked |
|---|---|---|
| Big doorway, unmapped room beyond | 2.0 | 63% |
| Gap behind the sofa | 1.0 | 23% |
| Unseen patch of floor nearby | 0.5 | 14% |

**Roll the dice.** The robot picks a goal using those chances. The doorway is the likely pick, but about one time in three it tries something else.

Notice where the randomness is. It is in *which goal gets picked*, not in the network's numbers. Those stay fixed for the whole search and only change afterwards, a little at a time, in the Nudge step below. The evolutionary method does the opposite: it scatters 24 random sets of the 10 weights, and each set then always takes its top score. That is the "Where variety comes from" row in the table above.

Why roll dice at all? If the robot always took the top score, it would never try the gap behind the sofa, and the score could never show whether that would have been better. The occasional off-pick is how training discovers better choices. Once training ends, the dice are dropped and the robot always takes the top score, just as the evolutionary version does.

1. **Play.** 8 searches in each of 16 practice houses, picking goals with some randomness.
2. **Compare.** In each house, which searches beat that house's average, and by how much?
3. **Nudge.** Make the choices in above-average searches more likely, and the rest less likely. Only a little at a time.
4. **Repeat.** 80 times. Every 10 rounds, check on 100 separate houses and keep the best version.

### Round 1's numbers

| | Rule | Learned | Goal |
|---|---|---|---|
| Found (of 200) | 197 | 196 (met) | at least 196 |
| Median trips | 11 | 9 (−18%, missed) | 20% fewer |
| Median metres | 32.1 | 28.7 (−11%, missed) | or 20% less |
| Ended cleanly | 200 | 200 (met) | all |

On the 100 houses used to choose between training rounds, the score climbed 0.276 → 0.328 → 0.373 → 0.382 → 0.382, against the rule's 0.327. On the 200 test houses it was level, 0.291 against 0.293. That gap is the classic sign that choosing the best of several rounds flatters the winner a little, which is why the final test uses houses that took no part in choosing.

### The facts each goal is scored on

Every possible goal comes with facts the robot has already worked out by the time it chooses. Nothing new is measured. Each fact is one number, scaled to roughly 0 to 1, so it can be multiplied by a weight and the weights can be compared. These are the ten, in the order the code stores them (`brain/goal_policy.py`), with the weights the evolutionary round learned:

| # | Fact | In plain words | Learned weight |
|---|---|---|---|
| 1 | Route length | How far the robot would drive to get there (per 10 m). | −11.9 |
| 2 | Turn needed | How far it would have to turn from its current heading (per 180°). | −1.2 |
| 3 | Kind of goal | 1 for a patch the camera missed, 0 for an opening into unmapped space. | −14.8 |
| 4 | Opening size | How wide the edge between mapped and unmapped floor is (per 3 m; 0 for a camera patch). | +6.5 |
| 5 | Patch area | How big the unlooked-at patch is (per 3 m²; 0 for an opening). | +1.3 |
| 6 | Unmapped space nearby | Share of the floor within 1 m that the map knows nothing about yet. | +2.7 |
| 7 | Unseen space nearby | Share of the mapped floor within 1 m the camera hasn't looked at yet. | +0.2 |
| 8 | Failed here before | Earlier failures recorded near this spot (per 2). | −0.2 |
| 9 | Reached before | Times an earlier goal near here was reached (per 2). | −3.8 |
| 10 | Camera patch, late | For a camera patch only: how many goals have been sent so far (per 20). Lets those patches matter more as the search goes on. | +0.8 |

The plan's first list had nine, written before building. Building added the turn needed and split the goal kind and the search's progress into the facts above, and that change was written into the plan (its "Amendment 1") before any training ran. The network uses the same ten facts as its inputs.

### What "policy" means here

In reinforcement learning, a **policy** is the rule that turns what the robot knows into what it does. Here the policy is very narrow: *given the possible next goals, which one?*

Each possible goal gets a score: each of its 10 facts multiplied by its weight, all added up. The highest score wins. The weights are the policy. Change them and the robot searches differently: it might prefer nearby goals, big unexplored areas, or goals it can drive to without turning round.

Only goals the rules already allow ever get a score. A place reached twice already, set aside after failing, or one the robot couldn't leave safely is never offered. So a bad set of weights can make a search slower, but never unsafe.

### Why whole searches are scored, not single choices

Whether a choice was good often shows up only much later. Driving to the far bedroom may look wasteful at step 3 and turn out to be where the backpack was at step 12. Working out which of 15 choices earned the find is called **credit assignment**, and it is the hardest part of textbook reinforcement learning (PPO, DQN and the methods behind game-playing agents).

Evolutionary search avoids it. It judges a whole set of weights by how its searches turn out, with nothing to work out per step. That suits this problem: 10 numbers, a score mostly decided at the end, and searches that take about a second each.

The cost: it would struggle with thousands of parameters, because random guesses rarely land well in that many dimensions. That is where gradient methods earn their place.

### Keeping the test honest

- **Three sets of houses, never mixed.** Training: 270 houses never used before. Choosing between training runs: 100 houses. Final test: 200 houses, run once at the end.
- **The goal was written before training.** On the 200 test houses, find at least 197, and do it with at least 20% fewer goals or 20% less driving than the rule. Otherwise the rule stays, and the failure is recorded.
- **The review came before training.** It found that a crashed search scored better than a failed one, so training would have learned to crash. A learner exploits every flaw in its score, so the score is fixed first.
- **The real system has the last word.** Practice searches use a stand-in for the route planner. Three searches through the full live system must still find the backpack, no slower than 20% over the rule.
- **Off by default.** A setting, `explore_goal_policy`, chooses `rule` or `learned`. It stays on `rule` until the numbers pass.

### The network, and why it starts where evolution stopped

Ten weights can only add facts up: "far is bad, big is good". They can't say "far is fine *if* the area there is big and unmapped". A small **neural network** can: the same 10 facts in, two layers of 32 units in between, one score out. That is about 1,500 numbers instead of 10.

It is still not solving the combinatorial problem of the best *order* to visit every opening, the travelling-salesman-like puzzle of the whole search. It scores each possible goal on its own and takes the best one, one step at a time. Training on whole searches teaches it scores whose step-by-step choices add up to a good order, without ever listing the orders.

The network's score is added to the 10-weight score that evolution found, and it starts at zero. So on its first round it chooses exactly as the evolutionary version does (checked on three houses), and training can only add what a weighted sum couldn't express. The 10 weights keep training alongside it.

The bar is unchanged and was written down before this run: at least 196 of the 200 test houses found, with 20% fewer trips or 20% less driving than the rule. The test houses are being used a second time, which is recorded. Nothing about the network was chosen by looking at them.

### Could a person teach it instead?

A question raised on 20 October 2026: could someone driving the robot by hand during a search teach it where to go? Yes, but what they would teach is **imitation**, not reinforcement learning, and they would have to teach the choice, not the driving.

- **What a person records: a tap, not a drive.** The search pauses at each choice, shows the possible next goals on the map, and the person taps one. Each tap stores all ten facts of every goal plus the one chosen, which is exactly what the ranker above already scores.
- **The limit: a few hundred taps.** A search makes about 10 to 30 choices, so an afternoon gives a few hundred. That is enough to fit the 10 weights, not the 1,500-number network.
- **What stays: a person's Stop.** Taking the D-pad or pressing Stop still ends the search. A correction is a tap on the map, never a takeover of the wheels.

**Decided 20 October 2026:** a person corrects the search by tapping a goal, never by taking the wheels, and the rule that a person's Stop ends the search stays as it is. Not built, and no goal has been written for it yet. It would pay off most on the real robot in the real house, where practice runs in simulated houses can't reach.

### After round 7 · the gap stays, and the learned chooser becomes the default

**6 trips against the rule's 7 · 7 against 9 for the backpack · no room names (simulator)**

Between 26 and 29 October six more experiments tried to close the gap to the cheat: adding facts one at a time, copying the cheat's near-ties as ties, training on the model's own mistakes, and giving credit choice by choice. None did. The learned models still land about 0.22 under the cheat, and that line of work is closed until the real robot supplies data.

A different question was still open. F-large had been tested with room names, and with half of them hidden. On the robot a search usually has none. On 31 October it ran once on the 588 unseen simulated houses with no room names at all, against the rule, with the pass marks written first:

| 588 unseen houses | Found, real objects (583) | Trips | Metres | Found, backpack (588) | Trips | Metres |
|---|---|---|---|---|---|---|
| The rule | 570 | 7 | 19.65 | 582 | 9 | 24.52 |
| F-large, no room names | 567 | 6 (met) | 19.5 | 581 | 7 (met) | 22.2 (met) |

Trips and metres are medians over the searches that found the target. All four pass marks were met: finds within 1%, fewer trips, no more driving, no errors. The same day it became the default in place of the rule.

One cost is carried in. On average, not at the median, it drives about 10% further than the rule for real objects (33.5 m against 30.4 m), because a few of its searches run long.

- **13 Oct · the rule: 1.4 s to 0.09 s.** The map work behind every choice was rewritten to give exactly the same answers, faster.
- **31 Oct · F-large: 0.31 s to 0.095 s.** Its whole choice on the Jetson with everything else running. The limit is 0.1 s.
- **31 Oct · live: found in 354 s.** One full search on the simulator's furnished test house, through the live software stack: 17 trips, 36.6 m, no contact.

### Round 8 · asking a cloud model where things are kept

**573 found against the learned table's 570 · 5 trips against 4 · level, not better (simulator)**

F-large's most useful room fact is "is this kind of object usually found in this kind of room?" To answer it the robot carries a table: for each object, how often a kitchen, a living room, a bedroom and a bathroom holds one. That table was counted from ProcTHOR's own houses, so it knows only the ten things those houses leave on the floor: a basketball, a box, a cart, a dog bed, a garbage bag, a garbage can, a house plant, a laundry hamper, a plunger and the red backpack.

A person can ask for anything. For an object outside the ten, the table is empty and the room fact says nothing.

On 29 October a cloud model was asked the same question the table answers, once per object, and its numbers were put in the table's place for the nine real objects. Both tables then searched the same 588 unseen simulated houses:

| Table | Found (of 583) | Trips, median | Metres, median | Score |
|---|---|---|---|---|
| Counted from ProcTHOR | 570 | 4 | 14.7 | 0.553 |
| Asked of a cloud model | 573 | 5 | 15.6 | 0.508 |

The goal was "no worse", and it was met at its limit. The score leans against the cloud's table without settling it: the difference is 0.045, and the range a statistical check allows runs from 0.095 worse to 0.007 better.

The comparison is tilted. These houses place objects by ProcTHOR's rules, and the learned table was counted from those same rules. Where the two tables disagree, the houses side with ProcTHOR: its generator keeps carts in living rooms, the cloud model said kitchens, and the cart searches lost the most.

For twenty everyday objects ProcTHOR has never placed, the cloud model's answers read the way a person would look. Some examples:

| Object | Likeliest room | Note |
|---|---|---|
| Toothbrush | Bathroom, 0.90 | Nine bathrooms in ten hold one. |
| Pillow | Bedroom, 0.95 | |
| Remote control | Living room, 0.85 | |
| Knife | Kitchen, 0.75 | |

#### Against no table at all (19 Nov)

This is the real comparison, because an object outside the ten has no table today, not the learned one. Three tables searched the 588 unseen simulated houses: the cloud's, none, and the cloud's with its likeliest and least likely rooms swapped on purpose.

| Table | Found (of 583) | Trips, median | Metres, median | Score |
|---|---|---|---|---|
| Asked of a cloud model | 573 | 5 | 15.6 | 0.515 |
| None | 573 | 5 | 19.2 | 0.415 |
| Deliberately wrong | 575 | 6 | 20.7 | 0.399 |

The cloud's table scored 0.100 higher than none, and the range a statistical check allows is 0.051 to 0.150, all above zero. The gain is in driving, 19% less at the median, not in the number of trips. A wrong table found as many houses and drove 20.7 m against a limit of 24.0 m, so a confident wrong guess costs a little, not a search.

#### Built, and what the live searches showed (20 to 23 Nov)

- **20 Nov · fresh objects: 40 of 40 answered.** Forty new everyday objects, written down before the first call. Every reply was usable, 20 of 20 matched the room written in advance, and 39 pointed somewhere. Seven cents.
- **20 Nov · built: one call, or none.** The robot asks only when the object is outside the ten and the map has named rooms, and keeps the answer. A failed call costs at most its 4-second limit, then the search starts as before. Off by default.
- **21 Nov · live: found, but not kitchen-first.** Asked for the refrigerator, the model said kitchen, 0.95. Both live searches (through the full software stack, in the simulator) found it with no contact, in 274 s and 432 s. The first trip went to the dining room next door, so that pass mark failed.

The table reorders the trips; it does not choose the first one by itself. The learned chooser still weighs each goal's distance and size, and a near doorway can outrank a likely room. Giving the table more weight was tried on 21 Nov and did not improve the score, so nothing was changed.

A room the person types is treated as certain and ranks first. The cloud's table still orders the other rooms, so a search with a typed room and a cloud table is not identical to one with the typed room alone. Whether a typed room should switch the cloud's table off is an open decision.

#### Why it needs named rooms, and saying the room yourself

- **The table is useless without room names.** "Toothbrushes are in bathrooms" only helps if the robot knows which room is the bathroom. During a search the map has room names only when a person has named the rooms on a saved map. Having the robot ask the cloud to name each room as it goes was tried, and for the red backpack, which could be in any room, it scored worse than not asking.
- **Four kinds of room.** The network was trained on kitchens, living rooms, bedrooms and bathrooms. A guess of "garage" or "hallway" has nowhere to go yet.
- **Rooms a person names.** A person can name the rooms once on a saved map. In simulation, with every room named correctly, the score rose by 0.18 and finds were unchanged. The one live search with named rooms ran out of time without finding its target, which stood in a room that was not on the saved map.
- **Saying the room yourself.** A separate feature lets a person type "my water bottle, probably in the kitchen". It is built and uses no model, but is not yet on the live page. The typed room is treated as certain, which is why it outranks the cloud's table.
- **Which model.** The tables above came from Claude Opus 5.5, the model that already names rooms. On 23 Nov Claude Fable 5.1 answered the same questions: it also beat having no table, but scored a little below Opus 5.5 (0.030 lower, a difference the statistical check confirms), so Opus 5.5 stays.

### Learning from a person

**Reinforcement versus imitation.** Reinforcement learning learns from a score over many tries: +1 for finding the backpack, minus a little for every trip and metre. Imitation, also called **behaviour cloning**, learns "choose what the expert chose" from examples. A person at the controls gives examples, not a score, so a person's choices feed imitation.

**Learn at the level of the decision.** Only the choice of the next goal is learned; the route planner does the driving. So the example worth recording is the person's pick among the same goals the rules allow. A stream of D-pad presses says nothing about "which of these six goals", and copying it would mean learning to drive, which was decided against.

**Warm start.** Copying a person gives a sensible starting policy. Reinforcement learning in simulated houses then carries on from there, so the robot can end up better than the person rather than stopping at their level.

**Intervention learning.** The robot searches on its own, and a person steps in only when it chooses badly. Each correction becomes a training example. This is efficient, because the corrections land exactly where the policy is weak. Its textbook form is called **DAgger**, and the version where a person decides when to step in is human-gated DAgger.

**Why not treat a takeover as a correction.** Today a person who grabs the D-pad or presses Stop ends the search and keeps the brain out until a new search starts. That rule came from real bugs: before the fix, the robot carried on 29.8 cm after a person's Stop; after it, 0 cm. If a takeover meant "learn from this and carry on", the brain would compete with a person who wants control. So the correction is a separate message: the person suggests a goal, and the robot drives there under the same safety layer.

**The feature gap.** A person may choose by things the ten facts can't express: that a doorway looks like a hallway, or that bins live in kitchens. Copying a person through those ten facts loses exactly that. So whether it beats a rule that already finds 99 of 100 is unknown until it is measured.

### How PPO avoids overreacting

A gradient method's danger is a big step on noisy evidence. One lucky search can make every choice in it look brilliant, and a large nudge in that direction can wreck a policy that was working.

**PPO** (proximal policy optimisation) caps each round's change. If a choice has already become more than 20% more (or less) likely than it was when the searches were played, it stops being pushed further that round. "Proximal" means staying close to the policy that collected the evidence.

To make the evidence less noisy, each search is compared with other searches *in the same house*, not with searches in all houses. An easy house where every search does well teaches nothing; only beating the same house's average counts. This is called a **baseline**, and it is why each house gets 8 searches per round.

## What comes next

Fix the search strategy first, then use other simulators for the questions ours can't answer. All results below are from the simulator.

| When | Step | What happened |
|---|---|---|
| 10–11 Oct 2026 | A thousand houses | Imported, checked and swept. 84 of 100 found. |
| 11 Oct 2026 | The four kinds of miss fixed | Turn back to look at sideways glimpses, approach from wherever furniture allows, distrust laser readings at the picture's edge. The same 100 houses: 99 found (goal 90). Two sets of 100 never used for tuning: 100 and 99. |
| 12 Oct 2026 | Learn which goal to pick | Trained by evolutionary reinforcement learning on 270 other houses, tested once on 200: 18% fewer trips against a goal of 20%. Recorded as failed; the hand-written rule stays. |
| 12 Oct 2026 | A small neural network passes | The same choice, trained by a gradient method (PPO): 27% fewer trips on the 200 test houses, and three live searches on the full system found the backpack with no contact. |
| 12 Oct 2026 | Fresh houses say no | On 613 houses no version had seen, the network saved 11% of trips, not 20%. The hand-written rule stays. Timing on the Jetson found the rule itself takes 1.4 s per choice, which is the next thing to fix. |
| 13 Oct 2026 | The rule's choice made fast | From 1.4 s to 0.09 s on the Jetson, with exactly the same answers. |
| 23 Oct 2026 | F-large clears the goal | 7 room facts and 5,464 training houses: 43% fewer trips than the rule on 588 fresh houses, finds level. Too slow on the Jetson so far (0.31 s a choice, limit 0.1 s), and not yet run live. |
| 25 Oct 2026 | Both methods, same answer | The evolutionary weights, run on the 613 fresh houses for the first time: 11% fewer trips, exactly the network's, with the same houses found and lost. The rule stays; richer facts about each goal come next. |
| 25 Oct 2026 | 42 facts per goal | 25 new facts on top of F-large's 17, trained the same way overnight: it copies the expert better and wins more houses one by one, but its overall score rose 0.010 against a goal of 0.020. Only the visible-unmapped-space fact clearly helps. |
| 25 Oct 2026 | Evolution falls behind; the ceiling | The evolutionary method on 17 and 42 facts trails the network on real objects and misses the 20% goal. The oracle scores 0.78 against the best model's 0.56, almost all of the gap in driving. |
| 26 Oct 2026 | Network shape doesn't matter | Four network sizes copy the expert equally well; the best ends level with F-large, as fast, with the most houses found. |
| 26 Oct 2026 | Comparing the goals: level too | An attention layer lets every goal see the others before scoring. Three sizes score the same; the smallest ends level with F-large on the 588 unseen houses, with the least driving and no extra time. Every learned model now lands near 0.55 against the cheat's 0.78. |
| 26–29 Oct 2026 | Six more tries at the gap | More facts one at a time, copying near-ties, learning from its own mistakes, credit per choice. The learned models stay about 0.22 under the cheat; closed until the real robot supplies data. |
| 29 Oct 2026 | A cloud model's room table | Asked once per object where it is usually kept: 573 found against the learned table's 570, 5 trips against 4. Level, and the test houses favour the learned table. |
| 31 Oct 2026 | The learned chooser becomes the default | With no room names, on 588 unseen houses: 6 trips against the rule's 7, and 7 against 9 for the backpack, finds within 1%. Its choice takes 0.095 s on the Jetson, and one live search found its target with no contact. |
| 19–23 Nov 2026 | Asking at the start of a search: built, off by default | Against no table: the same houses found with 19% less driving. Two live searches found the target with no contact, though not by going to the likeliest room first. Its test in a real house waits for the robot. |
| Closed 21 Oct 2026 | Learn from a person's choices | The tap is built: a person can pick the next goal during a search. But copying even a perfect guide through the ten facts missed its pass mark, so a person's two hours of taps were not asked for. |
| Raised 22 Oct 2026 (later) | Learn when to ask | Twelve ways the robot could learn when to trust its own eyes and when to pay the cloud, starting with ones that need no training. See *Learning When to Ask*. |
| On hold since 22 Oct 2026 (later) | Realistic pictures | A realistic simulator for the robot's eyes was costed and put on hold, because the real robot's own pictures will come first. |
| After the robot arrives (later) | Physics from measurements | Measure the real robot's slip and braking, then add those to the simulator. |

## Lessons that apply to any robot

| What happened | Why | Lesson |
|---|---|---|
| Furniture placement first read 87.5% | The original's walls have no thickness; ours are 30 cm thick | When moving data between two models, check what each assumes about size |
| Door positions could be read two ways | The file format didn't say which end of a wall they count from | Settle an ambiguous format with a test only the right reading passes |
| 16 searches failed in new houses | The hand-drawn houses never set up those situations | A test set you designed yourself rarely surprises you |
| The search goal was missed, 84 against 90 | Real faults in the strategy | Keep the goal, lock in the measured number, and make the misses the next job |
| Gazebo and Isaac Sim were not adopted | A second simulator would compete to be the source of truth | Give each simulator one question it is trusted for |
| Physics was left for later | Friction numbers are guesses until the real robot is measured | Measure the real thing first, then fit the model to it |

## Words you will hear

- **Simulator:** A house made of software, which the robot's brain drives exactly as it will drive the real robot.
- **Floor plan:** The layout of a house seen from above: rooms, walls, doors and furniture.
- **Grid:** The simulator's graph paper. Each square is 30 cm and is either floor, wall or furniture.
- **Lidar:** A spinning laser that measures the distance to the nearest thing in every direction.
- **Ground truth:** What is really there. A simulator knows it exactly, which is why it can grade the robot.
- **Sweep:** The same test run over many cases, here 100 houses, so the result is a number rather than an anecdote.
- **Search strategy:** The robot's rules for where to go next and where to look, in a house it hasn't mapped.
- **Sim-to-real gap:** The ways a simulator differs from the real world. Every simulator has one; what matters is whether it changes your decisions.
- **Kinematic vs physics:** A kinematic simulator moves the robot exactly as told. A physics simulator works out forces and friction, so wheels can slip.
- **Reinforcement learning:** Learning what to do by trying it and being scored, rather than being shown the right answer.
- **Policy:** The rule that turns what the robot knows into what it does. Here: which goal to pick next.
- **Reward:** The score a search earns. The learner's only signal, so it has to be written carefully and before training starts.
- **Evolutionary search:** Try many random variants, keep the best, and make new variants near them. The cross-entropy method is one kind.
- **Gradient method:** Learning by repeated small nudges, each in the direction that most improves the score. How neural networks are trained.
- **PPO:** Proximal policy optimisation: a gradient method for reinforcement learning that caps how far the policy moves each round.
- **Neural network:** Layers of simple units, each adding up its inputs and bending the result. It can learn combinations a weighted sum can't.
- **Baseline:** What counts as "usual" for a search, here the same house's average. A search is credited only for beating it.
- **Credit assignment:** Working out which of many earlier choices earned a later reward. Evolutionary search sidesteps it by scoring whole searches.
- **Imitation learning:** Learning by copying an expert's choices from examples, rather than from a score. Behaviour cloning is its simplest form.
- **Warm start:** Starting training from a policy that is already sensible, such as one copied from a person, instead of from scratch.
- **Intervention learning:** The robot acts alone and a person corrects it only when it goes wrong; each correction is a training example. DAgger is its textbook form.
- **Locked-in result:** A measured number written into an automated test, so a later change that makes things worse fails the test.

## Further reading

- *Teaching a Car to Look*: the whole project, in plain language
- *Learning When to Ask*: twelve ways the robot could learn when to pay the cloud, and the order to try them
- *ROS 2 for vision-picar*: the robotics ideas, one at a time; section 8 covers what a simulator can and cannot prove
- [ProcTHOR](https://procthor.allenai.org/) (Allen Institute for AI, Apache 2.0) · [Habitat](https://aihabitat.org/) (Meta) · [Gazebo](https://gazebosim.org/) · [MuJoCo](https://mujoco.org/)
- In the repository: `docs/evaluations/PROCTHOR-HOUSES-2026-10-11.md`; the learning plan is `docs/plans/ros-alignment/3.65-rl-in-the-brain.md`; the room table asked of a cloud model is `3.116-room-prior-in-find.md`, and the plan to ask at a search's start is `3.190-prior-at-start.md`

*vision-picar · updated 23 November 2026*

</details>
