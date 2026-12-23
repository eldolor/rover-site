---
title: "ROS 2: What is it, and why does this robot keep it in a box?"
description: "ROS 2 explained from nothing: maps, drift and route planning. And why this robot keeps ROS 2 in one container, with its judgment and safety outside."
date: 2026-11-05
tldr:
  - "ROS 2 is the plumbing most robots use to pass messages between their programs, and this robot uses two of its free parts, one that draws a map as the robot drives and one that plans and drives routes."
  - "In the simulator, a wheel counter that over-read by 3% left the robot's own estimate of where it was up to 99 cm off after one lap of the house, while the mapper stayed within 5 cm."
  - "All of ROS 2 runs in one sealed container reached through one small web door, and the robot's judgment and safety checks stay outside it, so they keep working if ROS 2 hangs."
  - "Every search and mapping result here comes from the simulator, in November 2026, before the real Rover had run a search, and glass, mirrors, tire slip and camera-based mapping still wait for the real car."
---

In November 2026 the robot could search a simulated house, and it leaned on two big parts we did not write. One draws a map of the house as the robot drives. The other plans and drives routes across that map.

Both come from ROS 2, the Robot Operating System. This article explains what ROS 2 is from the ground up, and why I fenced it in.

A robot is made of a dozen small programs that pass information to each other many times a second. One reads the laser, one turns the wheels, one draws a map, one plans a route, one checks that nothing is about to be hit. Something has to carry all those messages, in formats every program agrees on.

For most robots that something is ROS 2. Despite the name, it is plumbing between robot programs, plus a large library of free, well-tested parts that already plug into it. Writing the mapper or the route planner from scratch would take a small team years.

So we use ROS 2. However, we keep it in one sealed box, reached through one small door, and we keep the robot's judgment and its safety outside the box.

The search and mapping results here come from the simulator. The real Rover had not yet run a search when this was written.

https://youtu.be/GIWQQt88NGE

## ROS 2 is a group chat for robot programs

First, what ROS 2 does. Picture the robot as a small company where each employee has one job. ROS 2 works like the company's chat app.

- Each program is a node, an employee.
- Nodes post to named topics, the channels. The laser posts its readings to a channel called /scan ten times a second, and anyone who needs them subscribes. The poster has no idea who is listening.
- Every channel has a fixed message format, so a laser reading looks the same whoever wrote the program.

That shared format is why ROS 2 was adopted. The free mapper (slam_toolbox) and the free route planner (nav2) plug together because they speak it.

## A robot never knows exactly where it is

The mapper exists because of drift. The cheapest way to track position is to count wheel turns. Both sides turned ten times, each wheel is 25 cm round, so the robot moved 2.5 m.

This is odometry. It is instant and smooth. However, small errors add up and stay.

In the simulator we made one wheel counter over-read by 3%. After a single lap of the house, odometry was up to 99 cm and 54 degrees off.

The fix is SLAM, which stands for simultaneous localization and mapping. It draws a map and works out where the robot is on it (its pose), both at once, from the laser. It is like walking a dark house with a flashlight and recognizing a corner you passed earlier.

Each new laser scan is slid and turned until its walls line up with the map so far (scan matching). When the robot comes back to a place it has been, the mapper notices and spreads the built-up error around the whole loop, so the map snaps straight (loop closure). In the simulator, on the same lap where odometry ended 99 cm off, SLAM stayed within 5 cm.

With a map and a position, nav2 can plan. It first grows every wall and chair by half the robot's width, so it can treat the robot as a dot (inflation).

That is why narrow doors matter. Grow both sides of a tight doorway, and it closes on the planner's map.

## The fence: ROS 2 lives in one box with one small door

Those parts are worth having, and I still keep them at arm's length. All the ROS 2 programs run together in one container (a Docker container), a sealed software package that can be started, stopped or replaced as a unit. Its only door is a small web server we call the bridge.

The phone app, the brain (the program that decides where to search) and the robot server (the program that owns the wheels and the safety checks) send the bridge ordinary web requests. An automated test fails the build if any code outside the box tries to use ROS 2 directly.

```text
 Phone         Brain
   │             │
   └──────┬──────┘
          ▼  plain web requests
   Robot server ◄───────────┐
   safety, who drives,      │
   watchdog                 │ wheel
     │      │               │ speeds
     │      └──► ROS 2 container
     ▼           maps, routes,
   Body          wheel math
 (simulator
  or motors)
```

The main reason is change. The ROS 2 side is where this robot will change most, with new packages and newer releases, and perhaps NVIDIA's GPU-accelerated parts if they earn a place. Behind a fence it can be upgraded or replaced and the rest stays untouched, because the rest only sees the bridge's fixed routes.

The simulator also runs without it. So the phone app works on a laptop, and the rest of the code is tested in minutes without ROS 2.

The fence has costs, and we pay them on purpose. Some facts must exist on both sides, such as the wheel size, the robot's outline and the driver rankings, so a test checks that every such pair agrees.

The bridge has a fixed list of routes and no "send anything anywhere" back door, so it cannot grow into a second copy of ROS 2. Speed costs almost nothing. A web request across the fence takes a few milliseconds, far inside the 50 ms (one twentieth of a second) that a twenty-times-a-second control loop allows.

## Plumbing goes in, and judgment and safety stay out

The fence needs a rule for what goes in the box, and the rule is short. Solved problems, where ROS 2's parts beat anything a small team would write, go in. Decisions and safety stay out.

| Piece | Inside ROS 2? |
|---|---|
| Wheel math, mapping, route planning | Yes |
| Object recognition | No, for now |
| Deciding where to search, asking an AI model | No |
| Safety checks, watchdog, who is driving | No, never |

Safety stays out because a safety check is only useful if it works when everything else has failed. If ROS 2 hangs, a check inside it hangs too.

The motor board's cable stays out too. The usual ROS 2 arrangement hands it to a ROS plug-in (through ros2_control). Here it belongs to the robot server, and ROS 2 sends its wheel speeds there like any other driver.

Think of the motor board as a building's locked mechanical room and the safety check as the one engineer who holds its key. ROS 2 asks the engineer to go in, like everyone else, instead of holding a key of its own. If ROS 2 fails, a person can still drive the robot by hand.

The brain stays out because ROS 2 has nothing for it. ROS 2 lacks a standard part for "decide where to search next and ask an AI model." The brain makes a few decisions a second and often waits seconds for the cloud, so ROS 2's fast messaging is no help.

ROS 2 even ships a ready-made explorer (explore_lite). However, it maps the whole house and stops only when it runs out of places. Finding the backpack means nothing to it.

So in a search the brain decides where to go, and ROS 2 works out how to get there. The brain picks the next unexplored edge from the map (a frontier), and nav2 drives that leg.

## Two safety checks in a row, and silence means stop

ROS 2 brakes too, and the robot server checks after it. Every speed ROS 2 sends to the wheels passes two separate checks.

First, ROS 2's own collision monitor slides the robot's outline along the commanded motion and slows anything that would touch something within one second. Then the robot server refuses to move forward or back with anything inside 20 cm. Each check can only slow or stop a command, so the stricter one always wins.

Testing taught us one lesson that applies to both. A safety check must leave the way out open. An early version blocked every motion near a wall, including turning away from it, and the robot froze beside a door frame.

Silence is treated as danger at every layer, so a crashed program can never leave the motors running. The times below are the settings.

| Layer | Stops the wheels after |
|---|---:|
| ROS 2's driver ranking and wheel control, when commands stop | 0.5 s |
| Robot server, when the motor board stops reporting | 0.25 s |
| Robot server's watchdog, when no command arrives | 1 s |
| Motor board's own heartbeat | 1.5 s |

Update, December 2026. The motor board's heartbeat, 1.5 s in the table, has since been shortened to 0.2 s.

If ROS 2 stops answering altogether, only a person may drive until it returns.

## What the simulator proved, and what waits for the car

All of this was built and checked in the simulator first. The simulator knows exactly where the robot is, so every estimate can be graded. That is how we found the hardest problem so far.

In a furnished test house in the simulator, the map bent 2.5 to 6 degrees in the open rooms. There, chair legs show up as rows of dots, and few long walls give the mapper something to match.

The cause was one setting. The mapper blurred every scan point by 10 cm before matching. Cutting it to 3 cm made two tours of the house agree within 4.2 cm.

Four hand-drawn houses were also too few. How 1,000 imported floor plans exposed what they missed is told in [A thousand practice houses](../reinforcement-learning-a-thousand-houses/).

The simulator cannot judge physics and optics. That covers the laser on glass, mirrors and dark surfaces, tires scrubbing sideways on real floors, and camera-based mapping, since the simulated walls have no texture. Those wait for the real car.

## What it led to

With ROS 2 in its box, the robot could map a house and drive a route to any spot the brain chose. That left the brain's own question.

When the camera sees something, which way should the robot turn? When it sees nothing, where should it look? The next entry, [Path planning: Can a vision model tell the robot which way to turn?](../../articles/path-planning-rover-steering-comparison/), put that question to the vision models.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Stack: ROS 2 Humble on Ubuntu 22.04, the release that matches the Jetson's JetPack 6, with Cyclone DDS in place of the default Fast DDS. About 13 ROS processes run in the one container.
- Mapping: slam_toolbox maps and localizes, and reloads its saved map in localization mode at the next start. The bent-map fix cut <code>correlation_<wbr>search_<wbr>space_<wbr>smear_<wbr>deviation</code> from 10 cm to 3 cm; stamping each scan at capture also cut its timing error from 21 to 7 ms.
- Navigation: nav2 with the NavFn planner and the Regulated Pure Pursuit controller at 20 Hz, on global and local costmaps with an inflation layer.
- Drive chain: twist_mux (a person ranks 100, the brain and nav2 50), then collision_monitor (time to contact, 1 s), then diff_drive_controller (wheel radius 0.040 m, track 0.172 m). Our own ros2_control plug-in posts the wheel speeds over HTTP to the robot server, which vets them again.
- Code on GitHub: the [ROS 2 container's README](https://github.com/eldolor/physical-ai-rover/blob/main/service/slam/README.md), the [mapper's settings](https://github.com/eldolor/physical-ai-rover/blob/main/service/slam/src/picar_bringup/config/slam.yaml) and the [test that keeps ROS 2 in its box](https://github.com/eldolor/physical-ai-rover/blob/main/tests/test_ros_containment.py).

</aside>

The records behind these numbers are in the notebook entry, [ROS 2: What is it, and why does this robot keep it in a box?](../../notebook/ros2-for-rover/).
