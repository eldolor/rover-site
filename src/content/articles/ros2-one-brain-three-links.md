---
title: "ROS 2: Three cables and a fence, how the robot's parts were meant to talk"
description: "Before anything was bought, every sensor was drawn reaching the computer over three cables, and ROS 2 was fenced into one box. The fence cut through the loop that drives the wheels."
date: 2026-09-24
tldr:
  - "On September 24, 2026, before any part was ordered, I drew every sensor reaching the robot's computer over three cables, and fenced ROS 2, the standard robotics toolkit, into one box with three simple requests."
  - "An automated test guards the fence, and we wrote it before any ROS code existed, because fences wear away one reasonable shortcut at a time."
  - "Reading the map over the fence was cheap. The route-planner's speed commands, ten to twenty times a second, had no way across, and the drawing flagged that as the decision most worth re-opening."
  - "A web request across the fence costs an estimated 1–3 ms against a reaction budget of 250–300 ms, so the note argued the choice on who owns the control loop. These figures are design estimates and the project's own, with nothing measured on hardware."
---

A robot that finds things in a house needs its parts to talk to each other. The camera has to show the brain what is in front of it. The laser that measures distance has to report walls and chair legs, and the wheels have to say how far they turned.

On September 24, 2026, before I had ordered a single part, I drew how all of that would reach the robot's computer. I also drew how the software on it would be divided up.

Two questions shaped the drawing. One was how many cables the computer needs. The other was where ROS 2 fits.

ROS 2 is the robotics industry's standard toolkit. It gives you free, well-tested programs for drawing maps and planning routes, which I wanted to reuse instead of writing.

Think of a restaurant kitchen with a pass, the counter where orders go in and plates come out. Waiters hand orders across and never walk into the kitchen.

That works well for orders. It works badly for a job that needs a quick back-and-forth across the counter, many times a second.

On paper, three cables carry everything, and ROS 2 sits in one sealed box that the rest of the robot can only ask three simple questions. The box has a fence, the rule that only those three requests may cross. The drawing showed that fence cutting through the loop that steers the wheels, and it flagged that as the decision most worth re-opening.

Every figure here comes from that design note, written before any hardware arrived, except one December update checked in the simulator. Some are the project's own figures and some are design estimates. I say which as they come.

## Every sensor reaches the computer over three cables

The computer is an NVIDIA Jetson, a credit-card-sized board with a graphics chip for running AI models. In this first drawing it had three connections.

A ribbon cable went straight to the camera. A USB hub carried the other two, one to the lidar (a spinning laser that measures the distance to everything around it) and one to the motor board.

The motor board does most of the low-level work. It carries an ESP32, a small, cheap microcontroller (a whole computer on one chip).

The ESP32 runs the motors, counts wheel turns (quadrature counting), reads a motion sensor and the battery, and moves the servo that pans the camera. Everything it knows comes back to the Jetson as a single stream of short text messages (newline-delimited JSON).

From the Jetson, then, the links run like this.

* Ribbon cable to the camera.
* USB hub, first link, to the lidar.
* USB hub, second link, to the motor board, which looks after the motors, wheel counters, motion sensor, battery and the camera's pan servo.

That is three device drivers, with nothing to referee between them. The specific lidar and camera in this drawing were the plan at the time.

Later entries in this chapter describe the robot with a different lidar and a depth camera. The shape stayed the same.

## ROS 2 is fenced into one box, and a test guards the fence

Most robots make ROS 2 the backbone, so that every program speaks it. In ours, ROS 2 runs as one service in a container (a sealed software package that can be started, stopped or replaced as a unit).

The rest of the robot reaches it with three plain web requests. They are "Where am I?", "What does the map look like?" and "Go to this spot."

Everything outside that box has to go through those requests. Only plain numbers, angles in degrees and a simple grid of free, occupied and unknown squares (a tri-state occupancy grid) cross the fence. ROS 2's own formats stay inside.

The design note explains this with a warning about how fences fail. They wear away, one reasonable shortcut at a time.

Someone adds a ROS lookup here because converting was awkward, and a ROS message there because it already had the right shape. Each step looks sensible, and by the end the wall is gone.

So the rule became an automated test that scans the source code and fails on the offending line. We wrote it before any ROS code existed.

The rest of the robot is the part worth protecting. That is the brain that decides where to search, and the two simple contracts it uses to talk to the robot's body and to the world. The fence keeps them independent of whatever sits behind it.

## Reading a map over the fence is cheap, and driving through it is costly

Two of the three requests were clearly fine. A map of a house is roughly a hundred thousand squares and changes slowly, so the rest of the robot can ask for it now and then. The robot's position is small enough to ask for freely.

The third, "go to this spot", starts a control loop. ROS 2's route-planner, nav2, wants laser scans and wheel counts coming in, and speed commands going out, ten to twenty times a second.

With the fence in place, every one of those commands has to cross a web request and then a serial cable before it reaches a motor. This is the kitchen pass again, asked to carry a conversation instead of an order.

The drawing set out three options.

* Give the fence a fast lane for driving, which is exactly the first crack it warned about.
* Let the route-planner run in a weakened form.
* Move the motor board's cable inside the box, which only moves the fence.

The cleanest idea was a read-only fence. The rest of the robot reads the map and position from ROS 2, and planning stays on our side, next to the safety code.

The note advised arguing the choice on who owns the control loop. Speed was the wrong argument.

## Faster messaging would have changed little

ROS 2's own messaging, called DDS, is much faster than a web request. That is true, and it matters little here. The note lined up every hop a command takes against the time a scan takes.

In the table below, each row is one hop on the way from a decision to a motor, with its rough cost.

| Hop | Rough time |
|---|---:|
| ROS 2 messaging, same computer | ≈0.3 ms |
| One web request across the fence | 1–3 ms |
| Serial cable to the motor board | 5–15 ms |
| One full lidar sweep | 100 ms |

The fence adds a few milliseconds. The cable that cannot be removed costs more, and the lidar sweep costs far more. Against a reaction budget of 250–300 ms, a 1–3 ms web request is about one percent or less.

The figures for messaging and web requests were design estimates, unmeasured on this hardware. The serial and lidar figures were the project's own.

The real problems were three other things.

* ROS 2 pushes messages out as they happen (publish/subscribe), while a web request has to ask (request/response). A twenty-times-a-second controller over the web means asking constantly, mostly for nothing.
* The fence had no route for speed commands at all, only for destinations.
* Nothing beyond it spoke ROS 2 anyway. Delete the fence and the command still leaves as a text message down a serial cable.

## Everyone builds a fence, and ours sat one step lower

Commercial delivery and warehouse robots share two habits. They split the work between a Linux computer for maps and planning and a separate microcontroller for motor loops and the safety interlocks that must fire even when Linux is busy.

And they never trust a safety function to ROS 2, which is not certified for it. The emergency stop is separate hardware in every commercial machine.

Where they differ from us is the fence. A typical company lets ROS 2 own everything from the route down to the motor controller. It puts its fence at the cloud, where nobody exposes ROS 2 to the internet.

Our fence guarded the brain instead, one step lower, which left the route-planner's speed commands with nowhere to go.

Those companies escape our problem, because their code is the ROS 2 stack. Ours sits outside it.

That pointed to a middle path (a hybrid) instead of a reversal. Let ROS 2 own the map and route layer completely, all the way down to wheel speeds, and keep the fence read-only for the brain above it.

## Open items, and one half answered since

The note ended with open items.

* The motor board needed its own dead-man's switch, so the wheels stop if the link to the Jetson dies.
* The parts list lacked a physical emergency stop button.
* Whether a silent computer really stops the motors was marked unverified.
* Some low-level setup of the motor board was still to do.

In a December 2026 update, the board stops the wheels within 200 milliseconds of silence from the computer. The board's earlier setting was 1.5 seconds, until late November 2026. A watchdog in the robot's server software also stops the motors when commands stop arriving.

The 200 ms stop has been checked in the simulator, whose copy of the board runs the board's own program. Confirming it on the real board is still to do, so that question is half answered.

## What it led to

I took the middle path seriously the very next day. A revised plan moved the speed commands, the driver-ranking and a ROS 2 collision check inside the box. Our own safety code stayed outside it.

The plan also found a way to build all of it before buying anything, by letting ROS 2 drive the simulator. That plan is told in [Path planning: Letting ROS 2 drive the simulator before buying any hardware](../../articles/path-planning-the-twin-drives-the-nav-stack/).

The fence also left a question on our side of it, about what stops the wheels when the robot's own software fails. The next entry takes that up, in [Watchdogs and failsafes: What stops the robot when its own software fails?](../../articles/watchdogs-two-processes-three-failsafes/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The parts as drawn on September 24, 2026: a Jetson Orin Nano Super (Ubuntu 22.04, 8 GB shared memory), an IMX219 camera on CSI CAM0, an RPLidar C1 at 460800 baud with a 10 Hz scan, and a General Driver board (ESP32-WROOM-32) at 115200 baud. The ESP32 runs a velocity PID at 20-50 Hz and drives an ST3215 pan servo; the motors count 1760 per revolution.
- The fence: ROS 2 runs in one container under `service/slam/` (`sllidar_ros2`, `slam_toolbox`, nav2), exposing `GET /pose`, `GET /map` and `POST /goto`. No TF frames, quaternions, covariance or message types cross it.
- The guard is a source scan: nothing outside `service/slam/` may import `rclpy`. It fails on the line someone writes, not on the machine that happens to have ROS.
- Transport: Fast DDS is the default on Humble, Cyclone DDS the common swap. The DDS and HTTP latencies are order-of-magnitude approximations; the serial and lidar figures come from the project's reaction-path table.
- The middle path: ROS 2 owns the metric layer, including `cmd_vel` through `ros2_control`; the fence stays read-only for the layer above.
- Code on GitHub: the [containment test](https://github.com/eldolor/physical-ai-rover/blob/main/tests/test_ros_containment.py) and the [world contract](https://github.com/eldolor/physical-ai-rover/blob/main/world/interface.py).

</aside>

The records behind these numbers are in the notebook entry, [ROS 2: Three cables and a fence, how the robot's parts were meant to talk](../../notebook/ros2-one-brain-three-links/).
