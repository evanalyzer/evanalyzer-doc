---
title: "Cellpose-SAM (cpsam_v2)"
description: "This is the Cellpose-SAM cpsam_v2 model by Pachitariu, Rariden and Stringer (MouseLand), converted from the original PyTorch checkpoint to safetensors."
category: model
file: "https://huggingface.co/evanalyzer/cellpose-sam/resolve/main/cellpose_sam_v2.safetensors?download=true"
fileSize: "1.13 GB"
tags: ["cellpose", "cellpose-sam", "cell-segmentation"]
---

This is the **Cellpose-SAM `cpsam_v2`** model by Pachitariu, Rariden and Stringer
(MouseLand), converted from the original PyTorch checkpoint to
[safetensors](https://github.com/huggingface/safetensors).

The weights are **unchanged**. They are only stored in another file format. I did not
retrain or fine-tune anything. The original model is at
[mouseland/cellpose-sam](https://huggingface.co/mouseland/cellpose-sam).

I made this conversion for [EVAnalyzer](https://github.com/evanalyzer/evanalyzer), which runs
Cellpose-SAM through its own Rust implementation and does not need Python or PyTorch. The
file is a plain safetensors file, so any other tool that reads safetensors can load it too.

**In EVAnalyzer:** add an [AI Cellpose Segmentation](/commands/ai-segmentation/cellpose/) step and set its **Model path** to the downloaded `cellpose_sam_v2.safetensors`.

#### Input and output

- Input: tiles of 256 × 256 pixels with 3 channels. Normalize each image to about 0..1 with
  Cellpose's `normalize99` (1st and 99th percentile) before you tile it.
- Output per tile: 3 channels, `dY`, `dX` (the flow field) and the cell probability as a
  logit. To get masks, use Cellpose's flow-following post-processing.

#### License

The original weights are published under **BSD-3-Clause** (Cellpose, © HHMI). The SAM image
encoder the model starts from is **Apache-2.0** (© Meta). This conversion keeps these
licenses. See the original repositories for the full license texts.

**Training data:** the Cellpose README says that the Cellpose models are trained on data
that is licensed under **CC-BY-NC**. Check if this matters for your use, especially for
commercial use. If you are unsure, ask the Cellpose authors.

#### Citation

If you use this model, please cite the original work:

```bibtex
@article{pachitariu2025cellposesam,
  title   = {Cellpose-SAM: superhuman generalization for cellular segmentation},
  author  = {Pachitariu, Marius and Rariden, Michael and Stringer, Carsen},
  journal = {bioRxiv},
  year    = {2025},
  doi     = {10.1101/2025.04.28.651001}
}
```

#### Credits

All credit for the model goes to the Cellpose authors at
[MouseLand](https://github.com/MouseLand/cellpose) and to Meta for
[Segment Anything](https://github.com/facebookresearch/segment-anything). This repository
is not affiliated with or endorsed by them.

[Model page on Hugging Face →](https://huggingface.co/evanalyzer/cellpose-sam)
