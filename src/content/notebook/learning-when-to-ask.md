---
title: "When should the robot pay to ask a cloud model?"
description: "Hand-written rules decide when a free on-board answer is enough. A replay of recorded walks cut paid calls to zero and found a gap. Twelve ways to learn the rules instead, in order."
date: 2026-11-23
tags: [learning, perception, cloud-models, planning]
sourceArtifact: "fe35b867-0c10-46e3-a0e5-c990f0d0654b"
---

As the robot searches, it keeps asking itself one question about what its camera sees: is this the thing I was sent to find? It can answer for free, with small AI models running on its own computer, or it can pay to ask a large model in the cloud, which is slower and costs money every time. Ask the cloud too often and a search gets expensive. Ask too rarely and the robot trusts a wrong answer.

Today, hand-written rules decide when a free answer is enough and when to pay. They work, up to a point. A replay of recorded walks showed they can bring the cloud bill to zero, and also showed a gap that no setting can close: the robot can know it is looking at the wrong bag and still steer toward it.

So we surveyed twelve ways the robot could learn these rules instead of having them written by hand, and put them in order. The answer, as of this entry: start with the cheapest and most certain, which needs no training at all; leave full trial-and-error learning until there are many real missions. None of the twelve is built yet. The results here come from recorded walks, filmed by a phone pushed on a rig, not from the robot itself.

## A ladder of three opinions

Every camera frame climbs a ladder. Each step costs more than the one before, so the robot climbs only as high as it has to.

1. **Spot.** A small detector and a matcher on the robot check every frame for anything that might be the target. Free, about a tenth of a second.
2. **Ask locally.** A small vision-language model (an AI that reads a picture and answers a question about it) runs on the robot and answers "is this it?" Free, about 1 to 2 seconds.
3. **Ask the cloud.** A large model in the cloud is asked only after the local model has said "can't tell" twice, or when it is not running. Each question costs money.

The numbers on that ladder, such as how sure counts as sure and how often to ask, are settings anyone can change; there are 23 of them. The shape of the ladder is not. Who gets asked in what order, and what each answer makes the robot do, is written into the code.

## The replay cut the bill to zero, and found a gap

Four recorded phone walks were played back through the full ladder, with the local model switched on. On the original walks it had been off, so every question had gone to the cloud.

| Measure | Result |
|---|---|
| Paid cloud calls | **0** on all four walks (originally 11, 12, 9 and 10) |
| The look-alike bag | The local model said "no" **18 of 18** times, to a taupe bag the matcher kept calling "red backpack" |
| The real red bag | "Yes" **16 of 19** times; the 3 "no" answers came from far away or from close-ups of fabric |
| After that "no" | The robot still steered toward the taupe bag on **54 of 54** frames (missed) |

The robot could now tell it was looking at the wrong bag, but nothing told it to stop driving toward it. No setting could fix that, because there was no rule for it. That is what started the question of which rules could be learned rather than written.

A replay also has a limit worth naming. It feeds recorded frames into new rules, so it tests their answers on real pictures, but not where they would have driven: the camera's path was fixed by the old decisions. This is called open loop. The replay proves the local model rejects the look-alike. Only a live walk can show the robot turning away from it.

## Little data, and a simulator that cannot see

Every learning method needs examples, and this project has few of the right kind. There are 299 labelled photos for the "is this it?" question, 100 for steering, and about 300 frames from the four replayed walks. The simulator offers endless missions in 1,000 houses, but its camera draws flat walls and writes the target's name as text, so the real detectors cannot run in it. A realistic simulator was costed and put on hold, because the real robot's own pictures will come first.

There is a subtler problem too. The current rules always make the same choice in the same situation, so the logs never show what the other choice would have led to. Where the local model was confident, nobody ever asked the cloud, and there is nothing to compare against.

Those limits set one rule above all others: learning chooses, rules forbid. Anything learned may only pick among moves the safety rules already allow. The safety check on every move, a person's Stop, the laser rule for arrival, and the rule that only the cloud can confirm a find led by the local model all stay in place. A bad lesson can waste time or money, but never cause a crash or a false "found". Researchers call such a filter a shield. The robot's learned goal chooser already works this way: it only reorders places the rules would have offered anyway.

## Twelve approaches, cheapest first

The twelve run from a formula that needs no training to full reinforcement learning, where a robot learns a strategy by trial and error over many attempts. They fall into groups by when they could start.

**Now, on photos already in hand.** The first is to ask only when the answer is worth the price. If the local model says "no" and is right 99% of the time at that confidence, the cloud's answer would almost never change what the robot does, so it is not worth buying. At 60% it often would. For this to work, a stated confidence must mean what it says: "90% sure" must be right 90% of the time. A one-number correction can fix that from under 100 labelled photos. It needs no training loop, explains every decision, and would replace the hand-set "two 'can't tell' answers, then the cloud".

The second near-term idea is to copy a teacher: train the robot's cheap model to imitate an expensive one. The choice of teacher turned out to matter more than expected. On the 299 labelled photos, the local model is right on 97% of its "yes" answers; two cloud models were right on 68% and 56%, so copying them would teach it new mistakes. In November, two larger open models were measured as teachers on rented graphics cards. The larger of the two said a wrong "yes" more often than the local model, and called a look-alike bin a blue bottle on 8 of 34 photos. The other made half the local model's mistakes and matched the best cloud model at steering, right on 56 of 60 test photos. It was chosen as the teacher, but only on photos a person has already marked as showing the target, where a wrong "yes" cannot happen.

**With a behaviour tree, the next design step.** A behaviour tree breaks the ladder into small, named steps, each with its own settings. Its shape stays hand-written and only its numbers are tuned, by searching in the simulator. Since the simulator cannot see, it would instead fake what the detectors would report, at rates measured on real photos, including look-alikes, far views and outages. One trap was spotted in advance: a fake error must stick to an object, the way the local model rejected the taupe bag on every single frame. Errors rolled fresh each frame would make "just ask again" look like a cure.

**On the robot.** Once the robot's own camera supplies labelled photos, three more become possible: a guaranteed error rate, where the robot asks for help whenever more than one answer remains possible; a small learned router that predicts when the local model is about to be wrong; and learning from logs, which first needs a small, recorded share of choices made at random so the logs show both options. Retraining the local model itself comes only if it falls short on the robot's photos; on the per-frame "is this it?" question it sits at 94.9% against a bar of 95%, across 2,261 labelled phone photos.

**Much later.** Learning a whole policy from logs, learning from a person's preferences between two clips, planning under uncertainty, and full end-to-end reinforcement learning all need either many real missions or a simulator that can see. Both of the project's earlier learned searches looked good in training and fell short on new simulated houses, which argues for patience.

| When | Step |
|---|---|
| Now, no cost | Make each tier's confidence honest on the photos in hand, and pay the cloud only when its answer is worth it |
| Next, no cost | Turn the ladder into a behaviour tree and tune its numbers in a simulator that fakes the detectors' reports, worst case first |
| On the robot | Refit on the robot's camera, set guaranteed error rates, and start logging a small random share of choices |
| After that | Copy the best steerer into the robot's own model |
| Only if needed | Retrain the local model |
| Much later | Full reinforcement learning, after many robot missions or a realistic simulator |

## What it led to

This entry closes the chapter on learning to search with a plan rather than a result. In the simulator, a learned model now chooses where the robot looks next, and a cloud model can suggest which room to try first. On recorded walks, the on-board model brought the cloud bill to zero. Almost every next step here waits on the same thing: photos and missions from the robot's own camera, in a real house. Every photo measurement in this entry comes from a phone on a rig, and nothing trained on phone photos goes on the robot before it is measured again there. Getting the robot and its simulator ready for that is the next chapter, Getting ready for the real world.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

The robot already decides when a free on-board answer is enough and when to pay a cloud model. Today those rules are written by hand. These are twelve ways it could learn them instead, and the order to try them in.

**Status:** replay of recorded phone walks: 0 paid calls (live: 42) · a local "no" does not stop the robot yet · 12 approaches surveyed · none built yet.

## TL;DR

- **The question:** when to settle for a free on-board answer and when to pay a cloud model is decided today by hand-written rules.
- **The replay:** with the local model on, four recorded phone walks made 0 paid cloud calls (originally 9 to 12 each), and it rejected the look-alike bag 18 of 18 times.
- **The gap:** a local "no" still doesn't stop the robot steering toward the wrong bag (54 of 54 frames), and no setting can fix that.
- **The options:** 12 ways to learn these rules were surveyed, none built yet; anything learned may only choose among moves the safety rules already allow.
- **First:** calibrate each tier's confidence on photos already in hand and pay the cloud only when its answer is worth the price; then tune a behaviour tree in a simulator that fakes the detectors' reports.
- **Later:** guarantees and logging on the robot, then copying the cloud's steering; full reinforcement learning only after many robot missions or a realistic simulator.

## The project in brief

> "Go find my red backpack."

Rover (code name vision-picar) is a small robot you can ask to find something in your house. It explores, recognises the object from your words, and parks beside it without bumping into anything.

For the full introduction, read *Teaching a Car to Look*. For how its search was tested in a thousand simulated homes, read *A Thousand Houses*.

## How it decides today: a ladder of three opinions

Every camera frame climbs a ladder. Each step costs more than the one before, so the robot only climbs as high as it has to.

1. **Spot.** A small detector and a matcher on the robot check every frame for anything that might be the target. Free, about a tenth of a second.
2. **Ask locally.** A small vision-language model on the robot answers "is this it?" Free, about 1–2 seconds.
3. **Ask the cloud (paid).** A large model in the cloud is asked only after the local model has said "can't tell" twice, or when it is not running. Each question costs money.

The numbers on that ladder, such as how sure is "sure" and how often to ask, are settings anyone can change. The shape of the ladder is not: who gets asked in what order, and what each answer makes the robot do, is written into the code.

### Go deeper: which parts are settings and which are code

**Settings (23 of them, in one config file)**

- **The local model:** it says "no" below a score of 0.1 and hands over after 2 "can't tell" answers. Its time limit is 3 seconds.
- **How often to ask:** after 6 frames without a sighting (1 when the local model takes the question), and again after 8 frames.
- **When a sighting counts:** 2 frames in a row, at least a quarter of a second apart.
- **Steering:** whether to steer toward a sighting, and whether to hold the cloud's goal.

**Fixed in the code**

- "Yes" starts at a score of 0.5. Turns are 5–90 degrees. Arrival needs 0.40 m, centred within 3 degrees, for 2 frames.
- The order of the ladder, and what each answer does. Two examples: a local "no" that has been decided is never checked by the cloud, and a "no" does not stop the robot steering toward the object. The next section shows why that second one matters.

## What the replay showed

Four recorded phone walks were played back through the full ladder, with the local model switched on. On the original walks the local model had been off, so every question went to the cloud. These are phone recordings, not runs of the robot itself.

| Measure | Result | Detail |
|---|---|---|
| Paid cloud calls | **0** | On all four walks. The original walks made 11, 12, 9 and 10. |
| The look-alike bag | **18 / 18** | A taupe bag the matcher kept calling "red backpack". The local model said "no" every time. |
| The real red bag | **16 / 19** | Said "yes". The 3 "no" answers came from far away or from close-ups of fabric. |
| After that "no" | **54 / 54** (missed) | Frames on which the robot still steered toward the taupe bag (74 of 74 on the second walk). |

**The gap:** the robot can now tell it is looking at the wrong bag, but nothing tells it to stop driving toward it. No setting fixes that, because there is no rule for it. That is what started the question of which rules could be learned instead of written.

### Go deeper: why a replay can't prove the loop is gone

A replay feeds recorded frames into new rules. It tests their *answers* on real pictures, but not where they would have *driven*. The camera's path was fixed by the old decisions and can't change with the new ones. This is called **open loop**.

So the replay proves the local model rejects the look-alike. Only a live walk can show the robot turning away from it. The bars for the replay were written down before it ran, so the zero paid calls could not hide the steering problem.

## Five decisions that could be learned

| ID | Decision | What it covers |
|---|---|---|
| D1 | Who to ask | No one, the local model, or the paid cloud. |
| D2 | What an answer does | How sure before acting, and whether a "no" is remembered. |
| D3 | Steering | How to turn toward a sighting. |
| D4 | Where to look | Which room or doorway next, when the target is out of view. |
| D5 | The local model's own answer | Making its yes and no more accurate. |

## What there is to learn from

Every learning method needs examples. This project has a few hundred real photos, and a simulator that can't really see.

| Source | Size | What it holds |
|---|---|---|
| Identity test photos | 299 frames | The local models' and the cloud's answers on the same labelled photos |
| Steering test photos | 100 frames | Every model's direction, 60 with the target in view and 40 without |
| The four replayed walks | ~300 frames | The cloud's and the local model's answers on the same frames, two bags |
| A person's goal taps | a few hundred at most | Which place a person would explore next |
| The simulator | 1,000 houses | Endless missions, but its pictures write the target's name instead of showing it |

### Go deeper: the three limits that shape everything below

- **Little real data.** A few hundred real photos of a handful of objects. Anything with many adjustable parts would just memorise them.
- **No realistic simulator.** The simulator's camera draws flat walls and writes object names as text, so the real detectors can't run in it. A realistic one was costed at about $112–178 on AWS and put on hold on 2026-10-22, since the real robot arrives within weeks.
- **One policy made every log.** The current rules always make the same choice in the same situation. The logs never show what the other choice would have led to, which blocks several methods below until that changes.

## Rules for anything learned

1. **Learning chooses, rules forbid.** A learner picks only among moves the safety rules already allow. A bad lesson can waste time or money, never cause a crash or a false "found".
2. **Tested on what it never saw.** Houses and walks are held back from training. Two earlier learned searches looked good in training and fell short on new simulator houses.
3. **The worst case counts.** Results are scored per situation (look-alike, far away, close-up). A gain on average can't buy a loss on the rare, costly case.
4. **Real data decides.** The simulator weeds out bad ideas. Recorded real frames, then the real robot, accept the good ones.

### Go deeper: the "shield"

Safe reinforcement learning calls rule 1 a **shield**: a filter at run time that blocks unsafe actions, whatever the learned policy prefers. Here the shield already exists:

- the robot server's safety check on every move;
- a person's Stop, which always wins;
- arrival's laser rule;
- the rule that only the cloud can confirm a find led by the local model.

The project's first learned component, the explore goal ranker, already works this way: it only re-orders goals the rules would have sent anyway.

## Twelve approaches

They range from a formula that needs no training at all to full reinforcement learning. Grouped by when they could start.

### Can start now, on data in hand

#### 1 · Ask only when the answer is worth the price (value of information)

If the local model says "no" and is right 99% of the time at that confidence, the cloud's answer would almost never change what the robot does, so it isn't worth paying for. At 60% it often would. This is the decision rule behind cost-aware **model cascades**, such as FrugalGPT: try the cheapest model first, and stop when its answer can be trusted.

- **Learns:** who to ask (D1) and how sure is sure (D2).
- **Needs:** confidences that mean what they say. A 90% has to be right 90% of the time. A one-number correction called **temperature scaling** fixes this from under 100 labelled photos.
- **Why first:** no training loop, it uses photos we already have, and it explains every decision. It would replace the hand-set "two 'can't tell' answers, then the cloud".
- **Watch for:** the correction only holds for photos like the ones it was fitted on. Phone frames aren't the robot's camera, so it gets refitted on the robot.

#### 5 · Copy a teacher (distillation, DAgger)

A cheap student learns to copy an expensive teacher. In the refinement called **DAgger**, the student drives, and the teacher is asked only about the situations the student actually gets into. That fixes the errors that pile up when a copy drifts somewhere the teacher never went.

- **Teacher for steering:** GPT-6 Astra. It steered best of every model (56 of 60 test frames).
- **Not for identity:** Astra said "yes" too easily at arrival, with 56% precision. A student copying it would inherit that.
- **On record:** copying an all-knowing guide into the ten-number goal ranker agreed only 29% of the time. A student can only learn what its inputs let it see.
- **Asked 19 Nov 2026, a cloud model as the teacher for "is this it?":** not the two measured so far. On the 299 labelled photos the local model is right on 97% of its "yes" answers, Opus 4.5 on 68% and Astra on 56%, so their answers would teach it new mistakes. Newer cloud models have not been run on these photos; one would need about 97% and no "yes" on the look-alike bin before its answers could stand in for a person's labels.
- **Measured 23 Nov 2026, two larger open models as teachers** (about $8 of rented graphics-card time):
  - **Qwen2.5-VL-72B**, the local model's big sibling, made half its mistakes on the 2,261 labelled photos (40 against 79). Nearly all of the gain is in finding the target when it is there. It says a wrong "yes" as often as the local model does, and added eight on the laundry basket, so it missed its pass marks narrowly and is not used as an identity teacher.
  - **For steering it matched the best cloud model:** right on 56 of 60, level with Astra. It missed the 95% mark by one photo, and every miss was a photo where the target sits on the line between two thirds of the picture. It is now a candidate steering teacher.
  - **Qwen3-VL-235B**, a still larger open model, steered as well (56 of 60) and drew no box on 40 empty photos. On the full 2,268 photos it said a wrong "yes" 46 times, against the 72B's 28 and the local model's 26, and called the look-alike bin a blue bottle on 8 of 34 photos. A small test set had flattered it.
  - **NVIDIA's Alpamayo 2** is built for road driving from six cameras. On single indoor photos it made 17 mistakes where the local model makes 6, and drew a box on every photo with no target in it. Not a teacher.
- **The teacher chosen (23 Nov):** the 72B, and only on photos a person has already marked as showing the target, where a wrong "yes" cannot happen. One of its boxes becomes a training label only when the 235B's box on the same photo overlaps it.
- **What a cloud model can still do:** Astra missed none of the 74 photos that do show the target, so its "no" could clear photos ahead of a person, who then checks only its "yes" answers.

### With the behaviour tree (the next design step)

#### 9 · Tune the tree's numbers in the simulator (black-box search)

A **behaviour tree** breaks the ladder into small, named steps, each with its own settings. The tree's shape stays hand-written and only its numbers are searched, in the simulator. One robotics study did this and moved the tuned result to the real robot without retraining. The project's goal ranker is already tuned this way.

- **The simulator problem, solved differently:** instead of realistic pictures, the simulator fakes what the detectors would *report*, at rates measured on real photos. That includes the look-alike, far views, close-ups and outages.
- **The trap:** fake errors must stick to an object, the way the local model said "no" to the taupe bag on every single frame. Errors rolled fresh each frame would make "just ask again" look like a cure.
- **Watch for:** a search will exploit any gap in the fake. The winner is always re-checked on real recorded frames.

#### 10 · Learn when to switch steps (hierarchical RL)

Instead of tuning numbers, learn *which step* of the tree to run next: keep searching, approach, check, or give up on this candidate. Each step keeps its own rules. It needs a loop where switching changes what is seen next, so it only becomes possible in the simulator, after approach 9.

### On the robot

#### 2 · Ask for help when unsure, with a guarantee (conformal prediction)

Instead of one answer, the model gives every answer it can't rule out. The list is sized so the truth is on it, say, 95% of the time. If one answer is left, act; if both "it is the target" and "it isn't" are left, ask. A 2023 robotics paper, KnowNo ("robots that ask for help"), used exactly this to decide when a robot should ask a person.

- **What it adds:** how often the local model may be wrong without a check becomes a number you choose, not a side effect of a threshold.
- **Needs:** labelled photos from the robot's own camera, for the guarantee to mean anything on the car.
- **Watch for:** the guarantee is an average over all situations, so it is set per situation (look-alike, far away) as well.

#### 3 · Predict when the local model is wrong (learned router)

A small classifier looks at what the local tiers saw and predicts whether the answer is about to be wrong. If so, it sends the question to the cloud. Work like RouteLLM and "learning to defer" shows this cuts costs in language models.

- **Clues it could use:** how big the object is in the frame (a stand-in for distance), and whether the tiers disagree. With the taupe bag, the matcher was 89–100% sure while the local model gave it under 0.2%.
- **Needs:** photos where both tiers answered and the truth is known. There are 299 for the arrival question; the frame question needs more.

#### 4 · Learn from trial and error, judged on logs (contextual bandit)

Each frame is a situation. The choice is who to ask, and the reward is a right answer minus the cost. A **bandit** learns the best choice for each situation, and **off-policy evaluation** scores a new set of rules on logs the old rules made.

- **The catch:** the logs only ever show the choice the old rules made. Where the local model was confident, nobody ever asked the cloud, so there is nothing to compare against.
- **The fix:** on real missions, make a small, recorded share of choices at random (say 5%). The paid part of that would get its own cost estimate and approval first.

#### 8 · Retrain the local model with checkable rewards (GRPO fine-tuning)

Fine-tune the local model with a reward a program can check, such as "said yes, and the photo is labelled as the target". A 2025 method, Visual-RFT, did this for Qwen vision models and reported large gains from about 100 examples.

- **Only if needed:** the local model already meets its accuracy bar (97.2% precision). This becomes worth it only if it fails on the robot's own photos.
- **The cost:** rebuilding its compressed engine for the robot, then re-measuring speed (1.32 s), memory (606 MB to spare) and accuracy, all of which a retrain can trade away.
- **Update, 23 Nov 2026, one answer for two jobs:** the local model's "is this it?" question already asks for a box, and the box's position is the steering direction. So the plan now trains that one box answer, taught by the 72B, in place of a separate left/centre/right word. Nothing is trained yet.
- **How much there is to gain, measured 23 Nov:** on 197 test photos, today's on-board steering is right on 139 of the 163 that are clear of a line between thirds (85%). That is under the 90% that would have ended the plan. Away from close-ups its only miss is silence: 19 photos with no answer and none steered the wrong way. All 5 wrong-way answers are close-ups where the target fills the view.
- **Before anything ships:** every number here comes from a phone on a rig. The same measurements are planned again on the robot's own camera, and nothing trained on phone photos goes on the robot before that.
- **Update, 17 Nov 2026, a plan exists and nothing is trained:** on the per-frame question the local model sits at 94.9% against a bar of 95%, across 2,261 labelled photos of six objects. The plan retrains on those photos with people's labels, never a cloud model's, and judges each object with a model that never saw it, because a model that learns six objects and gets worse on a seventh is a loss. It ships only if the unchanged model first fails on the robot's own photos.

### Later, with much more data or a realistic simulator

#### 6 · Learn a whole policy from logs (offline RL)

Methods such as IQL and CQL learn a policy from recorded experience without new driving, and stay close to what the logs show. A navigation system called ReViND used IQL on real logged data. Its authors found the learned policy failed beyond about 20 metres and used it to cost routes instead. It needs many more varied missions than exist today.

#### 7 · Learn what "good" means from your choices (preference learning)

A person watches two short clips of the robot searching and picks the better one, and a reward is fitted to those picks (methods such as PEBBLE). It helps when "a good search" is hard to write down: not wasting turns, not chasing the wrong bag. On its own it produces a reward to train with, not a policy, so it waits on approaches 6 or 10.

#### 11 · Plan under uncertainty instead of learning (POMDP)

Treat the search as a puzzle with hidden information. The robot keeps a belief about where the target is and how far to trust each tier, then plans where to look and whom to ask, by how much it will learn against the cost. Research systems such as COS-POMDP do this for object search with unreliable detectors. It is heavy to compute, so it serves as a reference design. Approach 1 and "where to look is chosen from the map" are its cheap halves.

#### 12 · Learn everything end to end (full RL)

Train one policy on both steering and asking by trial and error. Not now:

- It needs a loop with real vision, which the simulator doesn't have.
- On one real robot, it would take thousands of missions of several minutes each.
- The only clear reward, "found", comes at the very end of a long mission.
- Both of the project's earlier learned searches fell short on new simulator houses.

It returns if a realistic or scanned-home simulator is built, starting from approach 5's copied teacher.

### All twelve side by side

| # | Approach | Decides | Data in hand? | When |
|---|---|---|---|---|
| 1 | Value of information | D1, D2 | Yes | **First** |
| 2 | Conformal "ask for help" | D1, D2 | After the robot's walks | **Second** |
| 3 | Learned router | D1 | Partly | Medium |
| 4 | Bandit on logs | D1, D2 | Needs random logging | Later |
| 5 | Copy a teacher | D3, D4 | Yes, for steering | Medium |
| 6 | Offline RL | D1–D4 | No | Later |
| 7 | Preferences | The reward | No | Low |
| 8 | Retrain the local model | D5 | Partly | Only if needed |
| 9 | Tune the tree | D1–D3 | Pieces exist | **With the tree** |
| 10 | Switch steps | Tree flow | No | After 9 |
| 11 | POMDP planning | D1, D4 | Partly | Reference |
| 12 | End to end | All | No | Not now |

## The order to try them

Cheapest and most certain first. Each step gets its own written pass mark before anything is measured.

| When | Step | What it means |
|---|---|---|
| Now · no cost | Calibrate the tiers, decide by value | Fit each tier's confidence on the labelled photos we have, and pay the cloud only when its answer is worth it (approach 1). |
| Next · no cost | Turn the ladder into a behaviour tree | Build a simulator that fakes the detectors' reports from measured rates, with look-alikes and outages, and tune the tree's numbers there, worst case first (approach 9). |
| On the robot | Guarantees and logging | Refit on the robot's camera, set guaranteed error rates (approach 2), and start recording a small random share of choices so that approaches 3 and 4 can learn from logs. |
| After that | Copy the best steerer | Distil the cloud's steering into the robot's own (approach 5). |
| Only if needed | Retrain the local model | If its yes and no fall short on the robot's photos (approach 8). |
| Much later | Full reinforcement learning | After many robot missions, or a realistic simulator (approaches 6, 10, 12). |

## Words you will hear

- **Tier:** One step on the ladder: the on-board detector, the on-board model, or the cloud.
- **Calibration:** Making a model's stated confidence honest, so "90% sure" is right 90% of the time.
- **Value of information:** What an answer is worth: how likely it is to change what you do, and how much that change matters.
- **Conformal prediction:** Giving every answer that can't be ruled out, with a guaranteed chance the truth is among them.
- **Bandit:** Learning the best choice by trying choices and seeing rewards, when one choice doesn't change the next situation.
- **Off-policy evaluation:** Scoring a new set of rules using logs that a different set of rules made.
- **Distillation:** Training a small, cheap model to copy a large, expensive one.
- **Behaviour tree:** A robot's logic drawn as a tree of small steps ("try this, if it fails try that"), each with its own settings.
- **Reinforcement learning:** Learning a strategy by trial and error, from rewards over many attempts.
- **Shield:** Hard rules that block unsafe actions whatever a learned policy wants.
- **Open loop:** Testing on recorded data that can't change with the new decisions, as opposed to driving for real.

## Sources

The full engineering write-up, with every source, is in the repository at `docs/evaluations/LEARNING-APPROACHES-2026-10-22.md`. The replay is plan section 3.91 (step B6).

Research cited:

- [Robots That Ask For Help (KnowNo), CoRL 2023](https://arxiv.org/abs/2307.01928)
- [A survey of model routing and cascading](https://arxiv.org/abs/2603.04445) · [RouteLLM](https://arxiv.org/abs/2406.18665) · [Learning to defer](https://arxiv.org/abs/2504.12988)
- [Off-policy evaluation in contextual bandits](https://proceedings.mlr.press/v70/wang17a.html)
- [Implicit Q-Learning](https://arxiv.org/abs/2110.06169) · [Offline RL for visual navigation (ReViND)](https://arxiv.org/abs/2212.08244)
- [PEBBLE](https://proceedings.mlr.press/v139/lee21i.html) · [Visual-RFT](https://arxiv.org/abs/2503.01785)
- [Learning behaviour-tree parameters](https://arxiv.org/abs/2109.13050) · [Calibrating vision-language models](https://arxiv.org/abs/2402.07417)
- [Correlational object search (COS-POMDP)](https://arxiv.org/abs/2110.09991) · [Shields for safe RL](https://tugraz.elsevierpure.com/de/publications/shields-for-safe-reinforcement-learning/)

*First written 22 October 2026; approaches 5 and 8 updated 23 November 2026.*

</details>
