---
title: "Room priors: Which AI model should guess the room an object is in?"
description: "Three cloud models guessed the rooms of 40 objects and steered searches in 588 simulated houses. Opus 5.5 stays the default; Sonnet 5 ties it at about half the cost per call (November 2026 prices)."
date: 2026-11-23
tldr:
  - "In November 2026 we asked three cloud models, Claude Opus 5.5, Sonnet 5 and Fable 5.1, which rooms usually hold 40 objects, then let each model's answers steer searches in 588 simulated houses."
  - "All three passed every bar on paper, so only the simulated searches told them apart, and each beat searching with no hint by about 0.07 to 0.10 of reward."
  - "Opus 5.5 stays the default, Sonnet 5 ties it at about half the cost per call, and Fable 5.1 steers measurably worse at about 2.5 times the cost of Opus (model prices as of November 2026)."
  - "Every search result is from the simulator, and as of December 2026 the room prior is switched off by default, because the tests of feeding it into whole searches missed their bars."
---

Ask a person to find a toothbrush and they start in the bathroom. The robot can be set up to do something similar.

At the start of a search, it asks a cloud AI model one question. Which kinds of room usually hold this object, and how likely is each? The answer is a short list of chances, room by room, and the robot uses it to decide where to look first.

We call that list a room prior (a prior over room types). It is what the robot believes about the target's room before it has seen anything.

The robot pays for every meter it drives. A good guess sends it to the likeliest rooms first, and a poor one sends it the long way around. The question is asked about once per new target, so the choice of model is a small cost, but it has a real effect on every search that uses it.

Several cloud models could answer. We compared every one we could reach, on the same 40 targets and the same 588 simulated houses.

Claude Opus 5.5 stays the default. Sonnet 5 ties it at about half the cost. Fable 5.1 answers just as well on paper, and steers the robot measurably worse. All search results here are from the simulator.

Update, December 2026. The room prior itself is switched off by default, because the tests of feeding it into whole searches in the simulator missed their bars. As of December 2026 the robot asks no cloud model for a room prior.

It still uses a built-in list of rooms for ten common targets. This comparison only says which model would answer if it were switched on.

https://youtu.be/S-sF-3FOYuY

## Two tests: answers on paper, then searches in simulated houses

The first test looked only at the answers. Each model was given 40 targets and asked where each is usually kept. Three bars, written down before any model ran, set a floor.

- Valid. A usable answer for at least 38 of the 40.
- Right room. For 20 of the targets, the expected room was written in advance, and the model's likeliest room had to match it for at least 18.
- Informative. For at least 30 of the 40, the answer had to favor some rooms over others.

The second test asked whether a model's guess makes the robot search better. Each model's room lists steered searches in 588 simulated houses the robot had never seen.

Each search earned a score, called its reward, that is higher when the robot finds the target and lower the more it drives on the way. To replace Opus as the default, a model had to beat it on that reward, house by house (a paired comparison), by a margin a statistical check could confirm.

The whole 95% range of the difference (the 95% interval) had to sit above zero. All the models ran on the same version of the code, so only the model changed between them. A fourth run gave the robot no room prior at all, and the tables call it no hint.

## Every model passed the first test, so it picked no winner

On paper the three models are indistinguishable. All gave 40 valid answers, named the expected room 20 times out of 20, and gave an informative answer 39 or 40 times out of 40 (Opus 5.5 39, the other two 40).

At November 2026 prices a call cost $0.0018 with Opus 5.5, $0.0046 with Fable 5.1 and $0.00096 with Sonnet 5.

The table shows, for each model and for searching with no hint, how many of the 588 simulated houses ended with the target found, and the mean reward across them.

| Model | Found /588 | Reward |
|---|---:|---:|
| Opus 5.5 (default) | 574 | 0.524 |
| Fable 5.1 | 576 | 0.495 |
| Sonnet 5 | 576 | 0.506 |
| No hint | 575 | 0.423 |

The number of houses where the target was found barely moves, 574 to 576 of 588, with or without a hint. The robot finds the target almost every time anyway.

What changes is how far it drives before it does, and that shows up in the reward.

## The simulator separated them

Measured against searching with no hint at all, every model helped. Each figure below is the average gain in reward, house by house, with the range a statistical check allows.

| Model | Gain | 95% range |
|---|---:|---|
| Opus 5.5 | 0.101 | about 0.055 to 0.149 |
| Sonnet 5 | 0.083 | about 0.032 to 0.134 |
| Fable 5.1 | 0.071 | about 0.025 to 0.119 |

A gain of about 0.07 to 0.10 means less driving before the find. Every range sits above zero, so any of these models is better than none.

Against Opus directly, the two others came out differently. Fable 5.1 scored 0.030 lower. Its whole range, from 0.053 lower to 0.007 lower, sits below zero, so it is measurably worse.

That surprised us, since its answers had passed every paper test. Target by target, it lost on the plunger, the basketball, the garbage can, the laundry hamper and the house plant, and gained on the box and the garbage bag.

Its room lists were less sharply ordered. For the garbage can, it gave the kitchen 0.93 and the bathroom 0.85. With two rooms almost tied, the robot probably had less reason to prefer one.

Sonnet 5 scored 0.019 lower than Opus, but its range runs from 0.054 lower to 0.016 higher, crossing zero. That is a tie. The check cannot tell the two apart.

So answer quality on a list of targets left the models level. Only the searches separated them. The paper bars are a floor that every candidate must clear, and the ranking comes from the searches.

## A cheaper model ties, and Opus stays the default

Sonnet 5 ties Opus at about half the cost per call, $0.00096 against $0.0018 (prices as of November 2026).

However, the saving is under a tenth of a cent a call, and the call is made about once per new target.

Switching the default would need its own bars, written before a new run, and my decision. Until then, Opus 5.5 stays.

Fable 5.1 costs about 2.5 times as much as Opus per call (as of November 2026) and steers worse, so it is out.

Two newer models, Sonnet 5.5 and Fable 5.2, could not be tested. Each answered one trial call through Amazon Bedrock, the cloud service the robot uses, and refused the next. As of November 2026 they were still unavailable to us there.

In November 2026 the whole comparison cost $0.36 against a cap of $2 set for this work, most of it Fable 5.1's calls.

One caveat is on the record. The 40 targets and their expected rooms were written by a Claude session, and they were scored against Claude models. A model from another family might read the same targets differently.

## What it led to

The model question is settled for now. Opus 5.5 keeps the job if the room prior is switched on, and a cheaper model is known to tie it if cost ever matters more.

A paid cloud model is worth calling only where its answer changes what the robot does.

The robot already makes that trade-off throughout a search, when it decides whether to trust its own eyes or pay to ask. How it could learn to make that call, instead of following hand-written rules, is the next entry, [Cloud model cost: When should the robot pay to ask a cloud model?](../../articles/cloud-model-cost-learning-when-to-ask/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Models: Claude Opus 5.5 (the default), Fable 5.1 and Sonnet 5, all called through Amazon Bedrock. Sonnet 5.5 and Fable 5.2 each answered one pilot call and refused the next.
- The question: "in which room types is X usually found?", answered as a chance for each of four room types (kitchen, living room, bedroom, bathroom). It is asked about once per new target, and the answer is cached.
- Bars, written before the run: valid for at least 38 of 40 targets, the expected room on top for at least 18 of 20, informative for at least 30 of 40. To replace the default, a model also had to beat Opus on paired reward over 588 ProcTHOR houses, with the whole 95% interval of the difference above zero.
- Setup: every arm of a run ran on one commit, in our simulator.
- Cost, November 2026: Opus's 40 calls $0.074, Fable 5.1's 49 calls $0.227, Sonnet 5's 49 calls $0.047, two refused pilot calls $0.005; $0.36 in all against a $2 cap.
- Records on GitHub: the [evaluation record](https://github.com/eldolor/physical-ai-rover/blob/main/docs/evaluations/ROOM-PRIOR-MODELS-2026-11-23.md).

</aside>

The records behind these numbers are in the notebook entry, [Room priors: Which AI model should guess the room an object is in?](../../notebook/room-prior-models/).
