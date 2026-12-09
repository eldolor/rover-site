---
title: "Which AI model should guess the room an object is in?"
description: "Three cloud models guessed which rooms hold 40 objects, then steered searches in 588 simulated houses. Opus 5.5 stays the default; Sonnet 5 ties it at half the cost."
date: 2026-11-23
tags: [vision-models, evaluation, simulator, cost]
sourceArtifact: "5a2408ce-910d-47d8-a994-d07128ba1ecd"
---

When you ask the robot to find a toothbrush, a person would start in the bathroom. The robot can be set up to do something similar. At the start of a search, it asks a cloud AI model one question: which kinds of room usually hold this object, and how likely is each? The answer is a short list of chances, room by room, and the robot uses it to decide where to look first. We call that list a room prior: what the robot believes about the target's room before it has seen anything.

It matters because the robot pays for every metre it drives. A good guess sends it to the likeliest rooms first; a poor one sends it the long way round. The question is asked about once per new target, so the choice of model is a small cost but a real effect on every search that uses it.

Several cloud models could answer. We compared every one we could reach, on the same 40 targets and the same 588 simulated houses. The answer: Claude Opus 5.5 stays the default. Sonnet 5 ties it at about half the cost, and Fable 5.1 answers just as well on paper but steers the robot measurably worse. All search results here are from the simulator, not the real Rover. Update, December 2026: the room prior itself is switched off by default, because the tests of feeding it into whole searches in the simulator missed their bars, so as of December 2026 nothing from it is in use; this comparison only says which model would answer if it were switched on.

## Two tests: answers on paper, then searches in simulated houses

The first test looked only at the answers. Each model was given 40 targets and asked where each is usually kept. Three bars, written down before any model ran, set a floor:

- **Valid:** a usable answer for at least 38 of the 40.
- **Right room:** for 20 of the targets, the expected room was written in advance, and the model's likeliest room had to match it for at least 18.
- **Informative:** for at least 30 of the 40, the answer had to point somewhere, favouring some rooms over others, rather than give no useful lead.

The second test asked what really matters: does a model's guess make the robot search better? Each model's room lists steered searches in 588 simulated houses the robot had never seen, and each search earned a score, called its reward, that is higher when the robot finds the target and lower the more it drives on the way. To replace Opus as the default, a model had to beat it on that reward, house by house, by a margin a statistical check could confirm: the whole 95% range of the difference had to sit above zero. All the models ran on the same version of the code, so nothing but the model changed between them.

## Every model passed the first test, so it could not pick a winner

| Model | Valid (of 40) | Right room (of 20) | Informative (of 40) | Found (of 588) | Mean reward | Cost per call, Nov 2026 |
|---|---:|---:|---:|---:|---:|---:|
| Opus 5.5 (default) | 40 | 20 | 39 | 574 | 0.524 | $0.0018 |
| Fable 5.1 | 40 | 20 | 40 | 576 | 0.495 | $0.0046 |
| Sonnet 5 | 40 | 20 | 40 | 576 | 0.506 | $0.00096 |
| No hint | | | | 575 | 0.423 | $0 |

On paper the three models are indistinguishable. All gave 40 valid answers and named the expected room 20 times out of 20, and all were informative. The number of houses where the target was found barely moves either: 574 to 576 of 588, with or without a hint. The robot finds the target almost every time anyway. What changes is how far it drives before it does, and that shows up in the reward.

## The simulator separated them

Measured against searching with no hint at all, every model helped. Each figure below is the average gain in reward, house by house, with the range a statistical check allows.

| Model | Gain over no hint | 95% range |
|---|---:|---|
| Opus 5.5 | 0.101 | about 0.055 to 0.149 |
| Sonnet 5 | 0.083 | about 0.032 to 0.134 |
| Fable 5.1 | 0.071 | about 0.025 to 0.119 |

A gain of about 0.07 to 0.10 means less driving before the find. Every range sits above zero, so any of these models is better than none.

Against Opus directly, the two others came out differently. Fable 5.1 scored 0.030 lower, and its whole range, from 0.053 lower to 0.007 lower, sits below zero: it is measurably worse. That was a surprise, since its answers had passed every paper test. Looking target by target, it lost on the plunger, the basketball, the garbage can, the laundry hamper and the house plant, and gained on the box and the garbage bag. Its room lists were less sharply ordered. For the garbage can, it gave the kitchen 0.93 and the bathroom 0.85, two rooms almost tied, so the robot had less reason to prefer one.

Sonnet 5 scored 0.019 lower than Opus, but its range runs from 0.054 lower to 0.016 higher, crossing zero. That is a tie: the check cannot tell the two apart.

The lesson is about how to test. Answer quality on a list of targets did not separate the models; only the searches did. The paper bars are a floor that every candidate must clear, not a ranking.

## Cheaper is possible, but it is not the default yet

Sonnet 5 ties Opus at about half the cost per call, $0.00096 against $0.0018 (prices as of November 2026). That looks like an easy switch, but the saving is under a tenth of a cent a call, and the call is made about once per new target. Switching the default would need its own bars, written before a new run, and the owner's decision. Until then, Opus 5.5 stays.

Fable 5.1 costs about 2.5 times as much as Opus per call (as of November 2026) and steers worse, so it is out. Two newer models, Sonnet 5.5 and Fable 5.2, could not be tested: each answered one trial call through Amazon Bedrock, the cloud service the robot uses, and refused the next, so, as of November 2026, they were not yet available to us there.

In November 2026 the whole comparison cost $0.36 against a cap of $2 set for this work, most of it Fable 5.1's calls.

One caveat is on the record. The 40 targets and their expected rooms were written by a Claude session, and they were scored against Claude models. A model from another family might read the same targets differently.

## What it led to

The model question is settled for now: Opus 5.5 keeps the job if the room prior is switched on, with a cheaper model known to tie it if cost ever matters more. The comparison also made a broader point that runs through the robot's design. A paid cloud model is worth calling only where its answer changes what the robot does, and the robot already makes that trade-off throughout a search, when it decides whether to trust its own eyes or pay to ask. How it could learn to make that call, instead of following hand-written rules, is the next entry: When should the robot pay to ask a cloud model?

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Room-prior models, plan 3.190, criterion 7, 23 November 2026. The search results come from the simulator, not the real Rover.*

At the start of a find, the robot asks a cloud model which room types usually hold the target, and uses the answer to choose its first goals. Opus 5.5 is the default. This compares every model the account can reach on the same 40 targets and the same 588 simulated houses.

> **Decided (2026-11-23): Opus 5.5 stays the default.** Sonnet 5 would save under a tenth of a cent a call, and the question is asked about once per new target. Sonnet 5 ties Opus (its gap to Opus is within noise) at about half the cost per call. Fable 5.1 answers the 40 targets as well as Opus, but its room guesses steer the robot measurably worse in simulation, and it costs 2.5× as much per call. Sonnet 5.5 and Fable 5.2 are not yet available on the account's Bedrock.

## Results

| Model | Valid /40 | Right room /20 | Informative /40 | Found /588 | Mean reward | vs Opus (95%) | $ / call | Verdict |
|---|---:|---:|---:|---:|---:|---|---:|---|
| Opus 5.5 (default) | 40 | 20 | 39 | 574 | 0.524 | — | $0.0018 | default |
| Fable 5.1 | 40 | 20 | 40 | 576 | 0.495 | −0.030 [−0.053, −0.007] | $0.0046 | worse than Opus |
| No hint | — | — | — | 575 | 0.423 | −0.101 [−0.149, −0.055] | $0 | baseline |
| Sonnet 5 | 40 | 20 | 40 | 576 | 0.506 | −0.019 [−0.054, +0.016] | $0.00096 | ties Opus |
| Sonnet 5.5 | | | | | | | | not run: not yet on the account's Bedrock (one pilot call answered, the next refused) |
| Fable 5.2 | | | | | | | | not run: not yet on the account's Bedrock (one pilot call answered, the next refused) |

"Found /588" and "Mean reward" are from 588 simulated houses.

Bars for answer quality: valid ≥ 38, right room ≥ 18, informative ≥ 30. To replace Opus, a model must also beat it on paired reward with the whole 95% interval above zero. All arms ran on one commit.

## Reward gain over no hint

Paired reward gain over no hint, with 95% intervals (the intervals are read from the page's chart).

| Model | Gain over no hint | 95% interval |
|---|---:|---|
| Opus 5.5 | 0.101 | about 0.055 to 0.149 |
| Sonnet 5 | 0.083 | about 0.032 to 0.134 |
| Fable 5.1 | 0.071 | about 0.025 to 0.119 |

All three models help over no hint. Measured directly against Opus: Fable 5.1 is 0.030 below, with the interval wholly below zero; Sonnet 5 is 0.019 below, but its interval [−0.054, +0.016] crosses zero, so it's a tie.

## What it means

- Answer quality on the 40 targets doesn't separate the models; the simulation does. Criteria 4–6 are a floor, not a ranking.
- Fable 5.1 loses on plunger, basketball, garbage can, laundry hamper and house plant (its rooms are less sharply ordered: garbage can kitchen 0.93 vs bathroom 0.85), and gains on box and garbage bag.
- Every model reached is better than no hint: about 0.07–0.10 of reward, meaning less driving before the find.
- Sonnet 5 is the cheap option: it ties Opus at about half the cost per call ($0.00096 vs $0.0018). Switching the default would need its own bars and the owner's decision.
- Caveat: the 40 targets and their expected rooms were written by a Claude session and scored against Claude models.

## Cost

Section 3.190 has spent **$0.36** of its $2 cap: Opus's 40 calls $0.074, Fable 5.1's 49 calls $0.227, Sonnet 5's 49 calls $0.047, two refused-model pilot calls $0.005.

## Sources

`docs/plans/ros-alignment/3.190-prior-at-start.md` (amendments 5–8), `docs/evaluations/ROOM-PRIOR-MODELS-2026-11-23.md`, replies and scores in `evaluations/room-prior-3190/`.

</details>
