---
title: "Motor control: Two loops turn every wheel"
description: "Our 20 Hz loop on the Jetson sends each wheel a speed. A PID controller on the Rover's motor board turns that speed into motor power. How the two fit, and what stops the wheels."
date: 2026-12-08
tags: [hardware, safety, architecture, simulator]
short: true
---

In December 2026 we read the speed control in the firmware of the Rover's motor board. The Rover is a Waveshare UGV Rover. We wanted our physics simulator to copy that speed control.

Think of cruise control in a car. The driver picks a speed, and the cruise control works the throttle to hold it.

On the Rover our software is the driver and the motor board is the cruise control. Our loop on the Jetson, the robot's on-board computer, sends each side a speed every 50 ms. A PID controller on the board turns that speed into motor power.

The numbers here come from the firmware source, our code and the simulator. Each is labeled.

## The board holds the speed, and our side decides everything else

The firmware's gains are kp 20, ki 2000 and kd 0, read from Waveshare's source. Its output runs from -255 to 255, and anything under 23 is forced to 0. How often the controller recomputes is still unverified.

The firmware ignores a whole command if either speed is outside 2.0 m/s, and keeps the old speeds running. So our code scales both sides by one factor before sending.

Every speed passes our safety check first. A move is measured by the wheel encoders as it runs. With no report from the board for 0.25 s, the robot server refuses to move.

If the server dies, the board stops on its own after 200 ms; the firmware's default is 3,000 ms. In a simulator sweep of killed moves, that and a longer stopping distance raised the closest approach to an obstacle from 1.48 cm to 18.23 cm.

## What is still open

Braking on a real floor is unmeasured, and so is whether the real board keeps to 200 ms. The simulator's serial-port copy of the board holds its speed perfectly. The MuJoCo body copies the firmware's structure, with placeholder gains of kp 200, ki 2000 and kd 0.

The full story is in the article [Motor control: Two loops turn every wheel](../../articles/motor-control-two-loops-turn-the-wheels/). It adds the stall windows, the status frames, our firmware patch and how nav2 drives through the same check.

## What it led to

The next steps are on the Rover: flash the patch, check the heartbeat on the real board and measure braking. How far the Rover travels after a guard fires is the question in [Watchdogs and failsafes: What stops the robot when its own software fails?](../../articles/watchdogs-two-processes-three-failsafes/)

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- The source read of Waveshare's `ugv_base_ros` at `2e7df97`, recorded December 6, 2026: gains kp 20, ki 2000, kd 0; output limits -255 to 255; `THRESHOLD_PWM` 23; no integral reset at a zero setpoint; speed from encoder counts each main loop, unfiltered; sample time never set and unverified; `T:1` values outside +/-2.0 ignored.
- The motor board's engineering spec: `T:1` scaled by one factor into +/-2.0 m/s; the heartbeat `T:136` at 200 ms and the firmware default of 3000 ms; frames at most every 50 ms; 0.1 mm odometers from our patch, 0.38 mm per encoder edge; `T:0` and `T:11` never sent.
- The robot's code: a 50 ms wheel-loop period, 20 Hz; 0.25 s of stale feedback; stall windows of 1.5 s and 0.6 s.
- Plan section 3.29: 120 of 120 turns within 1 degree with the patch and a settle pass, 60 and 51 of 120 on stock firmware, in the simulator.
- Plan section 3.216: 34.7 cm, 0.3 m/s, 45 cm; closest approach 1.48 cm with the 1.5 s heartbeat and 18.23 cm with 200 ms, 150 runs, 113 judged, bar 3 cm; 30,373 sends, longest gap while moving 76.4 ms.
- Plan section 3.353: 123 moves on the real Rover on December 8, first odometer pulse up to 0.90 s.
- Plan section 3.33: 0 late wheel-loop ticks in 14,289 on the Jetson.
- The MuJoCo body's parameters: placeholder gains kp 200, ki 2000, kd 0; a 0.01 s board loop.

</details>
