---
title: "Could we build an equal body ourselves, for less?"
description: "A home-built rover on a RoboClaw motor controller matches the Waveshare UGV Rover on drive and wheel sensing for less money, if the controller could be bought."
date: 2026-12-04
tags: [hardware, chassis, motor-controller, diy]
sourceArtifact: "ee4ed9a7-644a-4c8f-9c8d-7076a0e2ff03"
---

The last way to test our choice of body was to drop the idea of a kit. Instead of buying the Waveshare UGV Rover, could we buy a bare chassis, a motor controller and the sensors separately, and build something equal for less money?

It is a fair question for a project that wants an affordable robot. A kit bundles parts you may not need, and some of the parts it bundles have become expensive on their own. A self-built robot lets you choose every piece.

We priced one such build in December 2026, around a RoboClaw 2x7A motor controller. The answer: on paper it matches the Waveshare kit on how it drives and how it senses its wheels, and it costs less. But its key part, the RoboClaw itself, was sold out or on backorder at every US store we checked, and the chassis maker does not publish the numbers we would need before ordering.

## A motor controller is the heart of a home-built robot

A motor controller sits between the computer and the motors. The computer says "left side forward at this speed"; the controller turns that into power for the motors, and reads the wheel encoders (sensors that tick as each wheel turns) to report back how far the wheels have moved.

The RoboClaw 2x7A is a long-standing controller of this kind. It plugs into the computer by USB, uses a documented message format, and runs its own PID speed control, a feedback loop that keeps each motor at the speed it was asked for. It accepts 6 to 34 volts.

Around it, the build was:

* **A chassis:** Yahboom's aluminium four-wheel-drive frame with four 520 encoder motors, in stock at Yahboom's store.
* **A motion sensor:** a WitMotion nine-axis IMU, which feels turns and tilts, plus a USB adapter.
* **A battery:** a 3S pack (three lithium cells in a row) and a charger, with the Jetson, the robot's brain, running straight from it.
* **Servos for the camera:** the same ST3215 servos the Waveshare kit uses, one for a pan or two for a pan-tilt, plus an adapter and a bracket.
* **Parts already owned:** the project's RPLidar C1 lidar (a spinning laser that measures distance) and an IMX219 camera.
* **Optionally, a depth camera:** an OAK-D Lite, which also measures how far away each thing is.

## On paper, it drives and senses like the kit

On the two things that matter most for knowing where the robot is, the build is the kit's equal.

Both steer by skid steer: four driven wheels, the two sides driven at different speeds, turning in place like a tank. Both have four encoder motors, and in both only two are read, one per side. The Waveshare kit's encoders count 660 pulses per wheel turn. Yahboom does not publish the resolution of its motors' encoders, so that comparison stops at "same layout".

The build has two real advantages. The RoboClaw is a long-standing controller, with its documented protocol and onboard PID. And the Jetson would run straight from the battery, with no UPS (the kit's power module that charges while the robot runs) and its current limit in between.

## It costs less, partly because the kit's bundled parts got dearer

Here are the totals, from sellers' prices for the main parts and our own estimates for the battery, wiring and mounts.

| Item | Build, pan only, no depth camera | Build, pan-tilt and OAK-D Lite |
|---|---|---|
| Chassis | $89.99 | $89.99 |
| Motor controller | $79.95 | $79.95 |
| IMU and USB adapter | about $40 | about $40 |
| Servos | $21.99 | $43.98 |
| Battery and charger | about $85 | about $85 |
| Mounting and wiring | about $30 | about $30 |
| Depth camera | None | $269 |
| **Total** | **about $350** | **about $640** |

Both totals still leave out the servo adapter, whose price the seller's page did not show.

The like-for-like build, with a pan-tilt and a depth camera, came out about $100 cheaper than the Waveshare kit, before that adapter. Much of the kit's value is in what it bundles. The OAK-D Lite alone had risen to $269 from its maker, from $169 until July 2026, and SparkFun has retired it.

## The build stalls on parts we could not get or check

The cheapest plan is only a plan if you can buy the parts.

The RoboClaw 2x7A was out of stock, with backorder, at Pololu, and sold out at goBILDA, ServoCity and RobotShop. SuperDroid Robots listed it but did not show stock. Without the controller, there is no build.

The chassis has gaps of its own. Yahboom's sales page gives no motor voltage, no encoder resolution and no deck size. Each would need checking before ordering, and the deck size decides whether the Jetson and the lidar fit on top.

Then there is the work the kit does for you. In a home-built robot you supply the fuse, the switch and the split of power between motors and computer yourself, and there is no module that lets it charge while running. Its software would come from community drivers only; there is no official ROS 2 driver, where the kit comes with Waveshare's own packages. The kit's six-wheel layout also rides small bumps better, though that matters little indoors.

## What it led to

All three comparisons point the same way. Other complete kits break one of our rules or cost far more; TurtleBot3 has better software but too little to see with and too little speed; a home-built robot could be cheaper but rests on a controller no US store we checked had in stock. The Waveshare UGV Rover stays the body that carries the Jetson. The question now moves from which body to what a real home will ask of it, and how to make the simulator honest enough to warn us first.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Hardware comparison. Prices and stock from seller pages read on 4 December 2026. Lines marked estimate are the author's, not a seller's price.*

## Summary

The RoboClaw build matches the Waveshare kit on drive layout and wheel odometry: both are 4WD skid steer and both read one encoder per side. It costs about $350 without a depth camera, or about $640 with an OAK-D Lite and a full pan-tilt, against $744.99 for the kit. The main risk is the RoboClaw 2x7A itself, which is sold out or on backorder at every US store I checked.

## Feature by feature

| Feature | Waveshare UGV Rover PT Jetson Orin ROS2 Kit Acce (SKU 29227) | RoboClaw build | Part to add (price, stock) |
|---|---|---|---|
| Price | $744.99 on Waveshare's site for SKU 29227, read Dec 4, 2026 (it was $539.99 earlier); 18650 cells not included | See cost table below | |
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

## Cost on top of parts already owned

| Item | Waveshare kit | RoboClaw build, pan only, no depth camera | RoboClaw build, pan-tilt and OAK-D Lite |
|---|---|---|---|
| Kit or chassis | $744.99 | $89.99 | $89.99 |
| Motor controller | Included | $79.95 | $79.95 |
| IMU and USB adapter | Included | about $40 | about $40 |
| Servos | Included | $21.99 | $43.98 |
| Battery and charger | 18650 cells extra | about $85 | about $85 |
| Mounting and wiring | Included | about $30 | about $30 |
| Depth camera | Included | None | $269 |
| **Total** | $744.99 plus cells | about $350 plus servo adapter | about $640 plus servo adapter |

## Gaps and risks in the RoboClaw build

- **Controller stock:** the RoboClaw 2x7A is sold out or backordered at Pololu, goBILDA, ServoCity and RobotShop.
- **Unpublished chassis specs:** Yahboom's sales page gives no motor voltage, encoder resolution or deck size. These need checking before ordering.
- **No suspension:** the kit's 6-wheel layout rides small bumps better; this matters little indoors.
- **More wiring:** you supply the fuse, switch and power split, and there's no charge-while-running UPS.
- **Bundled value:** the kit's OAK-D Lite alone now costs $269. At the kit's new $744.99 price, the build with an OAK-D Lite and pan-tilt is about $100 cheaper, before the servo adapter.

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
