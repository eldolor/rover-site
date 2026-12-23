---
title: "Motor control: Two loops turn every wheel"
description: "Our 20 Hz loop on the Jetson sends each wheel a speed. A PID controller on the Rover's motor board turns that speed into motor power. How the two fit, and what stops the wheels."
date: 2026-12-08
tldr:
  - "Two loops turn each wheel. Our loop on the Jetson sends a speed for each side 20 times a second, and a PID controller on the Rover's motor board turns that speed into motor power."
  - "The board's gains are kp 20, ki 2000 and kd 0, from Waveshare's firmware source. How often that controller really runs is still unverified, and our physics simulator does not use these gains yet."
  - "Every speed passes our safety check before it is sent. A move is measured by the wheel encoders, not the clock, and wheels that stop reporting for 0.25 s stop the motion."
  - "If our software dies, the board stops the wheels on its own after 200 ms. In a simulator sweep of killed moves, that and a longer stopping distance took the closest approach to an obstacle from 1.48 cm to 18.23 cm. Braking on the real Rover is still to be measured."
---

In December 2026 we read the speed control in the firmware of the Rover's motor board. The Rover is a Waveshare UGV Rover. We wanted our physics simulator to copy the board's speed control, and we needed its real settings to do that.

When the brain (the program that decides where to search) says "move forward 30 cm", what actually turns the wheel, and who decides when to stop?

Think of cruise control in a car. The driver picks a speed, and the cruise control works the throttle to hold it on a hill or into the wind. The driver still steers, brakes and decides where to get off.

On the Rover our software is the driver and the motor board is the cruise control.

Two loops are nested. Our loop on the Jetson, the robot's on-board computer, picks a speed for each side 20 times a second. A PID controller on the board turns each speed into motor power.

The numbers here come from the firmware source, our code, the simulator, the Jetson and the real Rover. Each is labeled. None shows how well the real Rover holds a speed on a floor.

## The firmware drops a speed it does not like

The board takes a wheel command as a short line of JSON, `{"T":1,"L":0.3,"R":0.3}`, with the left and right speeds in meters per second.

The firmware accepts each speed only between -2.0 and 2.0 m/s. Send 3.2 and it ignores the whole command and keeps the old speed running. Nothing reports the drop.

So before a command leaves, our code scales both speeds by one factor so the faster one fits inside 2.0. The ratio between the sides stays the same, and so does the turn.

## Our loop picks the speed, and the board's loop holds it

Every 50 ms our loop decides what each side should do. The speed comes from a move the brain asked for, from the phone's drive buttons, or from the navigation software.

Each speed goes through the safety layer first. It checks the move against the lidar (a spinning laser that measures distance) and the depth camera, and it can slow the move or stop it. Only what survives the check is sent to the board.

On the Jetson in October, with the whole software stack running and driving a simulated robot, none of 14,289 wheel-loop ticks ran late.

On the board, the PID controller compares the speed it was given (the setpoint) with the speed it measures, and sets the motor power (PWM, the share of the time the motor gets full voltage). This is what Waveshare's firmware, `ugv_base_ros` at commit `2e7df97`, does, read from its source.

The controller has three settings, called gains. kp acts on the speed error now, ki on the error added up over time (the integral), and kd on how fast the error changes (the derivative).

- The gains are kp 20, ki 2000 and kd 0, the same for both sides. A kd of 0 turns the derivative term off.
- The output is limited to -255 to 255, where 255 is full power.
- An output smaller than 23 either way is forced to 0 (a deadband).
- The integral is not reset when the setpoint goes to zero.
- The speed is measured from the encoder counts in each pass of the firmware's main loop, divided by that pass's time, with no filter.
- The sample time is unverified. The firmware never sets it and calls the controller once per main loop. The PID library's own default is not in the source we read.

The gains mean something only together with how often the controller recomputes. Until we read the library's source, that number is unknown.

## A move ends on the encoders, not the clock

The brain thinks in moves: "forward" is 30 cm, "left 45" is a 45 degree turn. Our first run of moves through ROS 2, the robotics software we use for navigation, was timed. Each drove at a speed for as long as 30 cm should take.

Over the network to the simulator, those moves came out anywhere from 26.7 to 31.6 cm.

So a move now closes on the wheel encoders, sensors that count how far each wheel turns (a closed loop). Every 50 ms our loop reads how far the wheels have turned, works out what is left, asks the safety layer how much of the next step it allows, and sends that speed. It stops when the encoders say the move is done.

A move can also stall against a wall, on a rug, or with a wheel the safety check held back. Two windows catch that.

- Before the first sign of motion, a move gets 1.5 s from its first command. On the real Rover on December 8, across 123 moves that started, the first encoder pulse took up to 0.90 s. A 0.6 s window timed from the first command had ended slow starts just before they moved.
- After the wheels have moved, 0.6 s without 1 mm of travel or 0.125 degrees of turn ends the move as stalled.

The 0.6 s is still a placeholder on the car. How the board behaves at very low speeds has not been measured.

## What comes back, and what happens when it stops

The board reports about every 50 ms with a status frame, `T:1001`. It carries the measured speed of each side and each wheel's travel since the board started, in whole centimeters.

A whole centimeter is coarse for turning in place. Our patch to the firmware, licensed GPL-3.0 like the firmware, adds 13 lines and removes none. It reports each wheel's travel in tenths of a millimeter, finer than one encoder tick at 0.38 mm, and the board's own clock in milliseconds.

In the simulator, against a copy of the board, turns landed within 1 degree in 120 of 120 runs with the patch and a short correction pass. Stock firmware, with no correction pass, managed 60 of 120, and 51 in a second identical run.

The patch is compiled but not yet flashed. It waits for the Rover's arrival checks.

If those frames stop, the robot stops. With no frame for 0.25 s, five reporting intervals, the robot server calls its wheels unmeasured. It zeroes any standing command and refuses any new move.

A stop is never refused.

## If our software dies, the board stops on its own

If our robot server crashes, the last line of defense is a timer on the board, the heartbeat. If no wheel command arrives within a set time, the board sets both speeds to zero.

The firmware's default is 3,000 ms. Our server sets it to 200 ms when it starts and again after every board reboot. That is four of our 50 ms loop periods.

Until November it was 1.5 s. Then a long stress test in the simulator killed the server 0.3 s into a forward move at 0.3 m/s, 34.7 cm from a wall.

The copy of the board kept driving on its last command and hit the wall. At 0.3 m/s, 1.5 s is 45 cm of travel with nothing checking it.

We measured both settings on ground truth, where the simulated robot really was. The bar was a closest approach of at least 3 cm.

| Heartbeat | Closest after the kill |
|---|---|
| 1.5 s | 1.48 cm |
| 200 ms | 18.23 cm |

The 200 ms row also includes a longer stopping distance in the safety check, changed at the same time. It is 150 killed moves, 113 of them judged. The rest had already stopped when the server was killed.

A shorter heartbeat is safe only if we send often enough. Across 30,373 sends in three simulator missions, the longest gap while moving was 76.4 ms, so the heartbeat never fired while the server lived.

The simulator's board stops the instant its setpoint drops, and a real one takes time. Real braking, and whether the real board keeps to 200 ms, are still to be measured on the Rover.

We never send two of the board's commands. `T:0` is the firmware's "emergency stop". It zeroes the setpoints once and does not hold, so the next wheel command drives again.

It also cuts the power holding every servo on the board's bus, the camera's pan-tilt included. A wheel command of zero stops the wheels without either side effect.

`T:11` sets raw motor power. It turns the board's PID off, so the wheels would run with no speed control at all. Every wheel command we send is a `T:1`.

## The navigation software drives through the same door

Under the ROS 2 setup, nav2 (the ROS 2 navigation stack) can steer instead of our own moves. Its speed commands pass through the standard ROS 2 chain and come out at our robot server as wheel speeds, 20 times a second, from a driver named "ros".

The same 50 ms loop vets them against the lidar, and they leave as the same `T:1` setpoints.

The robot server holds the cable to the board, so ROS 2 never talks to it directly ([why](../../articles/ros2-for-rover/)).

## The simulator's board is ideal, for now

The simulator has two copies of the board, and neither has its real gains yet.

The first pretends to be the board on a virtual serial port, built from the firmware's source, with the same commands, 2.0 m/s window and heartbeat. Its PID is ideal: each wheel reaches its setpoint within one 10 ms board loop, with no deadband and no motor dynamics.

The second is the motor inside the MuJoCo physics body, described in [Physics simulation: Which engine should the Rover practice in?](../../articles/physics-simulation-mujoco-for-the-rover/). It copies the firmware's structure. Each loop it measures speed from whole encoder counts, runs a PID, limits the output to 255, applies the 23 deadband and drives both wheels of a side with the same power.

Its gains are placeholders set before we read the firmware, kp 200, ki 2000 and kd 0. Its 10 ms loop is an assumption, and its integral limit is its own design.

## What it led to

Reading the source settled the gains and left one number open, the sample time. The next steps are on the Rover: flash the patch, check the 200 ms heartbeat on the real board, and measure braking on a real floor. Then the MuJoCo body gets the firmware's gains and the sample time from the library's source.

The question that comes after is how far the real Rover travels between the moment a guard fires and the moment it stands still. [Watchdogs and failsafes: What stops the robot when its own software fails?](../../articles/watchdogs-two-processes-three-failsafes/) asks it too.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Firmware: Waveshare's `ugv_base_ros` at `2e7df97`, mainType 2 (the UGV Rover: 660 encoder counts per wheel turn). Speed PID through the `PID_v2` library, `PID::Direct`, `SetOutputLimits(-255, 255)`, `THRESHOLD_PWM` 23. `SetSampleTime` is never called.
- Host commands: `T:1` (closed-loop wheel surface speeds, m/s), `T:136` (heartbeat, set to 200 ms), `T:131` (feedback on). Feedback: `T:1001` with `L`, `R`, `odl`, `odr`; our patch adds `odlt`, `odrt` (0.1 mm) and `ms`.
- Our side: a 50 ms period for both the move loop and the standing-command loop; stale feedback at 0.25 s; stall windows 1.5 s before first motion and 0.6 s after; a 7 s cap on any move.
- Kill sweep: the robot server killed mid-move on the simulator's copy of the board, judged on true position; bar 3 cm.
- Code on GitHub: the [board driver](https://github.com/eldolor/physical-ai-rover/blob/main/robot/hardware_robot.py), the [move loop](https://github.com/eldolor/physical-ai-rover/blob/main/robot/interface.py), the [simulated board](https://github.com/eldolor/physical-ai-rover/blob/main/sim/fake_esp32.py), the [MuJoCo motor](https://github.com/eldolor/physical-ai-rover/blob/main/sim/mujoco_body/motor.py) and the [firmware patch](https://github.com/eldolor/physical-ai-rover/tree/main/firmware/ugv_base_ros).

</aside>

The records behind these numbers are in the notebook entry, [Motor control: Two loops turn every wheel](../../notebook/motor-control-two-loops-turn-the-wheels/).
