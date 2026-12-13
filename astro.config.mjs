import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import starlightImageZoom from "starlight-image-zoom";
import starlightLlmsTxt from "starlight-llms-txt";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export default defineConfig({
  site: "https://evanalyzer.org",
  // Command groups were renamed to components, then to modules: old links keep working.
  redirects: {
    "/guide/command-groups": "/guide/modules",
    // The Downloads page became Add-ons, so "Download" means only the app.
    "/downloads": "/add-ons",
    "/commands/dataset/simple-tracker": "/commands/dataset/track-nearest-neighbor",
  },
  // starlight-image-zoom doesn't support Astro's newer default "satteri"
  // markdown processor yet - stay on the remark/rehype pipeline until it does.
  // remark-math/rehype-katex render the $$ ... $$ formula blocks used in the
  // fundamentals docs (e.g. metrics.md) - without them, "$$" is emitted as
  // literal text instead of typeset math.
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  },
  integrations: [
    starlight({
      plugins: [
        starlightImageZoom(),
        starlightLlmsTxt({
          projectName: "EVAnalyzer",
          details:
            "EVAnalyzer's pipeline configuration format is described by a JSON Schema published at https://evanalyzer.org/schema/project.schema.json - a `oneOf` discriminated union covering every pipeline command, suitable for validating or generating `.evaproj` project/pipeline files programmatically.",
          optionalLinks: [
            {
              label: "Pipeline JSON Schema",
              url: "https://evanalyzer.org/schema/project.schema.json",
              description:
                "Machine-readable JSON Schema for .evaproj project/pipeline files",
            },
          ],
          // Inline <style>/<script> (the compare sliders, the start page)
          // would dump as tag soup here - strip them.
          // Screenshot placeholders (.evx-shot-todo) are notes for the
          // redesign's screenshot pass, not documentation.
          customSelectors: { all: ["style", "script", ".evx-shot-todo"] },
        }),
      ],
      title: "EVAnalyzer",
      favicon: "/favicon.svg",
      // The app's own type, IBM Plex Sans and Mono (crates/gui/ui/fonts),
      // and its rounded, flat code frames (Ink: radius-lg 10px, 1px border).
      expressiveCode: {
        styleOverrides: {
          codeFontFamily:
            "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
          uiFontFamily: "'IBM Plex Sans', system-ui, sans-serif",
          borderRadius: "10px",
          borderColor: "var(--ink-border)",
          frames: {
            shadowColor: "transparent",
          },
        },
      },
      head: [
        {
          tag: "link",
          attrs: { rel: "icon", href: "/favicon.png", type: "image/png" },
        },
      ],
      // IBM Plex, self-hosted (the app bundles the same fonts).
      customCss: [
        "@fontsource/ibm-plex-sans/400.css",
        "@fontsource/ibm-plex-sans/400-italic.css",
        "@fontsource/ibm-plex-sans/500.css",
        "@fontsource/ibm-plex-sans/600.css",
        "@fontsource/ibm-plex-sans/700.css",
        "@fontsource/ibm-plex-mono/400.css",
        "@fontsource/ibm-plex-mono/500.css",
        "@fontsource/ibm-plex-mono/600.css",
        "katex/dist/katex.min.css",
        "./src/styles/custom.css",
      ],
      components: {
        SiteTitle: "./src/components/overrides/SiteTitle.astro",
        ThemeSelect: "./src/components/overrides/ThemeSelect.astro",
        Header: "./src/components/overrides/Header.astro",
        Hero: "./src/components/overrides/Hero.astro",
      },
      sidebar: [
        {
          label: "Getting Started",
          collapsed: true,
          items: [
            { label: "Installation", slug: "getting-started/installation" },
            {
              label: "System Requirements",
              slug: "getting-started/system-requirements",
            },
            { label: "First Steps", slug: "getting-started/first-steps" },
          ],
        },
        {
          label: "User Guide",
          collapsed: true,
          items: [
            { label: "The Workspace", slug: "guide/workspace" },
            { label: "Images", slug: "guide/images" },
            { label: "Classes & Objects", slug: "guide/classification" },
            { label: "Pipelines", slug: "guide/pipelines" },
            { label: "Modules", slug: "guide/modules" },
            { label: "Results", slug: "guide/results" },
            { label: "Exports", slug: "guide/exports" },
            { label: "Settings", slug: "guide/settings" },
          ],
        },
        {
          label: "Scripting",
          collapsed: true,
          items: [
            { label: "Overview", slug: "scripting/overview" },
            { label: "Your First Script", slug: "scripting/first-script" },
            { label: "Language", slug: "scripting/language" },
            { label: "Limits", slug: "scripting/limits" },
            { label: "Script Editor", slug: "scripting/editor" },
            { label: "Breakpoints & Debugging", slug: "scripting/debugging" },
            {
              label: "Command Reference",
              slug: "scripting/command-reference",
            },
          ],
        },
        {
          label: "Fundamentals",
          collapsed: true,
          items: [
            { label: "Image Formats", slug: "fundamentals/image-formats" },
            {
              label: "Cross-Tile Object Merging",
              slug: "fundamentals/cross-tile-merging",
            },
            { label: "Object Classes", slug: "fundamentals/classes" },
            { label: "Objects & Metrics", slug: "fundamentals/metrics" },
            {
              label: "Project File Schema",
              slug: "fundamentals/project-schema",
            },
            {
              label: "Keyboard Shortcuts",
              slug: "fundamentals/keyboard-shortcuts",
            },
          ],
        },
        {
          label: "AI",
          collapsed: true,
          items: [
            { label: "AI Models", slug: "ai/overview" },
            { label: "SpotNet", slug: "ai/spotnet" },
            { label: "Training a Classifier", slug: "ai/training" },
            { label: "Training a Network", slug: "ai/training-networks" },
            { label: "Random Forest", slug: "ai/random-forest" },
            {
              label: "k-Nearest Neighbors",
              slug: "ai/k-nearest-neighbors",
            },
            {
              label: "Neural Network (MLP)",
              slug: "ai/neural-network-mlp",
            },
          ],
        },
        {
          label: "Commands",
          collapsed: true,
          items: [
            { label: "Overview", slug: "commands/overview" },
            {
              label: "Image Processing",
              collapsed: true,
              items: [
                { label: "Blur", slug: "commands/image-processing/blur" },
                {
                  label: "Gaussian Blur",
                  slug: "commands/image-processing/gaussian-blur",
                },
                {
                  label: "Rolling Ball",
                  slug: "commands/image-processing/rolling-ball",
                },
                {
                  label: "Bandpass",
                  slug: "commands/image-processing/bandpass",
                },
                {
                  label: "Illumination Correction",
                  slug: "commands/image-processing/illumination-correction",
                },
                {
                  label: "Rank Filter",
                  slug: "commands/image-processing/rank-filter",
                },
                {
                  label: "Enhance Contrast",
                  slug: "commands/image-processing/enhance-contrast",
                },
                {
                  label: "Color Filter",
                  slug: "commands/image-processing/color-filter",
                },
                {
                  label: "Color to Grayscale",
                  slug: "commands/image-processing/color-to-grayscale",
                },
                {
                  label: "Intensity Transform",
                  slug: "commands/image-processing/intensity-transform",
                },
                {
                  label: "Median Subtract",
                  slug: "commands/image-processing/median-subtract",
                },
                {
                  label: "Subtract Reference Channel",
                  slug: "commands/image-processing/subtract-reference-channel",
                },
                {
                  label: "Translate Image",
                  slug: "commands/image-processing/translate-image",
                },
                {
                  label: "Image Math",
                  slug: "commands/image-processing/image-math",
                },
                {
                  label: "Load Image Channel",
                  slug: "commands/image-processing/load-image-channel",
                },
                {
                  label: "Color Deconvolution",
                  slug: "commands/image-processing/color-deconvolution",
                },
                {
                  label: "Distance Transform",
                  slug: "commands/object/distance-transform",
                },
              ],
            },
            {
              label: "Edge & Feature Detection",
              collapsed: true,
              items: [
                {
                  label: "Canny Edge Detection",
                  slug: "commands/edge-detection/canny",
                },
                {
                  label: "Sobel Edge Detection",
                  slug: "commands/edge-detection/sobel",
                },
                { label: "Hessian", slug: "commands/edge-detection/hessian" },
                {
                  label: "Laplacian",
                  slug: "commands/edge-detection/laplacian",
                },
                {
                  label: "Laplacian of Gaussian",
                  slug: "commands/edge-detection/laplacian-of-gaussian",
                },
                {
                  label: "Difference of Gaussians",
                  slug: "commands/edge-detection/difference-of-gaussians",
                },
                {
                  label: "Wavelet Spots",
                  slug: "commands/edge-detection/wavelet-spots",
                },
                {
                  label: "Structure Tensor",
                  slug: "commands/edge-detection/structure-tensor",
                },
                {
                  label: "Weighted Deviation",
                  slug: "commands/edge-detection/weighted-deviation",
                },
                {
                  label: "Vesselness",
                  slug: "commands/edge-detection/vesselness",
                },
              ],
            },
            {
              label: "Segmentation",
              collapsed: true,
              items: [
                { label: "Threshold", slug: "commands/segmentation/threshold" },
                {
                  label: "Connected Components",
                  slug: "commands/segmentation/connected-components",
                },
                {
                  label: "Find Maxima",
                  slug: "commands/segmentation/find-maxima",
                },
                { label: "Watershed", slug: "commands/segmentation/watershed" },
              ],
            },
            {
              label: "Morphology",
              collapsed: true,
              items: [
                {
                  label: "Morphological Transform",
                  slug: "commands/morphology/morphological-transform",
                },
              ],
            },
            {
              label: "AI Segmentation",
              collapsed: true,
              items: [
                {
                  label: "Stardist",
                  slug: "commands/ai-segmentation/stardist",
                },
                { label: "UNet", slug: "commands/ai-segmentation/unet" },
                {
                  label: "Cellpose",
                  slug: "commands/ai-segmentation/cellpose",
                },
                {
                  label: "SpotNet",
                  slug: "commands/ai-segmentation/spotnet",
                },
                {
                  label: "AI Pixel Classifier",
                  slug: "commands/ai-segmentation/pixel-classifier",
                },
              ],
            },
            {
              label: "Object Processing",
              collapsed: true,
              items: [
                {
                  label: "Fill Holes",
                  slug: "commands/object/fill-holes",
                },
                {
                  label: "Fill Object Holes",
                  slug: "commands/object/fill-object-holes",
                },
                {
                  label: "Load Annotated Objects",
                  slug: "commands/object/load-annotated-objects",
                },
                {
                  label: "Extract Objects",
                  slug: "commands/object/extract-objects",
                },
                {
                  label: "Classify Objects",
                  slug: "commands/object/classify-objects",
                },
                {
                  label: "AI Object Classifier",
                  slug: "commands/object/ai-object-classifier",
                },
                {
                  label: "Colocalize Objects",
                  slug: "commands/object/colocalization",
                },
                { label: "Voronoi", slug: "commands/object/voronoi" },
                {
                  label: "Object Transform",
                  slug: "commands/object/transform-objects",
                },
                {
                  label: "Object Math",
                  slug: "commands/object/object-math",
                },
                { label: "Propagation", slug: "commands/object/propagation" },
                {
                  label: "Grow Regions",
                  slug: "commands/object/grow-regions",
                },
                {
                  label: "Relate Objects",
                  slug: "commands/object/relate-objects",
                },
                {
                  label: "Skeletonize Objects",
                  slug: "commands/object/skeletonize-objects",
                },
                {
                  label: "Trace Filaments",
                  slug: "commands/object/trace-filaments",
                },
              ],
            },
            {
              label: "Measure",
              collapsed: true,
              items: [
                {
                  label: "Measure Image Area Occupied",
                  slug: "commands/measure/area-occupied",
                },
                {
                  label: "Measure Image Intensity",
                  slug: "commands/measure/image-intensity",
                },
                {
                  label: "Measure Image Quality",
                  slug: "commands/measure/image-quality",
                },
                {
                  label: "Exclude Image",
                  slug: "commands/measure/exclude-image",
                },
                {
                  label: "Measure Image & Object Colocalization",
                  slug: "commands/measure/measure-colocalization",
                },
                {
                  label: "Measure Image & Object Texture",
                  slug: "commands/measure/measure-texture",
                },
                {
                  label: "Measure Object Shape",
                  slug: "commands/measure/measure-object-shape",
                },
                {
                  label: "Measure Object Neighbors",
                  slug: "commands/measure/measure-object-neighbors",
                },
                {
                  label: "Measure Object Distance To Parent",
                  slug: "commands/measure/measure-distance-to-parent",
                },
                {
                  label: "Measure Object Skeleton",
                  slug: "commands/measure/measure-object-skeleton",
                },
                {
                  label: "Measure Object Sholl",
                  slug: "commands/measure/measure-object-sholl",
                },
                {
                  label: "Measure Filament Tree",
                  slug: "commands/measure/measure-filament-tree",
                },
              ],
            },
            {
              label: "Utility",
              collapsed: true,
              items: [
                {
                  label: "Script",
                  slug: "commands/image-processing/script",
                },
                { label: "Save Image", slug: "commands/object/save-image" },
                {
                  label: "Image Cache",
                  slug: "commands/image-processing/image-cache",
                },
              ],
            },
            {
              label: "Dataset",
              items: [
                {
                  label: "Track Nearest Neighbor",
                  slug: "commands/dataset/track-nearest-neighbor",
                },
                {
                  label: "Track LAP",
                  slug: "commands/dataset/track-lap",
                },
                {
                  label: "Track Kalman",
                  slug: "commands/dataset/track-kalman",
                },
                {
                  label: "Track Overlap",
                  slug: "commands/dataset/track-overlap",
                },
                {
                  label: "Measure Track Motion",
                  slug: "commands/dataset/measure-track-motion",
                },
              ],
            },
          ],
        },
        {
          label: "CLI",
          collapsed: true,
          items: [{ label: "Command Line Interface", slug: "cli/cli" }],
        },
        {
          label: "Remote Control",
          collapsed: true,
          items: [{ label: "Working on a Server", slug: "remote/remote-control" }],
        },
        {
          label: "VS Code Extension",
          collapsed: true,
          items: [{ label: "Editing Project Files", slug: "vscode/extension" }],
        },
        {
          label: "Tutorials",
          collapsed: true,
          items: [
            { label: "Spot Count", slug: "tutorials/spot-count" },
            {
              label: "Spot Count per Cell",
              slug: "tutorials/spot-count-per-cell",
            },
            {
              label: "Spot Colocalization",
              slug: "tutorials/spot-colocalization",
            },
          ],
        },
        {
          label: "Development",
          collapsed: true,
          items: [
            { label: "Building", slug: "development/building" },
            { label: "Testing", slug: "development/testing" },
          ],
        },
        {
          label: "Project",
          collapsed: true,
          items: [
            { label: "Features & Benchmarks", slug: "comparison" },
            { label: "Citation", slug: "citation" },
            { label: "FAQ", slug: "faq" },
            { label: "Support", slug: "support" },
            { label: "About", slug: "about" },
          ],
        },
      ],
    }),
  ],
});
