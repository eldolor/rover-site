---
title: "What can stop a small robot on a house floor?"
description: "Fifty everyday things on a house floor, sorted by the physics a simulator needs to copy them. Our physics-engine contest had tested three kinds of physics out of ten."
date: 2026-12-04
tags: [simulator, physics-engines, hazards, evaluation]
sourceArtifact: "14944a07-f047-4c49-acb9-7e3cedce7934"
---

A robot that searches a house spends its whole working life on the floor, and a house floor is never empty. There are socks, phone cables, a doormat with a raised edge, a dog's ball, a pair of shoes by the door. An adult steps over all of them without noticing. A toddler trips on the rug edge, and a kerb an adult never sees can stop a wheelchair. A robot a few centimetres tall lives at the toddler's scale.

Before the Rover drives through a real home looking for something, we want it to practise those encounters in a simulator, a program that pretends to be the robot and the house around it. Practice only helps if the simulator's physics engine (the part that works out how things move when they push on each other) can copy what really happens when a wheel meets a sock or a cable.

As of 4 December 2026, we had just held a contest between four free physics engines, MuJoCo, Drake, Genesis and Chrono, and three of them had been knocked out. However, the contest tested only a raised lip, a patch of shaggy carpet and a balance board. So we listed fifty things a real house puts in the Rover's way, and asked what kind of physics each one needs.

The fifty hurdles come down to ten physics jobs, and the contest had tested only three of them. That made the knock-outs look much less final.

## A few centimetres decide everything for a robot this size

Whether an object is trouble depends on its size against three numbers on the Rover. Its wheels are 40 mm in radius. Its belly sits a few centimetres off the floor. At the time we guessed 25 to 40 mm, and the maker's design drawings later put it at 23.4 mm under the centre and 37.6 mm at the nose and tail. And its lidar (a spinning laser that measures distance all around, in one flat slice) sits 12 cm up.

Anything lower than 12 cm is invisible to the lidar. The robot cannot see it coming, so what happens next is pure physics. That splits the household into four bands:

* **Under 10 mm** (tile lips, cables, a pen, paper): the wheels should roll over, unless the thing rolls, slides or wraps.
* **10 to 25 mm** (thresholds, mat lips, books, toy bricks): near the limit of what a 40 mm wheel can climb. Speed, grip and which wheels are driven decide.
* **25 to 40 mm** (a balled-up sock, slippers, a chair base): the belly can land on it and lift the drive wheels off the floor. The robot is "high-centred", its wheels spinning in the air.
* **Over 40 mm but under 12 cm** (shoes, bowls, boxes, pillows): it gets pushed, climbed or wedged against, with the lidar blind to it the whole time.

## The real Rover had already met eight of them

In late November and early December 2026 the real Rover ran its first autonomous surveys and missions in a real home, along with careful tests over rugs and mats. In those runs it met eight of the fifty hurdles, and each left a record:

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

## Some knock-outs rested on tests that did not match the real Rover

We went back over each engine's exit and held it against what the real Rover had shown.

* **Genesis** went out partly because, when the simulated Rover pushed the balance board, the board's deck did not rise enough. However, a board that holds still is what the real Rover saw. It also missed a speed bar of five times faster than real time, when the real need is two.
* **Chrono** went out for being too slow, at 0.29 times real time. The tiny time step that made it slow came from how our own test harness drove its motors, from outside the engine's solver. The fault was ours rather than Chrono's.
* **Drake** went out for speed too, using its smooth but expensive contact model. Its faster, simpler contact model was never tried.
* **MuJoCo's** first-round failure on the board looks unfair for the same reason as Genesis's.

None of this proves the knock-outs wrong. It does mean they rested partly on guesses, and a fairer contest should bring all four engines back.

## A fairer re-run, with its pass marks written first

We drafted that contest around one rule. An engine is out only for a defect that tuning it to real measurements cannot fix later. That means too slow for the real need, unstable, not repeatable, or unable to produce a hurdle's outcome anywhere in a plausible range of settings. Anything else is a setting to fit, and no reason for an engine to leave.

* Every engine gets its own best documented settings, and a motor model inside its own solver.
* One scene per physics job, built from the hurdles: a threshold and a tile lip; shag and a pillow; shoes, a box and the board; a pen and a ball; a sock and a towel; a charger cable and an extension cord; a spill and a sheet of paper; a chair base and the gap under a sofa; a stair down; a walking pet and a swinging door.
* Where the real Rover has evidence, the engine must reproduce it somewhere in its plausible range: the stall against the board with wheels spinning, the mat lip crossed at 0.3 m/s, the slip on shag, the shoes climbed, the wedge among chair legs. Everywhere else the outcome is recorded, not judged, until the Rover meets that hurdle.
* Speed in a cluttered house, with 30 small loose objects, two cables and a piece of cloth, and the lidar running ten times a second: at least twice real time.
* Stable and repeatable in every scene: no blow-ups, runs identical to the last bit, a parked robot drifting no more than 1 mm.

The pass marks were written before a single new scene was built. The re-run became a plan of its own, ten hurdle scenes plus a flat floor, a glare room and a cluttered house. When this was written it was only proposed, and nothing had run.

Update, December 2026: the re-run started on 5 December and was stopped early on 6 December, with MuJoCo the provisional pick and Drake the runner-up. On 7 December fixes to how its scenes are judged were re-run on MuJoCo alone.

One warning came early. Built from the maker's design drawings, the simulated Rover high-centred on a rigid 6 mm edge in both MuJoCo and Drake. That was a modelled edge, not the doormat. Still, it sat badly with the real Rover crossing its doormat lip 7 times out of 7 at about 0.3 m/s. So no edge result, in any engine, counts as evidence until the weight on each axle is measured on the real Rover.

## What it led to

The list turned a vague worry, "houses are messy", into ten scenes with written pass marks. It also reopened a contest that had seemed settled, and raised a sharper question. If some engines were knocked out by tests that did not match the real Rover, were the tests themselves right? The next entry, "Did our physics tests reward what the real Rover does?", holds each pass mark up against the Rover's own logs.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*The simulator, choosing a physics engine, part 3. Last updated 4 December 2026.*

The bake-off tested a lip, a shag patch and a board. A real house has socks, cables, pens, pets and stairs. Grouped by the physics they need, fifty hurdles come down to ten jobs an engine must do. Those ten jobs are a fairer test than the bars that knocked three engines out.

Everything here is about the simulator: which physics engine should model the Rover's contact with a house floor. The Rover's own encounters listed below are short drives during bring-up, not searches. The real Rover has not finished a search.

## Summary

- **Update, 2026-12-04: the re-run is now section 3.332.** Its ten scenes H0–H12 and the glare room G are built from these hurdles; [which hurdle became which scene](#which-hurdles-became-which-scenes-3332), each with its judged bar. Status: **proposed, nothing run**. Parts of this page that 3.332 replaced are marked "superseded by 3.332 (2026-12-04)".
- **No top-50 list existed.** Hazards have been listed before, for seeing and stopping (3.74, 3.231, `brain/hazards.py`), never for what happens on contact. This list builds on them and on what the Rover has actually met.
- **Eight of the fifty the Rover has already met**, on 11-27 to 12-02: a mat lip, shag, carpet and tile edges, the balance board, shoes, chair legs and a corner. They rank first. The other 42 are ranked by judgement (how common, and how badly they stop a 40 mm-wheeled robot), and labelled as such.
- **The bake-off covered 3 of the 10 physics jobs** (rigid steps, soft floors, free bodies). It never asked for cables, cloth, rolling objects, slippery spills, getting caught underneath, drops or moving pets, and 31 of the 50 need at least one of those.
- **That reopens the elimination.** Engines differ most on the untested jobs (cloth, cables, many objects at once). Chrono's and Genesis's exits also rest on bars shown unrealistic. A hurdle-based re-run should include all four.

## What makes a hurdle hard for this Rover

Its size against three numbers: wheels 40 mm in radius, a belly 25–40 mm off the floor (a placeholder; the bake-off and 3.247 disagree), and a lidar plane 12 cm up. *(Superseded by 3.332, 2026-12-04:* the CAD measures the belly at 23.4 mm under the centre and 37.6 mm at the nose and tail, the wheels at 80 mm across, the lidar at 120 mm.*)* A hurdle under 12 cm is invisible to the lidar; physics decides what happens next.

- **Under 10 mm** (tile lips, cables, a pen, paper): the wheels should roll over, unless it rolls, slides or wraps.
- **10–25 mm** (thresholds, mat lips, books, LEGO): near the limit of what a 40 mm wheel climbs; speed, grip and which wheels are driven decide.
- **25–40 mm** (balled socks, slippers, chair bases): the belly can land on it and lift the drive wheels: the Rover is high-centred.
- **Over 40 mm, under 12 cm** (shoes, bowls, boxes, pillows): it gets pushed, climbed or wedged against, with the lidar blind to it.

## Ten physics jobs

The count is how many of the fifty need each job; a hurdle can need more than one.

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

[The original page let a reader tap a job, or search, to filter the inventory below.]

## The fifty

Ranked: the Rover's own encounters first, then by judgement of how common each is and how badly it stops the Rover. Sizes are typical, not measured. "Seen on the Rover" marks the eight the real Rover has met.

| # | Hurdle | Size | Physics jobs | What goes wrong | Evidence |
|---:|---|---|---|---|---|
| 1 | Doormat lip | 1–2 cm, soft edge | Rigid steps, Soft floors | Held the Rover; creeps never crossed | Seen on the Rover; 3.230, 11-27 |
| 2 | Shag rug | 2–4 cm pile | Soft floors | Wheels spin; pivots scrub | Seen on the Rover; 3.263, 12-01 |
| 3 | Carpet to hardwood edge | 3–10 mm | Rigid steps, Soft floors | Tilt guard trips; nose up 4.8° | Seen on the Rover; 3.315, 12-02 |
| 4 | Tile lip / transition strip | a few mm | Rigid steps | One side lifts; roll 1.7° | Seen on the Rover; 3.315, 12-02 |
| 5 | Balance board | low, sloped edge | Free objects, Caught underneath | Stalled, wheels spinning, nose up | Seen on the Rover; 3.263, 12-01 |
| 6 | Pair of shoes | 8–12 cm | Free objects, Caught underneath | Drove up onto them | Seen on the Rover; 3.228, 11-28 |
| 7 | Chair legs | 2–4 cm legs, 40 cm apart | Caught underneath | Wedged among them | Seen on the Rover; 3.228, 11-28 |
| 8 | Wall corner with a step below the lidar | 1–3 cm step | Rigid steps, Caught underneath | Stuck, reverse refused | Seen on the Rover; 3.248 |
| 9 | Door threshold / saddle | 1–2 cm, hard edge | Rigid steps | Held below a crossing speed | 3.247 (sim bump 2 cm) |
| 10 | Extension cord | 8–10 mm round | Cables and cords, Rollers | Rolls under a wheel; dragged along | 3.74, 3.231 |
| 11 | Phone charger cable | 3–4 mm, loops | Cables and cords | Loop catches a wheel or axle | 3.74 |
| 12 | Socks | flat 5 mm, balled 3 cm | Cloth, Caught underneath | Wraps a wheel; balled one high-centres | 3.222, 3.231 |
| 13 | Slippers | 3–6 cm, soft | Free objects, Soft floors | Climbed and tipped, or pushed | 3.74, hazards.py |
| 14 | Clothes on the floor | 1–5 cm pile | Cloth, Soft floors | Drags along; wraps a wheel | judgement |
| 15 | Bath mat / towel | 5–15 mm, slides on tile | Cloth, Slippery patches, Soft floors | Slides with the Rover; bunches up | 3.74, hazards.py |
| 16 | Blanket or throw corner | 2–5 cm folds | Cloth | Caught and pulled; wheels climb folds | judgement |
| 17 | Pen, pencil, marker | 8–12 mm round | Rollers | Rolls under a wheel: sudden slip or yaw | judgement |
| 18 | Ball (pet or kid) | 4–7 cm | Rollers, Free objects | Rolls away; wedges under the bumper | judgement |
| 19 | LEGO and small toy pieces | 1–3 cm, hard | Free objects, Rigid steps | Wheel rides up a corner; pieces scatter | 3.46 |
| 20 | Toy car | 3–6 cm, wheeled | Rollers, Free objects | Shoots away, or lodges under the belly | 3.74, hazards.py |
| 21 | Cat or dog lying down | 15–30 cm, soft, moves | Moving things, Soft floors | Soft obstacle that may get up | 3.30 movers |
| 22 | People's feet | moving | Moving things | Contact with a moving body | 3.30 movers |
| 23 | Pet bowl | 4–8 cm, may hold water | Free objects, Slippery patches | Pushed and spilled; tips | 3.74, hazards.py |
| 24 | Water spill | film | Slippery patches | Grip lost under some wheels; spin and yaw | judgement |
| 25 | Paper, mail, magazine on hard floor | under 2 mm | Slippery patches | The sheet slides under the wheels | judgement |
| 26 | Plastic bag | thin, slick | Slippery patches, Cloth | Slides; catches on a wheel | judgement |
| 27 | Empty cardboard box | light, 10–40 cm | Free objects | Pushed ahead; blocks the camera | judgement |
| 28 | Laundry basket | heavy, 30 cm+ | Free objects | Too heavy to push: a wall below the lidar sometimes | judgement |
| 29 | Backpack or bag with straps | 10–30 cm + straps | Free objects, Cables and cords, Cloth | Straps snag a wheel | judgement |
| 30 | Pillow or cushion on the floor | 8–15 cm, soft | Soft floors, Free objects | Climbed partway; sinks; high-centres | judgement |
| 31 | Pet bed | raised soft rim 5–10 cm | Soft floors | Rim half climbed; sinks into the middle | judgement |
| 32 | Floor vent grille | 3–8 mm, slotted | Rigid steps | A wheel drops into a slot | judgement |
| 33 | Sofa or bed gap | 10–15 cm overhang | Caught underneath | Top plate or camera strikes; wedged under | 3.233 |
| 34 | Cabinet plinth / kick overhang | 5–10 cm recess | Caught underneath | Bumper fits under; chassis strikes | judgement |
| 35 | Office chair star base | spokes 3–6 cm, casters | Caught underneath, Free objects | High-centred on a spoke; chair rolls | judgement |
| 36 | Table pedestal base | disc 1–3 cm | Rigid steps | A wheel rides up on one side: tips | judgement |
| 37 | Floor lamp base | round plate 1–2 cm | Rigid steps, Free objects | Climbed on one side; the lamp wobbles | judgement |
| 38 | Plant pot | heavy, round | Free objects | Immovable below the lidar if a low one | 3.46 |
| 39 | Stairs down | 15–20 cm drop | Drops and tips | Falls; the front wheels drop first | 3.244, 3.249 |
| 40 | Step up into a room | 10–18 cm | Rigid steps, Drops and tips | Cannot climb; tips if attempted | 3.247 |
| 41 | Swinging door and door stop | spring stop 5–8 cm | Moving things, Free objects | The door pushes the Rover; the stop bends | judgement |
| 42 | Pet or baby gate base | bar 1–3 cm | Rigid steps | Held at the bar | judgement |
| 43 | Cord cover / cable ramp | 1–2 cm hump | Rigid steps | Climbed slowly; slides sideways | judgement |
| 44 | Robot vacuum or its dock | 8–10 cm, moves | Moving things, Free objects | Two robots push each other | judgement |
| 45 | Book on the floor | 2–4 cm, hard | Free objects, Rigid steps | Climbed or pushed; slides on hardwood | 3.46 |
| 46 | Remote, phone, keys | 1–3 cm | Free objects, Slippery patches | Slides under; scratch risk | 3.46, 3.74 |
| 47 | Cup or bottle | tips, then rolls | Free objects, Rollers | Knocked over, then rolls under a wheel | 3.46 mug |
| 48 | Yoga or exercise mat | 4–6 mm, curls | Soft floors, Rigid steps | The curled edge lifts the bumper | judgement |
| 49 | Rope toy or dog leash | 1–2 cm, flexible | Cables and cords | Wraps an axle | judgement |
| 50 | Headphones with a cord | cord + 3 cm cups | Cables and cords, Free objects | Cord catches; cups climbed | 3.74 |

## What each engine offers per job

From each engine's documentation as remembered, **not yet verified here**. "Native" means a built-in model; "bake-off" means already measured.

| Physics job (hurdles) | Bake-off covered? | MuJoCo | Drake | Genesis | Chrono |
|---|---|---|---|---|---|
| Rigid steps (14) | yes (12 mm lip) | native | native | native | native |
| Soft floors and cushions (10) | yes (shag patch) | native (soft contact) | partial (normal only, no slip) | native | partial (normal only); SCM soil terrain |
| Free objects (20) | yes (the board) | native | native | native | native |
| Rollers (5) | no | native | native | native | native |
| Cloth (6) | no | native (flex) | unverified | native (PBD) | native (FEA shells) |
| Cables and cords (5) | no | native (cable plugin) | unverified | native (PBD rope) | native (FEA beams) |
| Slippery patches (6) | no | native (per-pair friction) | native | native | native |
| Caught underneath (8) | no | native | native | native | native (vehicle) |
| Drops and tips (2) | no | native | native | native | native |
| Moving things (4) | no | native (mocap bodies) | native | native | native |

> **Unverified.** These cells are what the hurdle re-run would check first, by building each scene in each engine. Treat every cell as a claim until then.

## Were engines eliminated on unrealistic bars?

Partly, yes. Each exit, against what the realism check found:

| Engine | Knocked out by | Realistic? |
|---|---|---|
| **Genesis, round 2** | K5: the board rose under 5 mm in 5 of 10; K1 3.25× against 5; K6 2.27 ms against 2 | **Likely false.** A board that holds is what the Rover saw. The real need is 2×, not 5×. 2.27 ms is still under 5% of each second. |
| **Genesis, round 1** | K4c: the pivot shortfall flat across friction; K4a braking; K2 4.3 mm | **Partly false.** K4c's direction may not be physics. Braking came from its motor controller, which a real motor model replaces. |
| **Chrono** | K1: 0.29× real time; K4d: no slip on the patch | **Likely false on speed.** The 0.1 ms step came from our harness applying its motor law outside the solver, not from Chrono. The patch slip gap is real and needs checking. |
| **Drake** | K1: 0.56× real time with hydroelastic contact; K4d no slip; K5 9 of 10 | **Open.** Its faster point contact was never tried, because round 2 went only to the engines that met K1. |
| **MuJoCo, round 1 settings** | K5: the board barely moved; K4a off by 3.8 mm | **Likely false on K5.** Same reason as Genesis round 2. |

## Proposed: a hurdle-based re-run

*(Superseded by 3.332, 2026-12-04: the re-run became its own section, with the CAD Rover, three phases a scene and the bars [below](#which-hurdles-became-which-scenes-3332).)*

One rule for every engine: **an engine is out only for a defect that fitting cannot fix later.** That means it is too slow for the real need, unstable, not repeatable, or unable to produce a hurdle's outcome anywhere in the plausible parameter range.

1. **Fair setup.** Each engine gets its own best documented settings, as MuJoCo got in round 2, and a motor model inside its solver: a stiff velocity servo, swept over gain 1–50 and torque 0.5–2 N·m until D0 measures the real motor.
2. **One scene per physics job**, ten in all, each built from the hurdles above: a threshold and tile lip; shag and a pillow; shoes, a box and the board; a pen and a ball; a sock and a towel; a charger cable and an extension cord; a spill and a paper sheet; a chair base and a sofa gap; a stair down; a walking pet and a swinging door.
3. **Where the Rover has evidence, the engine must reproduce it** within the plausible range: the board stall with spinning wheels, crossing the mat lip at 0.3 m/s, the shag slip, the shoes climbed, the wedge in chair legs. Elsewhere the outcome is **recorded, not judged**, until the Rover meets that hurdle in D.
4. **Speed in a cluttered house:** `scaled_house` with 30 small free objects, two cables and one cloth, the D500 at 10 Hz: at least 2× real time. That is B6's real need, tested with clutter rather than an empty floor.
5. **Stable and repeatable** in every scene: no blow-up, identical to the bit, parked drift ≤ 1 mm. Contact depth is judged per scene against the smallest feature in it (under a quarter of its height), not 2 mm everywhere.
6. **Cost recorded**: hours to build each scene, and which jobs needed workarounds.

> **Before it runs:** these bars are written now, before any of the new scenes are built or measured. Section 3.329 is held by another session, so the re-run would be either an amendment there or its own section. Which one is the owner's call.
>
> *(Superseded by 3.332, 2026-12-04:* decided: its own section, 3.332, and 3.329.A is held until it picks an engine.*)*

## Which hurdles became which scenes (3.332)

The ten physics jobs became ten scenes, plus a flat floor, the glare room and a cluttered house. Hurdle numbers are this page's ranks. **J** is judged against the Rover's evidence, for some point of the plausible parameter box; **R** is recorded only, until the Rover meets it.

> **Status: proposed, nothing run.** Written 2026-12-04, waiting on the owner's acceptance. Unless a scene says otherwise each runs at 0.03, 0.1, 0.2 and 0.3 m/s, square on and at 30°, 5 seeds a point, in three phases: approach and avoid with every sensor on; forced contact, where the J bars sit; then 0.3 m of reverse at 0.1 m/s.

| Scene | Hurdles | Built as | Bar |
|---|---|---|---|
| H0 | added (no hurdle) | Flat hardwood, walls at `scaled_house`'s size | **J** hosts P's pivot pruning: an open-loop pivot reaches 50–100 % at friction 0.7, a closed-loop 90° completes; a stop is never shorter than v²/2μg. R: braking from 0.2, 0.3, 0.5 m/s. |
| H1 | 1, 3, 4, 9, 32, 36, 37, 42, 43 | Hard edges 3, 6, 12, 20 mm; a 5 mm floor slot | **J** at friction 0.7 the 12 mm edge is crossed at ≤ 0.3 m/s and holds at 0.03, each in 4 of 5 seeds (3.230). **J** a 6 mm carpet edge at 0.2 m/s pitches the nose up 3–7° (3.315: 4.81°). R: hold speed in 0.01 m/s steps, pitch, roll. |
| H2 | 2, 15, 30, 31, 48 | Shag at 5, 10, 15 mm sinkage; a 10 cm cushion | **J** on shag, one point both advances ≥ 0.5 m in 10 s at 0.1 m/s and slips ≥ 80 % against a held 4 cm block (3.263). R: slip by sinkage; the cushion. |
| H3 | 5, 6, 13, 19, 23, 27, 28, 38, 45–47 | Balance board with a 30° ramp (placeholder until D6); shoes 0.3 kg, 10 cm; a 0.2 kg box | **J** board: on carpet the Rover stalls (body < 2 cm in 5 s), slip ≥ 80 %, nose ≥ 1°, board < 5 cm (3.263). **J** overhang: the top plate goes under the board's raised edge (3.290). **J** shoes: the front climbs a shoe in 3 of 5 (3.228). |
| H4 | 17, 18, 20, 47 | A 10 mm pen at 0, 45, 90°; a 6 cm ball | R only (yaw change, slip, the ball's path); judged by H12. |
| H5 | 12, 14, 15, 16, 26 | Flat sock, balled sock 3 cm, towel on tile | **J** representable: native or approximated, driven over at 0.2 m/s for 10 seeds, no blow-up, H12's depth met. R: dragged, wrapped, high-centred. |
| H6 | 10, 11, 29, 49, 50 | A 3.5 mm cable in a loop; a 9 mm cord across | **J** representable, as H5. R: dragged, rolled under, caught. |
| H7 | 15, 23–26 | A spill (friction 0.1) under the left wheels; a paper sheet (0.2) | R only (yaw change, the sheet's travel); judged by H12. |
| H8 | 7, 8, 33–35 | Four 3 cm chair legs on a 40 cm square; a star base, 4 cm spokes; a sofa 11 cm up | **J** chair legs: a drive 20° off the gap's centre ends wedged (body < 1 cm in 3 s, wheels turning) in 3 of 5 (3.228). **J** high-centring: onto the 4 cm spoke lifts a driven wheel (load < 10 % of its share). |
| H9 | 39, 40 | An 18 cm stair edge at 0.1 m/s | **J** once the centre of mass passes the edge the Rover falls (pitch > 20°) in 5 of 5, no blow-up. |
| H10 | 21, 22, 41, 44 | A pet-sized box crossing at 0.5 m/s; a swinging door | **J** representable: kinematic bodies push the Rover with no blow-up in 10 of 10. |
| G | the glare room (3.222) | Polished hardwood under bright light | **J** E7: the engine gives rays, material tags and lights; our glare model's ten bands within 0.2 of the Rover's, judged once. |
| H11 | a cluttered house | `scaled_house` + 30 free objects, two cables, a towel | **J** E4: at least 2× real time with every sensor on. |
| H12 | every scene | Stable and repeatable | **J** no blow-up; H1 and H5 bit-identical in 10 processes; drift ≤ 1 mm; contact under a quarter of the smallest feature and ≤ 1 mm on edges. |

> **Edge results wait on D7.** The CAD Rover high-centres on a rigid 6 mm edge in MuJoCo and Drake, where the real Rover crossed a mat lip 7 of 7. H1, H3's board edge and H8 are not evidence until the per-axle loads are measured (3.331's D7, this weekend).

## Sources

Sources in the repository: 3.74 (floor hazards, `complex_house_hazards`), 3.231 and `brain/hazards.py` (hazard classes), 3.230 (mat lip), 3.247 and 3.315 (thresholds, carpet and tile edges), 3.263 (the board), 3.228 (shoes and chair legs, 11-28), 3.248 (the corner), 3.244 and 3.249 (stairs, drops), 3.46 (small things on the floor).

- Part 1: Choosing a Physics Engine
- Part 2: Bake-off Bars, Realism Check
- The scenes: `docs/plans/ros-alignment/3.332-engine-reeval.md` (branch `plan/3.332-engine-reeval`, 2026-12-04)

</details>
