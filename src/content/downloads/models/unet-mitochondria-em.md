---
title: "U-Net for mitochondria in electron microscopy (bioimage.io shivering-raccoon)"
description: "This is the MitchondriaEMSegmentation2D model by Constantin Pape (EMBL Heidelberg), known on bioimage.io as shivering-raccoon, converted from the original PyTorch state dict to safetensors."
category: model
file: "https://huggingface.co/evanalyzer/unet-mitochondria-em/resolve/main/shivering-raccoon.safetensors?download=true"
fileSize: "110 MB"
tags: ["unet", "torch-em", "mitochondria", "electron-microscopy"]
---

This is the **MitchondriaEMSegmentation2D** model by Constantin Pape (EMBL Heidelberg),
known on bioimage.io as [shivering-raccoon](https://bioimage.io/#/?id=shivering-raccoon),
converted from the original PyTorch state dict to
[safetensors](https://github.com/huggingface/safetensors). ("Mitchondria" is the original
model's spelling.)

It segments **mitochondria in electron microscopy (EM) images**. For each pixel it predicts
the probability of a mitochondrion (foreground) and of a mitochondrion boundary. It takes
the raw EM image.

The weights are **unchanged**. They are only stored in another file format. I did not
retrain or fine-tune anything.

I made this conversion for [EVAnalyzer](https://github.com/evanalyzer/evanalyzer), which runs
the U-Net through its own Rust implementation and does not need Python or PyTorch. The file
is a plain safetensors file, so any other tool that reads safetensors can load it too.

**In EVAnalyzer:** add an [AI UNet Segmentation](/commands/ai-segmentation/unet/) step and set its **Model path** to the downloaded `shivering-raccoon.safetensors`.

#### Input and output

- Input: one channel, the raw EM image. Height and width must be multiples of 16 (at least
  32). Normalize each image to zero mean and unit variance first:
  `(x - mean) / (std + 1e-6)` over all pixels.
- Output: 2 channels with values from 0 to 1. Channel 0 is the foreground (mitochondrion)
  probability, channel 1 the boundary probability.
- To get single mitochondria, remove the boundaries from the foreground and label the
  connected regions, or use a watershed on the boundaries.

In EVAnalyzer: the step **AI UNet Segmentation** with *Output mode* = independent channels,
*Foreground channel* = 0 and *Boundary channel* = 1, followed by **Extract Objects**.

#### Training

From the original documentation: trained with
[torch-em](https://github.com/constantinpape/torch-em) on the VNC dataset, serial-section
TEM of the Drosophila ventral nerve cord (Dice loss, Adam, learning rate 1e-4, 5 epochs of
500 batches). Images from other EM methods or other tissues may need a check before you
rely on the results.

#### License

The original weights are published under **CC-BY-4.0** (bioimage.io model
shivering-raccoon, Constantin Pape). This conversion keeps that license. The training data,
the VNC dataset on figshare, is published under CC-BY-4.0.

#### Citation

If you use this model, please cite the original work:

- Constantin Pape: torch-em, the training library. doi:[10.5281/zenodo.5108853](https://doi.org/10.5281/zenodo.5108853)
- Ronneberger, Fischer, Brox (2015): U-Net: Convolutional Networks for Biomedical Image
  Segmentation. doi:[10.1007/978-3-319-24574-4_28](https://doi.org/10.1007/978-3-319-24574-4_28)
- Gerhard, Funke, Martel, Cardona, Fetter (2013): Segmented anisotropic ssTEM dataset of
  neural tissue. figshare. doi:[10.6084/m9.figshare.856713](https://doi.org/10.6084/m9.figshare.856713)

#### Credits

All credit for the model goes to Constantin Pape (EMBL Heidelberg) and the
[bioimage.io](https://bioimage.io) community. This repository is not affiliated with or
endorsed by them.

[Model page on Hugging Face →](https://huggingface.co/evanalyzer/unet-mitochondria-em)
