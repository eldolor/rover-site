---
title: "Robot architecture: Can a small robot find the thing you ask for?"
description: "The whole project as of October 2026: a robot that searches a house for a named object, why a camera alone was not enough, and how a safety layer keeps it from hitting things."
date: 2026-10-07
tldr:
  - "The goal is a small robot that searches a house it has never seen for an object you name."
  - "Real photos showed that a camera can name a thing but cannot tell how far away it is. So the robot gained a lidar, and with it a map."
  - "A small AI on the robot watches every frame, a cloud AI is asked only at key moments, and a separate safety layer can refuse any move."
  - "As of October 7, 2026 it all worked in the simulator and the robot's computer had been tested. The robot's body was still on its way."
---

"Go find my red backpack."

You say that sentence, and a small robot drives off into a house it has never seen. It looks for a backpack it has never seen, and stops in front of it without hitting a chair leg on the way. That is the goal of the project.

Each part of that sentence is hard. The robot starts with no floor plan, so it has to explore. It has no photo of the backpack, so it has to recognize "a red backpack" from the words alone. It is also on wheels, among door frames, furniture and perhaps a cat, so a wrong guess can hit something.

The short answer, as of October 7, 2026, is a split of jobs. A camera says what a thing is and which way it lies, and a laser says how far. A small AI on board does the watching, and a large AI in the cloud is asked only when it matters. A separate safety layer can refuse any move.

All of it works in a simulator, and the robot's computer has been tested. As of early October, the robot's body was still on its way.

https://youtu.be/O32XvGMCSqU

## Real photos proved the first idea wrong

The project began with no map at all. The robot would take one photo, ask a vision model (an AI that looks at an image and answers a question about it in words) which way the backpack was, make one move, and repeat.

Before I bought any robot, we tested that idea on real photos. They were taken by a phone on a small wheeled cart at floor height, where a robot's camera would sit.

Every vision model tried could pick out a red backpack. None could reliably say how far away something was from a single photo. We measured five different wordings of the question, and all failed the same way. A flat photo lacks that information.

So the robot gained a lidar, a spinning laser that measures distance in every direction, many times a second. The camera now answers "what is it, and which way?" The lidar answers "how far?"

Once a robot can measure a room, drawing a map becomes easy. So I adopted ROS 2, a widely used toolkit for robot mapping and route planning.

## It searches the way a person scans a room

Think of how you look for your keys. You scan quickly, and look carefully only when something catches your eye. The robot works in three layers.

1. Spot. A small, fast AI on the robot checks every camera frame for anything that might be the target, at no cost per frame.
2. Measure. The lidar says how far away it is.
3. Ask. A large AI model in the cloud (Claude, on Amazon Bedrock) is consulted only at key moments. The first is the start of a search. The second is when the on-board layer first sights a likely candidate. The third is when the search has gone cold for a while. Each question costs money and a second or two.

On board, one model draws boxes around anything that might be an object. A second scores how well each box matches the words "red backpack". A box counts as a sighting when that score reaches 0.8 out of 1. A sighting must hold for two frames in a row before it triggers a cloud call, so one noisy frame costs nothing.

The table gives the on-board layer's results. "Found" counts frames where the target was visible and the on-board layer found it, with 3 false-alarm frames allowed.

| Measure | Result |
|---|---|
| Found, on 1,234 labeled frames | 82% |
| Time per frame on the robot's computer, median | 61 ms |
| Nine frames in ten took up to | 110 ms |
| Time budget per frame | 250 ms |
| Cloud calls in one test mission (simulator) | 4 in 18 steps |

## "Found" needs three witnesses, and a door frame taught us why

The robot declares "found" only when three things agree. It sees the target within 3 degrees of straight ahead. The lidar, never the camera, reads the target within 0.40 m, and both hold for two frames running. Then a vision model confirms it is the right object and rules out a look-alike. Since mid-October a small model on the robot is asked first, and the cloud only if it cannot decide.

One detail came from a failure. An early version trusted the single nearest laser beam, and declared "found" 95 cm away, against a door frame. The test written before the work caught it.

Now the robot takes the middle reading of five beams around the target. If those beams disagree by more than 10 cm, it refuses to judge, because it is probably looking at the edge of a door frame.

In the simulator, the detector was made to miss 10-20% of frames on purpose. Even so, 676 of 678 arrivals ended "found", and none was judged from more than 0.386 m away. Before this rule existed, every one of those missions ended "blocked" or ran out of steps.

## The AI only suggests, and a separate layer decides

The AI never drives the wheels. It suggests a move, and a safety layer on the robot can refuse it. A vision model can be wrong about a glass door. The worst result is then a robot that stops when it had no need to.

Four guards each catch a failure the others cannot see.

- The safety veto checks every move against the laser before a wheel turns.
- The watchdog stops the motors if commands stop arriving for one second. It catches a program that crashed and left the motors running.
- Give up when blind. If the AI fails to answer three times in a row, the search ends with the robot stopped.
- A person wins. Touch the controls on the phone and the robot obeys you, ending its own search.

Turning gets a check of its own. A rectangular robot's corners stick out further than its sides (15.1 cm against 9.9 cm), so spinning on the spot can swing a corner into furniture. A turn that would bring a corner within 1.3 cm of something is slowed or shortened. A turn away from an obstacle is left alone.

Safety is judged against the simulator's ground truth, where things really are. The sensor readings the safety layer itself uses never judge it.

| Test (simulator) | Runs | Bad outcomes |
|---|---|---|
| Approaches at awkward angles | 5,760 | 0 contacts |
| Turns with furniture inside the turning circle | 360 | 0 within 1 cm |
| A simulated person walking across the path | 2,021 | 0 contacts |

## Built in a simulator first, with a body that can be swapped

The robot's brain talks to its body through one fixed set of commands. It can move, turn, take a photo and read the laser. Anything that answers those commands can be the body.

Today that is a simulated robot or a software copy of the real robot's motor controller, and next the real robot. Switching between them is a settings change.

One of those bodies is a person. In the phone app's Guide mode, the phone's camera is the robot's eyes and an arrow shows the move. You walk where it points, which tests the idea in real rooms with no hardware.

As it drives, the robot also draws its own floor plan from the laser, using SLAM (mapping a place and working out where you are in it, at the same time). In the simulator, one wheel sensor was made 3% wrong on purpose. The position from wheel counts alone was then off by up to 99 cm. With the map correcting it, the error stayed between 1 and 4.5 cm.

On a tour of a furnished model house the robot reached 8 of 9 rooms. It missed a dining room. The route planner treats the robot as a circle, and it found a gap between chairs. The safety layer checks the robot's full rectangle, corners included, and refused that gap.

"Done" is decided by numbers written down first. The measure and the passing score are recorded before a feature is built. Then it runs hundreds of times, because one good run can hide the one attempt in ten that drives into a door frame. A missed score stays missed.

## The robot's parts, and what is still hard

The NVIDIA Jetson Orin Nano Super is a palm-sized computer with a graphics chip that runs the AI on board. On the Jetson, at its 15-watt power setting, the on-board AI takes a median of 61 ms per frame. With mapping, route planning and the AI all running together, the robot's control loop met all 14,289 of its deadlines.

The Waveshare UGV Rover is a wheeled base that turns on the spot, with a laser scanner, a depth camera and a camera that pans and tilts. As of early October it was still on its way.

A simulator is kinder than a real floor. We already know four ways.

- A laser sees one slice. It catches chair legs and misses a cable on the floor or a tabletop above.
- Rendered rooms are fake. In the simulator, sightings are supplied directly, so it says nothing about how well the AI sees.
- Maps drift in open rooms. In the simulator's furnished model house, the map slid by 0.45-0.86 m during tours of large rooms.
- Looking costs time. A cloud answer takes a second or two, and a robot moving while it waits acts on an old photo.

## What it led to

The first lesson here, that a photo can name a thing and cannot measure it, reshaped the robot around a laser and a map. Its open problems became the work that followed. The next entry, "The first version ran on a phone, with a person as the wheels", goes back to before there was any robot to drive.

Update, December 2026. The real Rover has since begun autonomous surveys of a real home. It has yet to find an object.

The records behind these numbers are in the notebook entry, [Robot architecture: Can a small robot find the thing you ask for?](../../notebook/robot-architecture-teaching-a-car-to-look/).
