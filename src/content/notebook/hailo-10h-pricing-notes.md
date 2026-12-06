---
title: "Hailo-10H Pricing Notes"
description: "Where to buy a Hailo-10H for a Raspberry Pi 5 in September 2026: the AI HAT+ 2 at $200, and M.2 modules on backorder everywhere."
date: 2026-09-18
tags: [hardware, hailo, raspberry-pi, prices]
sourceArtifact: "f5e99cb4-321d-4b0e-9f7b-3c171087bfcb"
---

*Pricing notes, 18 September 2026. The Hailo / Raspberry Pi path was closed the next day, on 19 September 2026, in favour of the Jetson Orin Nano Super. Prices are as read on the dates below and have not been re-checked.*

## Bottom line

CanaKit sells no Hailo-10H M.2 module. Every Hailo-10H item on its site is the Raspberry Pi AI HAT+ 2, where the chip and 8GB of RAM are built into the HAT board rather than fitted as a removable card.

The cheapest Hailo-10H route is the AI HAT+ 2 at $200, in stock at PiShop and listed at CanaKit. The real M.2 modules cost $212.50 to $229 and are on backorder everywhere checked, with the first Mouser units due October 2, 2026.

Prices were read on September 17 and 18, 2026. Amazon pages could not be read, and CanaKit shows no stock text on most of its listings.

## CanaKit's Hailo-10H options

All four listings are the [Raspberry Pi AI HAT+ 2](https://www.canakit.com/raspberry-pi-ai-hat-2.html): Hailo-10H, 40 TOPS at INT4, 8GB on-board RAM, PCIe HAT+ form factor.

| Option | CanaKit product ID | Price (USD) | Stock |
|---|---|---:|---|
| AI HAT+ 2, unit only | RSP-AI2 | $200.00 | not shown |
| AI HAT+ 2 with Extended Turbine Case, fan and heat sink (black) | RSP-AI2-BLK-HFE | $229.95 | not shown |
| Pi 5 8GB GenAI Kit (assembled) | PI5-8GB-AI2-C4-WHT | $439.95 | not shown |
| [Pi 5 8GB GenAI Kit, Dual Cooling, 256GB Flash Edition (assembled)](https://www.canakit.com/canakit-raspberry-pi-5-8gb-dual-cooling-genai-kit-256gb-flash-edition-assembled.html) | PI5-8GB-AI2-WHT-FD256-1 | $489.95 | In Stock |

The $489.95 kit contains a Pi 5 8GB, the AI HAT+ 2, a 256GB Raspberry Pi Flash Drive (USB, not NVMe), a Turbine white case with height extender, an Active Cooler plus a second fan for the Hailo, a 45W USB-C power supply, two micro-HDMI cables, and Pi OS preloaded. The $439.95 kit has no page of its own, so its contents are not itemized.

$200 is Raspberry Pi's official price. [PiShop](https://www.pishop.us/product/raspberry-pi-ai-hat-2/) matches it, in stock, shipping in 2–3 business days. A Pi 5 8GB ($175) plus the HAT ($200) is $375, so the two kits add about $65 and $115 for case, cooling, power supply and storage.

CanaKit's site search returned errors, so the crawl worked from its [Pi 5 category page](https://www.canakit.com/raspberry-pi-5) and the product pages it lists.

## Hailo-10H M.2 modules from other vendors

No vendor has the module in stock. Mouser's 2242 starter kit is the only one that fits the official Pi M.2 HAT+, and its first units are due October 2, 2026.

| Source | Part | Length / key | RAM | Price (USD) | Stock and lead time |
|---|---|---|---|---:|---|
| [Mouser](https://www.mouser.com/en/ProductDetail/Hailo/HM22HB2C2XBE?qs=KLj0QfLrw0Hf8avtQzfKHw%3D%3D) | HM22HB2C2XBE starter kit (module, thermal kit, screw, screwdriver) | 2242, Key M | 4GB | $212.50 | 0 on hand; 19 due Oct 2 and 41 due Oct 7, 2026; 4-week factory lead time beyond that |
| [Mouser](https://www.mouser.com/en/ProductDetail/Hailo/HM22HB2C2XAE?qs=KLj0QfLrw0HPbIW5j4W%2FNg%3D%3D) | HM22HB2C2XAE starter kit | 2280, Key M | 4GB | $212.50 | 0 on hand; backorders shipping Sept 29 to Oct 13, 2026 |
| [AAEON UP Shop](https://up-shop.org/default/hailo10-8g-m2-key.html) | Hailo-10H M.2 2280 M key [8G RAM], no heatsink (passive heatsink +$15) | 2280, Key M | 8GB | $229.00 | "Schedule TBD"; ships from Taiwan |
| [AAEON UP Shop](https://up-shop.org/default/hailo10-2g-m2-key.html) | Hailo-10H M.2 2280 M key [2G RAM] | 2280, Key M | 2GB | $119.00 | "Schedule TBD" |

[Hailo's spec](https://hailo.ai/products/ai-accelerators/hailo-10h-m-2-ai-acceleration-module/) for the module: M.2 Key M in 2242 or 2280, PCIe Gen 3 x4, 4GB or 8GB LPDDR4/4X on module, 40 TOPS INT4 (20 TOPS INT8), about 2.5W typical, x86 or ARM hosts, Linux, Windows and Android. Hailo names Mouser and Farnell as distributors.

## Fit with the robot build

On a Pi 5 the AI HAT+ 2 beats the module on price, RAM and availability. The M.2 module only wins if the card must be removable or must share a dual-slot carrier with an NVMe drive.

| Path | Parts | Cost (USD) | Notes |
|---|---|---:|---|
| Pi 5 8GB + AI HAT+ 2 | board $175 + HAT $200 | $375 | 8GB accelerator RAM; in stock at PiShop |
| Pi 5 8GB + M.2 HAT+ + Mouser 2242 module | board $175 + [M.2 HAT+](https://www.pishop.us/product/raspberry-pi-m-2-hat-for-pi-5/) $12 + module $212.50 | $399.50 | 4GB accelerator RAM; backorder |
| Jetson Orin Nano Super devkit (current plan) | devkit $399 | $399 | 8GB shared RAM, 67 TOPS GPU; in stock at Micro Center |

- The official M.2 HAT+ takes 2230 and 2242 cards only, so the 2280 modules from Mouser and AAEON need a different carrier.
- The Pi 5 exposes one PCIe lane, so the x4 module runs at x1 on either Pi path.
- On the Jetson devkit, the 2230 slot is too short for any Hailo-10H module, and the 2280 slot has no standoff at the 42mm position, so a 2242 card would need a spacer or adapter. Hailo driver support on JetPack was not checked, and the Orin Nano already carries its own 67 TOPS GPU.

## Related Hailo-8 and Hailo-8L kits at CanaKit

CanaKit's [Quick-Start AI Kit (assembled)](https://www.canakit.com/canakit-raspberry-pi-5-quick-start-ai-kit.html) at $339.95 is in stock and contains the original AI Kit: the removable Hailo-8L M.2 2242 module on an M.2 HAT+. That module was not in stock anywhere in the September 17 search, and the standalone $70 [AI Kit](https://www.canakit.com/raspberry-pi-ai-kit.html) is still sold out.

The other listings are soldered [AI HAT+](https://www.canakit.com/raspberry-pi-ai-hat-13.html) boards.

| Option | Chip | Price (USD) | Stock |
|---|---|---:|---|
| Quick-Start AI Kit (assembled): Pi 5 8GB, AI Kit with M.2 HAT+ and Hailo-8L module, 128GB microSD, case, cooler, PSU, cables | Hailo-8L, 13 TOPS, removable M.2 2242 | $339.95 | In Stock |
| AI HAT+ 13 TOPS, unit only (RSP-AI-13T) | Hailo-8L, soldered | $70.00 | In Stock |
| AI HAT+ 13 TOPS with case, fan and heat sink (RSP-AI-13T-BLK-HFE-1) | Hailo-8L, soldered | $99.95 | In Stock |
| [Quick-Start AI Kit 13 TOPS](https://www.canakit.com/canakit-raspberry-pi-5-quick-start-ai-13-26-tops-kit.html), Pi 5 8GB (PI5-8GB-AI128-C4-WHT-13T) | Hailo-8L, soldered | $339.95 | not shown |
| Quick-Start AI Kit 26 TOPS, Pi 5 8GB (PI5-8GB-AI128-C4-WHT-26T) | Hailo-8, soldered | $379.95 | not shown |
| Quick-Start AI Kit 26 TOPS, Pi 5 16GB (PI5-16GB-AI128-C4-WHT-26T) | Hailo-8, soldered | $509.95 | not shown |

## Sources

Pages opened on September 17 and 18, 2026.

- [CanaKit: Raspberry Pi AI HAT+ 2](https://www.canakit.com/raspberry-pi-ai-hat-2.html)
- [CanaKit: Pi 5 8GB Dual Cooling GenAI Kit, 256GB Flash Edition](https://www.canakit.com/canakit-raspberry-pi-5-8gb-dual-cooling-genai-kit-256gb-flash-edition-assembled.html)
- [CanaKit: Raspberry Pi 5 category](https://www.canakit.com/raspberry-pi-5)
- [CanaKit: Quick-Start AI Kit (assembled), M.2 Hailo-8L](https://www.canakit.com/canakit-raspberry-pi-5-quick-start-ai-kit.html)
- [CanaKit: Quick-Start AI Kit 13/26 TOPS](https://www.canakit.com/canakit-raspberry-pi-5-quick-start-ai-13-26-tops-kit.html)
- [CanaKit: Raspberry Pi AI HAT+](https://www.canakit.com/raspberry-pi-ai-hat-13.html)
- [CanaKit: Raspberry Pi AI Kit](https://www.canakit.com/raspberry-pi-ai-kit.html)
- [Raspberry Pi: AI HAT+ 2](https://www.raspberrypi.com/products/ai-hat-plus-2/)
- [PiShop: AI HAT+ 2](https://www.pishop.us/product/raspberry-pi-ai-hat-2/)
- [PiShop: M.2 HAT+](https://www.pishop.us/product/raspberry-pi-m-2-hat-for-pi-5/)
- [Mouser: HM22HB2C2XBE, 2242, 4GB](https://www.mouser.com/en/ProductDetail/Hailo/HM22HB2C2XBE?qs=KLj0QfLrw0Hf8avtQzfKHw%3D%3D)
- [Mouser: HM22HB2C2XAE, 2280, 4GB](https://www.mouser.com/en/ProductDetail/Hailo/HM22HB2C2XAE?qs=KLj0QfLrw0HPbIW5j4W%2FNg%3D%3D)
- [AAEON UP Shop: Hailo-10H 2280, 8GB](https://up-shop.org/default/hailo10-8g-m2-key.html)
- [AAEON UP Shop: Hailo-10H 2280, 2GB](https://up-shop.org/default/hailo10-2g-m2-key.html)
- [Hailo: Hailo-10H M.2 module](https://hailo.ai/products/ai-accelerators/hailo-10h-m-2-ai-acceleration-module/)
