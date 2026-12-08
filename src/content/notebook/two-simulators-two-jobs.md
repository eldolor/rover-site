---
title: "Why does the Rover need two simulators?"
description: "The grid simulator trains the robot's decisions; MuJoCo checks what happens where the wheels meet the floor. MuJoCo is planned to become the gym for contact skills once it is calibrated."
date: 2026-12-07
tags: [simulator, mujoco, sim-to-real, decision]
---

By December the Rover had two simulators. One is the grid simulator the search has always been tested in: a fast, simple house where a whole mission takes about a second. The other is MuJoCo, the physics engine the previous entry chose, which can show a wheel catching on a rug edge or a board rocking under the chassis.

That raises an obvious question. MuJoCo is more realistic, and in robotics it is mostly used for training. Should everything move there, and should the robot start learning in it now?

Think of how a driving school trains. Road rules and route choices can be drilled on a screen, a thousand junctions an hour, because a wrong turn is the same mistake on any road surface. The feel of braking on a wet road can only be learned on a test track, and the track is only worth practising on if its surface behaves like a real road.

The answer, written down on December 7, 2026: neither simulator replaces the other. The grid is the screen, where decisions are learned; MuJoCo is the test track, and it becomes a training ground only after it has been checked against the real Rover. The search results below come from the simulators; the real Rover appears only where a record of it is quoted, and is labelled.

## The grid simulator is where decisions are learned

The decisions the robot learns are trained in the grid simulator: which part of the house to explore next, when to ask the cloud, and where to search first. It runs a whole mission in about a second, in any of 1,000 imported floor plans converted into the simulator, so a change can be judged across hundreds of simulated houses in hours.

One decision shows the idea. Each time the robot reaches a place, it must pick the next one. A hand-written rule used to make that choice; now a small learned model does, trained on 5,464 simulated houses. Tested on 588 simulated houses it had never seen, with the pass marks written first, it needed a median of 6 places chosen against the rule's 7 for everyday objects, and found the target about as often (within 1%). Showing a gain that small, honestly, takes hundreds of searches, which is what the grid is for.

None of those decisions depend on grip or bumps. A frontier (the edge between mapped and unmapped floor) is worth exploring, or a model's answer is worth checking, whatever the floor is made of. That is why the grid stays the place where they are learned and scored.

## MuJoCo checks what happens at the floor

The grid knows nothing about how high a rug is or how a wheel climbs it. A wall is a square on graph paper, and so is a doormat. MuJoCo models bodies with weight, friction and shape, so it can show what the grid cannot.

MuJoCo is the contact-physics simulator now. It checks the safety and contact work: braking, rug and mat edges, a rocking balance board, chair legs a robot can get wedged between. Once its braking and slip numbers have been measured against the real Rover, they are sent back to the grid, so the fast simulator brakes and slides the way the real robot does.

## Speed over an edge is a skill only physics can teach

The clearest contact skill comes from the real Rover itself. At a doormat in November, the real Rover's slow creeps, at 3 cm a second, were held at the mat 5 times out of 6, the wheels barely turning; the sixth crawled 9 cm. Its faster forward moves (about 0.3 m a second, the escape manoeuvre) crossed that mat 7 times out of 7. What exactly held the slow creeps is not yet settled, but the lesson is plain: on an edge, speed matters.

The grid can only fake that with a rule ("a slow push here is held"). It cannot say how fast is fast enough for a mat lip versus a thick rug, because it has no wheels, no lip and no weight. A physics simulator can, once its numbers are right.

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
- **Early comparisons with the real Rover do not agree, or do not count yet.** When the model's board starts rocked back, as in the photo of 2 December, the model's lidar (the spinning laser that measures distance) saw it in 15 of 15 pushes (0 of 15 when the board starts level); the real Rover's lidar saw nothing ahead when it was driven into the board on 1 and 2 December. In an early test its rigid 6 mm rug edge left the model's wheels stranded, where the real Rover had crossed a doormat lip 7 times out of 7; in a later set of scenes, with hard edges and calibrated soft rug edges, all 540 edge crossings in the model succeeded. That is not yet evidence either, because the model's weight and balance point are still guesses until the Rover is measured. A skill trained now could learn the model's mistakes.
- **Its camera picture is not realistic**, so nothing that steers by what the camera sees can learn there.

Until calibration is done, no skill has been trained in MuJoCo, the gap between MuJoCo and the real Rover is unmeasured, and nothing from MuJoCo runs on the Rover.

Moving everything to MuJoCo was ruled out too. The grid scores decisions about 10 to 100 times faster, so in MuJoCo the 1,000-house checks would take days instead of hours, and no navigation result depends on contact.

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
