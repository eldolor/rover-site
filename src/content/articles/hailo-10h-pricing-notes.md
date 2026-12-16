---
title: "The road not taken: a Raspberry Pi with a Hailo chip"
description: "Before committing to the Jetson, we priced a Raspberry Pi with Hailo's newer AI chip. It was close on price and hard to buy in the form we wanted. The next day that road was closed."
date: 2026-09-18
tldr:
  - "On September 17 and 18, 2026 we priced a Raspberry Pi with Hailo's newer AI chip, the Hailo-10H, as the robot's brain in place of an NVIDIA Jetson."
  - "The cheapest way in was Raspberry Pi's AI HAT+ 2 add-on board at $200, which with a $175 Raspberry Pi 5 came to $375, against $399 for the Jetson Orin Nano Super developer kit, all as read on those two days."
  - "The removable M.2 modules cost $212.50 to $229, were on backorder at every shop checked, and would run on the Pi 5's one data lane instead of the four they are built for."
  - "Every number is a price or a rating read from shop and vendor pages, and nobody checked whether the newer chip could run our search model before the road was closed on September 19."
---

In September 2026 the robot's brain was still undecided. The first benchmarks had closed one door. The older Hailo chip could not run the search model we wanted.

However, Hailo had a newer one, the Hailo-10H, with its own memory on board. If it was cheap to buy, a Raspberry Pi with that chip could still beat the bigger, pricier NVIDIA Jetson as the robot's brain.

So on September 17 and 18, 2026 we did the dull part. Where can you buy one? In what form? At what price? Does it fit?

Think of shopping for a phone you have read good things about. The model you want is on a waiting list everywhere. The one on the shelf has its memory soldered in, and it costs about the same as the phone you already meant to buy.

That is roughly what we found. The cheapest way in was a Raspberry Pi add-on board with the chip built in, close in price to the Jetson. The removable version was on backorder everywhere we looked.

Every number here is a price or a rating read from shop and vendor pages on those two days. None was measured on a board. The next day, September 19, we closed the Raspberry Pi and Hailo road and chose the Jetson. These notes are what that road looked like when we turned off it.

## A newer chip was worth a look

A robot that finds things has to recognize them on board, many times a second, without waiting on the cloud. The Raspberry Pi is the cheap, popular small computer almost everyone starts with. On its own it is too slow for modern vision models, so the plan paired it with a chip built only to run AI models fast (an accelerator).

The Hailo-10H is rated at 40 TOPS at INT4. TOPS is trillions of operations per second, a rough measure of how much arithmetic a chip can do. INT4 means storing each number in four bits, which is smaller and faster but less precise.

At the more common eight bits (INT8) the rating is 20 TOPS. The chip also carries its own memory and draws about 2.5 W.

These notes leave one question open. Could the newer chip run our search model? The older chip had failed on the model's design, and its size was fine.

Nobody checked whether the newer chip shared that limit. These are pricing notes, and I read nothing more into them.

## The cheapest way in was the add-on board

The chip comes in two forms. One is the Raspberry Pi AI HAT+ 2, a board that stacks on top of a Raspberry Pi (a "HAT"), with the chip and 8 GB of memory soldered on.

The other is an M.2 module, a small plug-in card like a laptop's solid-state drive, which can be swapped out. The modules come in two lengths, 42 mm and 80 mm.

The first surprise was a retailer that seemed to sell the module. Every Hailo-10H item on its site turned out to be the add-on board, sold alone or in kits.

The add-on board cost $200, Raspberry Pi's official price. It was in stock at one shop, with shipping in two to three business days.

The plug-in modules cost $212.50 to $229 and were on backorder at every shop checked. The first units at one distributor were due on October 2. The 80 mm module with 8 GB had no date at all, only "Schedule TBD".

The table lists the three ways in, each with the memory the chip gets and its price as read on September 17 and 18, 2026.

| Way in | Memory | Price | Stock |
|---|---:|---:|---|
| AI HAT+ 2 | 8 GB | $200 | one shop |
| 42 mm M.2 kit | 4 GB | $212.50 | due Oct 2 |
| 80 mm M.2 | 8 GB | $229 | "TBD" |

## Close to the Jetson on price, and harder to fit

The notes then put each route next to the Jetson, counting only the computer and its accelerator. A Raspberry Pi 5 with 8 GB of memory, $175, plus the add-on board, $200, came to $375.

The same Pi with the official M.2 adapter, $12, and the 42 mm module came to $399.50. The Jetson Orin Nano Super developer kit was $399 and in stock. All three prices are as read on September 17 and 18, 2026.

So on price alone the Pi route was a little cheaper, or level. On every other fact the notes recorded, it was harder.

* The fit was awkward. The official M.2 adapter for the Pi takes only short cards, so the 80 mm modules need a different carrier.
* The link was narrower. The Pi 5 has one data channel to the card (one PCIe lane). The module is built for four, so on either Pi route it would run on one.
* Memory was split. The add-on board's 8 GB belongs to the chip. The Jetson's 8 GB is shared between its main processor and its graphics processor (GPU), which runs AI models without a separate chip.
* The Jetson had enough on its own. Its GPU is rated at 67 TOPS.

A Hailo card in the Jetson was a poor fit too. Its short slot is too short for any Hailo-10H module. Its long slot lacks a mounting post (a standoff) at the 42 mm position, so a 42 mm card would need a spacer or adapter.

Nobody checked Hailo's driver support on the Jetson's software. The Jetson already carried its own 67 TOPS GPU.

## The older chip was hard to buy too

The notes also looked back at the older chip, the Hailo-8L. The plan had called for it as a removable card, and that card was out of stock everywhere in the September 17 search.

The stand-alone kit holding it was sold out. One assembled kit with the card inside was in stock. The other versions on the shelves had the chip soldered onto a board.

So both generations told the same story. The parts that mattered most, the removable cards, were the hardest to buy.

## The road closed the next day

The notes stop here, and so did the road. On September 19, the day after the last price was read, I closed the Raspberry Pi and Hailo path and settled on the Jetson Orin Nano Super. These notes leave out the reasons for that choice, and I will not invent them here.

What they do show is narrower and still useful. Price was close. The cheapest Hailo-10H route and the Jetson were within a few tens of dollars of each other, counting only the computer.

The Hailo-10H would have been worth the trouble only if it could run the search model the older chip could not. Nobody ever put that question to the chip.

The prices are as read on those two days. I have not checked them since.

## What it led to

The Jetson became the robot's computer, and the Hailo route went on record. Later in September, before the Jetson's box was opened, we checked the choice once more against the older, cheaper Hailo chip and the model the robot actually ran by then. That check is the next entry, [Why the robot carries a Jetson, not a Raspberry Pi](../../notebook/pi5-vs-jetson/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Hailo's spec for the Hailo-10H M.2 module, as read on September 17 and 18, 2026: M.2 Key M in 2242 or 2280, PCIe Gen 3 x4, 4 GB or 8 GB LPDDR4/4X on the module, 40 TOPS INT4 (20 TOPS INT8), about 2.5 W typical, x86 or ARM hosts.
- The priced modules: Mouser's HM22HB2C2XBE starter kit (2242, 4 GB) and HM22HB2C2XAE (2280, 4 GB), and a 2280 module with 8 GB from AAEON's UP Shop.
- The official Raspberry Pi M.2 HAT+ takes 2230 and 2242 cards only. The Pi 5 exposes one PCIe lane, so an x4 module runs at x1.
- On the Jetson Orin Nano Super developer kit, the 2230 slot is too short for any Hailo-10H module and the 2280 slot has no standoff at 42 mm. Hailo driver support on JetPack was not checked.
- Every number is a vendor price or rating, read on September 17 and 18, 2026. None was measured.

</aside>

The records behind these numbers are in the notebook entry, [The road not taken: a Raspberry Pi with a Hailo chip](../../notebook/hailo-10h-pricing-notes/).
