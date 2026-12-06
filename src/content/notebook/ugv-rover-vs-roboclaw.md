---
title: "Waveshare UGV Rover kit vs RoboClaw build"
description: "A self-built 4WD rover on a RoboClaw 2x7A matches the Waveshare UGV Rover kit on drive and odometry for less money, if the controller can be found."
date: 2026-12-04
tags: [hardware, chassis, motor-controller, diy]
sourceArtifact: "ee4ed9a7-644a-4c8f-9c8d-7076a0e2ff03"
---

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
