---
title: "Learned ranking: How does the robot score the places it could look next?"
description: "Inside the tiny neural network that picks where the robot goes next, and why better facts and more practice houses beat a bigger network. Search results from the simulator."
date: 2026-10-25
tldr:
  - "In October 2026 the robot's learned scorer for where to look next was a tiny neural network of 1,441 numbers, about 6 KB, that turns ten facts about each candidate place into one score."
  - "Trained in 270 simulated houses, that network saved 11% of trips on 613 fresh simulated houses, exactly as much as a plain weighted sum of the same ten facts."
  - "Seven facts about rooms and 5,464 practice houses cut trips by 43% on fresh simulated houses, while 25 more facts after that raised the score by only 0.010 against a goal of 0.020."
  - "On the Jetson, the robot's on-board computer, the network's arithmetic takes well under a millisecond, so the time each choice took went elsewhere, most likely into working out the facts."
---

By October 2026 we were teaching the robot where to look next in a house it has never seen. Each time it finishes looking at one spot, its map shows several places it could go next.

One might be a doorway into an unmapped room, another a patch of floor the camera has not looked at yet. It has to pick one.

Every choice costs time, and a poor one sends the robot across the house for nothing. So the robot gives each candidate place a score and drives to the best.

Think of a list of errands. The far shop costs more driving, and the shop most likely to have what you need is worth more. You weigh both and go to the best one first.

The robot's scorer is a tiny neural network of 1,441 numbers, about 6 KB, that turns ten facts about a place into one score. Its size was fine all along. Better facts and more houses to learn from made it better.

Every search result here comes from the simulator. The real Rover had not yet run a search when this was written. Times marked as Jetson times were measured on the Jetson, the robot's on-board computer.

https://youtu.be/9jnxCza2WFA

## The simplest scorer is one weighted sum

The first scorer the robot learned works like the errand list. Each candidate place comes with ten facts, each scaled to roughly 0 to 1. They include how long the route there is, how far the robot must turn, whether it is an opening into unmapped space or a patch the camera missed, how wide the opening is, and how much unmapped space lies nearby.

Each fact is multiplied by a weight, and the results are added up. The highest total wins.

The weights were found by breeding (an evolutionary method). Many slightly different sets were tried in practice searches, the best were kept, and new sets were made around them.

The table shows that model scoring two made-up places, a doorway 4 m away and a camera patch 1 m away, with its real learned weights. Each cell is the fact's value, then that value times the weight. The three facts not shown are zero for both.

| Fact | Weight | Doorway | Patch |
|---|---:|---:|---:|
| Route (per 10 m) | −11.9 | 0.4 → −4.76 | 0.1 → −1.19 |
| Turn (per 180°) | −1.2 | 0.5 → −0.60 | 0.1 → −0.12 |
| Camera patch? | −14.8 | 0 → 0 | 1 → −14.80 |
| Opening (per 3 m) | +6.5 | 0.5 → +3.25 | 0 → 0 |
| Patch (per 3 m²) | +1.3 | 0 → 0 | 0.3 → +0.39 |
| Unmapped nearby | +2.7 | 0.6 → +1.62 | 0.1 → +0.27 |
| Unseen nearby | +0.2 | 0.2 → +0.04 | 0.6 → +0.12 |
| Score | | −0.45 | −15.33 |

The doorway wins. The large negative weight on "camera patch" is the model's way of saying "save close-up looking for later".

One unit of a neural network (units are also called neurons) does the same thing. It multiplies each input by a weight and adds them up.

The ten weights the breeding found are the whole model. It is a network of one unit.

## One sum cannot say "it depends"

A weighted sum has a blind spot. Each fact pushes the score up or down by a fixed amount, whatever the other facts say.

Distance always costs 11.9 for every 10 m, even when a huge unexplored room waits at the end of the drive. The model has no way to say "far is fine if the area there is big and unmapped".

A neural network fixes this with a bend after each sum, called an activation. The usual one, ReLU, keeps a positive total and turns a negative one into zero. That makes each unit a switch.

Take a unit that weighs opening size and unmapped space and starts from a small negative offset (its bias). It stays at zero unless both facts are high. A unit in the next layer can use that signal to cancel the distance penalty.

That is an "if", built from sums and bends. Training finds these conditions. Nobody writes them.

The bends are why extra layers help. Without them, any number of layers of sums collapses into one sum. With them, each layer combines the ideas of the layer before.

"Wide opening" and "unknown beyond" become "doorway into the unknown", then "worth the drive, even if far". Width, the number of units side by side, is how many ideas a layer can hold at once. Depth, the number of layers, is how many steps of combining there are.

## The robot's network is tiny

The network from the second round of training (each cycle of change and test is a round) takes the same ten facts, passes them through two hidden layers of 32 units each, and produces one score. Every fact is wired to every unit in the first layer, and every unit to every unit in the next (a dense layer).

Count one weight per wire and one bias per unit, and the total is 1,441 learned numbers (its parameters). The table counts them layer by layer.

| Layer | Wiring | Numbers |
|---|---|---:|
| Hidden 1 | 10 facts × 32 units | 352 |
| Hidden 2 | 32 × 32 | 1,056 |
| Output | 32 × 1 | 33 |
| Network | | 1,441 |

The facts only affect the first layer. Going from 10 facts to 42 adds 1,024 numbers there and leaves every other layer the same.

Width is the expensive dial. Doubling the width to 64 roughly quadruples the middle layer, from 1,056 to 4,160.

The robot scores one candidate at a time with the same weights, then picks the best, so 5 places or 40 makes no difference. Using one scorer for every item is called weight sharing, a central idea of network design.

Round 2 also started from where round 1 stopped. The network's score was added to the ten weights' score, and the network started at zero (a skip connection). On its first day it chose exactly as the ten weights did, so training could only add what one sum could not say.

## A bigger network helped only once the facts and houses changed

The network and the ten weights were both trained in 270 simulated houses. On 200 test houses the network cut trips (places the robot is sent to) by 27% against the hand-written rule the robot used, against 18% for the ten weights. It looked better.

Then both ran on 613 fresh simulated houses no version had seen. There the network saved 11% of trips, exactly the same as the ten weights, and found the same houses. Its extra numbers bought nothing that carried over.

Part of the drop came from using the same test houses to judge two models. Either way, it matches what is called overfitting. Like a student who memorized past exam papers, a model with many numbers and few examples learns the quirks of what it has seen.

The next round kept the shape and changed what went in. It added seven facts about rooms (has the robot entered this room, how big is it, is this kind of object usually found in this kind of room). It trained on 5,464 houses instead of 270, and on fresh houses it cut trips by 43%.

The facts and the training method changed at the same time, so the extra houses cannot take all the credit. However, the direction is the usual one. More varied data is what lets a bigger network pay off.

## More facts helped only when they carried new information

Round 4 then added 25 more facts, 42 in all. The result score (higher is better) rose by 0.010 in the simulator against a goal of 0.020, and each choice took twice as long on the Jetson. The goal was missed.

A shuffle test showed why (permutation importance). It scrambles one fact at a time to see how much the model leans on it.

One new fact, how much unmapped space is visible from the place, mattered more than any of the earlier 17. Most of the others did almost nothing.

One kind of fact was left out on purpose. Half-seen glimpses of the target (the target partly in view) come from the simulator's detector, which is perfect. A model fed them would learn to trust a signal the real camera cannot give.

## Two clues point the time at the facts

On the robot, each choice has a budget of 0.1 s. Even with 42 facts, the network's arithmetic is about 50,000 multiply-adds per choice. That is well under a millisecond even on the Jetson's ordinary processor.

Yet at the time of this entry the room-facts model took about 0.31 s per choice on the Jetson.

Update, December 2026. On October 31, after the map work behind it was rewritten, a Jetson benchmark with the full system running put nine in ten whole choices at about 0.095 s or less (the p90). Real missions carry more map state and can run past 0.1 s.

So the time went somewhere other than the network, most likely into working out the facts. Two clues pointed there.

The hand-written rule, which has no network at all, took 1.4 s per choice on the Jetson. And computing round 4's extra facts, which includes casting rays across the map, doubled the time per choice.

The lesson we recorded was to measure where the time goes before shrinking anything.

## What it led to

By the date of this entry, the network's shape was ruled out as the lever. Better facts had beaten more numbers.

More facts and other network sizes had both left the best model at a result score of 0.56 in the simulator, against 0.78 for a model that knows where the target is. Almost all of that gap is extra driving.

Speed on the board depended on the work done before the network runs. One idea was still untried. Every model so far scored each place alone, so none could say "this doorway is good, and that one is better".

The next step was to let the candidates look at each other before being scored, with a kind of layer called attention. It was tried in round 7 and landed level with the room-facts model. How that turned out, and where the practice houses came from, is the next entry, [Reinforcement learning: A thousand practice houses, and how the robot learned where to look](../../articles/reinforcement-learning-a-thousand-houses/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Round 1: a linear score over 10 features scaled to about 0 to 1, with weights found by an evolutionary method and no bias, since a bias adds the same amount to every goal and cannot change which one wins.
- Round 2: 10 features into two dense hidden layers of 32 ReLU units and one output, 1,441 parameters, 5.6 KB as 32-bit floats. Its score is added to round 1's score, and the network starts at zero.
- Training and choice: during training a softmax turns the candidates' scores into chances, so the robot sometimes tries a lower-scored goal and learns from it. After training it takes the top score.
- Feature checks: round 4 (42 features) was read with permutation importance. Scoring 20 goals with 42 features in round 2's shape is about 50,000 multiply-adds.
- Splits: houses to train on, houses to choose between versions, and fresh houses for a final test run once. Round 1 scored 0.382 on the choosing houses and 0.291 on the test houses (simulator).
- Code on GitHub: the [goal scorer](https://github.com/eldolor/physical-ai-rover/blob/main/brain/goal_policy.py) and [round 1's ten learned weights](https://github.com/eldolor/physical-ai-rover/blob/main/brain/explore_goal_weights.json).

</aside>

The records behind these numbers are in the notebook entry, [Learned ranking: How does the robot score the places it could look next?](../../notebook/learned-ranking-ten-facts-in-one-score-out/).
