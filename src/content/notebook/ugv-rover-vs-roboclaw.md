---
title: "Could we build an equal body ourselves?"
description: "A home-built rover on a RoboClaw motor controller matches the Waveshare UGV Rover on drive and wheel sensing on paper, but its key part could not be bought and the wiring and software would be ours."
date: 2026-12-04
tags: [hardware, chassis, motor-controller, diy]
sourceArtifact: "ee4ed9a7-644a-4c8f-9c8d-7076a0e2ff03"
---

The last way to test our choice of body was to drop the idea of a kit. Instead of buying the Waveshare UGV Rover, could we buy a bare chassis, a motor controller and the sensors separately, and put together a body that does the same job?

Think of a flat-pack wardrobe against a wardrobe built from planks. The flat-pack one arrives with the panels, hinges and screws chosen for you, and a sheet that says how they fit. Building your own lets you choose every piece, but every hinge is then yours to fit. A self-built robot is the same trade: more choice, more work, and more parts that each have to be found in stock.

In December 2026 we worked out one such build from sellers' pages, around a RoboClaw 2x7A motor controller. The answer: on paper it matches the Waveshare kit on how it drives and how it senses its wheels. But its key part, the RoboClaw itself, was sold out or on backorder at four of the five US stores we checked, and the fifth did not show stock; the chassis maker does not publish the numbers we would need before ordering, and the power wiring and software the kit provides would be ours to do. Everything here comes from makers' pages and stores, not from a robot we built.

## A motor controller is the heart of a home-built robot

A motor controller sits between the computer and the motors. The computer says "left side forward at this speed"; the controller turns that into power for the motors, and reads the wheel encoders (sensors that tick as each wheel turns) to report back how far the wheels have moved. That report, called odometry, is how the robot keeps track of where it has been.

The RoboClaw 2x7A is a long-standing controller of this kind. It plugs into the computer by USB, uses a documented message format, and runs its own PID speed control, a feedback loop that keeps each motor at the speed it was asked for. By its maker's specification it accepts 6 to 34 volts.

## A self-built body needs six kinds of part

Around the controller, the build needs everything a kit would otherwise bring in one box:

* **A chassis:** Yahboom's aluminium four-wheel-drive frame with four 520 encoder motors, in stock at Yahboom's store when we looked.
* **A motion sensor:** a WitMotion nine-axis IMU, which feels turns and tilts, plus a USB adapter to connect it.
* **A battery:** a 3S pack (three lithium cells in a row) and a charger, with the Jetson, the robot's brain, running straight from it.
* **Servos for the camera:** the same ST3215 servos the Waveshare kit uses, one for a pan or two for a pan-tilt (a two-motor mount that lets the camera look left, right, up and down), plus an adapter to drive them over USB and a bracket.
* **Parts already owned:** the project's RPLidar C1 lidar (a spinning laser that measures distance) and an IMX219 camera.
* **Optionally, a depth camera:** an OAK-D Lite, which also measures how far away each thing is.

Each of these is a separate order from a separate seller, and each has to fit and work with the others.

## On paper, it drives and senses like the kit

On the two things that matter most for knowing where the robot is, the build is the kit's equal.

Both steer by skid steer: four driven wheels, the two sides driven at different speeds, turning in place like a tank. Both have four encoder motors, and in both only two are read, one per side. The Waveshare kit's encoders count 660 pulses per wheel turn, by its maker's specification. Yahboom does not publish the resolution of its motors' encoders, so that comparison stops at "same layout".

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

The build has two real advantages. The RoboClaw is a long-standing controller, with its documented protocol and onboard PID. And the Jetson would run straight from the battery, with no UPS (the kit's power module that keeps the robot running while it charges) and its current limit in between.

## The key part could not be bought

A plan is only a plan if you can buy the parts.

The RoboClaw 2x7A was out of stock, with backorder, at Pololu, and sold out at goBILDA, ServoCity and RobotShop, as read on 4 December 2026. A fifth store, SuperDroid Robots, listed it but did not show whether it had any. Without the controller, there is no build, and swapping in a different controller would mean starting the comparison again.

The optional depth camera had a smaller warning sign: SparkFun has retired the OAK-D Lite, though its maker, Luxonis, still sells it.

The chassis has gaps of its own. Yahboom's sales page gives no motor voltage, no encoder resolution and no deck size. Each would need checking before ordering. The deck size matters most, because it decides whether the Jetson and the lidar fit on top with a clear view all round.

## The kit does work we would otherwise do ourselves

Buying the parts is the first half. Making them into one robot is the second, and here the kit does a lot of quiet work.

* **Power:** in a home-built robot we supply the fuse, the switch and the split of power between motors and computer. There is no module that lets it charge while running.
* **Software:** the RoboClaw has community drivers only; there is no official ROS 2 driver. ROS 2 is the common software framework for robot mapping and navigation, and the kit comes with Waveshare's own packages for it. The two boards also speak different message formats, so the software that talks to the motors would change too.
* **Small parts:** the motion sensor needs a USB-serial adapter, the servos need a bus adapter and a bracket, and the deck needs a top plate and standoffs for the computer and the lidar.
* **Ride:** the kit's six-wheel layout rides small bumps better, though that matters little indoors.

None of this is hard on its own. Together it is fitting and testing that the kit's maker has already done, and every fault found along the way would be ours to trace.

## What it led to

All three comparisons point the same way. Other complete kits break one of our rules; TurtleBot3 has better software but too little to see with and too little speed; a home-built robot could match the kit on paper, but rests on a controller that four of five US stores we checked had sold out or on backorder, plus wiring and software we would build ourselves. The Waveshare UGV Rover stays the body that carries the Jetson. The question now moves from which body to what a real home will ask of it, and how to make the simulator honest enough to warn us first.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Hardware comparison. Prices and stock from seller pages read on 4 December 2026. Lines marked estimate are the author's, not a seller's price.*

## Summary

The RoboClaw build matches the Waveshare kit on drive layout and wheel odometry: both are 4WD skid steer and both read one encoder per side. The main risk is the RoboClaw 2x7A itself, which is sold out or on backorder at four of the five US stores checked; the fifth does not show stock.

## Feature by feature

| Feature | Waveshare UGV Rover PT Jetson Orin ROS2 Kit Acce (SKU 29227) | RoboClaw build | Part to add (price, stock) |
|---|---|---|---|
| Batteries | 18650 cells not included | See parts table below | |
| Chassis | 6 wheels, 4 driven, 2 mm aluminum shell, 253 x 231 x 289 mm, about 2.6 kg | Yahboom aluminum 4WD chassis with four 520 encoder motors | Yahboom Aluminum Alloy ROS Robot Car Chassis, 4WD: $89.99, in stock at Yahboom's store |
| Drive | Skid steer, turns in place, 1.3 m/s max, 80 mm tires | Skid steer, turns in place; speed set by motor option (205, 333 or 550 rpm) | None |
| Encoders | 4 encoder motors, but only 2 are read (one per side); 660 pulses per wheel turn | 4 encoder motors; RoboClaw reads 2 (one per side), same as the kit. Yahboom doesn't publish the encoder resolution | None |
| Motor controller | ESP32 "ROS Driver for Robots", JSON over serial, open-source firmware | RoboClaw 2x7A: USB virtual serial port, documented packet protocol, onboard PID speed control, 6 to 34 V | RoboClaw 2x7A: $79.95 to $79.99. Out of stock with backorder at Pololu; sold out at goBILDA, ServoCity and RobotShop; SuperDroid Robots lists it but doesn't show stock |
| ROS 2 driver | Waveshare's own UGV ROS 2 packages | Community drivers only (for example basicmicro_ros2); no official one | None |
| IMU | 9-axis IMU on the driver board | None | WitMotion WT901C 9-axis IMU: C$38.63 at RobotShop Canada, in stock; needs a USB-serial adapter (about $10, estimate) |
| Battery and power | 3S UPS module for 3 x 18650 cells (not included); charges while running; Jetson fed from the UPS through a DC5525 lead | None | 3S Li-ion or LiPo pack with XT60 plus a balance charger: roughly $70 to $100 (estimate). Jetson runs straight from the pack to its barrel jack, as planned |
| Lidar | D500 360-degree lidar, included | The owner's RPLidar C1 | None |
| Depth camera | OAK-D Lite, included | None | OAK-D Lite: $269 from Luxonis (was $169 until Jul 9, 2026). SparkFun has retired it |
| Main camera | 5 MP, 160-degree USB camera | The owner's IMX219 | None |
| Pan-tilt | 2-axis pan-tilt, 2 x ST3215 serial bus servos (30 kg-cm) | None | ST3215 12 V servo: $21.99 each (1 for pan only, 2 for pan-tilt). Waveshare Bus Servo Adapter (A) to drive them over USB (price not shown on Waveshare's page). Plus a bracket |
| Extras | OLED status screen, LED light, wireless gamepad, Picatinny rails, cooling fan | None | Optional; none needed for SLAM |
| Deck for Jetson and top lidar | Expansion plate; whether the devkit fits it was an open question | Reserved mounting holes; Yahboom doesn't publish the deck size | Top plate and standoffs: roughly $20 to $40 (estimate) |

## Parts to buy on top of parts already owned

| Item | RoboClaw build, pan only, no depth camera | RoboClaw build, pan-tilt and OAK-D Lite |
|---|---|---|
| Chassis | $89.99 | $89.99 |
| Motor controller | $79.95 | $79.95 |
| IMU and USB adapter | about $40 | about $40 |
| Servos | $21.99 | $43.98 |
| Battery and charger | about $85 | about $85 |
| Mounting and wiring | about $30 | about $30 |
| Depth camera | None | $269 |
| Servo adapter | Price not shown | Price not shown |

## Gaps and risks in the RoboClaw build

- **Controller stock:** the RoboClaw 2x7A is sold out or backordered at Pololu, goBILDA, ServoCity and RobotShop.
- **Unpublished chassis specs:** Yahboom's sales page gives no motor voltage, encoder resolution or deck size. These need checking before ordering.
- **No suspension:** the kit's 6-wheel layout rides small bumps better; this matters little indoors.
- **More wiring:** you supply the fuse, switch and power split, and there's no charge-while-running UPS.

## What the RoboClaw build does better

- **Controller:** a long-standing controller with a documented protocol and onboard PID.
- **Power:** the Jetson runs straight from the 3S pack, with no UPS current limit in the way.

## Sources

- Waveshare product page: <https://www.waveshare.com/ugv-rover-pt-jetson-orin-ros2-kit.htm>
- Yahboom 4WD chassis: <https://category.yahboom.net/collections/a-chassis-bracket/products/ros-chassis>
- RoboClaw 2x7A at Pololu: <https://www.pololu.com/category/124/roboclaw-motor-controllers>
- ST3215 servo: <https://www.waveshare.com/st3215-servo.htm>
- OAK-D Lite pricing: <https://shop.luxonis.com/pages/pricing-change-oak-lite-oak-1>

</details>
