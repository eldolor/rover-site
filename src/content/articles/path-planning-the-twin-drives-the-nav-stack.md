---
title: "Path planning: Letting ROS 2 drive the simulator before buying any hardware"
description: "ROS 2 has a standard socket for a robot's motors. Plug the simulator in today and the real motor board later, and everything above the socket is written once."
date: 2026-09-25
tldr:
  - "On September 25, 2026 we planned how to adopt ROS 2, the robotics industry's standard toolkit, and keep the twin, the phone page that shows the simulated robot."
  - "ROS 2 has a standard socket for a robot's motors, so the simulator plugs in first, the real motor board plugs in on hardware day, and everything above the socket is written once."
  - "The simulator knows the robot's true position, so the twin can grade the mapper with an error in meters, something a real house keeps hidden."
  - "Only the last two of the plan's ten phases needed hardware, and five physical questions, such as how the laser behaves on glass, were left for them. Nothing had been ordered yet."
---

The day before, we had fenced ROS 2 into one box and found that the fence cut through the loop that drives the wheels. ROS 2 is the robotics industry's standard toolkit. Its free parts for drawing maps and planning routes were the reason to use it at all.

So on September 25, 2026 the question was whether we could adopt those parts properly and keep the twin.

The twin is the page on a phone that shows the simulated robot. It has the map, the camera view and a D-pad to drive by hand. Everything in this project is built and proven in the simulator first. Anything that only worked on real hardware would have to wait for parts I had yet to order.

Think of a lamp and a wall socket. The lamp works the same in any house, and the wiring behind the wall can change without the lamp knowing.

The answer was yes. ROS 2 already has a standard socket where a robot's motors plug in. Plug the simulator into that socket today and the real motor board in on hardware day. Everything above the socket stays the same.

This entry is a plan, written before anything was ordered. Its few numbers describe the simulator and the plan.

## ROS 2 already has a socket for the body

ROS 2's motor framework, ros2_control, talks to a robot's body through a plug-in that fits the socket (a hardware interface). It has two jobs. It reads the state (how far each wheel has turned) and writes the commands (how fast each wheel should spin).

The socket works the same whether the hardware is real or simulated.

It was the same idea as the contract our own code already used to talk to the robot's body, under another name.

So the plan was to write two adapters that fit that socket. One talks to the simulator over the network. The other talks to the real motor board down a serial cable. Everything above them, the map, the route planner, the collision check, the ranking of who is allowed to drive, is written once.

```text
     phone (the twin)
            │
   ┌─ ROS 2 container ───┐
   │ route planning      │
   │ mapping             │
   │ who drives          │
   │ collision check     │
   │ wheel math          │
   └════ the socket ═════┘
       │             │
   simulator    motor board
   (today)      (hardware day)
```

I decided against Gazebo, the usual robot simulator for ROS. The simulator we already had would become the robot ROS 2 drives. A second simulator would be a second thing to disagree with the first.

## The simulator knows the answer, and a real house keeps it hidden

This part made the plan better than the alternative. On real hardware you can watch the robot draw a map and judge whether it looks like your house. You cannot measure how wrong it is, because nothing in the room knows where the robot really is.

The simulator does. It knows the robot's true position (the ground truth).

So the twin can draw the robot's estimated position next to its true position, plot the error, and show it collapsing at the moment the mapper recognizes a place it has seen before and corrects itself (a loop closure). Add a deliberate error to the simulated wheel counts (the odometry), and the mapper has real drift to fix. Every setting in the route planner can then be tuned against a number instead of an impression.

The table compares what each question looks like on real hardware and in the twin.

| Question | On hardware | In the twin |
|---|---|---|
| Is the map right? | Looks about right | Error in meters, every frame |
| Did the loop close? | The map stopped looking doubled | The position jumped and the error fell |
| Does the lidar survive glass? | Only here | Unanswerable: the simulated laser is perfect |

The last row is there on purpose. The simulator gives exact answers to logic questions. Physics questions wait for the hardware.

## Ten phases, and the first eight need no purchase

The plan was a ladder, and every rung had to ship something a person could see working on the phone.

First, make the simulator move like a real robot. It was a grid where the robot turned only in steps of 90 degrees, and nav2, ROS 2's route planner and driver, cannot drive that.

The simulator needed a smooth position (a continuous pose). It also had to take a speed for the left wheels and a speed for the right, the way the real board would (differential drive). That one change was what everything else waited for.

Then measure the old way of steering before replacing it. The brain (the program that picks each move) had its own steering, and it flickered left and right around a target. Measuring that first gave a baseline, so the later comparison with nav2 would be a number.

Then give ROS 2 something to read. The robot server gets three new routes. They carry the wheels, the simulated laser's 360 readings, and the true position, sim-only and named so.

On real hardware the true position must come back as "unavailable", never a plausible guess.

Then add the ROS 2 pieces one at a time, all inside one container on a laptop.

- a description of the robot's body (a URDF), with where the wheels, laser and camera sit and the camera on a joint that pans;
- the simulator adapter, plus twist_mux, a standard part that ranks drivers, set to our existing order (stop beats a person on the D-pad, who beats the brain);
- slam_toolbox, which draws the map and corrects drift, graded live against the true position;
- nav2 and collision_monitor, which slows any command that would hit something.

Our own safety code stayed. It kept guarding a person's driving and the vision-led moves.

Last before buying anything, build a fake motor board. It is a program that pretends to be the board on a virtual serial port (a pty), speaking its real message format.

That lets us write and test the real adapter before the board exists. It also lets us check a belief nobody had verified, that the board's own heartbeat stops the motors when the computer goes silent.

Only the last two phases needed hardware. Order and assemble the robot, then swap the simulator adapter for the real one and test the laser in real rooms.

On hardware day you test physics (laser returns, wheel slip, the computer's load, the serial cable). The logic, the parameters and the behavior were all settled at a desk.

## What only the hardware can tell you

The plan listed five physical questions no simulator here could answer.

- how the laser behaves on glass, mirrors and dark matte surfaces;
- vibration from the mounting;
- how busy the robot's own computer gets compared with a laptop;
- how much the real wheels slip;
- the electrical behavior of the serial cable, beyond its message format.

Each one went on the hardware-day list.

One practical bonus came with it. The usual way to see inside a ROS 2 robot is a desktop viewer called RViz, which is awkward to run from a container on a Mac. The plan did without it. The twin does that job, on a phone.

## What it led to

This plan became the route the project followed. The simulator adapter, the driver ranking, the mapper and nav2 all came to run against the simulated house. Our own safety code still holds the last check, outside the container.

By November there was enough of it to need explaining from the ground up, for someone who has never heard of ROS 2. That explainer is the next entry, [ROS 2: What is it, and why does this robot keep it in a box?](../../articles/ros2-for-rover/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The seam: `hardware_interface::SystemInterface`, with `read()` pulling state and `write()` pushing commands. One implementation talks to the simulator over HTTP, the other to the ESP32 motor board over USB JSON.
- The simulator adapter takes left and right wheel angular velocities, not a twist, so `diff_drive_controller`'s kinematics are under test with the track width and wheel radius that will ship. `joint_state_broadcaster` and a scan node republishing the simulator's 360 rays as `sensor_msgs/LaserScan` sit beside it.
- The chain as planned: nav2 to `twist_mux` (the existing driver order as priorities) to `nav2_collision_monitor` to `ros2_control`, with `slam_toolbox` in mapping mode and `robot_localization` fusing wheel odometry and IMU.
- The steering metric: median command run-length, measured on the old steering first as the baseline for nav2's DWB or MPPI controller.
- Setup: every node in one Linux container under Docker on macOS, so DDS stays inside the container; the container reaches the robot server on the host.
- Code on GitHub, as it stands today: the [simulator adapter](https://github.com/eldolor/physical-ai-rover/tree/main/service/slam/src/picar_sim_hardware), the [driver ranking](https://github.com/eldolor/physical-ai-rover/blob/main/service/slam/src/picar_bringup/config/twist_mux.yaml), where a person's driving outranks the brain, and the [fake motor board](https://github.com/eldolor/physical-ai-rover/blob/main/sim/fake_esp32.py).

</aside>

The records behind these numbers are in the notebook entry, [Path planning: Letting ROS 2 drive the simulator before buying any hardware](../../notebook/path-planning-the-twin-drives-the-nav-stack/).
