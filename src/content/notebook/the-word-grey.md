---
title: "Was our vision model blind, or just strict about the word 'grey'?"
description: "Recorded phone walks, re-asked in the cloud: one model's worst score came from rejecting a charcoal bag as 'not grey', and every false alarm was one luggage tag."
date: 2026-12-09
tags: [vision-models, evaluation, perception, prompts]
draft: false
---

In September 2026, when the robot was unsure whether it was looking at the thing it had been sent to find, it asked a large vision language model in the cloud: a model that reads a picture and answers in words. Since late August that model had been Claude Opus 4.5. Three newer models had just become available, and we tested all four on the same pictures to see whether one of them should take over. Opus 4.5 came last on accuracy, and on one walk it found only 57% of the targets in view.

That looked like a reason to switch. Ask a friend to fetch "the grey jumper" from a pile of clothes, though, and a careful friend may come back empty-handed because the only jumper there is charcoal. The friend saw it perfectly well; they just took your word more literally than you meant it.

That is what we found when we read the models' reasons rather than their scores. The worst results came from how we had named the target, not from what the models could see. Every number here comes from recorded phone walks, re-asked in the cloud: none comes from the Rover, and no model drove anything.

## A replay asks every model the same question

A walk is a recording: a person pushes a phone on a low wheeled rig through a room, looking for a named object, and every picture is saved. Six walks gave us 452 pictures. A replay sends the same recorded pictures to every model, with the same instructions and the same target words, and asks one question: is the target in this picture?

Four walks had the target in view on 212 pictures; they measure recall, how often a model finds a target that is there. Two walks had no target at all, 157 pictures that we checked by eye; any "yes" there is a false positive, a model claiming something that is not there. All 1,808 calls came back without errors.

On those numbers Opus 4.5 looked worst. It found 88% of the targets in view, against 92% to 100% for the others, and made 2 false positives.

## The lowest score was a model refusing a bag on its colour

The 57% came from one walk, with a grey backpack as the target. Opus 4.5 said "yes" on 13 of the 23 pictures with the bag in view. The other models found it on 20, 22 and 23 of them.

Its reasons for the misses were all alike. One read: "I see a black backpack on the floor in the center-right area, but I'm searching for a grey backpack which is not visible." Another: "it appears to be black, not grey". It had found the bag every time and then turned it down on colour. The bag is charcoal, which is fair to call either. The other three models accepted it.

So that 57% measured strictness about one word, not blindness. The second grey-backpack walk showed the same pattern more mildly: 55 of 71 for Opus 4.5, against 65 to 71 for the others. On the two walks looking for a white phone charger, a target whose colour leaves no room for doubt, Opus 4.5 found the charger on every picture it was in view.

| Walk | Opus 4.5 | Best of the others |
|---|---:|---:|
| Grey backpack, short walk | 13 of 23 | 23 of 23 |
| Grey backpack, long walk | 55 of 71 | 71 of 71 |
| White charger, two walks | 118 of 118 | 118 of 118 |

## Every false alarm was the same luggage tag

The false positives told a similar story from the other side. All of them came on one walk whose target was a red backpack that was not in the room. Each model's count:

- **GPT-6 Astra (5).**
- **Opus 4.5 (2).**
- **Fable 5.1 (1).**
- **Opus 5 (0).**

Every one was the same object: black luggage on a dresser with a small red tag, just visible at the top edge of the picture. Three models called it "the red backpack". Zooming in confirmed a luggage tag. The labels were right; the models had over-claimed from a red fragment at the edge of the view.

There is an irony in the count. Opus 4.5 had once been credited, in an earlier test, as the only model that refused to call a red blanket a red backpack. Here it fell for the tag twice. Only Opus 5 never did.

So the same pattern ran both ways. A colour word that was slightly off made one model miss a bag it could see, and a colour word that matched a small patch of something else made three models see a bag that was not there.

## Two walks carried almost the whole difference

The honest reading of the scores has limits, and we wrote them down with the results.

- **One room, one evening.** All six walks were recorded in a single hotel room on one evening, so nothing here says how the models do in other homes.
- **Labels from a machine.** Which pictures show the target was mostly proposed by another detector, which loses the target at very close range. Where a model said "visible" and the label said not, we reported it separately and never counted it as an error.
- **Seeing, not driving.** The walks were all recorded under Opus 4.5, so every model saw the same path. Nothing here says whether a model would reach a target.
- **Two walks did most of the work.** The two grey-backpack walks account for almost the entire spread between the models, and they are the walks with the ambiguous colour word.

That last point decided what we did. A ranking driven by two walks and one word is not a reason to change the robot's model. It is a reason to describe the target better: an unambiguous colour, or no colour at all.

The same trap turned up again three months later. In a 50-picture pilot of a December 2026 comparison, on pictures labelled entirely by people, every false positive from both models tested was the same teal storage bin, on a walk whose target was a blue bottle. A near-miss colour, again, was doing the damage.

## What it led to

The robot's cloud model was not changed: Opus 4.5 stayed in use. The cheapest fix the test pointed to was better wording, not a better model: name targets by things a model cannot read two ways, and leave out a colour that could be argued. The full comparison, with every model's speed and cost, is in [Which cloud model should the robot ask when it is unsure?](../which-vision-model/). The same test held a second puzzle, about money: two models with the same price per token sent very different bills. That is the subject of [Same price per token. Why was one model's bill 22% higher?](../same-price-two-bills/)
