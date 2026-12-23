---
title: "Sim-to-real: Why does the Rover need two simulators?"
description: "The grid simulator trains the robot's decisions; MuJoCo checks what happens where the wheels meet the floor. It becomes the gym for contact skills once it is calibrated against the real Rover."
date: 2026-12-07
tldr:
  - "On December 7, 2026 I wrote down that the Rover's two simulators keep separate jobs, with the grid simulator training decisions and MuJoCo checking what happens where the wheels meet the floor."
  - "The grid runs a whole mission in about a second, so a learned choice of where to go next could be tested on 588 unseen simulated houses, where it needed a median of 6 places against the rule's 7 for everyday objects."
  - "MuJoCo becomes the gym for contact skills, such as crossing a mat edge at the right speed, only after it is calibrated against the real Rover, whose faster moves crossed a doormat 7 times out of 7."
  - "Until then its physics numbers are guesses and its early comparisons with the real Rover disagree, so no skill has been trained in it and nothing from it runs on the Rover."
---

By December 2026 the Rover had two simulators. One is the grid simulator the search has always been tested in, a fast, simple house where a whole mission takes about a second.

The other is MuJoCo, the physics engine I chose in the previous entry, [Physics simulation: Which engine should the Rover practice in?](../../articles/physics-simulation-mujoco-for-the-rover/) It can show a wheel catching on a rug edge or a board rocking under the chassis.

MuJoCo is more realistic, and in robotics it is mostly used for training. So I had to decide whether everything should move there, and whether the robot should start learning in it now.

Think of how a driving school trains. Road rules and route choices can be drilled on a screen, a thousand intersections an hour, because a wrong turn is the same mistake on any road surface. The feel of braking on a wet road can only be learned on a test track, and the track is only worth practicing on if its surface behaves like a real road.

I wrote the answer down on December 7, 2026. Each simulator keeps its own job. The grid is the screen, where decisions are learned.

MuJoCo is the test track, and it becomes a training ground only after it has been checked against the real Rover. The search results below come from the simulators. Where I quote a record of the real Rover, it is labeled.

## The grid simulator is where decisions are learned

The robot learns its decisions in the grid simulator. It learns which part of the house to explore next, when to ask the cloud, and where to search first.

The grid runs a whole mission in about a second, in any of 1,000 imported floor plans converted into the simulator. So a change can be judged across hundreds of simulated houses in hours.

One decision shows the idea. Each time the robot reaches a place, it must pick the next one.

A hand-written rule used to make that choice. Now a small learned model does, trained on 5,464 simulated houses.

Tested on 588 simulated houses it had never seen, with the pass marks written first, it needed a median of 6 places chosen against the rule's 7 for everyday objects. It found the target about as often (within 1%). Showing a gain that small takes hundreds of searches, and that is what the grid is for.

Those decisions ignore grip and bumps. A frontier (the edge between mapped and unmapped floor) is worth exploring, or a model's answer is worth checking, whatever the floor is made of.

## MuJoCo checks what happens at the floor

The grid has no idea how high a rug is or how a wheel climbs it. A wall is a square on graph paper, and so is a doormat. MuJoCo models bodies with weight, friction and shape, so it shows what the grid misses.

MuJoCo is the contact-physics simulator now. It checks the safety and contact work, such as braking, rug and mat edges, a rocking balance board, and chair legs a robot can get wedged between.

Once its braking and slip numbers have been measured against the real Rover, they go back to the grid. Then the fast simulator brakes and slides the way the real robot does.

## Speed over an edge is a skill only physics can teach

The clearest contact skill comes from the real Rover itself. At a doormat in November, the real Rover's slow creeps, at 3 cm a second, were held at the mat 5 times out of 6, the wheels barely turning. The sixth crawled 9 cm.

Its faster forward moves (about 0.3 m a second, the escape maneuver) crossed that mat 7 times out of 7. What exactly held the slow creeps is still open. On an edge, though, speed matters.

The grid can only fake that with a rule ("a slow push here is held"). It has no wheels, lip or weight, so it cannot say how fast is fast enough for a mat lip against a thick rug. A physics simulator can, once its numbers are right.

## Planned: MuJoCo becomes the gym for contact skills

Once MuJoCo has been calibrated against the real Rover (its constants fitted to the Rover's own runs), I plan to make it the place where narrow contact skills are learned. Four are on the list.

- crossing rug and mat edges at the right speed;
- backing out when the belly is caught on something (a high-center);
- slowing down by clearance, so the closer the obstacle, the slower;
- the balance board.

Each skill would be learned only in a situation the calibration says MuJoCo gets right. Each gets pass marks written before training, and each is judged on the real Rover.

A learned skill only proposes a speed or a maneuver. The safety code still checks every move. Driving itself, meaning path planning and the safety veto, stays hand-written on purpose.

## MuJoCo waits until it matches the real Rover

Training is what MuJoCo is mostly used for in robotics, so waiting is a deliberate choice. Three things stand in the way today.

- Its physics numbers are placeholders. Masses, grip and softness are guesses until the Rover is measured.
- Early comparisons with the real Rover disagree, or are too early to count, as the cases below show.
- Its camera picture is unrealistic, so nothing that steers by what the camera sees can learn there.

The balance board was the first disagreement. When the model's board starts rocked back, the model's lidar (the spinning laser that measures distance) saw it in 15 of 15 pushes, and in 0 of 15 when the board starts level. The real Rover's lidar saw nothing ahead when it was driven into the board on December 1 and 2.

The rug edge was the second. In an early test the model's rigid 6 mm rug edge left its wheels stranded, where the real Rover had crossed a doormat lip 7 times out of 7.

In a later set of scenes, with hard edges and soft rug edges, all 540 edge crossings in the model succeeded. That proves nothing yet either, because the model's weight and balance point are still guesses until the Rover is measured. A skill trained now could learn the model's mistakes.

Until calibration is done, no skill has been trained in MuJoCo. The gap between MuJoCo and the real Rover (the sim-to-real gap) is unmeasured, and nothing from MuJoCo runs on the Rover.

## Moving everything to MuJoCo would cost days

I ruled out the other extreme too. The grid scores decisions about 10 to 100 times faster than MuJoCo.

In MuJoCo the 1,000-house checks would take days instead of hours. And no navigation result depends on contact.

## What it led to

The next step is calibration. The real Rover runs over the same edges, floors and speeds as the MuJoCo model, after the model's predictions are written down.

A learned world model (a simulator learned from the robot's own drives) waits until enough logged drives on the real Rover exist and MuJoCo has been measured against it. What each simulator is waiting on, item by item, is on the [roadmap](../../roadmap/).

The next entry goes back to the simulator and to how we judge any change to safety, in [Ground-truth testing: How do you test a robot's safety check without trusting its own eyes?](../../articles/ground-truth-testing-judge-safety/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Grid simulator: a mission in about a second, 1,000 imported houses, and the frozen references and pinned sweeps. The learned decisions train and are judged here: when to call the cloud, which frontier next (a room-feature ranker), and where to search first. None of their rewards depend on contact physics.
- MuJoCo: a real-time factor of 11.7 (simulated seconds per second of the clock); the grid scores decisions about 10x to 100x faster. Today it judges the contact work, and it will carry its braking and scrub constants into the grid once they are fitted.
- Calibration: the constants stay placeholders until they are fitted to the Rover's runs and judged on held-out runs. Each contact skill then gets its own bars, written before training.
- Driving: the motor board's own wheel loop, nav2 (the ROS navigation stack) and the safety layer keep path following and the veto. A contact skill proposes a speed or a maneuver, and the safety layer still vets every move.
- Code on GitHub: the [policy architecture](https://github.com/eldolor/physical-ai-rover/blob/main/docs/policy/ARCHITECTURE.md) and the [MuJoCo body's physical values](https://github.com/eldolor/physical-ai-rover/blob/main/sim/mujoco_body/params.yaml), each placeholder tagged.

</aside>

The records behind these numbers are in the notebook entry, [Sim-to-real: Why does the Rover need two simulators?](../../notebook/sim-to-real-two-simulators-two-jobs/)
