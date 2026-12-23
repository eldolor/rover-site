---
title: "Room priors: Which AI model should guess the room an object is in?"
description: "Three cloud models guessed the rooms of 40 objects and steered searches in 588 simulated houses. Opus 5.5 stays the default; Sonnet 5 ties it at about half the cost per call (November 2026 prices)."
date: 2026-11-23
tags: [vision-models, evaluation, simulator, cost]
sourceArtifact: "5a2408ce-910d-47d8-a994-d07128ba1ecd"
short: true
---

In November 2026 the robot could start a search by asking a cloud AI model one question. Which kinds of room usually hold this object, and how likely is each? We call the answer a room prior, and the robot uses it to decide where to look first.

Ask a person to find a toothbrush and they start in the bathroom. A good guess sends the robot to the likeliest rooms first, and a poor one sends it the long way around.

We compared every model we could reach, on the same 40 targets and the same 588 simulated houses. Claude Opus 5.5 stays the default, and Sonnet 5 ties it at about half the cost. All search results here are from the simulator.

## Only the searches told the models apart

On paper the three models were level. All gave 40 valid answers out of 40 and named the expected room 20 times out of 20.

In the simulated searches, every model beat searching with no hint by about 0.07 to 0.10 of reward, which means less driving before the find. Fable 5.1 scored 0.030 below Opus, and its whole 95% range sat below zero, so it steers measurably worse. Sonnet 5 scored 0.019 below Opus, but its range crossed zero, so it ties.

That surprised us, since Fable 5.1 had passed every paper test. Its room lists were less sharply ordered, and with two rooms almost tied the robot probably had less reason to prefer one.

## Opus stays, and the prior itself is switched off

Sonnet 5 would save under a tenth of a cent a call, at November 2026 prices, and the question is asked about once per new target. Switching would need its own bars and my decision, so Opus 5.5 stays.

The 40 targets and their expected rooms were written by a Claude session and scored against Claude models. As of December 2026 the room prior is switched off by default, because the tests of feeding it into whole searches missed their bars.

The full story is in the article [Room priors: Which AI model should guess the room an object is in?](../../articles/room-prior-models/). It adds the bars, both tables, the targets where Fable 5.1 lost and the cost of the whole comparison.

## What it led to

The model question is settled for now. A paid cloud model is worth calling only where its answer changes what the robot does. How the robot could learn when to pay to ask, instead of following hand-written rules, is the next entry, [Cloud model cost: When should the robot pay to ask a cloud model?](../../articles/cloud-model-cost-learning-when-to-ask/)

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Room-prior models, plan 3.190, criterion 7, November 23, 2026. The search results come from the simulator, not the real Rover.*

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
