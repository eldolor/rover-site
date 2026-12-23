---
title: "Motor control: Could we build an equal body ourselves?"
description: "A home-built rover on a RoboClaw matches the Waveshare UGV Rover on paper, but its key part was sold out or on backorder at four of five US stores, and the wiring and software would be ours."
date: 2026-12-04
tags: [hardware, chassis, motor-controller, diy]
sourceArtifact: "ee4ed9a7-644a-4c8f-9c8d-7076a0e2ff03"
short: true
---

In December 2026 the Waveshare UGV Rover was our choice of body. The last test of that choice was to drop the idea of a kit. Could a bare chassis, a motor controller and sensors, bought separately, do the same job?

Think of a flat-pack wardrobe against one built from planks. The flat-pack one arrives with every hinge chosen and a sheet that says how they fit. Building your own lets you choose every piece, but every hinge is then yours to fit.

I worked out one such build around a RoboClaw 2x7A motor controller. On paper it matches the kit on how it drives and how it senses its wheels. However, the RoboClaw was sold out or on backorder at four of the five US stores I checked, and the wiring and software the kit provides would be ours.

Everything here comes from makers' pages and stores, read on December 4, 2026. I built no robot for it.

## On paper the build is the kit's equal

A motor controller turns the computer's commands into power for the motors. It also reads the wheel encoders (sensors that tick as each wheel turns) to report how far the wheels have moved, and that report is how the robot keeps track of where it has been.

Both bodies steer by skid steer, turning in place like a tank. Both have four encoder motors and read two, one per side. The kit's encoders count 660 pulses per wheel turn, and Yahboom, the chassis maker, leaves its count unpublished.

The build has two real advantages. The RoboClaw is a long-standing controller with a documented protocol and its own speed control. The Jetson would also run straight from the battery.

## The key part was out of stock at four of five stores

The RoboClaw 2x7A was out of stock, with backorder, at Pololu, and sold out at goBILDA, ServoCity and RobotShop. SuperDroid Robots listed it with no stock figure. Without the controller there is no build.

Yahboom's page also leaves out the motor voltage and the deck size, and the deck decides whether the Jetson and the lidar (a spinning laser that measures distance) fit on top. The fuse, the switch and the power split would be ours. The RoboClaw has community drivers only, with no official driver for ROS 2, the common robot software framework.

The full story is in the article [Motor control: Could we build an equal body ourselves?](../../articles/motor-control-ugv-rover-vs-roboclaw/). It adds the six kinds of part, a side-by-side table and notes for practitioners.

## What it led to

All three comparisons point the same way. Other complete kits break one of our rules, and a home-built robot rests on a controller that four of five US stores I checked had sold out or on backorder. The Waveshare UGV Rover stays the body that carries the Jetson.

The question now moves to what a real home will ask of it, as [Physics simulation: What can stop a small robot on a house floor?](../../articles/physics-simulation-fifty-household-hurdles/) shows.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Hardware comparison. Prices and stock from seller pages read on December 4, 2026. Lines marked estimate are the author's, not a seller's price.*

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
