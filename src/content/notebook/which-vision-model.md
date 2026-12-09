---
title: "Which cloud model should the robot ask when it is unsure?"
description: "Four cloud vision models judged the same 452 recorded frames, and later a robotics model joined. The biggest effect was not the model but how the target was described."
date: 2026-12-05
tags: [vision-models, evaluation, perception, cost]
sourceArtifact: "3b0d2a21-ab2f-40de-8369-b00d8ef1d041"
---

When the robot's own models cannot settle a question, it asks a large vision language model in the cloud: a model that reads a picture and answers in words. That call costs money and takes seconds, and at the end of a search its answer can decide whether the mission ends "found". So the model behind it matters, and new ones keep arriving.

In September 2026 three new models became available on Amazon Bedrock, the service the robot calls. We asked whether any of them should replace the one in use, Claude Opus 4.5. In December 2026 we asked the same of Google's robotics model. For that test the owner chose Claude Opus 5.5, a newer Anthropic model, as the one to compare against; Opus 4.5 stayed in use on the robot's live route.

The short answer both times: no change on this evidence. One new model never missed a target, and another never claimed one that was not there. But the biggest effect we measured was not the model at all. It was how the target was described.

## Replaying the same pictures to every model

Comparing two live searches by two models is not a fair test. The path a search takes is steered by whichever model is answering, so a difference in results mixes the model's skill with where the camera happened to point.

So we replayed recorded pictures instead. The pictures came from recorded walks, not the robot: a person pushing a phone on a low wheeled rig through a room, looking for a named object. Every model saw the same 452 frames, with the same prompt and the same target words, sent through the robot's real cloud service. The question was simple: is the target visible in this frame? No model drove anything, in the simulator or on the robot.

Four walks had the target in view on 212 frames; they measure recall, how often a model finds a target that is there. Two walks had no target at all, 157 frames that we checked by eye; any "yes" there is a real false positive.

We also kept a known flaw out of the score. Most frame labels were proposed by another detector, which loses the target at very close range. A model that correctly says "visible" on such a frame would look wrong, so those disagreements were reported separately and never counted as errors.

## One model never missed, one never invented

All 1,808 calls came back with no errors. The costs below are at the rates this account was billed in September 2026.

| Model | Recall (212 frames) | False positives (157 empty frames) | Median time | Cost, 452 frames |
|---|---:|---:|---:|---:|
| Opus 4.5 (then in use) | 88% | 2 | 2.9 s | $5.31 |
| Opus 5 | 92% | 0 | 3.0 s | $6.46 |
| Fable 5.1 | 100% | 1 | 4.2 s | $12.40 |
| GPT-6 Astra | 99% | 5 | 4.3 s | $7.77 |

Fable 5.1 found the target in all 212 frames, but at 2.3 times the cost of the model in use. Opus 5 was the only one that never claimed a target that was not there, at the same speed. GPT-6 Astra traded the other way: almost perfect recall, but 5 of the run's false positives were its, and it was the slowest at the 90th percentile, 7.0 seconds, which matters for a robot waiting on an answer. Opus 4.5 was last on both accuracy measures, though cheapest and fastest.

## The worst scores came from the words, not the eyes

The numbers looked like a ranking until we read the models' reasons.

On one walk Opus 4.5 scored 57%. Every miss read the same way: "I see a black backpack on the floor... but I'm searching for a grey backpack which is not visible." It found the bag every time, then rejected it on colour. The bag is charcoal, which is defensibly either. The other three models accepted it. That 57% measured strictness about the word "grey", not blindness.

The false positives told a similar story. Every one, across all four models, was the same object: black luggage on a dresser with a small red tag, just visible at the top edge of the frame. Three models called it "the red backpack". Zooming in confirmed a luggage tag. Only Opus 5 never fell for it.

So two of the four models' worst habits came from how the target was named. Before spending on a better model, spend on better descriptions: an unambiguous colour, or no colour at all.

## The same picture is not the same price

In September 2026, GPT-6 Astra and Fable 5.1 were billed at exactly the same rate per token, the unit in which models count their input and output. Yet Astra cost $7.77 for the run and Fable $12.40. We sent each the same frame twice, once with the image and once without, and subtracted. Astra counted the frame as 610 tokens; every Claude model counted it as about 1,200. Its text counting was also tighter, so overall it read 43% fewer input tokens.

The same effect explained why Opus 5 cost 22% more than Opus 4.5 at an identical rate: its newer text counting made the same prompt longer, and it wrote 150 output tokens per frame against 88. Not a price change; a token-count change.

Shrinking the picture shrinks the bill too. Sent at 640 by 360 pixels instead of 1280 by 720, Fable 5.1's cost per frame fell by 36%. But that was checked only on an easy close-up frame. The frames most likely to break are distant ones, where the target is a handful of pixels, so the saving is untested where it matters.

We did not change the model on this evidence. Six walks in a single room, recorded on one evening, are not enough, and almost the entire spread between models came from two walks with an ambiguous colour word. If a change were wanted anyway, Opus 5 was the defensible one.

## A robotics model, three months later

In December the robot's live route still used Claude Opus 4.5. For this test the owner picked Claude Opus 5.5 as the model to compare against, the model already set for the project's room-naming question. Google's Gemini Robotics-ER 2, a model built for robots that reads a scene, points at things and reasons about space, was the obvious challenger. It would only answer the same question; it would never drive the motors.

This time the test frames were labelled entirely by people, and the empty frames included seven of the teal storage bin that an earlier cloud model had mistaken for a blue bottle 34 times. A 50-frame pilot came first, to size the full run.

| Pilot, 50 frames | Found the target (of 25) | False positives (of 25) | ...of them the teal bin | Median time |
|---|---:|---:|---:|---:|
| Opus 5.5 (comparison) | 25 | 4 | 4 | 2.35 s |
| Gemini Robotics-ER 2 (preview) | 24 | 5 | 5 | 3.17 s |

The same trap caught both: every false positive from either model was the teal bin, and neither invented the target on the other 18 empty frames. Both answered within the robot's 8-second arrival deadline every time. At December 2026 prices Gemini was cheaper per call, but it wrote about 535 output tokens a frame against Opus 5.5's 129, thinking included, it was a rate-limited preview, and its price was due to double in January 2027.

We had written the bars for the full run before any call. We dropped the full run on 5 December instead: the pilot read as a tie on identity, and under the robot's tiered search the cloud is rarely asked to steer. Nothing was switched, and the live route kept Opus 4.5. The question reopens if Gemini leaves preview or the robot starts asking the cloud to steer often.

## What it led to

The cloud model in use stayed, and the clearest lesson was cheap: describe the target well, because the words changed the scores more than the choice of model did. Both tests also showed the same weakness, a model claiming a target that is not there, which is why the robot treats the cloud as a last resort behind its own stricter checks. With the robot's eyes and brain chosen, the next chapter, "Wiring it together", turns to how the parts talk: the phone, the brain, the robot and its navigation software.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Model evaluation, 22 September 2026, with an update from 5 December 2026.*

Four cloud vision-language models answered the same question about the same 452 robot-camera frames. One was perfect. One never guessed wrong. The biggest effect we found was not the model at all.

| Models | Frames | Calls | Errors | Cost |
|---|---|---|---|---|
| 4 | 452 | 1,808 | 0 | $31.93 |

The frames come from recorded walks: a phone pushed on a low wheeled rig, not the Rover itself. This is a perception test on fixed frames. No model drove anything, in the simulator or on the robot.

## Summary

> **Update, 5 December 2026: Opus 5.5 against Gemini Robotics-ER 2.** Opus 5.5 was chosen as the comparison model; the live `/navigate` route still runs Opus 4.5. A new comparison puts Opus 5.5 beside Google's robotics model, Gemini Robotics-ER 2. The first 50 frames are in the last section, [Update: Opus 5.5 against Gemini Robotics-ER 2](#update-opus-55-against-gemini-robotics-er-2). The full run was dropped on 2026-12-05: nothing was switched.

- **Fable 5.1 was perfect on recall.** It found the target in all 212 frames where a target was present, and it is the most expensive, at 2.3x the default as of September 2026.
- **Opus 5 never produced a false positive.** The only model of the four that never claimed to see a target that wasn't there, at the same latency as the default as of September 2026.
- **GPT-6 Astra trades precision for recall.** 99% recall, but 5 of the 7 false positives in the entire run are its, and it is slowest at the 90th percentile.
- **Opus 4.5, the default as of September 2026, is last on both accuracy axes**, though it remains the cheapest and the fastest.
- **No default change is recommended on this evidence alone.** One room is not enough, and the largest single effect measured was not the model: it was how the target was described.

## Background

### The system

*vision-picar* is an indoor autonomous robot project. A camera frame goes to a cloud vision-language model, which answers a fixed set of questions about the scene (*is the target visible? which way? is the path clear?*) and returns one action: `FORWARD`, `LEFT`, `RIGHT` or `STOP`. That endpoint is called `/navigate`, and the model behind it is configurable.

A **walk** is a recording: a person pushes a phone on a low wheeled rig through a room looking for a named object, and every frame plus the model's answer is saved. Walks are the project's test data.

### Why this evaluation

Three new models became available on Amazon Bedrock. The question was whether any of them should replace **Claude Opus 4.5**, the `/navigate` default since 29 August 2026.

## What was evaluated

Each model answered one question about the same 452 images: *is the target object visible in this frame?* Four walks with the target present supply **recall**. Two walks where the target is genuinely absent supply **precision**.

| Walk | Frames | Target present | Role |
|---|---:|---:|---|
| a-white-phone-charger…203250 | 84 | 41 | recall |
| a-white-phone-charger…203355 | 92 | 77 | recall |
| grey-backpack…203748 | 89 | 71 | recall |
| grey-backpack-opus-4-5…210743 | 30 | 23 | recall |
| grey-backpack…203627 | 92 | 0 | precision |
| red-backpack…203152 | 65 | 0 | precision |
| **Total** | **452** | **212** | |

The two zero-target walks were checked frame-by-frame by eye before use, which is what makes them a clean precision measurement.

## Methodology

### Replay, not fresh walks

Comparing two live walks by two models is not a controlled experiment. A walk is a physical path, and the path is itself steered by whichever model is answering, so the difference between two walks mixes model quality with where the operator happened to point the camera.

**Replay holds the pixels fixed and varies exactly one thing.** Every model saw byte-identical images, the same prompt wording, and the same target string, called against the deployed production service rather than the API directly, so the measurement includes the real prompt, the real JSON parsing and the real model resolution.

### Ground truth, and its limits

Each walk carries per-frame visibility labels. **These are mostly machine-proposed** (by OWLv2, an open-vocabulary detector) with only a handful of frames reviewed by a person. They are a strong prior, not truth, and they have one systematic flaw: **at very close range the detector loses the target.** Frames showing the backpack filling the entire view are labelled *not visible*. A model that correctly says "visible" there would be scored as wrong.

> **So the scoring keeps two populations apart.**
>
> **Verified-negative walks (157 frames).** Both were checked by eye: one searches a hotel room and never finds the target, the other wanders into a bathroom and ends facing a door. A visibility claim here is a *real* false positive.
>
> **Target-present walks (295 frames, 212 positive).** Recall is measured here, but frames where the model says "visible" and the label says "not" are reported separately and **never counted as errors**, because some are the model being right and the label being wrong.

That separation is the difference between a number you can act on and one you would have to retract later.

## The numbers

### Accuracy: finding targets without inventing them

Higher recall is better; fewer false positives is better. The ideal model has 100% recall and zero false positives.

| Model | Recall | Misses | False pos. (of 157 verified-empty frames) | FP rate | Median latency | Cost (452 frames) |
|---|---:|---:|---:|---:|---:|---:|
| Opus 4.5 (default) | 88% | 26 | 2 | 1.3% | **2.9s** | **$5.31** |
| Opus 5 | 92% | 17 | **0** | **0.0%** | 3.0s | $6.46 |
| Fable 5.1 | **100%** | **0** | 1 | 0.6% | 4.2s | $12.40 |
| GPT-6 Astra | 99% | 2 | 5 | 3.2% | 4.3s | $7.77 |

Recall is measured on 212 target-present frames; false positives on 157 frames verified to contain no target. Opus 5 is the only model with zero false positives; Fable 5.1 is the only one at 100% recall.

### Per-walk detail

| Walk | Opus 4.5 | Opus 5 | Fable 5.1 | GPT-6 Astra |
|---|---|---|---|---|
| charger …203250 | 100% (41/41) | 90% (37/41) | 100% (41/41) | 100% (41/41) |
| charger …203355 | 100% (77/77) | 95% (73/77) | 100% (77/77) | 99% (76/77) |
| grey-backpack …203748 | 77% (55/71) | 92% (65/71) | 100% (71/71) | 100% (71/71) |
| grey-backpack …210743 | 57% (13/23) | 87% (20/23) | 100% (23/23) | 96% (22/23) |
| grey-backpack …203627 (empty) | 0 FP | 0 FP | 0 FP | 0 FP |
| red-backpack …203152 (empty) | 2 FP | **0 FP** | 1 FP | 5 FP |

Opus 5's aggregate recall win over Opus 4.5 is *a trade, not a sweep*: it loses 8 frames on the charger walks and gains 17 on the backpack walks.

## What I'd actually conclude

**Fable 5.1 got every single visible frame: 212 of 212.** That is the standout result, and it was not expected to come back clean. It costs 2.3x the default as of September 2026.

**Opus 5 is the interesting one, and not for the reason the aggregate suggests.** It is the only model that never produced a false positive. But its recall advantage is a trade rather than dominance.

**GPT-6 Astra buys recall with precision.** 5 of the 7 clean false positives in the whole run are its, and it is slowest at the 90th percentile (7.0s), which matters for a robot loop with a timeout.

**Opus 5 costs 22% more than Opus 4.5 despite an identical rate card.** It emits 150 output tokens per frame against 88. Same price per token, more words.

> **Recommendation**
>
> **Do not promote anything to default on this evidence alone.** One room, one session, and the largest effect measured was not the model.
>
> If a default change is wanted anyway, **Opus 5 is the defensible one**: zero false positives, better net recall, same latency, about $1.15 more per 452 frames. **Fable 5.1 is right only if a missed frame costs more than 2.3x the money.**
>
> The cheapest next step is one walk **in a different room with an unambiguously-described target**. That separates "Opus 4.5 is strict" from "Opus 4.5 is worse", which this dataset cannot.

## The finding that matters most

### Opus 4.5's bad walks are a colour judgement, not a detection failure

On one walk Opus 4.5 scored 57%. Every single miss reads like this:

> "I see a black backpack on the floor in the center-right area, but I'm searching for a grey backpack which is not visible"
> (Opus 4.5, frame 0005)

> "There is a dark bag visible on the right side of the image but it appears to be black, not grey"
> (Opus 4.5, frame 0013)

It finds the bag in every frame and then **disqualifies it on colour**. The bag is charcoal: defensibly either. The other three models accept it. So that 57% measures strictness about the word *"grey"*, not blindness.

### All seven false positives are the same object

Every clean false positive across all four models is one thing: **black luggage on a dresser with a small red baggage tag** clipping the top edge of frame. Three models call that "the red backpack":

> "A red object resembling the backpack is visible on top of the dresser in the left third"
> (Fable 5.1)

> "The red backpack is partially visible on the furniture to the left"
> (GPT-6 Astra)

Zooming confirms a luggage tag, not a backpack. The labels are correct; the models over-claim from a red fragment at the edge of view. This is the exact trap Opus 4.5 was previously credited with resisting: it was once *"the only model that refused to call a red blanket a red backpack."* Here it falls for it twice. **Only Opus 5 never does.**

> **Practical implication**
>
> Two of the four models' worst behaviours are driven by how the target is *named*, not by how well they see. Before spending on model selection, spend on target descriptions: unambiguous colour terms, or no colour term at all.

## Why is GPT-6 Astra cheaper than Fable 5.1?

They are billed at **exactly the same rate**: $11.00 per million input tokens, $55.00 per million output. Yet Astra cost $7.77 for the run and Fable 5.1 cost $12.40. The difference is entirely tokenization: **the same picture is not the same number of tokens.**

This was isolated by sending the identical prompt to each model twice, once with the image and once without, and subtracting.

### Input tokens per frame, split by what they pay for

Identical 1280x720 image, identical prompt text.

| Model | Prompt-text tokens | Image tokens | Total input tokens |
|---|---:|---:|---:|
| Opus 4.5 | 491 | 1,200 | 1,691 |
| Opus 5 | 646 | 1,199 | 1,845 |
| Fable 5.1 | 648 | 1,199 | 1,847 |
| GPT-6 Astra | 452 | 610 | 1,062 |

Astra charges 610 tokens for the same frame where every Claude model charges about 1,200 (roughly half), and its text tokenizer is about 30% tighter on byte-identical prompt text. Together: 43% fewer input tokens.

### The same mechanism explains an oddity in Opus 5's cost

Opus 5 and Opus 4.5 have an identical rate card, yet Opus 5 cost 22% more. They share an image tokenizer (1,199 against 1,200 tokens for the same picture), but Opus 5's newer *text* tokenizer counts the same prompt as 646 tokens rather than 491, and it writes 150 output tokens per frame against 88. Not a price change; a token-count change.

### Shrinking the image shrinks the bill

Cost per frame against the frame resolution sent to the model.

| Resolution | Fable 5.1 | GPT-6 Astra |
|---|---:|---:|
| 448x252 | $0.0157 (-42%) | $0.0122 |
| 640x360 | $0.0174 (-36%) | $0.0136 |
| 896x504 | $0.0204 (-25%) | $0.0159 |
| 1280x720 | $0.0272 | $0.0161 |

At 640x360, Fable 5.1 costs $0.0174, close to Astra's full-resolution $0.0161. Downscaling roughly erases the price gap.

> **Caveat on that lever**
>
> Every one of those eight calls returned the correct answer, but on a single close-up frame where the target fills the view, the easiest possible case. The frames that would break are distant ones, where a target is a handful of pixels. Re-running the recall comparison at 640x360 (about $12 on this corpus) would show whether the 36% saving is free or paid for in misses.

## Limitations

Read every number above against these.

- **One room, one session.** Six walks recorded in a single hotel room on one evening. Nothing here generalises to other environments yet.
- **Ground truth is machine-proposed** and known to fail at close range, so recall is *understated* for all four models.
- **This measures perception, not navigation.** All six walks were recorded under Opus 4.5, so the path is fixed. No model navigated anywhere.
- **Two walks carry most of the signal.** The grey-backpack walks account for almost the entire spread between models, and they are the walks with the ambiguous colour term.
- **Latency was measured through a deployed service**, so it includes network and service overhead, not just model time.

## Reproducing this

The replay calls the deployed `/navigate` endpoint once per frame with the model and prompt wording pinned, six frames concurrently, with backoff that catches transport errors as well as HTTP status codes. Scoring keeps the verified-negative and target-present walks in separate populations.

All cost figures use the **actual billed unit costs** for this AWS account, read from Cost Explorer grouped by service, not a published price list. The AWS Pricing API carries only Claude 2.x and 3 for this region, and the public Bedrock pricing page lists none of these four models.

| Model | Input $/1M | Output $/1M |
|---|---:|---:|
| Claude Opus 4.5 | 5.50 | 27.50 |
| Claude Opus 5 | 5.50 | 27.50 |
| Claude Fable 5.1 | 11.00 | 55.00 |
| OpenAI GPT-6 Astra | 11.00 | 55.00 |

For reference, Bedrock charges exactly 10% over Anthropic's first-party list price, confirmed independently on three models.

Raw per-frame results: 24 JSON files (6 walks x 4 models), one record per frame carrying the action, visibility claim, reasoning, token usage and latency.

## Update: Opus 5.5 against Gemini Robotics-ER 2

*Pilot, 5 December 2026.*

**Gemini Robotics-ER 2** is Google's model built for robots: it reads a scene, points at things and reasons about space. It never drives the motors here; it would only answer the same question the cloud model answers today. **Opus 5.5** is the model chosen to compare against, on Bedrock at low effort; the live `/navigate` route still runs Opus 4.5.

Both models got the same 50 frames and the deployed prompt, one call at a time, with the robot's 8-second arrival deadline. The frames are different from the sections above: every label was settled by a person, and the 25 empty frames include 7 of a **teal storage bin** that an earlier cloud model mistook for a blue bottle 34 times. So these numbers do not line up with the earlier tables.

| Model | Recall | False pos. | ...teal bin | ...other | Median | p95 | Per call |
|---|---:|---:|---:|---:|---:|---:|---:|
| Opus 5.5 (comparison) | **25/25** | **4/25** | 4/7 | **0/18** | **2.35s** | 4.86s | $0.0109 |
| Robotics-ER 2 (preview) | 24/25 | 5/25 | 5/7 | **0/18** | 3.17s | 4.90s | **$0.0044** |

50 frames: 25 with the target in view, 25 without. A pilot sizes the full run's budget; it decides nothing. One frame either way is noise at this size.

### What 50 frames show

- **The same trap catches both.** Every false positive from either model is the teal bin. Neither invented the target on any of the other 18 empty frames.
- **They disagree on 4 frames.** ER 2 missed one grey-backpack frame that Opus 5.5 got. On the teal bin, each was fooled on a frame the other was not: Opus 5.5 on one, ER 2 on two.
- **Both fit the deadline.** No call from either went past 8 s or failed to parse; the slowest were 6.6 s (ER 2) and 6.1 s (Opus 5.5).
- **ER 2 thinks, and it shows in the tokens.** It writes about 535 output tokens per frame against Opus 5.5's 129, thinking included. It is cheaper only because its price is lower: $1 / $5 per million tokens to the end of 2026, then $2 / $10, against $4.40 / $22.00. At 2027 prices it is still about 20% cheaper per call.
- **The preview model is rate-limited.** On a paid key, Google refused 32 of the first 41 calls for its per-minute limit. Those frames were asked again after a wait, and they are not counted as model errors.

> **What would have decided it**
>
> The bars were written before any call. On 493 identity frames and 373 steering frames, ER 2 must make **no more false confirmations** than Opus 5.5, keep recall within **5 points**, answer in time on 99% of calls (95th percentile within 8 s), score within 5 points on steering, parse 99% of the time, and cost no more per mission.
>
> **All met:** a follow-up tries ER 2 behind a switch. **Any failed:** nothing is switched.
>
> **Outcome (2026-12-05): the full run was dropped.** Cloud steering is rare under the tiered policy the robot runs, ER 2 is a slower preview whose price doubles in January, and the pilot read as a tie on identity. Nothing was judged; nothing was switched, and the live route kept Opus 4.5. Reopen if ER 2 leaves preview or the robot starts asking the cloud to steer often.

</details>
