---
title: "Same price per token. Why was one model's bill 22% higher?"
description: "Recorded phone walks, re-asked in the cloud: two models billed at the same rate cost different amounts for the same 452 pictures, because one counted more tokens and wrote more."
date: 2026-12-09
tags: [vision-models, cost, evaluation, tokens]
draft: false
---

In September 2026 the robot's cloud model was Claude Opus 4.5, a large vision language model (a model that reads a picture and answers in words) that the robot asks when it is unsure what it is looking at. Each question is paid for. When three newer models became available, we sent all four the same 452 recorded pictures to compare them, and recorded what each run cost.

One result made no sense at first. Claude Opus 5 and Opus 4.5 were billed at exactly the same rate. Yet for the same pictures, the same instructions and the same question, Opus 5's bill was 22% higher. For a robot that pays for every question it asks, a fifth more per question adds up.

Picture two taxis with the same fare per mile. One still charges more for the same trip, because its meter counts the distance differently and it takes a longer way round. The fare was never the difference; the counting was. That is what happened here: the price per token was the same, but the newer model counted more tokens for the same prompt and wrote longer answers. Every number in this entry comes from recorded phone walks, re-asked in the cloud, at the rates this account was billed in September 2026. None comes from the Rover.

## Models are billed by the token, not by the question

A token is the unit in which these models count what they read and what they write: a piece of a word, or a patch of a picture. A call is billed in two parts. The input is what the model reads, here a picture plus written instructions. The output is what it writes back, here a short answer in a fixed format with a reason.

The two parts have different prices. Opus 4.5 and Opus 5 were each billed $5.50 per million input tokens and $27.50 per million output tokens. A token written costs five times a token read.

So the bill for one question is not set by the price list alone. It also depends on how many tokens the model counts in the same picture and the same instructions, and how much it chooses to write. Two models can share a price list and still differ on both.

## Subtracting the picture showed where the tokens went

To see where the tokens went, we sent each model the same instructions twice, once with the picture and once without, and subtracted. The difference is what the picture cost in tokens; the rest is the text.

The table shows the input tokens each model counted for one picture, 1280 by 720 pixels, with byte-identical instructions.

| Model | Text | Picture | Total in |
|---|---:|---:|---:|
| Opus 4.5 | 491 | 1,200 | 1,691 |
| Opus 5 | 646 | 1,199 | 1,845 |
| Fable 5.1 | 648 | 1,199 | 1,847 |
| GPT-6 Astra | 452 | 610 | 1,062 |

## Opus 5 read the same words as more tokens, and wrote more

The two Opus models saw the picture the same way: 1,199 tokens against 1,200. The difference was in the text. Opus 5's newer way of cutting text into tokens counted the same instructions as 646 tokens rather than 491.

Then there was the answer. Opus 5 wrote 150 output tokens per picture, against Opus 4.5's 88. Output tokens are the expensive kind, so the longer answers did more to the bill than the longer count of the instructions.

Together those two effects are the whole story. Over the 452 pictures Opus 5 cost $6.46 and Opus 4.5 $5.31. Not a price change; a token-count change.

## The same effect, bigger, between two other models

The same test held a larger case. GPT-6 Astra and Fable 5.1 were both billed $11.00 per million input tokens and $55.00 per million output, twice the Opus rate. Yet over the same 452 pictures Astra cost $7.77 and Fable $12.40.

Here the picture made the difference. Astra counted the same picture as 610 tokens, where every Claude model counted about 1,200, roughly half. Its text counting was also about 30% tighter on the identical instructions. Together it read 43% fewer input tokens per picture, which accounts for most of the price gap.

That suggested a lever: send a smaller picture, and the picture costs fewer tokens. At 640 by 360 pixels instead of 1280 by 720, Fable 5.1's cost per picture fell by 36%. But that was checked on a single close-up picture where the target filled the view, the easiest possible case. The pictures that would suffer are distant ones, where the target is a handful of pixels. Re-running the comparison at the smaller size would cost about $12; we have no record of that re-run, so the saving is untested where it matters.

## What the bill does not tell you

Cost per question is one column among several, and these results have limits.

- **Billed rates, one account.** The prices are what this account was charged in September 2026, read from its own billing records, not from a published price list. They will not match every buyer's.
- **One room.** The 452 pictures come from six walks in one room on one evening. A different prompt or a busier room would change the token counts.
- **Cost is not quality.** Opus 5 was dearer, but it was also the only model that never claimed a target that was not there. Opus 4.5 was the cheapest and the fastest, and last on accuracy.

The lesson came back in December 2026, in a 50-picture pilot comparing Google's Gemini Robotics-ER 2 with Claude Opus 5.5, the model chosen to compare it against. At that month's prices Gemini cost less than half as much per call, yet it wrote about 535 output tokens per picture against Opus 5.5's 129, thinking included. It was cheaper only because its price per token was lower, and that price was due to double in January 2027.

## What it led to

The robot's cloud model was not changed: Opus 4.5 stayed in use, and it remained the cheapest of the four on this test. What changed was how we compare costs. A price list says what a token costs; only a run on our own pictures and our own instructions says what a question costs, and that is the number a robot pays. The full comparison, with every model's accuracy and speed, is in [Which cloud model should the robot ask when it is unsure?](../which-vision-model/). The same test also showed that the words used to name a target can move a model's score more than the model itself, the subject of [Was our vision model blind, or just strict about the word 'grey'?](../the-word-grey/)
