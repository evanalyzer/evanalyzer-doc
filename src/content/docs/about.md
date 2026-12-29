---
title: About EVAnalyzer
description: The story behind EVAnalyzer, what it stands for, and who builds it.
---

EVAnalyzer is a general-purpose application for viewing, processing and quantifying microscopy images: fluorescence, confocal, brightfield, histology, electron microscopy, whole-slide and high-content data, and any other kind of image. It pairs a fast multi-channel viewer with a pipeline builder that runs the same analysis over hundreds or thousands of images.

It came out of a practical problem in our own research: the number of images kept growing with every new automated microscope, and quantifying them by hand no longer scaled. We looked at a number of tools, including [ImageJ](https://imagej.net/ij/), [CellProfiler](https://cellprofiler.org/) and a couple of smaller applications. All of them are feature-rich, but none fulfilled our requirements for an easy-to-use tool that can do reproducible data quantification at that scale.

EVAnalyzer bridges the gap between tools like ImageJ, which excel at processing single images and provide a wide range of toolboxes, and tools like CellProfiler, which also provide a large number of plugins but can be more complex to use and require a deeper understanding of image processing. It is written in Rust for performance and memory safety.

## What makes EVAnalyzer

### Easy

EVAnalyzer's focus is on as-simple-as-possible usage with a modern graphical user interface. We decided against a plugin mechanism to keep the application simple and harmonized, providing a well-selected and documented set of processing algorithms instead. Where those aren't enough, [modules](/guide/modules/) bundle several steps into one reusable step with its own parameters, and the [Script](/commands/script/) command adds loops, conditions and calculated settings around the built-in commands, [in Python](/scripting/overview/).

### Portable

EVAnalyzer users don't need to install any third-party software or plugins: one download (a zip on Windows, a tar.gz on Linux and macOS) contains everything - the application, its own image reader [scopeio](https://github.com/evanalyzer/scopeio) for the microscopy formats, and the AI runtime. Just download, extract, and start EVAnalyzer. The AI models use a GPU through the graphics driver already installed on the computer - there is no separate GPU package. Even users with no programming experience should be able to apply complex image-processing algorithms using EVAnalyzer.

EVAnalyzer is provided for Windows and Linux (x86-64 and ARM64) and for macOS (Apple Silicon and Intel). It behaves the same regardless of which host system you start it on, and pipelines can be shared across operating systems without losing any functionality.

### Fast

EVAnalyzer has a focus on really high-throughput image processing. It's written in Rust, balancing C/C++-level performance with memory safety, and the AI segmentation steps run on a [discrete GPU](/ai-analysis/overview/#where-ai-models-run) when there is one. In our [benchmark](/comparison/#benchmark), the same spot analysis on 81 two-channel 2048 × 2048 images took 10.1 s - 13× to 52× faster than the other tools we measured.

A side effect of this approach is that EVAnalyzer can be used on standard laptops, eliminating the need for expensive hardware even for complex pipelines.

### Free

The philosophy behind EVAnalyzer is to give everyone the opportunity to perform complex image processing and analysis. Even small laboratories without the funds to purchase expensive proprietary software should be able to conduct their research with EVAnalyzer.

Consequently, EVAnalyzer is free to use for non-commercial purposes, under the [PolyForm Noncommercial License 1.0.0](https://github.com/evanalyzer/evanalyzer/blob/main/LICENSE).

## Who develops EVAnalyzer

EVAnalyzer is a source-available project, free to use for non-commercial purposes, initiated as a leisure project by Joachim Danmayr and Melanie Schürz.

## History

The name goes back to the [EVAnalyzer Fiji/ImageJ plugin](https://github.com/joda01/evanalyzer) ([Schürz, Danmayr et al., 2022](/citation/#evanalyzer-imagej-plugin-2022)), a tool for counting and colocalizing extracellular vesicles in fluorescence images. As the applications grew - histology, _in vivo_ work, serum assays - a fixed set of vesicle functions inside ImageJ was no longer enough.

The application described in these docs is a separate tool, rewritten from scratch as a standalone program. It shares the name and the goal of easy, reproducible quantification, but not the code, and it is not limited to vesicles or to any one kind of sample.

## Acknowledgements

EVAnalyzer draws inspiration from scientific publications and uses components from various open-source projects. Thanks to all of them, but especially to:

- [ImageJ](https://imagej.net/ij/), which provides a large set of image-processing algorithms, some of which were ported for EVAnalyzer.
- [CellProfiler](https://cellprofiler.org/) for the idea of building processing pipelines.
- The developers of [Slint](https://slint.dev/), whose libraries are used to build EVAnalyzer's graphical user interface.
- The developers of [DuckDB](https://duckdb.org/), the fast, feature-rich database used in the background for data storage, whose excellent documentation was also an inspiration.
- The developers of [Burn](https://burn.dev/), the Rust deep-learning framework that runs every AI model in EVAnalyzer, on the GPU through [wgpu](https://wgpu.rs/) or on the CPU.
- The authors of [Cellpose](https://github.com/MouseLand/cellpose), [StarDist](https://github.com/stardist/stardist) and [torch-em](https://github.com/constantinpape/torch-em) (U-Net), whose models and methods the AI segmentation steps build on.

Last but not least, we thank the team of [AG Meisner-Kober](https://www.plus.ac.at/biosciences/the-department/research-groups/meisner-kober/?lang=en) at the [University of Salzburg](https://www.plus.ac.at/) and the [Ludwig Boltzmann Institute for Nanovesicular Precision Medicine](https://nvpm.lbg.ac.at/).
As EVAnalyzer's first users, their close collaboration and feedback were invaluable in shaping the project.
