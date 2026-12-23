---
title: "Vision-language models: Was ours blind, or just strict about the word 'grey'?"
description: "Recorded phone walks, re-asked in the cloud: one model's worst score came from rejecting a charcoal bag as 'not grey', and every false alarm was one luggage tag."
date: 2026-12-09
tldr:
  - "In September 2026 four cloud vision models judged the same 452 pictures from six recorded phone walks, and Claude Opus 4.5, the model the robot used, came last on accuracy."
  - "Its worst score, 57% on one walk, came from turning down a charcoal bag it had found, because the target words said \"grey\"."
  - "Every false alarm, from three of the four models, was the same small red luggage tag at the edge of the picture, on a walk whose red backpack was absent."
  - "All six walks came from one room, and two walks with an ambiguous color word carried almost the whole difference between the models, so I kept Opus 4.5 and turned to how targets are named."
---

In September 2026, when the robot was unsure whether it was looking at the thing it had been sent to find, it asked a large vision language model in the cloud, a model that reads a picture and answers in words. Since late August that model had been Claude Opus 4.5.

Three newer models had just become available, and we tested all four on the same pictures to see whether one of them should take over. Opus 4.5 came last on accuracy. On one walk it found only 57% of the targets in view.

That looked like a reason to switch.

However, ask a friend to fetch "the gray sweater" from a pile of clothes, and a careful friend may come back empty-handed because the only sweater there is charcoal. The friend saw it perfectly well. They took your word more literally than you meant it.

We found the same thing when we read the models' reasons instead of their scores. The worst results came from how we had named the target. The models could see it.

Every number here comes from recorded phone walks, re-asked in the cloud. The Rover played no part, and the models only answered questions.

## A replay asks every model the same question

A walk is a recording. A person pushes a phone on a low wheeled rig through a room, looking for a named object, and every picture is saved. Six walks gave us 452 pictures.

Comparing two live walks by two models would be an unfair test. The model that answers steers the path, so the result mixes the model's skill with where the camera happened to point.

A replay holds the pictures fixed. It sends the same recorded pictures to every model, with the same instructions and the same target words, through the robot's real cloud service. It asks one question, whether the target is in this picture.

Four walks had the target in view on 212 pictures. They measure recall, how often a model finds a target that is there.

Two walks had no target at all, 157 pictures that we checked by eye. Any "yes" there is a false positive, a model claiming something that is missing. All 1,808 calls came back without errors.

On those numbers Opus 4.5 looked worst. It found 88% of the targets in view, against 92% to 100% for the others, and made 2 false positives.

## The lowest score was a model refusing a bag on its color

The 57% came from one walk, with the words "grey backpack" as the target. Opus 4.5 said "yes" on 13 of the 23 pictures with the bag in view. The other models found it on 20, 22 and 23 of them.

Its reasons for the misses were all alike. One read: "I see a black backpack on the floor in the center-right area, but I'm searching for a grey backpack which is not visible." Another: "it appears to be black, not grey".

It had found the bag every time and then turned it down on color. The bag is charcoal, which is fair to call either. The other three models accepted it.

So that 57% measured how strict one model was about one word. The second walk with the same target showed the pattern more mildly, 55 of 71 for Opus 4.5 against 65 to 71 for the others.

On the two walks looking for a white phone charger, a target whose color leaves no room for doubt, Opus 4.5 found the charger on every picture it was in view. Here is each walk's count of pictures where the model found the target, out of those where it was in view.

| Walk | Opus 4.5 | Best other |
|---|---:|---:|
| Backpack, short | 13 of 23 | 23 of 23 |
| Backpack, long | 55 of 71 | 71 of 71 |
| Charger, both | 118 of 118 | 118 of 118 |

Opus 5 beat Opus 4.5 on recall overall, 92% against 88%. However, it lost 8 pictures on the charger walks and gained 17 on the backpack walks. Its lead was a trade, and the backpack walks paid for it.

This matched something the project had already recorded. Changing a target from a bare noun to a color plus a noun had once moved detection rates by roughly five times.

## Every false alarm was the same luggage tag

The false positives told a similar story from the other side. All of them came on one walk whose target was a red backpack that was not in the room. Each model's count is below.

- GPT-6 Astra: 5
- Opus 4.5: 2
- Fable 5.1: 1
- Opus 5: 0

Every one was the same object. Black luggage sat on a dresser with a small red tag, just visible at the top edge of the picture. Three models called it "the red backpack".

Fable 5.1 said: "A red object resembling the backpack is visible on top of the dresser in the left third". GPT-6 Astra said: "The red backpack is partially visible on the furniture to the left".

Zooming in confirmed a luggage tag. The labels were right. The models had over-claimed from a red fragment at the edge of the view.

In an earlier test, Opus 4.5 had been credited as the only model that refused to call a red blanket a red backpack. Here it fell for the tag twice. Only Opus 5 never did.

A color word that was slightly off made one model miss a bag it could see. A color word that matched a small patch of something else made three models see a bag that was absent.

## The labels could be wrong too, so we kept two counts apart

A score is only as good as the answers it is checked against. Here most of those answers came from a machine.

A separate detector (OWLv2, an open-vocabulary detector that finds objects named in words) proposed most of the labels for which pictures show the target. A person reviewed only a handful.

That detector has one known flaw. At very close range it loses the target.

On the long backpack walk, two pictures show the bag filling the whole frame, and both are labeled "not visible". A model that correctly said "visible" there would have been scored wrong.

So where a model said "visible" and the label disagreed, we reported it separately and never counted it as an error. Every such disagreement fell in the last 40% of a walk, the close-range pictures where the detector fails. Recall is therefore understated for all four models.

The false positives needed no such care. The two empty walks were checked by eye before use, so a "yes" there is a real mistake.

## Two walks carried almost the whole difference

The scores have more limits. We wrote them down with the results.

- One room, one session. All six walks were recorded in a single hotel room in one session. How the models do in other homes is still open.
- Seeing only. The walks were all recorded under Opus 4.5, so every model saw the same path. Whether a model would reach a target is still open.
- Two walks did most of the work. The two backpack walks account for almost the entire spread between the models, and they are the walks with the ambiguous color word.

That last point decided what I did. I would not change the robot's model on a ranking driven by two walks and one word. The fix it points to is a better description of the target, with an unambiguous color or no color at all.

The cheapest next step the report named was one more walk, in a different room, with a target described beyond doubt. That would separate "Opus 4.5 is strict" from "Opus 4.5 is worse", which this set of walks cannot.

## The same trap returned in December

In December 2026 we compared two other models on whether the target was really there. The 50-picture pilot used pictures labeled entirely by people, and 25 of them had no target in view.

Every false positive from both models was the same teal storage bin, on a walk whose target was a blue bottle. One model called it the target on 5 of the 25 empty pictures, the other on 4. Neither claimed the target on any other empty picture.

A color close to the target's still fooled both of them.

## What it led to

The robot's cloud model stayed the same, Opus 4.5. The cheapest fix the test pointed to was better wording. Name targets by things a model cannot read two ways, and leave out a color that could be argued.

The full comparison, with every model's speed and cost, is in [Vision-language models: Which cloud one should the robot ask when it is unsure?](../../articles/vision-language-models-which-vision-model/).

The same test held a second puzzle, about money. Two models with the same price per token sent very different bills. That is the subject of [Cloud model cost: Same price per token, so why was one bill 22% higher?](../../articles/cloud-model-cost-same-price-two-bills/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Models, all on Amazon Bedrock: Claude Opus 4.5 (`us.anthropic.claude-opus-4-5-20251101-v1:0`), Claude Opus 5, Claude Fable 5.1 and OpenAI GPT-6 Astra.
- Setup: 452 frames from six walks with a floor-level camera, replayed frame by frame through the deployed `/navigate` service with the `default` prompt and the same target string, six frames at a time. 1,808 calls, zero errors.
- Labels: each walk's `labels.json`, mostly proposed by OWLv2 with a few frames reviewed by a person. Both target-absent walks were checked by eye.
- Metrics: recall on the 212 target-present frames; false positives on the 157 frames verified empty. Frames where a model said "visible" and the label said not were reported apart and never counted as errors.
- December pilot: `gemini-robotics-er-2-preview` against Claude Opus 5.5 on 50 frames, 25 with the target in view and 25 without, 7 of them the teal bin.
- The 24 per-frame result files of the September run are not in the repository, so its tables cannot be recomputed from it.

</aside>

The records behind these numbers are in the notebook entry, [Vision-language models: Was ours blind, or just strict about the word 'grey'?](../../notebook/vision-language-models-the-word-grey/).
