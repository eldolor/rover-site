---
title: "Edge AI: Why the robot carries a Jetson, not a Raspberry Pi"
description: "With the Jetson still in its box, I checked the choice again. A Raspberry Pi 5 with a Hailo chip would have saved money and power, and put the robot's detector at risk."
date: 2026-09-30
tldr:
  - "At the end of September 2026 the robot's new computer, an NVIDIA Jetson Orin Nano Super, was still in its box, so I checked once more whether a Raspberry Pi 5 with a Hailo-8L AI chip would do the job for less."
  - "At prices as read on September 17, 2026, the Pi route was $86 cheaper on a like-for-like build, and perhaps about $250 cheaper on the Waveshare UGV Rover. It drew about half the power."
  - "However, the robot's detector, YOLOE, had never been converted for the Hailo chip, and the last similar model fell from 34% to 5% in that step. If YOLOE failed the same way, the fallback would catch 45% of real sightings on recorded photos, against 72% to 91% for the open-vocabulary models."
  - "None of these figures was measured on a robot, and the one later measured on the Jetson, 61 ms a frame at the median in its 15 W mode, showed the lower power mode cost recognition nothing."
---

At the end of September 2026 the robot's computer, an NVIDIA Jetson Orin Nano Super, had been delivered and was still in its box. It could be returned for about another month.

Before opening it, I asked one last time. Would a Raspberry Pi 5 with a small Hailo AI chip have done the job for less?

The computer decides which vision models the robot can run, how much power it draws from the robot's battery, and how easily we can try a new model next week. A wrong choice is cheap to fix before the box is opened and expensive after.

Think of a bread machine against a small kitchen. The bread machine bakes one kind of loaf fast and on little power, but every new recipe has to be adapted to it first, and some never work.

The kitchen takes most recipes as they come. The Hailo chip is the bread machine, and the Jetson is the kitchen.

I stayed with the Jetson. The Raspberry Pi route saves money and power. However, it would put at risk the detector the robot already used to recognize things.

The Pi and Hailo road had already been closed on September 19, 2026. This was a last check of that choice, and the choice held. The decision note I used that day, called "the note" below, rests on retailer prices, earlier tests on recorded photos, and estimates. I measured none of them on a robot.

## The Pi was cheaper, by $86 or more

The first thing the note checked was money. On a like-for-like build, counting tax and shipping, the Jetson cost $86 more at prices as read on September 17, 2026.

The Pi needs some things the Jetson already includes. It needs a cooler, a separate accelerator, and a converter to turn the battery's voltage into the Pi's 5 V. The Jetson takes 9 to 20 V directly.

On the Waveshare UGV Rover, the chassis we had just ordered, the gap is probably wider. The Rover's power supply is good for about 5 A. A Jetson running at its full 25 W might need its own battery, around $100 to $110 (as read on September 17, 2026).

A Pi draws about 10 to 15 W and might run from the Rover's supply alone. That would probably put the difference at roughly $200 to $250 in the Pi's favor.

## The Pi would have saved money and power

The case for the Pi was real, and the note set it down fairly.

* Money, as the first section showed.
* Power. About half the draw, which eases the load on the Rover's power supply. It also removes a worry. A three-cell battery pack runs down to 9.9 V, only 0.9 V above the Jetson's 9 V floor, so the Jetson needs software that shuts it down before the battery sags too far.
* Fewer setup risks. The AI libraries install cleanly, there is no first firmware update to get through, and the community to ask is larger. On the Jetson's own operating system, the libraries were an open question.
* Speed on fixed models. A Hailo-8L runs a standard detector at about 92 frames a second, far above the 15 to 30 the robot needs.

## The Pi put the detector at risk

The risks were heavier, and the first one decided it.

By now the robot recognized things with YOLOE, an open-vocabulary detector. You give it the target's name in words, and it draws a box around it. It ran in PyTorch, a standard AI toolkit.

On a Hailo it would first have to be compiled into Hailo's format. Then it would be converted to 8-bit integers (INT8), a smaller, faster way of storing its numbers. Nobody had tried either step.

The last model with the same kind of text-matching part, YOLO-World, compiled fine. Then it fell from 34% to 5% under INT8.

If YOLOE failed the same way, the Pi would fall back to an older two-step detector that scored 45% recall, where the open-vocabulary models scored 72% to 91%. Recall here is the share of real sightings a detector catches. Those scores came from earlier tests on recorded photos.

The other losses:

* Big models, for good. Four larger vision models (OWLv2, Grounding DINO, DINOv2 and SAM) cannot run on a Hailo at all. That comes from the chip's design, and a later compiler setting would leave it unchanged. The Pi's own processor manages only 5 to 13 frames a second.
* Quick experiments. On the Jetson, trying a new model means installing it and running it. On the Pi, every new model means a compile on a rented computer, $1 to $5 each (an estimate, September 2026), and it may still fail.
* A proper drive. The Hailo takes the Pi's only fast expansion slot, so the Pi would boot from an SD card. SD cards can corrupt when the battery dips.
* Spare processing. The Pi's four cores must cover image preparation plus the mapping and route-planning software, whose load was the biggest unknown. The Jetson has six cores plus a graphics processor.
* The part we had specified. The plan called for the removable Hailo module. It was sold out everywhere, and only the soldered version was in stock.

The table puts the two side by side, as the note saw them on September 30, 2026. The recognition figures are recall on recorded photos from earlier tests.

| | Pi 5 + Hailo | Jetson |
|---|---|---|
| Recognition | about 45-50% (fallback), or unknown if YOLOE survives | 82-91%, the robot's own YOLOE |
| New model | compile each; may fail | install and run |
| Power | about 10-15 W, probably fits the Rover's supply | up to 25 W, may need a second battery |
| Storage | SD card only | solid-state drive |
| In stock | only the soldered board | in hand, unopened |

## The road was already closed, and it stayed closed

The note named the one measurement that could have changed the answer back then. Compile YOLOE for the Hailo-8L and convert it to INT8. That was a single run of a test we had already built, for about $1 (a September 2026 estimate).

* If YOLOE had kept its accuracy, the best model we had measured would have run on a $77 part (as read on September 17, 2026), and the Pi would have been a real contender.
* If it had collapsed the way YOLO-World did, the Pi's only advantage would have been the $86 to $250.

However, I had closed the Hailo road on September 19, 2026, before this note, and I would pay for no further Hailo test. The note left that decision standing.

The Jetson was opened in early October and kept on October 5, 2026. The Pi and Hailo path is closed.

## The Jetson runs at 15 W, and that cost recognition nothing

The note then turned to power, the Pi's strongest card. The Jetson has four power modes: 7 W, 15 W, 25 W and an uncapped top mode.

A lower mode keeps everything working. It slows some jobs down. The clock speeds behind each mode were recalled from memory and unchecked on a board, and the slowdowns were estimates from clock speed.

The recommendation was to run at 15 W by default.

* Safety stays the same. The lidar (a spinning laser that measures distance) stops the robot. The camera has no say in that. A slower camera makes the robot slower to find things, and it stops just as fast.
* Recognition gets a little slower. Before any measurement, the detector at 15 W was estimated at about 1.3 to 1.5 times slower, roughly 3 to 4 frames a second. The robot moves one short step or turn at a time and needs only a few frames per decision, so missions should take a little longer and end the same way.
* Power is where it pays. At 15 W the Jetson draws about 1.4 A from an 11 V pack instead of about 2.3 A. With motors, lidar, camera and servos, the robot's total comes to about 40 W, around 3.6 A. That is under the roughly 5 A the Rover's supply was quoted for. If it holds, most of the Pi's power advantage disappears, and so might the separate battery.
* The 9 V floor still matters. Lower current means less sag, but a dying pack can still pull the board under (a brownout), so the software cutoff stays.

7 W was treated as a battery saver, kept out of driving on its own, because its four slower cores could make the wheel-control loop run late. The plan was to test 15 W on the Rover's own supply under a mission load, logging the voltage, before buying a second battery.

Update, December 2026. The 15 W mode was measured on the Jetson, the robot's computer, in October 2026, and it cost recognition nothing. The median was 61 ms a frame, and nine frames in ten took 110 ms or less (the p90), well inside the 250 ms budget set before the test.

25 W was no faster, at 64 ms, because that mode caps the main processor lower, at 1.344 GHz against 1.498 GHz. The board has run at 15 W since.

The Jetson's power draw at 15 W was still unmeasured as of December 2026, so the power figures above are still estimates.

## What it led to

The Jetson stayed. It kept the model the robot already relied on, and it let us try new ones by installing them instead of compiling them. The Pi was a sound choice in itself.

With the computer settled, the next question was which AI models could run on it alongside the rest of the robot, and how well they could name what the camera saw. That is the next entry, [Vision-language models: Can a small one on the robot name everything it sees?](../../articles/vision-language-models-qwen-vs-gemma-on-the-jetson/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The detector: `yoloe-11s-seg` in PyTorch, open vocabulary. The Hailo fallback was YOLO11s crops scored by CLIP.
- The untried step: PyTorch to ONNX (a common model file format), then Hailo's Dataflow Compiler to a HEF (Hailo's compiled model file) on an x86-64 host, with INT8 quantization from a calibration set (a few hundred sample frames used to fix the 8-bit scale). YOLO-World, with the same text-matching head, compiled and fell from 34% to 5% at INT8.
- Pi 5 limits: four A76 cores; the Hailo takes the only PCIe lane, so no NVMe drive. A Hailo-8L runs YOLO11 at about 92 FPS.
- Jetson power modes: 7 W, 15 W, 25 W and MAXN SUPER, switched with `sudo nvpmodel -m <id>`. The October 2026 measurement at 15 W: a median of 61 ms and a p90 of 110 ms a frame, against a 250 ms budget.
- Code on GitHub: the [Hailo compile loop](https://github.com/eldolor/physical-ai-rover/blob/main/tools/hailo/README.md), kept for re-running only since the path closed.

</aside>

The records behind these numbers are in the notebook entry, [Edge AI: Why the robot carries a Jetson, not a Raspberry Pi](../../notebook/edge-ai-pi5-vs-jetson/).
