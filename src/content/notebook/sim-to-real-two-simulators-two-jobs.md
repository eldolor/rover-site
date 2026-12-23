---
title: "Sim-to-real: Why does the Rover need two simulators?"
description: "The grid simulator trains the robot's decisions; MuJoCo checks what happens where the wheels meet the floor. MuJoCo is planned to become the gym for contact skills once it is calibrated."
date: 2026-12-07
tags: [simulator, mujoco, sim-to-real, decision]
short: true
---

By December 2026 the Rover had two simulators. The grid simulator is a fast, simple house where a whole mission takes about a second. MuJoCo is the physics engine the previous entry chose, which can show a wheel catching on a rug edge.

MuJoCo is more realistic, and in robotics it is mostly used for training. So I had to decide whether everything should move there.

Think of how a driving school trains. Route choices can be drilled on a screen, a thousand intersections an hour. The feel of braking on a wet road needs a test track, and the track is only worth practicing on if it behaves like a real road.

I wrote the answer down on December 7, 2026. The grid is the screen, where decisions are learned. MuJoCo is the test track, and it becomes a training ground only after it has been checked against the real Rover.

## The grid learns decisions, and MuJoCo checks the floor

The robot learns in the grid which part of the house to explore next, when to ask the cloud, and where to search first. None of those choices depend on grip or bumps. The grid runs them across 1,000 imported floor plans in hours, where MuJoCo would take days.

MuJoCo models weight, friction and shape. It checks braking, rug and mat edges and a balance board that rocks under the chassis, and it will send its braking and slip numbers back to the grid once they are measured.

Speed over an edge shows why physics matters. At a doormat in November, the real Rover's slow creeps were held at the mat 5 times out of 6. Its faster forward moves crossed it 7 times out of 7.

## MuJoCo waits until it matches the real Rover

Its physics numbers are placeholders until the Rover is measured, and the early comparisons disagree. The model's lidar (the spinning laser that measures distance) saw the balance board in 15 of 15 pushes when the board started rocked back. The real Rover's lidar saw nothing ahead when it was driven into the board on December 1 and 2.

A skill trained now could learn the model's mistakes. So no skill has been trained in MuJoCo, and nothing from it runs on the Rover.

The full story is in the article [Sim-to-real: Why does the Rover need two simulators?](../../articles/sim-to-real-two-simulators-two-jobs/). It adds the learned choice tested on 588 unseen simulated houses, the rug-edge results and the contact skills planned for MuJoCo.

## What it led to

The next step is calibration, running the real Rover over the same edges, floors and speeds as the MuJoCo model after its predictions are written down. What each simulator is waiting on is on the [roadmap](../../roadmap/). The next entry asks how to judge a change to safety, in [Ground-truth testing: How do you test a robot's safety check without trusting its own eyes?](../../articles/ground-truth-testing-judge-safety/)

<details class="notes">
<summary>Full technical notes, as recorded</summary>

### Two simulators, two jobs; MuJoCo becomes the gym for contact skills once calibrated (2026-12-07)

**Decision (2026-12-07: the user asked for this record; the grid staying
is 3.329's decision of 2026-12-04).** Neither simulator replaces the other.
* **The grid is the navigation and decision gym.** It runs a mission in
  about a second, poses 1,000 imported houses, and carries the frozen
  references and every pinned sweep. The learned decisions train and are
  judged here (`docs/policy/ARCHITECTURE.md`): when to call the cloud,
  which frontier next (the room-feature ranker, 3.125), where to search
  first. None of their rewards depend on contact physics.
* **MuJoCo is the contact simulator now, and the contact-skill gym after
  calibration.** Today it judges the contact sections (3.329.F) and sends
  braking and scrub constants back to the grid (3.329.E5). Once 3.329.E
  has fitted it to the Rover's runs (D) and judged it on held-out runs, it
  becomes where narrow contact skills are learned:
  * crossing rug and mat edges at the right speed;
  * backing out of a high-center;
  * speed by clearance (3.236.C);
  * the balance board.
  Each is learned only in a condition E trusts. Each gets its own section
  with bars written before training, and is judged on the Rover.

**Why MuJoCo is not the gym yet,** though training is its main use in
robotics:
1. What this project learns today is decisions, and the grid scores them
   about 10x to 100x faster than MuJoCo (real-time factor 11.7, 3.329.B-2).
2. The driving is deliberately not learned. The board's wheel loop, nav2
   and `robot/safety.py` keep path following and the veto (3.65; rule 4).
   A contact skill proposes a speed or a maneuver, and the safety layer
   still vets every move.
3. Its constants are `[PLACEHOLDER]`s until D. The sim-to-real gap is
   unmeasured, and the early signs disagree with the Rover:
   * the model's scan sees the balance board 15 of 15 times, the real
     scan saw nothing (3.290, 3.329.C2);
   * the engines high-center at a 6 mm edge the Rover crossed 7 of 7
     times (3.230).
   A policy trained now would learn the model's errors.
4. Its camera is the grid's picture (3.246 closed realism), so no policy
   that acts on what the camera sees trains there.

**Why not 100% MuJoCo.**
* The 1,000-house sweeps would cost days in place of hours.
* The frozen references would have to be re-derived.
* No navigation result the project has depends on contact. Where contact
  does matter, E5 carries MuJoCo's fitted constants into the grid.

**A learned world model** stays deferred: it needs far more Rover logs
than exist (3.329's alternatives). It is revisited when logged drives
accumulate (3.335's demonstrations, D's frame logs) and after E has
measured MuJoCo against the Rover.

</details>
