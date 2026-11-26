---
title: "U-Net for nuclei in fluorescence (bioimage.io affable-shark)"
description: "This is the NucleiSegmentationBoundaryModel by Constantin Pape (EMBL Heidelberg), known on bioimage.io as affable-shark, converted from the original PyTorch state dict to safetensors."
category: model
file: "https://huggingface.co/evanalyzer/unet-nuclei-fluorescence/resolve/main/unet-nuclei-fluorescence.safetensors?download=true"
fileSize: "110 MB"
tags: ["unet", "torch-em", "nucleus-segmentation", "fluorescence-microscopy"]
---

This is the **NucleiSegmentationBoundaryModel** by Constantin Pape (EMBL Heidelberg), known
on bioimage.io as [affable-shark](https://bioimage.io/#/?id=affable-shark), converted from
the original PyTorch state dict to [safetensors](https://github.com/huggingface/safetensors).

It segments **nuclei in fluorescence microscopy images**, mainly with DAPI staining. For each
pixel it predicts the probability of a nucleus (foreground) and of a nucleus boundary. The
boundary channel separates touching nuclei.

The weights are **unchanged**. They are only stored in another file format. I did not
retrain or fine-tune anything.

I made this conversion for [EVAnalyzer](https://github.com/evanalyzer/evanalyzer), which runs
the U-Net through its own Rust implementation and does not need Python or PyTorch. The file
is a plain safetensors file, so any other tool that reads safetensors can load it too.

**In EVAnalyzer:** add an [AI UNet Segmentation](/commands/ai-segmentation/unet/) step and set its **Model path** to the downloaded `unet-nuclei-fluorescence.safetensors`.

#### Input and output

- Input: one channel. Height and width must be multiples of 16 (at least 64). Normalize
  each image to zero mean and unit variance first: `(x - mean) / (std + 1e-6)` over all
  pixels.
- Output: 2 channels with values from 0 to 1. Channel 0 is the foreground (nucleus)
  probability, channel 1 the boundary probability.
- To get single nuclei, remove the boundaries from the foreground and label the connected
  regions, or use a watershed or multicut on the boundaries.

In EVAnalyzer: the step **AI UNet Segmentation** with *Output mode* = independent channels,
*Foreground channel* = 0 and *Boundary channel* = 1, followed by **Extract Objects**.

#### Training

From the original documentation: trained with
[torch-em](https://github.com/constantinpape/torch-em/tree/main/experiments/dsb) on the
nuclei of the 2018 Data Science Bowl (447 training and 50 validation images, Dice loss,
Adam, learning rate 1e-4, 1458 epochs).

#### License

The original weights are published under **CC-BY-4.0** (bioimage.io model affable-shark,
Constantin Pape). This conversion keeps that license. The training data, the 2018 Data
Science Bowl (BBBC038), is published under CC0.

#### Citation

If you use this model, please cite the original work:

- Constantin Pape: torch-em, the training library. doi:[10.5281/zenodo.5108853](https://doi.org/10.5281/zenodo.5108853)
- Ronneberger, Fischer, Brox (2015): U-Net: Convolutional Networks for Biomedical Image
  Segmentation. doi:[10.1007/978-3-319-24574-4_28](https://doi.org/10.1007/978-3-319-24574-4_28)
- Caicedo et al. (2019): Nucleus segmentation across imaging experiments: the 2018 Data
  Science Bowl. Nature Methods. doi:[10.1038/s41592-019-0612-7](https://doi.org/10.1038/s41592-019-0612-7)
- The model on Zenodo: doi:[10.5281/zenodo.5764892](https://doi.org/10.5281/zenodo.5764892)

#### Credits

All credit for the model goes to Constantin Pape (EMBL Heidelberg) and the
[bioimage.io](https://bioimage.io) community. This repository is not affiliated with or
endorsed by them.

[Model page on Hugging Face →](https://huggingface.co/evanalyzer/unet-nuclei-fluorescence)
