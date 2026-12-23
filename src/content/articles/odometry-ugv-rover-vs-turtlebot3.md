---
title: "Odometry: Would TurtleBot3, the classroom favorite, have been the better body?"
description: "TurtleBot3 has the best ROS 2 support and the finest wheel sensing we found, but fewer sensors and a fifth of the speed of the Waveshare UGV Rover."
date: 2026-12-04
tldr:
  - "In December 2026 I compared TurtleBot3, described on its maker's and seller's pages as the most widely used ROS 2 teaching robot, with the Waveshare UGV Rover, using makers' and sellers' pages read on December 4, and none of the figures was tested on a robot except the battery runtime, which is our own estimate."
  - "TurtleBot3 has official ROS 2 packages and finer wheel sensing, 4,096 steps per wheel turn against the 660 pulses per wheel turn that Waveshare's pages list, counted on two of the kit's four motors."
  - "It ships with no depth camera and no pan-tilt, and its top speed of 0.22 to 0.26 m/s is about a fifth of the Waveshare kit's 1.3 m/s."
  - "Its 20 Wh battery would run the robot's 25-watt Jetson for well under an hour by our own estimate, so TurtleBot3 gave me no reason to switch."
---

TurtleBot3, made by ROBOTIS, is described on the maker's and seller's pages as the most widely used ROS 2 teaching robot. ROS 2 is the common software framework that most research robots use for mapping and navigation.

That makes it the strongest challenger to our choice of body, the Waveshare UGV Rover.

It is a bit like choosing between the car every driving school uses and a van fitted out for the job you actually have. The school car is well understood and easy to get help with. However, it might lack room for what you carry.

A robot that searches a home needs good wheel sensing to know where it has been. It also needs good software support, so that mapping works the first time. TurtleBot3 is strong on both.

So in December 2026 I put the two side by side, using makers' and sellers' pages read on December 4. Every figure here is from those pages, untested on a robot, except the battery runtime, which is our own estimate.

TurtleBot3 has the best software support and the finest wheel sensing of any option I looked at. However, it arrives with fewer of the sensors a search needs. It is several times slower, and it would need a bigger battery and extra parts to carry this project's computer and sensors.

## TurtleBot3 wins on software and wheel sensing

Start with what TurtleBot3 does better. Those advantages are real.

Its software is official. ROBOTIS publishes and maintains the ROS 2 packages, and many courses and labs use them. The Waveshare kit comes with Waveshare's own packages instead.

Its wheel sensing is finer. Each wheel is driven directly by a DYNAMIXEL servo, a motor with its own position sensor built in (an absolute encoder). That sensor divides one turn of the wheel into 4,096 steps.

The Waveshare kit's encoders (sensors on the motor that tick as it turns) count 660 pulses per wheel turn. Waveshare's pages list them as read on two of the four motors, one on each side.

TurtleBot3 also drives with two wheels and one or two ball casters, true differential drive. That slips less than the Waveshare kit's skid steer, where four driven wheels have to scrape a little sideways every time it turns.

Its motor board, the OpenCR, plugs in by USB and runs open-source firmware with a documented protocol. Both models, the small Burger and the larger Waffle Pi, were in stock when I looked on December 4, 2026.

## It carries too few of the eyes a search needs

A robot that finds things has to see them. This is where TurtleBot3 falls behind.

Both TurtleBot3 models lack a depth camera, a camera that also measures how far away each thing is. Both lack a pan-tilt, the two-motor mount that lets the Waveshare kit's camera look around without turning the whole robot.

The Burger has no camera at all. The Waffle Pi has a Raspberry Pi camera on a fixed bracket.

Both ship with a lidar (a spinning laser that measures distance all around), the LDS-02. By ROBOTIS's figures it reaches 8 meters and sweeps about 5 times a second. That is weaker than the D500 lidar in the Waveshare kit, and weaker than the RPLidar C1 the project already had.

So the lidar it comes with would be taken off and the C1 mounted instead.

I also looked for any sensor TurtleBot3 has that the Waveshare kit lacks. I found none.

TurtleBot3 has an IMU, a motion sensor that feels turns and tilts, on its OpenCR board. ROBOTIS's own pages disagree on whether it is six-axis or nine-axis. The Waveshare kit has a nine-axis IMU, plus a wide-angle camera, a small status screen, a light and a gamepad.

## It is slow, and its battery is sized for a smaller computer

The table holds the numbers that matter most for a searching robot. They are top speed, how finely the wheels are measured, the sensors and the battery. They come from the makers' published specifications, read on December 4, 2026.

| | Waveshare Rover | Burger | Waffle Pi |
|---|---|---|---|
| Top speed | 1.3 m/s | 0.22 m/s | 0.26 m/s |
| Wheel sensing | 660 per turn, 2 of 4 motors | 4,096 per turn | 4,096 per turn |
| Depth camera | OAK-D Lite, included | None | None |
| Pan-tilt | 2-axis | None | None |
| Lidar | D500 | LDS-02, 8 m, about 5 Hz | Same |
| Battery | 3S, 3 x 18650, charges while running | 1,800 mAh (20 Wh) | Same |
| Weight | about 2.6 kg | 1 kg | 1.8 kg |

Speed first. On paper, TurtleBot3 tops out at 0.22 to 0.26 m/s, about a fifth of the Waveshare kit's 1.3 m/s. That is fine for slowly mapping a room, but slow for anything else.

Then power. The robot's brain, a Jetson Orin Nano Super, can draw 25 watts. TurtleBot3's battery holds 20 watt-hours, which by our own estimate would last well under an hour at that draw.

Its battery is 3S, which means three battery cells in series, and that type suits the Jetson.

However, the board's 12-volt output gives only one amp, so we would wire the computer to the battery ourselves and add a bigger pack.

The Waveshare kit already feeds the Jetson from its battery through a built-in UPS, a power module that keeps it running while it charges.

Then room. The Burger's deck is 138 by 178 millimeters, so the Jetson would take a whole layer, with the lidar and a camera stacked on top. The Waffle Pi has plenty of room, at about twice the Burger's price as listed on December 4, 2026.

Both are built from stacked plastic plates. The Waveshare kit has an aluminum shell.

## Matching the kit means adding parts and leaving others unused

TurtleBot3 is sold with a Raspberry Pi 4 as its computer and the LDS-02 lidar. This project would use neither, so both could be resold.

To match the Waveshare kit, each TurtleBot3 would need servos for a pan or pan-tilt, a bigger battery for the Jetson, and mounts and leads. The full match also needs an OAK-D Lite depth camera.

We worked out four such builds, from a Burger with one pan servo and no depth camera to a Waffle Pi with a pan-tilt and a depth camera. Every one still needed a servo adapter and a bracket on top. The wiring from battery to computer would be ours to do.

## It breaks none of our requirements and loses on what it carries

TurtleBot3 fails none of the requirements we set for a body outright. The one difference is that its wheel sensors are servo encoders instead of the usual kind (quadrature encoders). They are better for odometry, tracking how far the robot has moved from its wheel turns.

It loses on what it carries and how fast it moves.

Every figure in this comparison is a maker's or seller's, read on December 4, 2026. The battery life at the Jetson's draw is our own estimate.

Update, December 2026: the Rover's bring-up checks have begun, and since November 26, 2026 it has run supervised autonomous surveys of a real home. No search on it has yet ended in a find. The figures above are still the makers' figures.

## What it led to

TurtleBot3 showed what we were giving up, which is the best ROS 2 support and finer wheel sensing. It gave me no reason to switch, because it loses on the sensors a search uses and on speed.

That left the last alternative, with no kit at all. We could build a matching body from parts. The next entry, [Motor control: Could we build an equal body ourselves?](../../articles/motor-control-ugv-rover-vs-roboclaw/), looks at what that would take.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Drive, as ROBOTIS lists it: the Burger uses DYNAMIXEL XL430 servos and the Waffle Pi XM430, each with a built-in absolute encoder at 4,096 steps per wheel turn, direct drive. Payload is listed as 15 kg and 30 kg.
- Controller: OpenCR 1.0 on USB, open-source firmware, the documented DYNAMIXEL protocol. The Waveshare kit's ESP32 driver board speaks JSON over serial.
- Lidar: the LDS-02 is listed at 0.16 to 8 m, about 5 Hz and 2.3k samples/s.
- Power: an 11.1 V 3S LiPo of 1,800 mAh (20 Wh), rated by ROBOTIS at 2.5 h (Burger) and 2 h (Waffle Pi) with a Raspberry Pi 4. The Jetson's barrel jack takes 9 to 20 V; OpenCR's 12 V output gives 1 A.
- Cameras and pan-tilt: the Waffle Pi carries a Raspberry Pi Camera v2.1 (IMX219) on a fixed bracket. A pan-tilt would be added with ST3215 bus servos and a USB bus servo adapter, as on the Waveshare kit.
- Setup: a desk comparison from makers' and sellers' pages read on December 4, 2026. Nothing was measured; the source pages are listed in the notebook entry's records.

</aside>

The records behind these numbers are in the notebook entry, [Odometry: Would TurtleBot3, the classroom favorite, have been the better body?](../../notebook/odometry-ugv-rover-vs-turtlebot3/).
