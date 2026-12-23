---
title: "Cloud model cost: Same price per token, so why was one bill 22% higher?"
description: "Recorded phone walks, re-asked in the cloud: two models billed at the same rate cost different amounts for the same 452 pictures, because one counted more tokens and wrote more."
date: 2026-12-05
tldr:
  - "In September 2026 we sent four cloud vision models the same 452 pictures from recorded phone walks. Claude Opus 5 and Opus 4.5 were billed at the same rate per token, yet Opus 5's bill was 22% higher."
  - "Opus 5 counted the same instructions as 646 tokens where Opus 4.5 counted 491, and it wrote 150 output tokens per picture against 88."
  - "A second pair, GPT-6 Astra and Fable 5.1, also shared a rate. Astra cost $7.77 and Fable $12.40, mainly because Astra counted each picture as 610 tokens against about 1,200."
  - "Halving the picture's width and height cut Fable's cost per picture by 36%, but that was checked on one easy close-up only. Every number is from recorded walks re-asked in the cloud, at the rates this account was billed at the time."
---

In September 2026 the robot's cloud model was Claude Opus 4.5. It is a large vision language model, a model that reads a picture and answers in words. The robot asks it when it is unsure what it is looking at, and every question is paid for.

Three newer models had just become available. We sent all four the same 452 recorded pictures to compare them, and recorded what each run cost.

One result made no sense at first. Opus 5 and Opus 4.5 were billed at exactly the same rate. Yet for the same pictures and the same instructions, Opus 5's bill was 22% higher. A robot pays for every question it asks, so a fifth more on each one adds up.

Picture two taxis with the same fare per mile. One still charges more for the same trip, because its meter counts the distance differently and it takes a longer way around. That is what happened here.

The price per token was the same. The newer model counted more tokens for the same instructions and wrote longer answers. Every number in this article comes from recorded phone walks, re-asked in the cloud, at the rates this account was billed at the time. The Rover played no part.

## Models are billed by the token

A token is the unit in which these models count what they read and what they write. It is a piece of a word, or a patch of a picture.

A call is billed in two parts. The input is what the model reads, here a picture plus written instructions. The output is what it writes back, here a short answer in a fixed format with a reason.

The two parts have different prices. A token written cost five times a token read for every model in this test. The rates below are per million tokens, and the cost is for all 452 pictures.

| Model | Read | Written | Cost |
|---|---:|---:|---:|
| Opus 4.5 | $5.50 | $27.50 | $5.31 |
| Opus 5 | $5.50 | $27.50 | $6.46 |
| Fable 5.1 | $11.00 | $55.00 | $12.40 |
| GPT-6 Astra | $11.00 | $55.00 | $7.77 |

So the bill for one question depends on more than the price list. It also depends on how many tokens a model counts in the same picture and the same words, and on how much it chooses to write. Two models can share a price list and still differ on both.

## Subtracting the picture showed where the tokens went

To see where the tokens went, we sent each model the same instructions twice, once with the picture and once without. Then we subtracted. The difference is what the picture cost in tokens, and the rest is the text.

The next table shows the input tokens each model counted for one picture of 1280 by 720 pixels, with identical instructions.

| Model | Text | Picture | Total |
|---|---:|---:|---:|
| Opus 4.5 | 491 | 1,200 | 1,691 |
| Opus 5 | 646 | 1,199 | 1,845 |
| Fable 5.1 | 648 | 1,199 | 1,847 |
| GPT-6 Astra | 452 | 610 | 1,062 |

## Opus 5 read the same words as more tokens, and wrote more

The two Opus models saw the picture the same way, 1,199 tokens against 1,200. The difference was in the text. Opus 5's newer way of cutting text into tokens (its tokenizer) counted the same instructions as 646 tokens where Opus 4.5 counted 491.

Then there was the answer. Opus 5 wrote 150 output tokens per picture, against Opus 4.5's 88. Output tokens are the expensive kind, so the longer answers did more to the bill than the longer count of the instructions.

Those two effects explain the gap. Over the 452 pictures Opus 5 cost $6.46 and Opus 4.5 $5.31, with no change in price.

## The same effect, bigger, between two other models

The first table holds a larger case. GPT-6 Astra and Fable 5.1 shared a rate, twice the Opus rate. Yet over the same 452 pictures Astra cost $7.77 and Fable $12.40.

Here the picture made the difference. Astra counted the same picture as 610 tokens, where every Claude model counted about 1,200, roughly half. Its text counting was also about 30% tighter on the identical instructions. In all it read 43% fewer input tokens per picture, which accounts for most of the gap.

## A smaller picture is cheaper, on one easy case

That suggested a lever. The picture made up about 65% of Fable 5.1's input tokens, so a smaller picture should cost less.

We sent Fable 5.1 one picture at 640 by 360 pixels instead of 1280 by 720. Its cost per picture fell by 36%, from $0.0272 to $0.0174. That is close to Astra's $0.0161 at full size.

It was a single close-up picture, with the target filling the view. That is the easiest possible case. The pictures that would suffer are distant ones, where the target is a handful of pixels.

Re-running the whole comparison at the smaller size would have cost about $12. I have no record of that re-run, so the saving is untested where it matters.

## What the bill leaves out

Cost per question is one column among several, and these results have limits.

- Billed rates, one account. The rates are what this account was charged in September 2026, read from its own billing records. Another buyer's will differ.
- One room. The 452 pictures come from six walks in one room in one session. A different prompt or a busier room would change the token counts.
- Cost and quality are separate columns. Opus 5 was more expensive. It was also the only one of the four that never claimed a target that was missing. Opus 4.5 was the cheapest and the fastest, and last on finding targets.

## In December, a lower price hid a longer answer

The same thing showed up in December 2026. We ran a 50-picture pilot (a small first run, to size the full test) of Google's Gemini Robotics-ER 2 against Claude Opus 5.5, the model I chose to compare it with.

At that month's prices Gemini cost $0.0044 a call and Opus 5.5 $0.0109, less than half. However, Gemini wrote a median (the middle value) of 535 output tokens per picture, counting the tokens it spent thinking before it answered. Opus 5.5 wrote 129. It was cheaper only because its price per token was lower.

That price was due to double in January 2027. At the new price Gemini would still be about 20% cheaper a call than Opus 5.5.

## What it led to

In September the robot's cloud model stayed the same. Opus 4.5 remained the cheapest of the four on this test.

What changed was how we compare costs. We now run each model on our own pictures and our own instructions to see what a question costs, instead of reading it off the price list.

The full comparison, with every model's accuracy and speed, is in [Vision-language models: Which cloud one should the robot ask when it is unsure?](../vision-language-models-which-vision-model/) The same test showed that the words used to name a target can move a model's score more than the model itself, the subject of [Vision-language models: Was ours blind, or just strict about the word 'grey'?](../../articles/vision-language-models-the-word-grey/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- September models, all on Amazon Bedrock: Claude Opus 4.5 (`us.anthropic.claude-opus-4-5-20251101-v1:0`), Claude Opus 5, Claude Fable 5.1 and OpenAI GPT-6 Astra.
- Setup: 452 frames from six recorded walks, replayed through the deployed `/navigate` service with the `default` prompt and the same target words, six frames at a time. 1,808 calls, zero errors, $31.93 in all.
- Token split: the identical prompt sent with and without the 1280×720 image, and the two input counts subtracted.
- Rates: the billed unit cost for this AWS account, read from Cost Explorer grouped by service, not from a published price list. Bedrock charged exactly 10% over Anthropic's first-party list price, confirmed on three models.
- Downscaling: one close-up frame at four sizes, from 1280×720 to 448×252, on Fable 5.1 and GPT-6 Astra. All eight calls answered correctly.
- December pilot: `gemini-robotics-er-2-preview` on the Gemini API (v1beta, thinking medium) at $1 / $5 per million tokens in and out to December 31, 2026, $2 / $10 after; Opus 5.5 on Bedrock (effort low) at $4.40 / $22.00. Costs are the mean per call.

</aside>

The records behind these numbers are in the notebook entry, [Cloud model cost: Same price per token, so why was one bill 22% higher?](../../notebook/cloud-model-cost-same-price-two-bills/).

Update, December 2026. Amazon Bedrock marked Claude Opus 4.5 as a legacy model on November 23, 2026. In December the robot's live route moved to Claude Opus 5.5, the comparison model in the December pilot.
