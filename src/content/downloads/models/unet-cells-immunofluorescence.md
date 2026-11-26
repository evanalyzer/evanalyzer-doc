---
title: "U-Net for cells in immunofluorescence (bioimage.io powerful-chipmunk)"
description: "This is the CovidIFCellSegmentationBoundaryModel by Constantin Pape (EMBL Heidelberg), known on bioimage.io as powerful-chipmunk, converted from the original PyTorch state dict to safetensors."
category: model
file: "https://huggingface.co/evanalyzer/unet-cells-immunofluorescence/resolve/main/unet-cells-immunofluorescence.safetensors?download=true"
fileSize: "110 MB"
tags: ["unet", "torch-em", "cell-segmentation", "immunofluorescence"]
---

This is the **CovidIFCellSegmentationBoundaryModel** by Constantin Pape (EMBL Heidelberg),
known on bioimage.io as [powerful-chipmunk](https://bioimage.io/#/?id=powerful-chipmunk),
converted from the original PyTorch state dict to
[safetensors](https://github.com/huggingface/safetensors).

It segments **cells in immunofluorescence microscopy images**. For each pixel it predicts
the probability of a cell (foreground) and of a cell boundary. It was trained on Vero E6
cells imaged with a high-throughput microscope for a COVID-19 antibody test.

The weights are **unchanged**. They are only stored in another file format. I did not
retrain or fine-tune anything.

I made this conversion for [EVAnalyzer](https://github.com/evanalyzer/evanalyzer), which runs
the U-Net through its own Rust implementation and does not need Python or PyTorch. The file
is a plain safetensors file, so any other tool that reads safetensors can load it too.

**In EVAnalyzer:** add an [AI UNet Segmentation](/commands/ai-segmentation/unet/) step and set its **Model path** to the downloaded `unet-cells-immunofluorescence.safetensors`.

#### Input and output

- Input: one channel, the cell stain. Height and width must be multiples of 16 (at least
  64). Normalize each image to zero mean and unit variance first:
  `(x - mean) / (std + 1e-6)` over all pixels.
- Output: 2 channels with values from 0 to 1. Channel 0 is the foreground (cell)
  probability, channel 1 the boundary probability.
- To get single cells, the original authors combine the boundaries with a **nucleus
  segmentation**: a seeded watershed grows each nucleus into its cell, limited by the
  foreground and stopped at the boundaries.

In EVAnalyzer: the step **AI UNet Segmentation** with *Output mode* = independent channels,
*Foreground channel* = 0 and *Boundary channel* = 1. For touching cells, segment the nuclei
first (e.g. with the nucleus U-Net or StarDist) and grow them into the cells.

#### Training

From the original documentation: trained with
[torch-em](https://github.com/constantinpape/torch-em/tree/main/experiments/covid-if) on
immunofluorescence images of Vero E6 cells from Pape et al. (2021) (Dice loss, Adam,
learning rate 1e-4, 1243 epochs).

#### License

The original weights are published under **CC-BY-4.0** (bioimage.io model
powerful-chipmunk, Constantin Pape). This conversion keeps that license. The training data
([Zenodo 5092850](https://zenodo.org/records/5092850)) is published under CC-BY-4.0.

#### Citation

If you use this model, please cite the original work:

- Constantin Pape: torch-em, the training library. doi:[10.5281/zenodo.5108853](https://doi.org/10.5281/zenodo.5108853)
- Ronneberger, Fischer, Brox (2015): U-Net: Convolutional Networks for Biomedical Image
  Segmentation. doi:[10.1007/978-3-319-24574-4_28](https://doi.org/10.1007/978-3-319-24574-4_28)
- Pape et al. (2021): Microscopy-based assay for semi-quantitative detection of SARS-CoV-2
  specific antibodies in human sera. BioEssays. doi:[10.1002/bies.202000257](https://doi.org/10.1002/bies.202000257)
- The model on Zenodo: doi:[10.5281/zenodo.5847355](https://doi.org/10.5281/zenodo.5847355)

#### Credits

All credit for the model goes to Constantin Pape (EMBL Heidelberg) and the
[bioimage.io](https://bioimage.io) community. This repository is not affiliated with or
endorsed by them.

[Model page on Hugging Face →](https://huggingface.co/evanalyzer/unet-cells-immunofluorescence)
