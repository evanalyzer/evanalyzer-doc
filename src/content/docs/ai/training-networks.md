---
title: Training a Network
description: Train a SpotNet deep-learning network on your own annotated images in the Deep-Learning tab of the AI training panel - marking images and spots, every setting, reading the progress, and fine-tuning.
---

The **Deep-Learning** tab of the AI training panel trains a neural network on your own images. Today that network is [SpotNet](/ai/spotnet/), which finds spots. The trained model is a `.safetensors` file in the project's `models` folder, and runs in a pipeline with [AI SpotNet Spot Detection](/commands/ai-segmentation/spotnet/).

How a network differs from the [classifiers](/ai/training/) in the same panel:

| | Pixel / Object classifier | Deep-Learning network |
| --- | --- | --- |
| **Learns from** | Features you choose (filters, shape, intensity) | The pixels themselves - it learns its own features |
| **Examples needed** | A few painted patches or objects per class | 100 or more marked spots, in fully marked areas |
| **Trains in** | Seconds | Minutes (GPU) to tens of minutes (CPU) |
| **Checks itself** | MLP only, on a share of the examples | Every epoch, on held-back areas or images |
| **Saved as** | `.evamodel` | `.safetensors` |

## Before you start

- **Save the project.** The model is saved next to it, in `<project>/models/<model name>.safetensors`.
- **Create classes** in the classes panel: one for the spots, one for the training areas and - if you want to choose where the training checks itself - one for validation areas. Each needs its own class.
- Projects that handle z-stacks as volumes (3D) can't be trained on yet. Per plane or a projection works.

## 1. Mark images for training

Choose which images the network learns from in the images list: open an image's card (the row's **⋯**, **Note** in the top bar, or **Image info**) and set **Use for training**:

- **Training** - learned from;
- **Validation** - only checked on, never learned from. The whole image counts as a validation area, so mark every spot in it;
- **No** (default) - left out.

A folder's or group's **⋯** sets it for all of its images at once. Marked images show a grey brain icon in the list (with a ✓ for validation), and the **Training** chip under **Show:** narrows the list to them. The marks are kept when the folder is rescanned. The classifier tabs use the same marks, but leave out the validation images.

To try something quickly, **Images to train on › Only this image** in the panel trains on the image you look at, whatever is marked.

## 2. Mark the spots

Open an image and switch to [annotate mode](/guide/images/#annotating-the-image):

1. **Draw training areas.** Pick the area class and draw rectangles or polygons around representative regions - with spots, and with the background, debris or structures the network must learn to ignore.
2. **Click every spot inside them.** Pick the spot class and the **Spot** tool (**X**). Each click places a one-pixel spot; right-click removes the spot under the cursor. A shape drawn in the spot class counts as one spot at its centre.
3. **Optionally, draw validation areas** in the validation class, and mark every spot in them too.

:::caution[Mark every spot inside an area]
Inside a training area, everything that isn't marked is learned as _not a spot_. A forgotten spot teaches the network to miss spots like it. Small, fully marked areas teach more than large, half-marked ones.
:::

Outside every area nothing is learned, and spots there are left out - the panel says how many. An image without any area counts as fully marked: there, every spot of the image must be marked. With **Area class › None**, every image counts as fully marked.

How many spots? The panel warns below 100 (_"Few spots (40) – the network may learn little; 100 or more are better."_). A few hundred spots from several images, covering the range of brightness and background you expect, give a robust model.

## 3. Set up the training

Open **EVA › AI training…** and choose **Deep-Learning**. The panel's sections:

![The Deep-Learning tab of the training panel, scrolled to MODEL … DEVICE: SpotNet – finds spots, New model, Spot channel Spots, Reference channel Serum, Spot class spot (177 spots on 5 images), Area class training area (10 areas on 5 images), TRAINING 200 epochs · crops 128 px · 20 % held back, Device CPU, and the footer: Ready – 177 spots in 10 areas, the model name and Train. On the image, the two green training areas with their marked spots](../../../assets/screenshots/screenshot-ai-deep-learning.png)

### IMAGES

**Images to train on**: **Marked for training** (the images marked in the images list) or **Only this image**. The section counts them (_"6 images learned from, 2 images checked on – marked in the images list."_), and **Show them in the list** narrows the images list to them. A training image without any spot is learned as having none - the panel warns about it, in case its spots are still missing.

### MODEL and START FROM

**Model**: **SpotNet – finds spots**. **Start from**: **New model**, or **Fine-tune a model file** to continue training a model you trained before (see [Improving a model](#improving-a-model)).

### INPUT

- **Spot channel** - the channel with the spots.
- **Reference channel** - optional: a channel showing only the structures spots must not be found on (e.g. serum). SpotNet sees both channels and compares them; channels a few pixels apart are fine. It must be another channel than the spot channel. The pipeline step needs the same reference channel later.

### WHAT IT LEARNS and TRAINING AREA

- **Spot class** - the class of your spot annotations. The section counts them: _"184 spots on 6 images – mark more with the Spot tool (X)."_
- **Area class** - the class of your training areas, or **None**. It counts the areas and the spots left outside: _"9 areas on 6 images. 12 spots lie outside an area and left out."_

### TRAINING

The head sums up the settings (_"200 epochs · crops 128 px · …"_). The defaults suit most spot images.

| Setting | Default | Description |
| --- | --- | --- |
| **Epochs** | 200 | The most epochs the training runs (1–10 000). Each epoch trains on 64 crops in batches of 8. |
| **Crop size** | 128 px | The side of the square crops cut around random pixels of the training areas (32–1024 px). Images smaller than that give crops of the whole image. |
| **Checked on** | Automatic | Where the training checks itself after every epoch: **Automatic** - the validation areas and validation images when there are any, otherwise a share of the training images; **Validation areas** - only those; **Not checked** - every epoch runs and the last model is kept. |
| **Validation class** | - | The class of the validation areas (with **Automatic** or **Validation areas**). |
| **Held back** | 20 % | With **Automatic** and no validation areas: the share of the training images held back for the check (5–50 %), from 5 images on. With fewer images nothing is held back and the panel suggests drawing validation areas. Held-back images are left out whole, so nothing of them leaks into the training. |
| **Stop after** | 20 epochs | Stops when the check hasn't improved for this many epochs - counted once the model finds anything. 0: every epoch runs. The best epoch is kept either way. |
| **Vary the crops (rotate, mirror, brightness)** | On | Every crop rotated by a multiple of 90°, mirrored, and each channel made brighter or dimmer (× 0.7–1.4) at random. Leave it on unless orientation or brightness really mean something in your images. |
| **Channel offset** | 3 px | With a reference channel: how far it is shifted against the spot channel at random (0–10 px), so the model tolerates channels out of register. |
| **Seed** | 1 | The random numbers of the training. The same images, annotations, settings and seed give the same model; another seed gives a slightly different one. |

### DEVICE

**GPU** (default) or **CPU**. On a GPU the panel names it - _"about 3× as fast as the CPU, which stays free for you"_. Without a discrete GPU it trains on the CPU on every core. The first training on a GPU takes a few seconds more while the GPU code is prepared. See [Where AI models run](/ai/overview/#where-ai-models-run).

## 4. Train

Name the model in the footer and click **Train**. The footer says whether everything is in place - _"Ready – 150 spots in 4 areas."_ - or what is missing (_"Choose the spot class to learn."_, _"No spots to learn from yet."_, _"Spots, training areas and validation areas need different classes."_).

While it trains, **PROGRESS** shows:

- **Epoch** _n_ of _total_;
- two loss curves - **Training** and **Held back** - lower is better. Training falling while held back rises means the network starts to memorize the training spots;
- **Found in held-back areas** - _"41 of 45"_: how many marked spots the current model finds there (within 2 px);
- **Wrongly found** - spots found where none is marked.

Whenever an epoch beats the best so far, its spots are drawn as rings on the open image (images up to 4096 × 4096 px), so you can see the model improve.

![Training at epoch 20 of 200: the PROGRESS section with the loss curves, Found in held-back areas 115 of 140, Wrongly found 7, and Stop and keep best. On the image, the best epoch's spots as rings - also outside the training areas, but not on the look-alikes on the serum aggregates at the bottom left](../../../assets/screenshots/screenshot-ai-deep-learning-training.png)

**Stop and keep best** ends the training after the current epoch and keeps the best model so far; **Cancel** throws the training away.

When it ends, the status line sums it up, e.g. _"Training complete. 63/200 epoch(s), final train loss 0.0412; kept epoch 43: found 41 of 45 held-back object(s), 3 wrongly. Model saved to …/models/spots.safetensors."_

If nothing could be checked, it says why instead - _"not checked: 3 image(s) - draw a validation area to check it."_ with too few images to hold one back, or _"not checked: the 1 held-back image(s) have no annotated object …"_ when the held-back regions contain no marked spot. "Find nothing" would score best there, so the training doesn't check on them and keeps the last epoch.

The training also runs on an EVAnalyzer server when the project is opened [remotely](/remote/remote-control/); **Stop and keep best** isn't available there yet.

## 5. Use the model

- **Add to pipeline** adds a pipeline _"AI · <model name>"_ on the spot channel: [AI SpotNet Spot Detection](/commands/ai-segmentation/spotnet/) with the model, the spot class and the reference channel, then [Extract Objects](/commands/object/extract-objects/). With auto preview on, the preview shows its spots. **Undo** removes it again.
- If a pipeline already uses the model file, it picks up the new model; the preview shows it with auto preview on.

## Improving a model

When the model misses spots or finds wrong ones:

1. Run it on new images and look where it fails.
2. Draw training areas there and mark every spot - especially the missed ones and the look-alikes it took for spots.
3. Train again with **Start from › Fine-tune a model file** and the old model. It keeps its network layout, normalization and target width, and starts from what it already learned, so it needs fewer epochs than a new one.

More marked spots help more than other settings. If held back keeps getting worse while training improves, the model is memorizing: add more images rather than more epochs.

## On the command line

`evanalyzer cli train network` trains the same way without the GUI, from a project and a settings file - see [CLI › train network](/cli/cli/#train-network).
