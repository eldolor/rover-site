---
title: "When should the robot pay to ask a cloud model?"
description: "Hand-written rules decide when a free on-board answer is enough. A replay of recorded walks cut paid calls to zero and found a gap. Twelve ways to learn the rules instead, in order."
date: 2026-11-23
tldr:
  - "In October 2026, hand-written rules decided when the robot settled for a free answer from small models on its own computer and when it paid to ask a large model in the cloud."
  - "In a replay of four recorded phone walks with the on-board model switched on, paid cloud calls fell to zero and that model rejected a look-alike bag 18 of 18 times, yet the robot still steered toward that bag on 54 of 54 frames."
  - "We surveyed twelve ways to learn these rules instead and put them in order, starting with one that needs no training, which makes each model's confidence honest and pays the cloud only when its answer is worth the price."
  - "None of the twelve is built yet, and every photo measurement here comes from a phone on a rig, so each one must be measured again on the robot's own camera."
---

In October 2026 the robot's search kept asking itself one question about what its camera saw. Is this the thing I was sent to find?

It can answer for free, with small AI models running on its own computer. Or it can pay to ask a large model in the cloud, which is slower and costs money every time. Ask the cloud too often and a search gets expensive. Ask too rarely and the robot trusts a wrong answer.

Think of a family doctor who can refer a patient to a specialist. Every referral costs time and money. Refer everyone and the bill grows; refer no one and the rare hard case gets missed.

At the time, hand-written rules decided when a free answer was enough and when to pay. They worked, up to a point.

A replay of recorded walks showed they could bring the cloud bill to zero. It also showed a gap that settings alone leave open. The robot can know it is looking at the wrong bag and still steer toward it.

So we surveyed twelve ways the robot could learn these rules, and put them in order. As of this entry, the answer is to start with the cheapest and most certain, which needs no training at all. Full trial-and-error learning waits until there are many real missions.

All twelve are still unbuilt. The results here come from recorded walks, filmed by a phone pushed on a rig.

## A ladder of three opinions decides who gets asked

Every camera frame climbs a ladder (a model cascade). Each step costs more than the one before, so the robot climbs only as high as it has to.

1. Spot. A small detector and a matcher on the robot check every frame for anything that might be the target. Free, about a tenth of a second.
2. Ask locally. A small vision-language model (an AI that reads a picture and answers a question about it) runs on the robot and answers "is this it?" Free, about 1 to 2 seconds.
3. Ask the cloud. A large model in the cloud is asked only after the local model has said "can't tell" twice, or when it is down. Each question costs money.

The numbers on that ladder, such as how sure counts as sure and how often to ask, are settings anyone can change. There are 23 of them.

The shape of the ladder is fixed. Who gets asked in what order, and what each answer makes the robot do, is written into the code.

## The replay cut the bill to zero, and found a gap

Four recorded phone walks were played back through the full ladder, with the local model switched on. On the original walks it had been off, so every question had gone to the cloud. The table counts paid calls per walk and the local model's answers per frame.

| Measure | Result |
|---|---|
| Paid cloud calls | 0 on all four walks (originally 11, 12, 9 and 10) |
| The look-alike bag | The local model said "no" 18 of 18 times, to a taupe bag the matcher kept calling "red backpack" |
| The real red bag | "Yes" 16 of 19 times. The 3 "no" answers came from far away or from close-ups of fabric |
| After that "no" | The robot still steered toward the taupe bag on 54 of 54 frames (missed) |

The robot could now tell it was looking at the wrong bag. However, nothing told it to stop driving toward it.

A setting could never fix that, because the rule itself was missing. That started the question of which rules could be learned instead of written.

A replay also has a limit. It feeds recorded frames into new rules, so it tests their answers on real pictures. Where they would have driven stays untested, because the old decisions fixed the camera's path. This is called open loop.

The replay proves the local model rejects the look-alike. Only a live walk can show the robot turning away from it.

## Data is scarce, and the simulator is blind

Every learning method needs examples, and this project has few of the right kind. There are 299 labeled photos for the "is this it?" question, 100 for steering, and about 300 frames from the four replayed walks.

The simulator offers endless missions in 1,000 houses. However, its camera draws flat walls and writes the target's name as text, so the real detectors cannot run in it. I costed a realistic simulator and put it on hold, because the real robot's own pictures will come first.

A second problem is harder to see. The current rules always make the same choice in the same situation, so the logs never show what the other choice would have led to. Where the local model was confident, nobody ever asked the cloud, so the logs hold nothing to compare against.

## Learning chooses, and rules forbid

Those limits set one rule above the rest. Anything learned may only pick among moves the safety rules already allow.

The safety check on every move, a person's Stop, the laser rule for arrival, and the rule that only the cloud can confirm a find led by the local model all stay in place. A bad lesson can waste time or money. It can never cause a crash or a false "found".

Researchers call such a filter a shield.

## The twelve approaches start with the cheapest

The twelve run from a formula that needs no training to full reinforcement learning, where a robot learns a strategy by trial and error over many attempts. They fall into groups by when they could start.

Two could start now, on photos already in hand. The first is to ask only when the answer is worth the price (value of information).

If the local model says "no" and is right 99% of the time at that confidence, the cloud's answer would almost never change what the robot does, so it is a waste of money. At 60% it often would.

For this to work, a stated confidence must mean what it says. "90% sure" must be right 90% of the time. A one-number correction (temperature scaling) can fix that from under 100 labeled photos. It needs no training loop and would replace the hand-set "two 'can't tell' answers, then the cloud".

## The best teacher turned out to be an open model

The second approach that could start now is to copy a teacher, training the robot's cheap model to imitate an expensive one (distillation). The choice of teacher mattered more than I expected.

On the 299 labeled photos, the local model is right on 97% of its "yes" answers. Two cloud models were right on 68% and 56%, so copying them would teach it new mistakes.

In November, two larger open models were measured as teachers on rented graphics cards, on photos from the phone walks. The larger of the two said a wrong "yes" more often than the local model, and called a look-alike bin a blue bottle on 8 of 34 photos.

The other made half the local model's mistakes and matched the best cloud model at steering, right on 56 of 60 test photos. We chose it as the teacher, only on photos a person has already marked as showing the target, where a wrong "yes" is impossible.

## A behavior tree comes next, tuned in a simulator that fakes its detectors

The next design step is a behavior tree. It breaks the ladder into small, named steps, each with its own settings. Its shape stays hand-written and only its numbers are tuned, by searching in the simulator (black-box search).

The simulator is blind, so it would fake what the detectors would report instead, at rates measured on real photos, including look-alikes, far views and outages.

A fake error must stick to an object, the way the local model rejected the taupe bag on every single frame. Errors rolled fresh each frame would make "just ask again" look like a cure.

## Three more wait on the robot's own camera

These need labeled photos from that camera.

- A guaranteed error rate (conformal prediction), where the robot asks for help whenever more than one answer remains possible.
- A small learned router that predicts when the local model is about to be wrong.
- Learning from logs (a contextual bandit, scored by off-policy evaluation). It first needs a small, recorded share of choices made at random so the logs show both options.

Retraining the local model itself comes only if it falls short on the robot's photos. On the per-frame "is this it?" question it sits at 94.9% against a bar of 95%, across 2,261 labeled phone photos.

The rest come much later. Learning a whole policy from logs (offline reinforcement learning), learning from a person's preferences between two clips, planning under uncertainty (a POMDP), and full end-to-end reinforcement learning all need many real missions or a simulator that can see.

Both of the project's earlier learned searches looked good in training and fell short on new simulated houses. That is a reason to wait.

We put them in order, cheapest and most certain first. Each step gets its own written pass mark before anything is measured.

| When | Step |
|---|---|
| Now, no cost | Make each step's confidence honest on the photos in hand, and pay the cloud only when its answer is worth it |
| Next, no cost | Turn the ladder into a behavior tree and tune its numbers in a simulator that fakes the detectors' reports, worst case first |
| On the robot | Refit on the robot's camera, set guaranteed error rates, and start logging a small random share of choices |
| After that | Copy the best steerer into the robot's own model |
| Only if needed | Retrain the local model |
| Much later | Full reinforcement learning, after many robot missions or a realistic simulator |

## What it led to

This entry ends with a plan instead of a result.

Almost every next step here waits on the same thing, photos and missions from the robot's own camera in a real house. Every photo measurement in this entry comes from a phone on a rig, and nothing trained on phone photos goes on the robot before it is measured again there.

The gap the replay found is the next question. The next entry goes back to it, in [Our robot's on-board model said 'wrong bag' every time. Why did the steering ignore it?](../../notebook/wrong-bag/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The ladder's settings, as recorded. The local model says "no" below a score of 0.1, hands over to the cloud after 2 "can't tell" answers, and has a 3 s time limit. A sighting counts after 2 frames in a row at least a quarter of a second apart. Fixed in code: "yes" starts at a score of 0.5, and arrival needs 0.40 m, centered within 3 degrees, for 2 frames.
- Identity metric: precision on "yes" over the 299 labeled photos. The local model scores 97%, Claude Opus 4.5 68% and GPT-6 Astra 56%. The steering test is 100 photos, 60 with the target in view and 40 without.
- Teachers, measured in November 2026 on phone-walk photos: Qwen2.5-VL-72B, the local model's big sibling, made 40 mistakes on the 2,261 labeled photos against the local model's 79, and steered right on 56 of 60, level with GPT-6 Astra. Qwen3-VL-235B also steered 56 of 60, but said a wrong "yes" 46 times on 2,268 photos, against the 72B's 28 and the local model's 26.
- The steering teacher is the 72B, only on photos a person has marked as showing the target. One of its boxes becomes a training label only when the 235B's box on the same photo overlaps it.
- The replay is open loop. The four walks' recorded frames go through the full ladder with the local model on. The original walks made 11, 12, 9 and 10 paid calls.
- On GitHub: the [engineering write-up with every source](https://github.com/eldolor/physical-ai-rover/blob/main/docs/evaluations/LEARNING-APPROACHES-2026-10-22.md) and the [ladder's code](https://github.com/eldolor/physical-ai-rover/blob/main/brain/tiered.py).

</aside>

The records behind these numbers are in the notebook entry, [When should the robot pay to ask a cloud model?](../../notebook/learning-when-to-ask/).
