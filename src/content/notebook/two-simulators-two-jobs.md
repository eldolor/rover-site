---
title: "Why does the Rover need two simulators?"
description: "The grid simulator trains the robot's decisions; MuJoCo checks what happens where the wheels meet the floor. MuJoCo is planned to become the gym for contact skills once it is calibrated."
date: 2026-12-07
tags: [simulator, mujoco, sim-to-real, decision]
---

By December the Rover had two simulators. One is the grid simulator the search has always been tested in: a fast, simple house where a whole mission takes about a second. The other is MuJoCo, the physics engine the previous entry chose, which can show a wheel catching on a rug edge or a board rocking under the chassis.

That raises an obvious question. MuJoCo is more realistic, and in robotics it is mostly used for training. Should everything move there, and should the robot start learning in it now?

The answer, written down on December 7, 2026: neither simulator replaces the other. Each is the practice ground for a different kind of learning, and MuJoCo becomes a training ground only after it has been checked against the real Rover.

## The grid simulator is where decisions are learned

The decisions the robot learns are trained in the grid simulator: which room to explore next (a ranker trained on 5,464 houses), when to ask the cloud, and where to search first. It runs a whole mission in about a second, in any of 1,000 imported floor plans, so a change can be judged across hundreds of houses in hours.

None of those decisions depend on grip or bumps. A frontier is worth exploring, or a model's answer is worth checking, whatever the floor is made of. That is why the grid stays the place where they are learned and scored.

## MuJoCo checks what happens at the floor

MuJoCo is the contact-physics simulator now. It checks the safety and contact work: braking, rug and mat edges, a rocking balance board, chair legs a robot can get wedged between. Once its braking and slip numbers have been measured against the real Rover, they are sent back to the grid, so the fast simulator brakes and slides the way the real robot does.

## Planned: MuJoCo becomes the gym for contact skills

Once MuJoCo has been calibrated against the real Rover, the plan is for it to become the place where narrow contact skills are learned:

- crossing rug and mat edges at the right speed;
- backing out when the belly is caught;
- slowing down by clearance: the closer the obstacle, the slower;
- the balance board.

Each skill would be learned only in a situation the calibration says MuJoCo gets right, with pass marks written before training, and judged on the real Rover. A learned skill only proposes a speed or a manoeuvre; the safety code still checks every move. Driving itself, meaning path planning and the safety veto, is deliberately not learned.

## Why MuJoCo is not the gym yet

Training is what MuJoCo is mostly used for in robotics, so waiting is a choice, not an oversight. Three things stand in the way today:

- **Its physics numbers are placeholders.** Masses, grip and softness are guesses until the Rover is measured.
- **Early signs say it disagrees with the real Rover.** The model's lidar sees the balance board every time; the real Rover's never did. The model gets stuck on a 6 mm edge that the real Rover crossed 7 times out of 7. A skill trained now would learn the model's mistakes.
- **Its camera picture is not realistic**, so nothing that steers by what the camera sees can learn there.

Until calibration is done, no skill has been trained in MuJoCo, the gap between MuJoCo and the real Rover is unmeasured, and nothing from MuJoCo runs on the Rover.

Moving everything to MuJoCo was ruled out too: the 1,000-house checks would take days instead of hours, and no navigation result depends on contact.

## What it led to

The next step is calibration: running the real Rover over the same edges, floors and speeds as the MuJoCo model, after the model's predictions are written down. A learned world model, a simulator learned from the robot's own drives, waits until enough logged drives on the real Rover exist and MuJoCo has been measured against it. What each simulator is waiting on, item by item, is on the [roadmap](../../roadmap/).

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
  * backing out of a high-centre;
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
   A contact skill proposes a speed or a manoeuvre, and the safety layer
   still vets every move.
3. Its constants are `[PLACEHOLDER]`s until D. The sim-to-real gap is
   unmeasured, and the early signs disagree with the Rover:
   * the model's scan sees the balance board 15 of 15 times, the real
     scan saw nothing (3.290, 3.329.C2);
   * the engines high-centre at a 6 mm edge the Rover crossed 7 of 7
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
