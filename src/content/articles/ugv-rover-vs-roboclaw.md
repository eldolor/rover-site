---
title: "Could we build an equal body ourselves?"
description: "A home-built rover on a RoboClaw motor controller matches the Waveshare UGV Rover on drive and wheel sensing on paper, but its key part could not be bought and the wiring and software would be ours."
date: 2026-12-04
tldr:
  - "In December 2026 I worked out a self-built robot body around a RoboClaw 2x7A motor controller from makers' pages and stores, to test our choice of the Waveshare UGV Rover, and built nothing."
  - "On paper it matches the kit on drive and wheel sensing, because both steer by skid steer and both read two of their four wheel encoders, one per side."
  - "However, the RoboClaw was sold out or on backorder at four of the five US stores I checked on December 4, 2026, and the fifth showed no stock figure."
  - "The power wiring and the software the kit provides would be ours to build, so the Waveshare UGV Rover stays the body that carries the Jetson."
---

In December 2026 the Waveshare UGV Rover was our choice of body for the robot. Two comparisons had already tested it against other complete kits.

The last way to test that choice was to drop the idea of a kit. Instead of buying the Waveshare UGV Rover, could we buy a bare chassis, a motor controller and the sensors separately, and put together a body that does the same job? The body carries the robot's computer and sensors through every room it searches.

Think of a flat-pack wardrobe against a wardrobe built from planks. The flat-pack one arrives with the panels, hinges and screws chosen for you, and a sheet that says how they fit. Building your own lets you choose every piece, but every hinge is then yours to fit.

A self-built robot is the same trade. You get more choice, and more work, and each part has to be found in stock.

I worked out one such build from sellers' pages, around a RoboClaw 2x7A motor controller. On paper it matches the Waveshare kit on how it drives and how it senses its wheels.

However, its key part, the RoboClaw itself, was sold out or on backorder at four of the five US stores I checked, and the fifth showed no stock figure. The chassis maker keeps back numbers I would need before ordering. The power wiring and software the kit provides would be ours to do.

Everything here comes from makers' pages and stores, read on December 4, 2026. I built no robot for it.

## A motor controller is the heart of a home-built robot

A motor controller sits between the computer and the motors. The computer says "left side forward at this speed". The controller turns that into power for the motors.

It also reads the wheel encoders (sensors that tick as each wheel turns) to report back how far the wheels have moved. That report, called odometry, is how the robot keeps track of where it has been.

The RoboClaw 2x7A is a long-standing controller of this kind. It plugs into the computer by USB (as a virtual serial port), uses a documented message format (a packet protocol), and runs its own PID speed control, a feedback loop that keeps each motor at the speed it was asked for. By its maker's specification it accepts 6 to 34 volts.

## A self-built body needs six kinds of part

Around the controller, the build needs everything a kit would otherwise bring in one box.

* A chassis. Yahboom's aluminum four-wheel-drive frame with four 520 encoder motors, in stock at Yahboom's store when I looked.
* A motion sensor. A WitMotion nine-axis IMU, which feels turns and tilts, plus a USB adapter to connect it.
* A battery. A 3S pack (three lithium cells in a row) and a charger, with the Jetson, the robot's brain, running straight from it.
* Servos for the camera. The same ST3215 servos the Waveshare kit uses, one for a pan or two for a pan-tilt (a two-motor mount that lets the camera look left, right, up and down), plus an adapter to drive them over USB and a bracket.
* Parts already owned. The project's RPLidar C1 lidar (a spinning laser that measures distance) and an IMX219 camera.
* Optionally, a depth camera. An OAK-D Lite, which also measures how far away each thing is.

Each of these is a separate order from a separate seller, and each has to fit and work with the others.

## On paper, it drives and senses like the kit

On the two things that matter most for knowing where the robot is, the build is the kit's equal.

Both steer by skid steer. Four driven wheels, the two sides at different speeds, turn the robot in place like a tank.

Both have four encoder motors, and in both only two are read, one per side. The Waveshare kit's encoders count 660 pulses per wheel turn, by its maker's specification. Yahboom leaves the resolution of its motors' encoders unpublished, so that comparison stops at "same layout".

The table sets the two side by side, from the makers' pages.

| | Waveshare kit | Self-built |
|---|---|---|
| Steering | Skid steer, 6 wheels, 4 driven | Skid steer, 4 wheels |
| Encoders read | 2 of 4 | 2 of 4 |
| Pulses per turn | 660 | Not published |
| Controller | ESP32 board | RoboClaw 2x7A |
| ROS 2 driver | Maker's own | Community only |
| Motion sensor | Built in | Added |
| Jetson power | Through a UPS | Straight from battery |
| Deck size | Plate supplied | Not published |

The build has two real advantages. The RoboClaw is a long-standing controller, with its documented protocol and onboard PID.

The Jetson would also run straight from the battery. The kit puts a UPS in between (its power module that keeps the robot running while it charges), with its own current limit.

## The key part was out of stock

Then I checked whether the parts could be bought.

The RoboClaw 2x7A was out of stock, with backorder, at Pololu, and sold out at goBILDA, ServoCity and RobotShop, as read on December 4, 2026. A fifth store, SuperDroid Robots, listed it with no stock figure.

Without the controller there is no build. Swapping in a different controller would mean starting the comparison again.

The optional depth camera had a smaller warning sign. SparkFun has retired the OAK-D Lite, though its maker, Luxonis, still sells it.

The chassis has gaps of its own. Yahboom's sales page leaves out the motor voltage, the encoder resolution and the deck size. Each would need checking before ordering.

The deck size matters most. It decides whether the Jetson and the lidar fit on top with a clear view all around.

## The kit does work we would otherwise do ourselves

Buying the parts is the first half. Making them into one robot is the second, and here the kit does a lot of quiet work.

* Power. In a home-built robot we supply the fuse, the switch and the split of power between motors and computer. Charging while running needs a module of its own.
* Software. The RoboClaw has community drivers only, and no official ROS 2 driver. ROS 2 is the common software framework for robot mapping and navigation, and the kit comes with Waveshare's own packages for it. The two boards also speak different message formats, so the software that talks to the motors would change too.
* Small parts. The motion sensor needs a USB-serial adapter, the servos need a bus adapter and a bracket, and the deck needs a top plate and standoffs for the computer and the lidar.
* Ride. The kit's six-wheel layout rides small bumps better, though that matters little indoors.

Each piece is easy on its own. Together it is fitting and testing that the kit's maker has already done, and every fault found along the way would be ours to trace.

## What it led to

All three comparisons point the same way. Other complete kits break one of our rules. TurtleBot3 has better software, and too little to see with and too little speed.

A home-built robot could match the kit on paper. However, it rests on a controller that four of five US stores I checked had sold out or on backorder, plus wiring and software we would build ourselves.

The Waveshare UGV Rover stays the body that carries the Jetson. The question now moves from which body to what a real home will ask of it, and how to make the simulator honest enough to warn us first. The next entry starts there, with [What can stop a small robot on a house floor?](../../notebook/fifty-household-hurdles/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Method: a paper comparison from seller and maker pages read on December 4, 2026. Nothing was built or measured.
- The kit's controller: Waveshare's ESP32 "ROS Driver for Robots" board, JSON over serial, open-source firmware, with a 9-axis IMU on the board and 660 encoder pulses per wheel turn.
- The RoboClaw 2x7A: a USB virtual serial port, a documented packet protocol, onboard PID speed control and a 6 to 34 V input. ROS 2 support is community drivers only, for example basicmicro_ros2.
- The chassis: Yahboom's aluminum 4WD frame with four 520 encoder motors, its speed set by the motor option (205, 333 or 550 rpm). Motor voltage, encoder resolution and deck size are unpublished.
- Added parts: a WitMotion WT901C IMU on a USB-serial adapter, ST3215 serial bus servos driven over USB through Waveshare's Bus Servo Adapter (A), and a 3S pack with an XT60 lead feeding the Jetson's barrel jack.
- Code on GitHub: [the driver that speaks the kit's motor board protocol](https://github.com/eldolor/physical-ai-rover/blob/main/robot/hardware_robot.py), the code that would change with a RoboClaw.

</aside>

The records behind these numbers are in the notebook entry, [Could we build an equal body ourselves?](../../notebook/ugv-rover-vs-roboclaw/).
