---
title: "Edge AI: I am building a robot that searches the house for whatever you name. Its brain is one 8 GB board."
description: "Rover searches a home for an object you name. Its detector, language model, map and safety checks all run on one 8 GB NVIDIA Jetson. This is how they share it."
date: 2026-12-09
alsoOn: { name: "LinkedIn", url: "https://lnkd.in/p/gzDzeDGs" }
tldr:
  - "Rover searches a home for an object you name. Its detector, language model, map and safety checks all run on one 8 GB NVIDIA Jetson at 15 W."
  - "On the Jetson, spotting likely objects takes 61 ms a frame at the median. A small on-board language model gives its verdict in 0.95 s at the median, on 299 recorded frames. On the Rover camera's full-size frames, the slowest tenth take about 3 s."
  - "On my bench, off the Rover and under full load, the board peaked at 68.8 °C against its 70 °C limit."
  - "Since November 26 the real Rover has surveyed a real home on its own. It has not completed a real find yet."
---

Most of us have walked around the house looking for our keys. You check the usual places first, then glance into each room. You stop when you see them. I am teaching a small robot to do the same.

Rover is an open-source indoor robot and a personal project. You name an object in plain words, like your keys, a shoe or the TV remote, and it searches the house for it.

The body is a Waveshare UGV Rover, a small skid-steer chassis (it turns by driving its left and right wheels at different speeds). It carries a lidar (a spinning laser that measures the distance to everything around it), an OAK-D Lite depth camera and a pan-tilt camera.

The brain is one NVIDIA Jetson Orin Nano Super with 8 GB of memory, in its 15 W power mode. Perception, the map and the safety checks all run on that one board. This article walks through what runs on it.

Here it is driving itself through our home. Nobody is steering it.

https://youtu.be/8ObxvHJPgYs

The numbers below come from the Jetson, from the simulator (a software copy of a house that the robot drives in) or from the real Rover. Each one says which.

## It spots anything you can name in about a tenth of a second

You type the name. The robot works from your words, with no fixed list of objects.

A detector called YOLOE picks out likely objects in each frame. A second model, CLIP, scores each one against the words you typed. On the Jetson that takes 61 ms a frame at the median. Nine frames in ten take 110 ms or less.

## A small language model makes the final call in about a second

When the robot thinks it has found the target, a small vision-language model (an AI that looks at a picture and answers a question about it) decides whether it really is the target.

The model is Qwen2.5-VL-3B. It is compressed to 4-bit (stored in smaller numbers so it fits in memory) and built with TensorRT, NVIDIA's software for running models fast on its own chips. It uses about 4 GB of the board's memory.

On the Jetson, on 299 real frames from recorded walks, each with a known right answer, it answered in 0.95 s at the median. When it said yes, it was right 97.2% of the time. The robot asks a cloud model only when the small one cannot decide.

There is one limit. That 0.95 s is on the labeled frames. On the Rover camera's full 1280x720 picture, the slowest tenth of answers take about 3 s. The fix in progress sends the model a smaller copy of each frame.

## It learned where to look in 570 simulated houses

A small neural network decides where to look next. It learned that by reinforcement learning (trial and error with a score), in simulation, on 570 floor plans. I then tested it, also in simulation, on 1,000 others it had never seen.

## The map runs on ROS 2, and the safety stop sits outside it

Mapping and navigation run on ROS 2 Humble, the standard robotics software framework, in a container on the same board. slam_toolbox builds the map as the robot moves, and nav2 plans routes and drives them.

Safety sits outside ROS. The robot server reads the lidar directly and checks every motion command against it. nav2's own collision check runs first, but the robot server has the last word. A person pressing Stop always wins.

## Everything shares 8 GB, and the wheels keep time

The robot server, the mission brain, the language model and the ROS container share the board. Each runs as its own program, so a stuck brain cannot block the watchdog, a timer that stops the motors when no command arrives in time.

A loop drives the wheels 20 times a second. Long bench runs on the Jetson had everything loaded, the language model included. In 9 of 12 runs, between 1 and 7 cycles were late, and the longest was 150 ms late. In the runs that counted only while the wheels moved, none were late (0 of 125,762 in one). On the real Rover, over one session of supervised surveys, 1 of 12,632 was late.

I budgeted 0.5 GB of free memory. On the bench it has dipped to 358 MB with nothing stopped. If memory runs out, the language model is the first thing the system stops. The robot then asks the cloud for the verdict instead.

## On the bench it runs warm, just under its limit

These heat numbers come from the Jetson on my bench, on its own power supply, off the Rover. In these tests the board runs at 15 W with the whole stack loaded. That is the robot server, the brain running search missions in the simulator, the ROS container, the vision models and the language model. The temperature is logged once a second.

The hottest reading was 68.8 °C, on December 4, in a run that sent the language model the camera's full 1280x720 picture. The board's own limit is 70 °C, so that run had a little over one degree to spare. The longest run, nearly three hours of simulated missions on December 1, peaked at 65.1 °C.

With everything running, nine frames in ten took 148 ms or less, against 110 ms on an idle board.

I did not record the room temperature. I also did not score these runs on whether the processor kept its full speed as it warmed. On the Rover itself I have one reading, taken by hand during a real run on December 9: 52.6 °C, with no throttling. That was a single reading, not a test.

The next test is an hour of back-to-back missions on the Rover, with the processor speed watched. I also plan a 15 W stress test with the motors running on a stand.

## It remembers where it saw things, and drops a place once it looks there and finds it empty

In the simulator, the robot places each object it sees on the map using the lidar's distance. It keeps those places from one mission to the next on the same saved map.

Each remembered place has a score from 0 to 1 for how sure the robot is that the object is there. One sighting gives 0.70. A second look from a different spot lifts it above 0.8, and only then is the place worth driving to.

Objects move. A sighting more than half a meter from every earlier one, say in another room, starts a second entry with its own score. The old entry stays where it was. When I next ask for that object, the robot goes first to the most recent sighting, then by score. It tries at most three places, once each.

The old place loses its score only when the robot looks there and the object is missing. One empty look drops it to 0.70, below the 0.8 a search needs, so the next search skips it.

In 75 simulated trials where the object had moved, this cut the trips back to the stale place from 41 to 23. In those 23 the robot never got close enough to look at the old place, so that part is still open.

On the full software stack in the simulator, with eight objects remembered from earlier searches, it found all eight. The median search fell from 502 s to 134 s. On the Rover, the memory so far learns only about the object it is searching for. I have not yet moved a real object between two searches to see what the robot does.

## Where it is today

Since November 26 it has surveyed a real home on its own, mapping up to 138 m² in one run. It has not completed a real find yet. That is the next milestone.

## What comes next

- Learning from my driving. I plan to drive it from my phone and use those recordings to train its decisions.
- MuJoCo, a physics simulator, as a place to practice things like crossing rug edges at the right speed, once the simulation matches the real Rover.
- A watch list of valuables, like keys or a wallet, noted on every mission.
- Docking and recharging on its own, then missions on a schedule.
- An hour of back-to-back missions on the Rover itself, with the board's temperature and processor speed logged.

The records behind these numbers are in the notebook entry, [Edge AI: I am building a robot that searches the house for whatever you name. Its brain is one 8 GB board.](../../notebook/edge-ai-one-8-gb-board/).
