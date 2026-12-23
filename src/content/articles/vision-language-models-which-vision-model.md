---
title: "Vision-language models: Which cloud one should the robot ask when it is unsure?"
description: "Four cloud vision models judged the same 452 recorded frames, and later a robotics model joined. The biggest effect was not the model but how the target was described."
date: 2026-12-05
tldr:
  - "In September 2026 four cloud vision models judged the same 452 frames from recorded walks. They found a target that was there 88% to 100% of the time, and the model in use came last on finding it, though it was the cheapest and fastest."
  - "The words mattered more than the model. On one walk the model in use scored 57% because it rejected a charcoal bag described as grey."
  - "In December a robotics model tied with the comparison model on identifying the target, in a 50-frame pilot."
  - "Both times we kept the model in use, Claude Opus 4.5. I would fix the target's description before paying for a better model."
---

When the robot's own models cannot settle a question, it asks a large vision language model in the cloud, a model that reads a picture and answers in words. That call costs money and takes seconds. At the end of a search, its answer can decide whether the mission ends "found". So the model behind it matters, and new ones keep arriving.

In September 2026 three new models became available on Amazon Bedrock, the service the robot calls. I asked whether any of them should replace the one in use, Claude Opus 4.5.

In December 2026 I asked the same of Google's robotics model. For that test I chose Claude Opus 5.5, a newer Anthropic model, as the one to compare against. Opus 4.5 stayed in use on the robot's live route.

Both times the evidence said keep what we have. One new model never missed a target, and another never claimed one that was absent. However, the biggest effect we measured came from how the target was described, more than from the model.

https://youtu.be/F2N3-9Rl840

## Replaying the same pictures to every model

Comparing two live searches by two models is an unfair test. Whichever model is answering steers the path a search takes. A difference in results then mixes the model's skill with where the camera happened to point.

So we replayed recorded pictures instead. The pictures came from recorded walks. In a walk, a person pushes a phone on a low wheeled rig through a room, looking for a named object.

Every model saw the same 452 frames, with the same prompt and the same target words, sent through the robot's real cloud service. Each model was asked one thing, whether the target was visible in the frame. The models only answered. None of them drove the simulator or the robot.

Four walks had the target in view on 212 frames. They measure recall, how often a model finds a target that is there. Two walks had no target at all, 157 frames that we checked by eye. Any "yes" there is a real false positive.

We also kept a known flaw out of the score. Most frame labels were proposed by another detector, which loses the target at very close range. A model that correctly says "visible" on such a frame would look wrong. So we reported those disagreements separately and never counted them as errors.

## One model never missed, one never invented

All 1,808 calls came back with no errors. In the table, recall is on the 212 frames with the target, "False yes" counts false positives on the 157 empty frames, and the cost is for all 452 frames at the rates this account was billed in September 2026. Opus 4.5 was the model then in use, and the median is the time to answer.

| Model | Recall | False yes | Median | Cost |
|---|---:|---:|---:|---:|
| Opus 4.5 | 88% | 2 | 2.9 s | $5.31 |
| Opus 5 | 92% | 0 | 3.0 s | $6.46 |
| Fable 5.1 | 100% | 1 | 4.2 s | $12.40 |
| GPT-6 Astra | 99% | 5 | 4.3 s | $7.77 |

Fable 5.1 found the target in all 212 frames, at 2.3 times the cost of the model in use. Opus 5 was the only one that never claimed a missing target, at the same speed.

GPT-6 Astra traded the other way. Its recall was almost perfect. However, 5 of the run's false positives were its, and it was the slowest at the 90th percentile (7.0 seconds). That matters for a robot waiting on an answer.

Opus 4.5 was last on recall, though cheapest and fastest.

## The worst scores came from the words

The numbers looked like a ranking until we read the models' reasons.

On one walk Opus 4.5 scored 57%. Every miss read the same way. "I see a black backpack on the floor... but I'm searching for a grey backpack which is not visible." It found the bag every time, then rejected it on color.

The bag is charcoal, which is defensibly either. The other three models accepted it. That 57% measured how strict Opus 4.5 was about the word "grey".

The false positives told a similar story. Every one, across all four models, was the same object. It was black luggage on a dresser with a small red tag, just visible at the top edge of the frame. Three models called it "the red backpack". Zooming in confirmed a luggage tag. Only Opus 5 never fell for it.

So the worst habits of two models came from how the target was named. I would fix the description first, with an unambiguous color or none, before paying for a better model.

## The same picture has different prices

In September 2026, GPT-6 Astra and Fable 5.1 were billed at exactly the same rate per token, the unit in which models count their input and output. Yet Astra cost $7.77 for the run and Fable $12.40.

We sent each the same frame twice, once with the image and once without, and subtracted. Astra counted the frame as 610 tokens. Every Claude model counted it as about 1,200. Its text counting was also tighter, so overall it read 43% fewer input tokens.

The same effect explained why Opus 5 cost 22% more than Opus 4.5 at an identical rate. Its newer text counting made the same prompt longer, and it wrote 150 output tokens per frame against 88.

Shrinking the picture shrinks the bill too. Sent at 640 by 360 pixels instead of 1280 by 720, Fable 5.1's cost per frame fell by 36%. However, that was checked only on an easy close-up frame. The frames most likely to break are distant ones, where the target is a handful of pixels, so the saving is untested where it matters.

I kept the model on this evidence. Six walks in a single room, recorded in one session, are too few. Almost the entire spread between models came from two walks with an ambiguous color word. If a change were wanted anyway, Opus 5 was the defensible one.

## A robotics model, three months later, read as a tie

In December the robot's live route still used Claude Opus 4.5. For this test I picked Claude Opus 5.5 as the model to compare against, the model already set for the project's room-naming question.

The challenger was Google's Gemini Robotics-ER 2, a model built for robots that reads a scene, points at things and reasons about space. It would only answer the same question. It would never drive the motors.

This time people labeled every test frame. The empty frames included seven of the teal storage bin that an earlier cloud model had mistaken for a blue bottle 34 times. A 50-frame pilot came first, to size the full run. Half its frames held the target and half were empty. Each model saw 25 of each. The "Teal bin" column counts the false positives that were the bin. The median answer took 2.35 s from Opus 5.5 and 3.17 s from Gemini.

| Model | Found | False yes | Teal bin |
|---|---:|---:|---:|
| Opus 5.5 | 25 | 4 | 4 |
| Gemini (preview) | 24 | 5 | 5 |

The same trap caught both. Every false positive from either model was the teal bin, and neither invented the target on the other 18 empty frames. Both answered within the robot's 8-second arrival deadline every time.

At December 2026 prices Gemini was cheaper per call. However, it wrote about 535 output tokens a frame against Opus 5.5's 129, thinking included. It was also a rate-limited preview, and its price was due to double in January 2027.

I had written the bars for the full run before any call. I dropped the full run on December 5 instead. The pilot read as a tie on identity, and under the robot's tiered search the cloud is rarely asked to steer.

Nothing was switched, and the live route kept Opus 4.5. The question reopens if Gemini leaves preview, or the robot starts asking the cloud to steer often.

## What it led to

The cloud model in use stayed. The words changed the scores more than the choice of model did.

Both tests also showed the same weakness, a model claiming a target that is absent. That is why the robot treats the cloud as a last resort behind its own stricter checks.

With the robot's eyes and brain chosen, the next chapter, "Wiring it together", turns to how the phone, the brain, the robot and its navigation software talk to each other.

The records behind these numbers are in the notebook entry, [Vision-language models: Which cloud one should the robot ask when it is unsure?](../../notebook/vision-language-models-which-vision-model/).

Update, December 2026. Amazon Bedrock marked Claude Opus 4.5 as a legacy model on November 23, 2026. On December 17 the live /navigate route moved to Claude Opus 5.5, the comparison model in the December pilot.
