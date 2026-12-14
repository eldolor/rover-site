---
title: "What can stop a small robot on a house floor?"
description: "Fifty everyday things on a house floor, sorted by the physics a simulator needs to copy them. Our physics-engine contest had tested three kinds of physics out of ten."
date: 2026-12-04
---

A robot that searches a house spends its whole working life on the floor, and a house floor always holds something. There are socks, phone cables, a doormat with a raised edge, a dog's ball, a pair of shoes by the door. An adult steps over all of them without noticing. A toddler trips on the rug edge, and a kerb an adult never sees can stop a wheelchair. A robot a few centimetres tall lives at the toddler's scale.

Before the Rover drives through a real home looking for something, we want it to practise those encounters in a simulator, a program that pretends to be the robot and the house around it. Practice only helps if the simulator's physics engine (the part that works out how things move when they push on each other) can copy what really happens when a wheel meets a sock or a cable.

As of 4 December 2026, we had just held a contest between four free physics engines, MuJoCo, Drake, Genesis and Chrono, and three of them had been knocked out. However, the contest tested only a raised lip, a patch of shaggy carpet and a balance board. So we listed fifty things a real house puts in the Rover's way, and asked what kind of physics each one needs.

The fifty hurdles come down to ten physics jobs, and the contest had tested only three of them. That made the knock-outs look much less final.

## A few centimetres decide everything for a robot this size

Whether an object is trouble depends on its size against three numbers on the Rover. Its wheels are 40 mm in radius. Its belly sits a few centimetres off the floor. At the time we guessed 25 to 40 mm, and the maker's design drawings later put it at 23.4 mm under the centre and 37.6 mm at the nose and tail. And its lidar (a spinning laser that measures distance all around, in one flat slice) sits 12 cm up.

Anything lower than 12 cm is invisible to the lidar. The robot cannot see it coming, so what happens next is pure physics. That splits the household into four bands.

* Under 10 mm (tile lips, cables, a pen, paper): the wheels should roll over, unless the thing rolls, slides or wraps.
* 10 to 25 mm (thresholds, mat lips, books, toy bricks): near the limit of what a 40 mm wheel can climb. Speed, grip and which wheels are driven decide.
* 25 to 40 mm (a balled-up sock, slippers, a chair base): the belly can land on it and lift the drive wheels off the floor. The robot is "high-centred", its wheels spinning in the air.
* Over 40 mm and under 12 cm (shoes, bowls, boxes, pillows): it gets pushed, climbed or wedged against, with the lidar blind to it the whole time.

## The real Rover had already met eight of them

In late November and early December 2026 the real Rover ran its first autonomous surveys and missions in a real home, along with careful tests over rugs and mats. In those runs it met eight of the fifty hurdles, and each left a record.

* A doormat lip held the Rover when it crept forward slowly.
* On a shag rug the wheels spun and turns scrubbed (the wheels slid sideways instead of rolling).
* A carpet-to-hardwood edge pitched the real Rover's nose up 4.8 degrees. That was enough to trip the tilt guard, a safety check that stops the robot when its body tilts.
* A tile lip lifted one side of the real Rover, rolling its body 1.7 degrees.
* A balance board stalled it, wheels spinning, nose up.
* It drove up onto a pair of shoes.
* It got wedged among chair legs.
* In a wall corner with a step below the lidar it got stuck, and reversing was refused.

Those eight rank first on the list, because they are evidence. The other 42 are ranked by judgement, how common each is and how badly it would stop a robot with 40 mm wheels, and the list says so plainly. They include an extension cord that rolls under a wheel and a charger cable whose loop catches an axle. There is a water spill, and a pen that turns into a roller. There is a cat or dog lying on the floor, a robot vacuum that pushes back, and stairs going down.

## Fifty hurdles, ten kinds of physics

Sorting the fifty by what an engine must be able to do with them gave ten jobs. A hurdle can need more than one. A bath mat is cloth, a slippery patch and a soft floor all at once.

| Physics job | What it covers | Hurdles that need it |
|---|---|---:|
| Rigid steps | Hard edges 3–20 mm: climb or be held; belly strikes. | 14 of 50 |
| Soft floors and cushions | Sinking, slip and drag on pile, mats and pillows. | 10 of 50 |
| Free objects | Things that get pushed, climbed, tipped or wedged against. | 20 of 50 |
| Rollers | Round things that turn under a wheel or roll away. | 5 of 50 |
| Cloth | Socks, towels, clothes: drape, drag, wrap a wheel. | 6 of 50 |
| Cables and cords | Thin flexible lines: rolled over, dragged, caught. | 5 of 50 |
| Slippery patches | Spills, paper, plastic: grip drops suddenly. | 6 of 50 |
| Caught underneath | High-centring, overhangs, wedging between legs. | 8 of 50 |
| Drops and tips | Stairs and edges: a wheel over, a fall, a tip. | 2 of 50 |
| Moving things | Pets, feet, doors, another robot: driven bodies. | 4 of 50 |

The contest had covered the first three rows: a 12 mm lip for rigid steps, a shag patch for soft floors, and the board for free objects. It never asked an engine for cables, cloth, rollers, slippery spills, getting caught underneath, drops or moving pets. Thirty-one of the fifty hurdles need at least one of those.

The engines differ most in exactly the places nobody had looked, such as cloth, cables and many loose objects at once. We wrote down what each engine's documentation offers for each job. However, we did it from memory, so every cell is marked unverified until the scene is actually built in each engine.

## Some knock-outs rested on tests that missed what the real Rover does

We went back over each engine's exit and held it against what the real Rover had shown.

* Genesis went out partly because, when the simulated Rover pushed the balance board, the board's deck rose too little. However, a board that holds still is what the real Rover saw. It also missed a speed bar of five times faster than real time, when the real need is two.
* Chrono went out for being too slow, at 0.29 times real time. The tiny time step that made it slow came from how our own test harness drove its motors, from outside the engine's solver. The fault was ours.
* Drake went out for speed too, using its smooth but expensive contact model. We never tried its faster, simpler contact model.
* MuJoCo's first-round failure on the board looks unfair for the same reason as Genesis's.

The knock-outs may still stand. However, they rested partly on guesses, and a fairer contest should bring all four engines back.

## A fairer re-run, with its pass marks written first

We drafted that contest around one rule. An engine is out only for a defect that tuning it to real measurements cannot fix later. That means too slow for the real need, unstable, not repeatable, or unable to produce a hurdle's outcome anywhere in a plausible range of settings. Anything else is a setting to fit, and no reason for an engine to leave.

* Every engine gets its own best documented settings, and a motor model inside its own solver.
* One scene per physics job, built from the hurdles: a threshold and a tile lip; shag and a pillow; shoes, a box and the board; a pen and a ball; a sock and a towel; a charger cable and an extension cord; a spill and a sheet of paper; a chair base and the gap under a sofa; a stair down; a walking pet and a swinging door.
* Where the real Rover has evidence, the engine must reproduce it somewhere in its plausible range, such as the stall against the board with wheels spinning, the mat lip crossed at 0.3 m/s, the slip on shag, the shoes climbed, the wedge among chair legs. Everywhere else we record the outcome and judge it once the Rover meets that hurdle.
* Speed in a cluttered house, with 30 small loose objects, two cables and a piece of cloth, and the lidar running ten times a second: at least twice real time.
* Stable and repeatable in every scene: no blow-ups, runs identical to the last bit, a parked robot drifting no more than 1 mm.

The pass marks were written before a single new scene was built. The re-run became a plan of its own, ten hurdle scenes plus a flat floor, a glare room and a cluttered house. When this was written it was only proposed, and nothing had run.

Update, December 2026: the re-run started on 5 December and was stopped early on 6 December, with MuJoCo the provisional pick and Drake the runner-up. On 7 December fixes to how its scenes are judged were re-run on MuJoCo alone.

One warning came early. Built from the maker's design drawings, the simulated Rover high-centred on a rigid 6 mm edge in both MuJoCo and Drake. That was a modelled edge, separate from the doormat. Still, it sat badly with the real Rover crossing its doormat lip 7 times out of 7 at about 0.3 m/s. So no edge result, in any engine, counts as evidence until the weight on each axle is measured on the real Rover.

## What it led to

The list turned a vague worry, "houses are messy", into ten scenes with written pass marks. It also reopened a contest that had seemed settled, and raised a sharper question. Some engines were knocked out by tests that missed what the real Rover does. Were the tests themselves right? The next entry, "Did our physics tests reward what the real Rover does?", holds each pass mark up against the Rover's own logs.

The records behind these numbers are in the notebook entry, [What can stop a small robot on a house floor?](../../notebook/fifty-household-hurdles/).
