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
    "/commands/dataset/simple-tracker": "/commands/dataset/tracking/track-nearest-neighbor",
    // Command pages that moved when the manual went to the app repo (docs/manual/).
    "/commands/dataset/measure-track-motion": "/commands/dataset/tracking/measure-track-motion",
    "/commands/dataset/track-kalman": "/commands/dataset/tracking/track-kalman",
    "/commands/dataset/track-lap": "/commands/dataset/tracking/track-lap",
    "/commands/dataset/track-nearest-neighbor": "/commands/dataset/tracking/track-nearest-neighbor",
    "/commands/dataset/track-overlap": "/commands/dataset/tracking/track-overlap",
    "/commands/edge-detection/canny": "/commands/filters/edge-detection-canny",
    "/commands/edge-detection/sobel": "/commands/filters/edge-detection-sobel",
    "/commands/edge-detection/difference-of-gaussians": "/commands/filters/difference-of-gaussians",
    "/commands/edge-detection/hessian": "/commands/filters/hessian",
    "/commands/edge-detection/laplacian-of-gaussian": "/commands/filters/laplacian-of-gaussian",
    "/commands/edge-detection/laplacian": "/commands/filters/laplacian",
    "/commands/edge-detection/structure-tensor": "/commands/filters/structure-tensor",
    "/commands/edge-detection/vesselness": "/commands/filters/vesselness",
    "/commands/edge-detection/wavelet-spots": "/commands/filters/wavelet-spots",
    "/commands/edge-detection/weighted-deviation": "/commands/filters/weighted-deviation",
    "/commands/image-processing/bandpass": "/commands/filters/bandpass",
    "/commands/image-processing/blur": "/commands/filters/blur",
    "/commands/image-processing/color-deconvolution": "/commands/filters/color-deconvolution",
    "/commands/image-processing/color-filter": "/commands/filters/color-filter",
    "/commands/image-processing/color-to-grayscale": "/commands/filters/color-to-grayscale",
    "/commands/image-processing/enhance-contrast": "/commands/filters/enhance-contrast",
    "/commands/image-processing/illumination-correction": "/commands/filters/illumination-correction",
    "/commands/image-processing/intensity-transform": "/commands/filters/intensity-transform",
    "/commands/image-processing/rank-filter": "/commands/filters/rank-filter",
    "/commands/image-processing/rolling-ball": "/commands/filters/rolling-ball",
    "/commands/image-processing/gaussian-blur": "/commands/filters/blur-gaussian",
    "/commands/image-processing/image-cache": "/commands/math/image-cache",
    "/commands/image-processing/image-math": "/commands/math/image-math",
    "/commands/image-processing/median-subtract": "/commands/math/median-subtract",
    "/commands/image-processing/subtract-reference-channel": "/commands/math/subtract-reference-channel",
    "/commands/image-processing/load-image-channel": "/commands/math/load-channel",
    "/commands/image-processing/script": "/commands/script",
    "/commands/image-processing/translate-image": "/commands/spatial-transform/translate-image",
    "/commands/measure/area-occupied": "/commands/measure/image-area-occupied",
    "/commands/measure/measure-colocalization": "/commands/measure/colocalization",
    "/commands/measure/measure-distance-to-parent": "/commands/measure/object-distance-to-parent",
    "/commands/measure/measure-filament-tree": "/commands/measure/object-filament-tree",
    "/commands/measure/measure-object-neighbors": "/commands/measure/object-neighbors",
    "/commands/measure/measure-object-shape": "/commands/measure/object-shape",
    "/commands/measure/measure-object-sholl": "/commands/measure/object-sholl",
    "/commands/measure/measure-object-skeleton": "/commands/measure/object-skeleton",
    "/commands/measure/measure-texture": "/commands/measure/texture",
    "/commands/morphology/morphological-transform": "/commands/morphology/morphological-transformation",
    "/commands/object/colocalization": "/commands/object/coloc-objects",
    "/commands/object/distance-transform": "/commands/spatial-transform/edm",
    "/commands/object/fill-holes": "/commands/morphology/fill-holes",
    "/commands/object/fill-object-holes": "/commands/morphology/fill-object-holes",
    "/commands/object/save-image": "/commands/math/save-image",
    // The developer pages are now the app repo's CONTRIBUTING.md.
    "/development/building": "https://github.com/evanalyzer/evanalyzer/blob/main/CONTRIBUTING.md",
    "/development/testing": "https://github.com/evanalyzer/evanalyzer/blob/main/CONTRIBUTING.md",
    // The AI pages split into AI Analysis (the models in a pipeline) and the AI Assistant.
    "/ai/overview": "/ai-analysis/overview",
    "/ai/spotnet": "/ai-analysis/spotnet",
    "/ai/training": "/ai-analysis/training",
    "/ai/training-networks": "/ai-analysis/training-networks",
    "/ai/random-forest": "/ai-analysis/random-forest",
    "/ai/k-nearest-neighbors": "/ai-analysis/k-nearest-neighbors",
    "/ai/neural-network-mlp": "/ai-analysis/neural-network-mlp",
    "/guide/ai-assistant": "/ai-assistant/overview",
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
      // Site pages link to this repo; src/routeData.ts points the manual's
      // pages to the app repo, where they are written.
      editLink: {
        baseUrl: "https://github.com/evanalyzer/evanalyzer-doc/edit/main/",
      },
      routeMiddleware: "./src/routeData.ts",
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
          label: "AI Analysis",
          collapsed: true,
          items: [
            { label: "AI Models", slug: "ai-analysis/overview" },
            { label: "SpotNet", slug: "ai-analysis/spotnet" },
            { label: "Training a Classifier", slug: "ai-analysis/training" },
            { label: "Training a Network", slug: "ai-analysis/training-networks" },
            { label: "Random Forest", slug: "ai-analysis/random-forest" },
            {
              label: "k-Nearest Neighbors",
              slug: "ai-analysis/k-nearest-neighbors",
            },
            {
              label: "Neural Network (MLP)",
              slug: "ai-analysis/neural-network-mlp",
            },
          ],
        },
        {
          label: "AI Assistant",
          collapsed: true,
          items: [
            { label: "Overview", slug: "ai-assistant/overview" },
            { label: "Open Models with Ollama", slug: "ai-assistant/ollama" },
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
                { label: "Blur", slug: "commands/filters/blur" },
                {
                  label: "Gaussian Blur",
                  slug: "commands/filters/blur-gaussian",
                },
                {
                  label: "Rolling Ball",
                  slug: "commands/filters/rolling-ball",
                },
                {
                  label: "Bandpass",
                  slug: "commands/filters/bandpass",
                },
                {
                  label: "Illumination Correction",
                  slug: "commands/filters/illumination-correction",
                },
                {
                  label: "Rank Filter",
                  slug: "commands/filters/rank-filter",
                },
                {
                  label: "Enhance Contrast",
                  slug: "commands/filters/enhance-contrast",
                },
                {
                  label: "Color Filter",
                  slug: "commands/filters/color-filter",
                },
                {
                  label: "Color to Grayscale",
                  slug: "commands/filters/color-to-grayscale",
                },
                {
                  label: "Intensity Transform",
                  slug: "commands/filters/intensity-transform",
                },
                {
                  label: "Median Subtract",
                  slug: "commands/math/median-subtract",
                },
                {
                  label: "Subtract Reference Channel",
                  slug: "commands/math/subtract-reference-channel",
                },
                {
                  label: "Translate Image",
                  slug: "commands/spatial-transform/translate-image",
                },
                {
                  label: "Image Math",
                  slug: "commands/math/image-math",
                },
                {
                  label: "Load Image Channel",
                  slug: "commands/math/load-channel",
                },
                {
                  label: "Color Deconvolution",
                  slug: "commands/filters/color-deconvolution",
                },
                {
                  label: "Distance Transform",
                  slug: "commands/spatial-transform/edm",
                },
              ],
            },
            {
              label: "Edge & Feature Detection",
              collapsed: true,
              items: [
                {
                  label: "Canny Edge Detection",
                  slug: "commands/filters/edge-detection-canny",
                },
                {
                  label: "Sobel Edge Detection",
                  slug: "commands/filters/edge-detection-sobel",
                },
                { label: "Hessian", slug: "commands/filters/hessian" },
                {
                  label: "Laplacian",
                  slug: "commands/filters/laplacian",
                },
                {
                  label: "Laplacian of Gaussian",
                  slug: "commands/filters/laplacian-of-gaussian",
                },
                {
                  label: "Difference of Gaussians",
                  slug: "commands/filters/difference-of-gaussians",
                },
                {
                  label: "Wavelet Spots",
                  slug: "commands/filters/wavelet-spots",
                },
                {
                  label: "Structure Tensor",
                  slug: "commands/filters/structure-tensor",
                },
                {
                  label: "Weighted Deviation",
                  slug: "commands/filters/weighted-deviation",
                },
                {
                  label: "Vesselness",
                  slug: "commands/filters/vesselness",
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
                  slug: "commands/morphology/morphological-transformation",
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
                  slug: "commands/morphology/fill-holes",
                },
                {
                  label: "Fill Object Holes",
                  slug: "commands/morphology/fill-object-holes",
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
                  slug: "commands/object/coloc-objects",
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
                  slug: "commands/measure/image-area-occupied",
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
                  slug: "commands/measure/colocalization",
                },
                {
                  label: "Measure Image & Object Texture",
                  slug: "commands/measure/texture",
                },
                {
                  label: "Measure Object Shape",
                  slug: "commands/measure/object-shape",
                },
                {
                  label: "Measure Object Neighbors",
                  slug: "commands/measure/object-neighbors",
                },
                {
                  label: "Measure Object Distance To Parent",
                  slug: "commands/measure/object-distance-to-parent",
                },
                {
                  label: "Measure Object Skeleton",
                  slug: "commands/measure/object-skeleton",
                },
                {
                  label: "Measure Object Sholl",
                  slug: "commands/measure/object-sholl",
                },
                {
                  label: "Measure Filament Tree",
                  slug: "commands/measure/object-filament-tree",
                },
              ],
            },
            {
              label: "Utility",
              collapsed: true,
              items: [
                {
                  label: "Script",
                  slug: "commands/script",
                },
                { label: "Save Image", slug: "commands/math/save-image" },
                {
                  label: "Image Cache",
                  slug: "commands/math/image-cache",
                },
              ],
            },
            {
              label: "Dataset",
              items: [
                {
                  label: "Track Nearest Neighbor",
                  slug: "commands/dataset/tracking/track-nearest-neighbor",
                },
                {
                  label: "Track LAP",
                  slug: "commands/dataset/tracking/track-lap",
                },
                {
                  label: "Track Kalman",
                  slug: "commands/dataset/tracking/track-kalman",
                },
                {
                  label: "Track Overlap",
                  slug: "commands/dataset/tracking/track-overlap",
                },
                {
                  label: "Measure Track Motion",
                  slug: "commands/dataset/tracking/measure-track-motion",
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
