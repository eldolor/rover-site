---
title: "How does the robot score the places it could look next?"
description: "Inside the tiny neural network that picks where the robot goes next, and why better facts and more practice houses beat a bigger network. Search results from the simulator."
date: 2026-10-25
tags: [neural-networks, exploration, simulator, jetson]
sourceArtifact: "5e6100cf-0d9e-4bfd-99aa-005ed6eef92e"
---

A robot searching a house it has never seen keeps meeting the same small question. It has finished looking at one spot, and its map now shows several places it could go next: a doorway into an unmapped room, a gap behind a sofa, a patch of floor the camera has not looked at yet. Which one?

Every choice costs time, and a poor one sends the robot back across the house for nothing. So the robot needs a way to give each candidate place a score and drive to the best. This entry takes that scorer apart, piece by piece, using the robot's own numbers.

The short answer: the scorer is a tiny neural network of 1,441 numbers, about 6 KB, that turns ten facts about a place into one score, and its size was never the problem. What made it better was better facts and more houses to learn from. Every search result here comes from the simulator, not the real Rover, which had not yet run a search when this was written. Times marked as Jetson times were measured on the Jetson, the robot's on-board computer.

## The simplest scorer is one weighted sum

The first scorer the robot learned works like this. Each candidate place comes with ten facts, each scaled to roughly 0 to 1: how long the route there is, how far the robot must turn, whether it is an opening into unmapped space or a patch the camera missed, how wide the opening is, how much unmapped space lies nearby, and a few more. Each fact is multiplied by a weight, and the results are added up. The highest total wins.

The weights were found by breeding: many slightly different sets were tried in practice searches, the best were kept, and new sets were made around them. Here is that model scoring two made-up places, using its real learned weights.

| Fact | Weight | Doorway, 4 m away | Camera patch, 1 m away |
|---|---:|---:|---:|
| Route length (per 10 m) | −11.9 | 0.4 → −4.76 | 0.1 → −1.19 |
| Turn needed (per 180°) | −1.2 | 0.5 → −0.60 | 0.1 → −0.12 |
| Kind of goal (1 = camera patch) | −14.8 | 0 → 0 | 1 → −14.80 |
| Opening size (per 3 m) | +6.5 | 0.5 → +3.25 | 0 → 0 |
| Patch area (per 3 m²) | +1.3 | 0 → 0 | 0.3 → +0.39 |
| Unmapped space nearby | +2.7 | 0.6 → +1.62 | 0.1 → +0.27 |
| Unseen space nearby | +0.2 | 0.2 → +0.04 | 0.6 → +0.12 |
| **Score** | | **−0.45** | **−15.33** |

The doorway wins easily. The large negative weight on "camera patch" is the model's way of saying: save close-up looking for later.

This is exactly what one unit of a neural network does (units are also called neurons): multiply each input by a weight and add them up. The ten weights the breeding found are the whole model. It is a network of one unit.

## One sum cannot say "it depends"

A weighted sum has a blind spot. Each fact pushes the score up or down by a fixed amount, whatever the other facts say. Distance always costs 11.9 for every 10 m, even when a huge unexplored room waits at the end of the drive. The model cannot express "far is fine if the area there is big and unmapped".

A neural network fixes this with a bend after each sum, called an activation. The usual one, ReLU, is a simple rule: keep a positive total, turn a negative one into zero. That makes each unit a switch. A unit that weighs opening size and unmapped space, and starts from a small negative offset (its bias), stays at zero unless both facts are high. A unit in the next layer can use that signal to cancel the distance penalty: an "if", built from sums and bends. Nobody writes these conditions; training finds them.

Stacking layers is where the power comes from. Without the bends, any number of layers of sums collapses into one sum. With them, each layer combines the ideas of the layer before: "wide opening" and "unknown beyond" become "doorway into the unknown", then "worth the drive, even if far". Width, the number of units side by side, is how many ideas a layer can hold at once. Depth, the number of layers, is how many steps of combining there are.

## The robot's network is tiny

The network from the second round of training takes the same ten facts, passes them through two hidden layers of 32 units each, and produces one score. Every fact is wired to every unit in the first layer, and every unit to every unit in the next. Count one weight per wire and one bias per unit, and the total is 1,441 learned numbers.

| Layer | Wiring | Numbers |
|---|---|---:|
| Hidden layer 1 | 10 facts × 32 units | 352 |
| Hidden layer 2 | 32 × 32 | 1,056 |
| Output | 32 × 1 | 33 |
| **Network** | | **1,441** |

Two things follow from that count. The facts only affect the first layer: going from 10 facts to 42 adds 1,024 numbers there and nothing anywhere else. Width is the expensive dial instead; doubling the width to 64 roughly quadruples the middle layer, from 1,056 to 4,160.

The other point is reuse. The robot scores one candidate at a time with the same weights, then picks the best, so it does not matter whether it is offered 5 places or 40. Using one scorer for every item is called weight sharing, and it is one of the central ideas of network design.

## A bigger network did not help, until the facts and houses changed

The network and the ten weights were both trained in 270 simulated houses. On 200 test houses the network cut trips by 27% against the hand-written rule the robot used, against 18% for the ten weights. It looked clearly better.

Then both were run on 613 fresh simulated houses that no version had seen. There the network saved 11% of trips, exactly the same as the ten weights, and found the same houses. Its extra numbers had bought nothing that carried over to new houses. Part of the drop came from using the same test houses to judge two models. Either way, the lesson matches what is called overfitting: like a student who memorised past exam papers, a model with many numbers and few examples learns the quirks of what it has seen.

The next round changed what went in, not the shape. It added seven facts about rooms (has the robot entered this room, how big is it, is this kind of object usually found in this kind of room) and trained on 5,464 houses instead of 270. On fresh houses it cut trips by 43%. The facts and the training method changed at the same time, so the extra houses cannot take all the credit. But the direction is the standard one: more varied data is what lets a bigger network pay off.

Round 4 then added 25 more facts, 42 in all. The score rose by 0.010 against a goal of 0.020, and each choice took twice as long. A shuffle test, which scrambles one fact at a time to see how much the model leans on it, showed why. One new fact, how much unmapped space is visible from the place, mattered more than any of the earlier 17. Most of the others did almost nothing. More facts is not the same as more information.

## The time goes into the facts, not the network

On the robot, each choice has a budget of 0.1 s. Even with 42 facts, the network's arithmetic is about 50,000 multiply-adds per choice, well under a millisecond even on the Jetson's ordinary processor. Yet at the time of this entry the room-facts model took about 0.31 s per choice on the Jetson. Update, December 2026: on 31 October, after the map work behind it was rewritten, a Jetson benchmark with the full system running put nine in ten whole choices at about 0.095 s or less; real missions, which carry more map state, can run past 0.1 s.

So the network was not where the time went. Two clues pointed at working out the facts. The hand-written rule, which has no network at all, took 1.4 s per choice on the Jetson. And computing round 4's extra facts, which includes casting rays across the map, doubled the time per choice. The lesson recorded: measure where the time goes before shrinking anything.

Network size does matter on the Jetson, just not for this scorer. A camera's object detector has millions of numbers and needs billions of multiply-adds per frame. That is where the board's graphics processor and its 8 GB of memory are really spent.

## What it led to

Three things were settled by the date of this entry: the network's shape is not the lever, better facts beat more numbers, and speed on the board depends on the work done before the network runs. One idea was still untried. Every model so far scored each place alone, so none could say "this doorway is good, but that one is better". The next step in the plan was to let the candidates look at each other before being scored, with a kind of layer called attention. It was tried in round 7 and landed level with the room-facts model, no better. How that turned out in full, and where the thousands of practice houses came from, is the next entry: A thousand practice houses: how the robot learned where to look.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*How the network is built, 25 October 2026.*

The goal-ranking network from *A Thousand Houses*, taken apart piece by piece. Every idea about neural network shape, explained with the robot's own numbers.

The ranker picks which exploration goal the robot drives to next. Every search result on this page (houses, trips, scores) comes from searches in the simulator's imported floor plans, not from the real Rover, which has not finished a search. The per-choice times marked as Jetson times were measured on the Jetson board.

| Shape | Numbers to learn | Size |
|---|---|---|
| 10 facts → 32 → 32 → 1 | 1,441 | about 6 KB |

Size is not the Jetson's problem. Facts and houses mattered more than shape.

## TL;DR

- **A unit is a weighted sum plus a bend.** The 10-weight evolutionary model is exactly one unit, without the bend.
- **Every fact goes to every unit.** The "input layer" isn't units at all; it is just the 10 facts. So the number of facts never forces the number of units.
- **Facts only change the first layer.** Going from 10 to 42 facts adds 1,024 numbers to the first layer and nothing anywhere else.
- **Width holds ideas side by side; depth builds ideas out of ideas.** Depth is efficient because intermediate ideas get reused, like helper functions.
- **Houses set the size, not facts.** A 1,500-number network trained on 270 houses did no better on fresh houses than 10 weights did.
- **Better facts beat a bigger network.** The jump to 43% fewer trips came with new room facts and 20 times more houses. One new fact, visible unmapped space, mattered more than the other 24 put together.
- **On the Jetson, this network is tiny.** Its arithmetic takes well under a millisecond. The 0.31 s per choice is spent elsewhere, most likely in working out the facts.

Each section starts in plain language; the "Go deeper" parts carry the maths and the details. Some programming background helps; no machine learning is assumed.

## One unit is a weighted sum

Start with the simplest model the robot has used: the evolutionary ranker from round 1. It takes the 10 facts about a goal, multiplies each by a weight, and adds them up. Highest total wins.

That is all a single unit of a neural network does (units are also called neurons). The 10 weights the breeding found *are* the model. Here it is scoring two goals the robot might be offered. Each fact is scaled to roughly 0 to 1, as in the code.

| Fact | Weight | Doorway, 4 m away | Camera patch, 1 m away |
|---|---:|---:|---:|
| Route length (per 10 m) | −11.9 | 0.4 → −4.76 | 0.1 → −1.19 |
| Turn needed (per 180°) | −1.2 | 0.5 → −0.60 | 0.1 → −0.12 |
| Kind of goal (1 = camera patch) | −14.8 | 0 → 0 | 1 → −14.80 |
| Opening size (per 3 m) | +6.5 | 0.5 → +3.25 | 0 → 0 |
| Patch area (per 3 m²) | +1.3 | 0 → 0 | 0.3 → +0.39 |
| Unmapped space nearby | +2.7 | 0.6 → +1.62 | 0.1 → +0.27 |
| Unseen space nearby | +0.2 | 0.2 → +0.04 | 0.6 → +0.12 |
| Other 3 facts | · | 0 | 0 |
| **Score** | | **−0.45** | **−15.33** |

The doorway wins easily. The big negative weight on "camera patch" is how the model says "save close-up looking for later". The example goals are made up; the weights are the real learned ones.

### Go deeper: biases, and why facts are scaled

**Bias.** A real unit also adds one extra number on its own, the bias, so it computes `w₁x₁ + … + w₁₀x₁₀ + b`. The bias moves the unit's output up or down regardless of the inputs. In the evolutionary ranker it would add the same amount to every goal, which can't change which goal wins, so it was left out. Inside a network it matters, because of the bend in the next section.

**Scaling.** Each fact is scaled to about 0 to 1 before it goes in. If route length were in centimetres (0 to 1,000) and turn in fractions (0 to 1), the weights would have to differ wildly in size just to balance the units, and training struggles with that. Scaling also makes weights comparable: −14.8 really does matter more than −1.2.

## Why a network, not just one sum

> "Far is fine if the area there is big and unmapped."

A weighted sum can't say that. Each fact pushes the score up or down by a fixed amount, no matter what the other facts are. "Far" always costs 11.9 per 10 m, even when what is out there is a huge unexplored room.

The fix is the **bend**, called the activation function. The usual one is **ReLU** (rectified linear unit): if the total is positive, pass it on unchanged; if not, output zero. That one rule lets a unit act like a switch.

### The neuron picture

A unit is a loose copy of a brain cell, which adds up signals from its connections and fires once the charge passes a threshold.

| Brain cell | Unit | Learned? |
|---|---|---|
| Strength of each incoming connection | **Weights**, one per input | Yes |
| Firing threshold | **Bias**, one per unit | Yes |
| Fire above the threshold, faster the harder it is pushed | **ReLU** | No, a fixed rule |

ReLU's own cut-off is always zero. The bias moves where zero falls, so it sets how much the facts must add up to before the unit fires. Above that point the output grows in a straight line: barely past the threshold gives a small signal, well past gives a big one.

- **Hidden unit: fires only for "big and unmapped".** Weights +1 on opening size and +1 on unmapped space, bias −1.2. If both are high, the sum is positive and it fires. If either is low, the sum is negative and the bend outputs zero.
- **Next layer: cancels the distance penalty.** The output unit gives that hidden unit a positive weight. When it fires, it offsets "far". When it doesn't, distance counts in full. That is an IF, built from sums and bends.

A hidden layer is a set of such units, each free to learn its own condition. Nobody writes the conditions; training finds weights that make them useful.

### Go deeper: where weights, biases and ReLU came from

- **1943, McCulloch and Pitts:** the first model neuron. Add the inputs, output 1 past a threshold, else 0. Weights were set by hand.
- **1958, Rosenblatt's perceptron:** learned its own weights from examples. The threshold became a bias, a weight on an input that is always 1, so it is learned the same way.
- **1986, backpropagation:** made hidden layers trainable. It needs a slope everywhere, so the on/off step became a smooth S-curve.
- **2010–2012, ReLU:** S-curves go flat at both ends and the training signal faded in deep networks. `max(0, x)` fixed that, and it has been the default since the AlexNet image network used it in 2012.

Other activation functions do the same job in different shapes, such as the older sigmoid and tanh, and GELU in transformers.

### Go deeper: why stacking sums without bends gets you nothing

A weighted sum of weighted sums is still a weighted sum. If layer 1 computes `h = W₁x` and layer 2 computes `y = W₂h`, then `y = (W₂W₁)x`, which is one layer with weights `W₂W₁`. Ten layers without bends are one layer in disguise.

The bend breaks that collapse. With ReLU between layers, each layer can cut away the parts of the previous layer's output it doesn't need, and the network can draw curved, kinked boundaries instead of one straight line through the facts.

This is also why the evolutionary model hit a wall: it is the network with no hidden layer. It can only learn "more of this is good, more of that is bad".

## Every fact goes to every unit

This is the part that most often trips people up. In a standard layer, called dense or fully connected, each unit receives **all** the outputs of the layer before it.

[Diagram, "Not this": four facts each wired to one unit only, 4 wires. One wire per fact. Each unit could only rescale one fact, and could never combine them. With 10 facts you would be stuck at 10 units.]

[Diagram, "This": four facts each wired to all four units, 16 wires. Every fact to every unit. Each unit is its own weighted blend of all the facts, so you can have any number of units.]

Here is the round 2 network drawn the same way. One unit is highlighted to show the 10 wires coming into it. Every other unit in that layer has its own 10, with its own weights.

[Diagram: the round 2 ranker, 10 facts → 32 units → 32 units → one score, with every fact wired to every unit of the first layer and every unit wired to every unit of the next; 8 of each 32 drawn. The column of facts on the left is drawn as circles, but those are not units. They are just the 10 numbers coming in.]

> **The input "layer" is not something you design.** It is the facts themselves. With 10 facts there are 10 inputs; with 42 there are 42. What you choose is how many units are in each hidden layer, and that can be bigger or smaller than the number of facts.

### Go deeper: fewer units than facts, or more

**Fewer units than facts** (42 facts into 32 units) squeezes 42 numbers into 32 blends. Nothing is thrown away up front, since every unit sees all 42. It works well when facts overlap. The 42 facts include several near-repeats, such as unmapped share within 2 m and within 4 m, so they compress easily. Too few units, though, and information the later layers need never gets through. That is a bottleneck.

**More units than facts** (10 facts into 32 units, as in round 2) gives the network room to form many different combinations before narrowing to one score. This is the usual choice for short lists of facts.

Which is better for a given problem is settled by measuring, not by a formula.

## Counting the numbers

A network's size is the count of numbers it learns: its parameters. A dense layer has one weight per wire plus one bias per unit, so `inputs × units + units`.

| Layer | Wiring | Weights | Biases | Total |
|---|---|---:|---:|---:|
| Hidden 1 | 10 facts × 32 units | 320 | 32 | 352 |
| Hidden 2 | 32 × 32 | 1,024 | 32 | 1,056 |
| Output | 32 × 1 | 32 | 1 | 33 |
| **Network** | | | | **1,441** |

That is the "about 1,500 numbers" in *A Thousand Houses*. Notice that facts appear in one place only: the first row. Swap 10 facts for 42 and only that row changes.

[The original page had a calculator: pick facts per goal, hidden layers, units per layer and goals per choice, and it showed the size. Its three presets, all with two hidden layers of 32 units and 20 goals per choice:]

| Preset | Numbers to learn | In the first layer | Stored as 32-bit floats | Multiply-adds per choice | Calculator's verdict |
|---|---:|---:|---:|---:|---|
| 10 facts (rounds 1–2) | 1,441 | 24% | 5.6 KB | 27,520 | Trivial for the Jetson: well under a millisecond on its CPU alone. |
| 17 facts (F-large) | 1,665 | 35% | 6.5 KB | 32,000 | Trivial for the Jetson |
| 42 facts (F-rich) | 2,465 | 56% | 9.6 KB | 48,000 | Trivial for the Jetson |

The 17- and 42-fact presets keep round 2's 32 × 32 shape for comparison. *A Thousand Houses* does not record F-large's or F-rich's exact layer sizes.

### Go deeper: where the numbers pile up

Hidden-to-hidden layers cost `units²`, so width is what makes networks big. Doubling the width from 32 to 64 roughly quadruples the middle layer, from 1,056 to 4,160. Adding facts only grows the first layer, in a straight line.

Depth adds one more `units²` block per layer. Width is the expensive dial; facts are the cheap one.

## Width and depth do different jobs

Width is how many units sit side by side in one layer. Depth is how many layers are stacked one after another. They sound similar, but they buy different things.

- **Width (units per layer): how many ideas at once.** Each unit learns one idea, such as "wide opening with unmapped space behind it". A layer of 32 units can hold 32 such ideas at the same time, side by side.
- **Depth (layers in a row): ideas built out of ideas.** Each layer only sees the layer before it. So layer 2's ideas are made from layer 1's ideas, layer 3's from layer 2's, and so on. Depth is the number of steps of combining.

Here is what that could look like inside the ranker. A trained network doesn't come with labels like these, and its units are usually messier, but this is the kind of thing each layer does.

| Stage | What it holds |
|---|---|
| The facts | opening size · unmapped nearby · route length · reached before · room is a dead end |
| Layer 1: simple ideas | A: wide opening · B: unknown beyond · C: far away · D: been here |
| Layer 2: ideas made of ideas | E: doorway into the unknown = A and B · F: worth the drive = E, even if C · G: wasted trip = D and not B |
| Output | score = lots of F, minus G |

### Worked example: how 5 facts become A to D

Each unit does three steps. **1.** Multiply every fact by that unit's own weight for it, and add the results. **2.** Add the unit's bias: one number for the whole unit, added once. **3.** Apply ReLU: keep the total if it is positive, otherwise output 0.

One goal's 5 facts, and the same 5 go into every unit: opening size **0.8**, unmapped nearby **0.7**, route length **0.6**, reached before **0**, dead end **1**.

Each cell below is fact × that unit's weight for it.

| | Unit A (wide opening) | Unit B (unknown beyond) | Unit C (far away) | Unit D (been here) |
|---|---:|---:|---:|---:|
| Opening size | 0.8 × 3 = 2.4 | 0.8 × 0.5 = 0.4 | 0.8 × −0.5 = −0.4 | 0.8 × 0.5 = 0.4 |
| Unmapped nearby | 0.7 × 0.5 = 0.35 | 0.7 × 3 = 2.1 | 0.7 × 0.5 = 0.35 | 0.7 × −1 = −0.7 |
| Route length | 0.6 × −0.5 = −0.3 | 0.6 × 0 = 0 | 0.6 × 4 = 2.4 | 0.6 × 0 = 0 |
| Reached before | 0 × 0 = 0 | 0 × −0.5 = 0 | 0 × 0 = 0 | 0 × 4 = 0 |
| Dead end | 1 × 0.2 = 0.2 | 1 × −1 = −1 | 1 × 0.25 = 0.25 | 1 × 0.5 = 0.5 |
| Add the five up | 2.65 | 1.5 | 2.6 | 0.2 |
| + this unit's one bias | −1.75 | −0.9 | −2.2 | −1.2 |
| Total | 0.9 | 0.6 | 0.4 | −1 |
| **ReLU** | keep it → **0.9** | keep it → **0.6** | keep it → **0.4** | negative, so → **0** (off) |

So layer 1 turns 5 facts into 4 new numbers: **0.9, 0.6, 0.4, 0**. Layer 2 does exactly the same three steps again, with those 4 numbers as its inputs.

Notice what differs between the units: only the weights and the bias. Every unit gets the same facts. Each unit has 5 weights (one per fact) and 1 bias, so this layer has 4 × 5 = 20 weights and 4 biases.

### Go deeper: where these weights really come from

**One weight per fact, per unit.** The four units above hold 20 weights: a grid of 5 facts × 4 units. With 10 facts and 32 units, as in round 2, the grid is 10 × 32 = 320 separate weights, plus 32 biases.

**They start random, each one separately.** Then training nudges every one of them on its own, in whatever direction improves the final score. Over thousands of searches, units drift toward useful patterns.

**Why random and not all equal?** If every unit started with the same weights, every unit would compute the same total, get the same nudge, and stay identical forever: 32 copies of one unit. Random starts make the units differ from the first step.

**Real units are messier.** The weights above were chosen by hand so each unit has one big weight and reads as one clean idea. A trained unit spreads its weight more evenly and rarely has a tidy name. The labels A to D are for explanation; the network has no names for them.

**Notice the reuse.** "Doorway into the unknown" (E) is worked out once in layer 2 and then used by later ideas. That reuse is the whole case for depth, and it comes back in principle 6 below.

For a short list of hand-made facts like the ranker's, 1 to 3 hidden layers of 32 to 256 units is the normal range. Round 2's 32 × 32 sits at the small end. The facts already do much of the combining (someone worked out "unmapped space nearby" for the network), so there are few steps left for depth to take. Camera images are the opposite: from raw pixels to "red backpack" is many steps, which is why vision networks run to dozens of layers.

## Nine principles of network design

There is no formula that turns a problem into a layer count. Instead there is a set of habits that experienced people follow. Each one is a short rule. Where a rule needs an example, it follows in a "Go deeper" part.

### 1. Match the layer type to the shape of the data

Each layer type assumes something about the data, so pick the one whose assumption is true. A list of different facts, like the ranker's, gets a **dense** layer: each fact has its own weight. Readings where the same pattern can turn up anywhere, like camera pixels or lidar angles, get a **convolution**: one small detector reused at every position. A set of items to compare, like the candidate goals, gets **attention**: each goal looks at the others before it is scored.

#### Go deeper: convolution, one detector at every position

**Lidar example.** Here are 8 distance readings around the robot (a real scan has hundreds). Reading 4 is much farther than its neighbours: a gap, perhaps a doorway. The detector has just 3 weights, `−1, +2, −1`: "the middle is farther than both sides".

| Position | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Reading (m) | 1.0 | 1.0 | 1.0 | 3.0 | 1.0 | 1.0 | 1.0 | 1.0 |
| Detector output | 0 | 0 | 0 | **4** | 0 | 0 | 0 | 0 |

At position 4 the window covers positions 3 to 5: `−1×1.0 + 2×3.0 − 1×1.0 = 4`, so the detector fires. Everywhere else the three readings are equal and it gives 0. If the gap were at position 7 instead, the *same three weights* would fire at position 7. One detector, learned once, finds gaps at every angle.

A dense layer would give every angle its own weights, so it would need to see gaps at every angle during training before it could spot them there. On a camera image the gap is worse: a 64 × 64 picture into 32 dense units needs 131,072 weights, against 288 for 32 convolution detectors of 3 × 3 pixels each.

#### Go deeper: attention, judging each goal against the others

Today the ranker scores each goal using only its own facts, so a camera patch gets the same score whether or not a big unmapped doorway is also on offer. Attention works in three steps for each goal:

1. **Look around.** Rate how relevant each other goal is to this one. Learned weights decide what counts as relevant. The ratings are turned into percentages.
2. **Blend in.** Mix in information from the other goals in those percentages, such as "a very promising doorway exists".
3. **Score.** Run the normal scorer on the facts plus what was blended in.

| Goal | Scored alone | After attention |
|---|---:|---:|
| Big doorway, unmapped room beyond | 3.0 | 3.0 |
| Camera patch, 1 m away | 1.0 | 0.3 |
| Small gap behind the sofa | 0.5 | 0.4 |

Made-up numbers to show the idea: the camera patch "noticed" the doorway and lowered itself. F-rich's last three facts (rank among the goals, and so on) were a hand-written version of this. Attention learns it instead.

### 2. Start from a design that already works

Borrow a shape that works on similar problems instead of guessing. For a list of facts, start with 2 hidden layers of 64 units. For the camera, take a detector already trained on many thousands of photos, such as a small YOLO model, and retrain only its last layers on your own pictures. That is called fine-tuning.

### 3. Start small, grow only on evidence

Grow the network when it does badly on training houses and fresh houses alike: it is too simple to learn the pattern. Shrink it, or get more data, when it is great on training houses and much worse on fresh ones.

### 4. Let the amount of data set the size

More weights need more training houses to set them properly. With too few houses, the extra weights learn the quirks of those houses instead of the real pattern. In round 2, on 270 houses, the 1,500-number network tied the 10 weights on fresh houses (11% each). In round 3, with 20 times more houses and new facts, a network pulled well ahead.

#### Go deeper: why too many weights go wrong

Think of each weight as a knob, and each training example as a clue about where the knobs should be set. With few knobs and many clues, every knob gets pinned down firmly. With many knobs and few clues, some knobs end up set by accident.

[Chart: eight training points. A straight line with 2 knobs passes close to every point, never exactly. A wiggly curve with 8 knobs, one per point, hits all 8 exactly but swings in between, and misses a new house badly. Hitting the training points perfectly is not the goal.]

Old textbooks gave ratios, such as ten examples per knob. Modern networks often break those ratios and still work, thanks to training tricks that keep knobs from straying. So no ratio is reliable. The only reliable check is a set of houses the model never trained on.

### 5. Better inputs beat a bigger network

A network can only combine what it is given. Round 2 shows it: 10 weights and 1,500 numbers ended level because both had the same 10 facts. Adding room facts, and one good fact about visible unmapped space, did more than any change of shape.

### 6. Prefer depth to width, and help deep networks train

For the same number of weights, more layers usually beat wider layers, because each layer reuses the ideas built by the one before, like helper functions in code. Deep networks are harder to train, so add skip connections: each layer adds a small correction to its input instead of replacing it. Round 2 already did this by adding the network's score to the old 10-weight score.

#### Go deeper: why depth helps, and why it gets hard

**Why depth is efficient.** Go back to the layer picture. Say the ranker needs to react to combinations of 10 yes-or-no conditions. There are 1,024 possible combinations. A network with a single hidden layer has to cover the ones that matter with units of its own, side by side, so its width grows with the number of combinations. A deeper network builds intermediate ideas (like "doorway into the unknown") once and reuses them in many later combinations. Like functions in code: you write a helper once and call it from many places, instead of copying its body into each caller.

So for problems with steps in them, a deeper, narrower network usually needs far fewer numbers than a shallow, wide one to do the same job.

**Why depth gets hard.** Training works by sending a correction signal backwards from the score, layer by layer, telling each weight which way to move. At every layer the signal is multiplied by that layer's weights. Multiply many numbers a bit below 1 together and you get nearly zero; a bit above 1, and it explodes. In a deep stack, the early layers get almost no useful signal and stop learning.

**The fix: skip connections.** Let each layer's input go straight past it, and have the layer add a correction: `output = input + layer(input)`. Now the signal has a clear path through every layer. Each layer only needs to learn a small edit, and if it has nothing useful to add, it can learn zero and do no harm.

> **You have already used this idea.** In round 2, the network's score was added to the evolutionary score and started at zero, so on day one it chose exactly like the 10 weights and could only add improvements. That is a skip connection: the old answer passes through, and the new part learns a correction.

### 7. Keep shapes simple

Results barely change across sensible shapes (64 × 64 and 96 × 48 usually score about the same), so time is better spent on facts and data. Use the same width in every layer or a gentle funnel such as 128 → 64 → 32, stick to powers of 2, and use ReLU.

### 8. Design for where it runs

Set the Jetson budget first (0.1 s per choice, a share of the 8 GB), then pick the best model that fits. Time it on the Jetson early, including the work around the network.

### 9. Treat the shape as an experiment

Try a few sizes, say 32 × 32, 64 × 64 and 128 × 128. Compare them on the houses kept for choosing, and keep the smallest one that matches the best. That is the plan for the next round.

## Houses set the size, not facts

A network with more numbers can fit more, including things that are just luck in the training houses. That is overfitting: the student who memorised past exam papers.

All houses here are simulator houses; the percentages are changes in trips.

| Model | Numbers | Training houses | Test houses | 613 fresh houses |
|---|---:|---:|---:|---:|
| Evolutionary, 10 facts | 10 | 270 | −18% | −11% |
| Network, 10 facts | ≈1,500 | 270 | **−27%** | −11% |

On the 200 test houses the network looked clearly better. On houses no version had seen, it landed on exactly the same 11% as 10 weights, finding the same houses. Its extra numbers bought nothing that carried over. Part of the drop is the test houses being used to judge two models; either way, the fresh houses are the number to trust.

Round 3 then trained on 5,464 houses instead of 270, and cut trips by 43% on fresh houses. Round 3 changed facts and training method at the same time, so the house count can't take all the credit. But the direction is the standard one: **more varied training data is what lets a bigger network pay off.**

### Go deeper: how to tell you have the size wrong

Keep three separate sets, as the project does: houses to train on, houses to choose between versions, and houses for a final test run once.

- **Too small (underfitting):** the score is poor on training houses *and* on held-out houses. Add units, layers or better facts.
- **Too big for the data (overfitting):** great on training houses, much worse on held-out ones. Get more houses, shrink the network, or add regularisation (penalties that keep weights small, or randomly dropping units during training).
- **Right:** the two scores stay close as training goes on.

Round 1 already showed the pattern on a small scale: 0.382 on the houses used to choose between rounds, 0.291 on the test houses.

## Better facts beat a bigger network

A network can only combine what it is given. If the information isn't in the facts, no shape of network will find it.

| Round | Change | Result |
|---|---|---|
| Round 2 | 10 vs 1,500 | Ten weights and a 1,500-number network tied on fresh houses. The method wasn't the limit; the 10 facts were. |
| Round 3 | +7 facts | Facts about rooms (unentered? how big? is this object usually found here?) plus more houses: 43% fewer trips. |
| Round 4 | +25 facts | 42 in all. Score up only 0.010 against a 0.020 goal, and each choice took twice as long. |

Round 4's shuffle test shows why. Each fact was scrambled in turn to see how much the model leaned on it. Visible unmapped space mattered more than any of the earlier 17. Most of the other 24 did almost nothing. More facts is not the same as more information.

### Go deeper: what makes a good fact

- **It says something the others don't.** Near-duplicates (unmapped share within 2 m and within 4 m) add numbers without adding much information.
- **It is available at decision time.** Every fact is worked out only from what the robot itself knows when it chooses.
- **It exists on the real robot too.** Half-seen glimpses of the target were left out on purpose: the simulator's detector is perfect, so the model would learn to trust a signal the real camera can't give.
- **It is cheap enough.** On the Jetson, computing the facts costs far more than the network, so each fact has to earn its time.

The shuffle test is called permutation importance. It is a cheap way to ask which inputs a trained model actually uses.

## One scorer, reused for every goal

The robot might be offered 5 goals or 40. The network doesn't need a different shape for each case, because it never sees them all at once. It scores one goal at a time, with the same weights every time, and the robot picks the best. That reuse of the same weights across many items is called weight sharing, and it is one of the most important ideas in network design.

During training, the scores go through a **softmax**, which turns them into chances that add up to 100%, so the robot sometimes tries a lower-scored goal and learns from it. After training, it just takes the top score.

| Example goal | Score | Chance |
|---|---:|---:|
| Big doorway, unmapped room beyond | 2.0 | 63% |
| Gap behind the sofa | 1.0 | 23% |
| Unseen patch of floor nearby | 0.5 | 14% |

The shape of a network should match the shape of the data. Two examples from the project:

- **The map picture.** Round 3 tried versions that also looked at a picture of the map around each goal. Pictures usually call for convolution layers, which slide one small detector across the image instead of wiring every pixel to every unit. Here they did worse and were dropped.
- **Comparing goals.** Scoring each goal alone can't say "this doorway is good, but that one is better". The next round plans a model that compares the candidates with each other before choosing. Attention layers, the building block of transformers, are a common way to do that.

### Go deeper: how softmax turns scores into chances

Raise *e* to each score and divide by the total: e^2.0 = 7.39, e^1.0 = 2.72, e^0.5 = 1.65. Total 11.76. So 7.39 / 11.76 = 63%, and so on. A score one point higher is about 2.7 times as likely, whatever the scores are.

The same trick on a sensor ring: the robot's 360° lidar scan has no start or end, and a gap at 30° means the same thing as a gap at 90°. A 1D convolution that wraps around the ring shares one detector across every angle, the same idea as one scorer shared across every goal.

## How this compares with a transformer

A transformer is built from the same parts: weights, biases, dense layers and an activation. The difference is mostly one new ingredient, attention, plus an enormous difference in size.

**What is the same.** Every transformer block contains a small network called the feed-forward layer: dense, activation, dense. It is applied to each item separately, with the same weights for every item. That is what the ranker already is, applied to each goal. The ranker is roughly a transformer with the attention taken out.

| | The ranker | A transformer |
|---|---|---|
| Items see each other? | No. Each goal is scored alone | Yes. Each item gathers from the others first |
| How much one input counts | Fixed after training | Partly worked out fresh each time |
| Depth | 2 hidden layers | Many blocks, dozens in large models |
| Skip connections | Once, in round 2's trick | Around every part of every block |
| Activation | ReLU | Usually GELU, a smoothed ReLU |
| Size | 1,441 numbers | Billions, in a language model |

### Attention, with goals

Before any goal is scored, each goal makes three things from its facts, each with its own learned weights:

- a **question**, such as "is anything more revealing near me?"
- a **label** describing itself to the others
- some **content** it can share

Each goal compares its question with every other goal's label. Where they match well, it mixes in more of that goal's content. Then the scorer runs as before, now on facts that carry news about the other candidates. A camera patch could learn to score itself lower when a big doorway is also on offer.

F-rich's three "compared with the others" facts are a hand-written version of this. Attention learns the comparisons instead.

### What the plan says

The plan has one attention step: **section 3.103, step C**, "a model that lets every candidate goal see the others before scoring (attention over the pool)". It runs next, if approved.

- **Why it's next: the other levers are used up.** More facts (round 4) and other network sizes (round 6) both left the best model at 0.56, against 0.78 for a model that knows where the target is. Almost all of that gap is extra driving.
- **What it changes: goals stop being scored alone.** Every model so far scores each goal by itself. Step C lets each goal take the others into account first. No earlier round could test that.
- **What it replaces: hand-written comparisons.** F-rich's comparison facts, such as a goal's rank among the others, were someone writing these comparisons by hand. Attention learns them.

**Heads aren't decided yet.** The plan names attention over the pool but not how many heads, how many blocks or what each head should look for. Below is one way it could go. These are suggestions, not the plan.

### What heads could do here

A **head** is one separate way of comparing. Each head has its own question, label and content weights, so each learns to look for something different. Training decides what each head ends up doing. These are the kinds of comparison the round 4 facts suggest are worth learning:

| A head might learn | The question it asks | Hand-written fact it could replace |
|---|---|---|
| **Better nearby?** | Is another goal both closer and more revealing than me? | Goals closer and more revealing |
| **Crowding** | Are other goals close to me, so one trip could cover several? | Goals within 2 m, distance to nearest goal |
| **Same room** | Is another goal into the same unmapped room, making me redundant? | None yet |

A sensible first try is a tiny transformer: one attention block with 2 to 4 heads, then the existing scorer. That is still only a few thousand numbers, small for the Jetson. Following principle 9, try a few head counts and keep the smallest that matches the best.

### Go deeper: the rest of a transformer block

- **Matching is softmax again.** The question-label match scores for one goal go through a softmax, so they add up to 100%. Those percentages say how much of each other goal's content to mix in.
- **Several heads.** A block runs several attention "heads" side by side, each with its own question, label and content weights, so one can look for more revealing goals while another looks for goals in the same room.
- **Skip connections and normalisation.** Each block does `x + attention(x)`, then `x + feed-forward(x)`, with a normalisation step that keeps numbers in a steady range. This is what makes dozens of blocks trainable.
- **Order is optional.** Attention ignores order, which suits a set of goals. Text adds a position signal to each word because word order matters.

## How the numbers get set

Every weight starts as a guess. Training plays searches, measures how well they scored, and works out which way to nudge each of the 1,441 numbers to do a bit better. Repeated thousands of times, those small nudges add up. This is gradient descent; *A Thousand Houses* covers the reinforcement learning version (PPO) in detail.

Round 2 used a neat trick worth reusing. The network's score was **added** to the evolutionary model's score, and the network started at zero. So on day one it chose exactly as the 10-weight model did, and training could only add what a weighted sum couldn't express.

> **Lesson:** start a new, bigger model from where the simpler one stopped, so a bad first round can't throw away what already works.

### Go deeper: the settings that aren't learned

Weights are learned. The number of layers, units per layer, the bend, the learning rate and how long to train are chosen by you. These are **hyperparameters**. There is no formula for them. The normal way is to try a few shapes, compare them on the houses kept for choosing, and keep the smallest one that does as well as the bigger ones. The next round's plan to try "a few network shapes" is exactly that.

## What the Jetson cares about

**≈50,000 multiply-adds per choice, even with 42 facts.**

With 42 facts in round 2's shape, the network is about 2,500 numbers, around 10 KB. Scoring 20 goals takes about 50,000 multiply-adds. Even the Jetson's CPU does that in well under a millisecond. Yet F-large takes about 0.31 s per choice there, against a 0.1 s limit.

> **So the network is not where the time goes.** Two clues point at the facts. The hand-written rule, which has no network at all, took 1.4 s per choice on the Jetson. And computing F-rich's 25 extra facts, including casting rays across the map, doubled the time per choice. Profile before you shrink anything.

Network size does matter on the Jetson, just not for this ranker. A small object detector for the camera has millions of numbers and needs billions of multiply-adds per frame. That is where the GPU and the 8 GB memory budget come in.

| Precision | Bytes per number | 3 million numbers | Notes |
|---|---:|---:|---|
| 32-bit float | 4 | 12 MB | What training uses |
| 16-bit float | 2 | 6 MB | Usually no visible loss |
| 8-bit integer | 1 | 3 MB | Fastest; check accuracy after |

### Go deeper: running networks well on the Jetson

- **Train elsewhere, run on the Jetson.** Training needs far more memory and time than running. A laptop or a rented cloud GPU trains; the Jetson only scores.
- **Memory is shared.** The 8 GB is used by the CPU and GPU together, and the operating system, ROS 2 and SLAM take their share first. Memory needed ≈ numbers × bytes per number, plus working space for each layer's outputs.
- **Convert for speed.** Export the trained model to ONNX and build it with TensorRT, NVIDIA's optimiser, in 16-bit or 8-bit. This often runs several times faster than PyTorch directly.
- **Budget in time.** The question is whether the whole loop, facts plus network plus everything else, fits the 0.1 s a choice may take, with room left for SLAM.
- **Small networks may be faster on the CPU.** For a few thousand numbers, the cost of handing work to the GPU can exceed the arithmetic itself.

## Rules of thumb

| Question | Rule of thumb |
|---|---|
| How wide is the input? | Exactly the number of facts. You don't choose it. |
| How wide are the hidden layers? | Your choice, not tied to the fact count. For tens of facts, start at 32 to 128. |
| How many layers? | 1 to 3 for hand-made facts. Many more only for raw images, sound or text. |
| When to grow it? | When it scores poorly on training *and* held-out houses. |
| When to shrink it? | When it is much better on training houses than on fresh ones, or when a smaller one ties. |
| Bigger network or better facts? | Better facts first, then more varied data, then size. |
| Data has a shape? | Match it: convolution for pictures and lidar rings, shared scorers for lists, attention for comparing items. |
| Too slow on the robot? | Measure where the time goes before touching the network. |

## Words you will hear

- **Feature:** One fact fed into the model, as a number. The ranker's "facts per goal".
- **Unit (neuron):** A weighted sum of its inputs, plus a bias, passed through a bend.
- **Weight:** How much one input counts toward one unit. Learned in training.
- **Bias:** A unit's own extra number, added whatever the inputs are.
- **Activation:** The bend after the sum, like a neuron deciding whether to fire.
- **ReLU:** Rectified linear unit, the usual activation: `max(0, total)`.
- **Input layer:** The facts themselves. Not units, and not designed.
- **Hidden layer:** A layer of units between the facts and the output. Its size is your choice.
- **Dense layer:** A layer where every input connects to every unit. Also "fully connected".
- **Width:** Units per layer.
- **Depth:** Number of layers.
- **Parameters:** All the numbers a model learns: weights and biases. Round 2 has 1,441.
- **Overfitting:** Doing well on the training houses by fitting their quirks, then worse on new ones.
- **Softmax:** Turns a list of scores into chances that add up to 100%.
- **Weight sharing:** Using the same weights for many items or positions: every goal, every pixel patch, every lidar angle.
- **Convolution:** A small detector slid across a picture or ring, sharing its weights everywhere.
- **Attention:** A layer that lets items in a set look at each other before being scored.
- **Hyperparameter:** A setting you choose rather than learn: layers, width, learning rate.
- **Quantisation:** Storing numbers in 16 or 8 bits instead of 32, to save memory and time.
- **TensorRT:** NVIDIA's tool that rebuilds a trained network to run fast on Jetson hardware.

## Further reading

- A Thousand Houses: where the ranker's numbers come from, round by round
- Teaching a Car to Look: the whole project, in plain language

</details>
