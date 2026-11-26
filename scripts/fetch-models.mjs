#!/usr/bin/env node
// Fetches the AI models published under https://huggingface.co/evanalyzer and
// turns each one into a content-collection entry under
// src/content/downloads/models/, which the Add-ons page's DownloadGallery
// renders as a card with a download button.
//
// Nothing is hand-authored per model: a model appears on the site once it is
// public on Hugging Face and has a `.evanet` or `.safetensors` file. Per model:
//   title       - the README's first `# ` heading (without a trailing
//                 "- safetensors"), else the repo name
//   description - the README's first paragraph, as plain text
//   file        - the model's `.evanet` / `.safetensors` file (Hugging Face's download link)
//   tags        - the model's Hugging Face tags, without the generic ones
//   body        - the README without the sections only useful outside
//                 EVAnalyzer (conversion details, Python usage), plus a link
//                 to the model page
//
// The model files themselves are not copied - they are large (Cellpose-SAM is
// 1.2 GB) and Hugging Face serves them.
//
// Like fetch-templates.mjs, everything is built in memory first and only
// written on success, so a network hiccup keeps the committed copies and never
// breaks a docs build. It only fails if there's nothing to fall back on.

import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AUTHOR = "evanalyzer";
const HF = "https://huggingface.co";
// EVAnalyzer reads both: `.evanet` is a safetensors file with its own extension.
const MODEL_EXTS = [".evanet", ".safetensors"];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "../src/content/downloads/models");

// Tags every model has, or that say nothing on a card.
const HIDDEN_TAGS = new Set(["safetensors", "microscopy", "bioimage-analysis", "image-segmentation", "bioimage-io"]);
const HIDDEN_TAG_PREFIXES = ["region:", "license:", "base_model:", "arxiv:", "doi:", "dataset:"];

// README sections that are about the file conversion or other tools, not
// about using the model in EVAnalyzer.
const SKIPPED_SECTIONS = [/^files$/i, /^what changed/i, /^check against/i, /^use in python/i, /^architecture$/i];

// Which EVAnalyzer command runs a model, by its tags.
const COMMANDS = [
  { tag: "cellpose", name: "AI Cellpose Segmentation", href: "/commands/ai-segmentation/cellpose/" },
  { tag: "stardist", name: "AI Stardist Segmentation", href: "/commands/ai-segmentation/stardist/" },
  { tag: "unet", name: "AI UNet Segmentation", href: "/commands/ai-segmentation/unet/" },
];

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

async function getText(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (res.status === 404) return "";
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
}

function formatSize(bytes) {
  if (bytes == null) return undefined;
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (mb < 1024) return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function frontmatterEscape(str) {
  return str.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\s+/g, " ").trim();
}

function stripFrontmatter(md) {
  return md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

// Markdown to plain text, for the card's one-line description.
function plainText(md) {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*`]/g, "")
    .replace(/(^|\s)_+(\S)/g, "$1$2")
    .replace(/(\S)_+(\s|$)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

// Cut at a sentence end within `max` characters where possible.
function shorten(text, max = 220) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = cut.lastIndexOf(". ");
  return end > 60 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "") + "…";
}

// Splits a README into its title, intro (text before the first `## `) and
// `## ` sections.
function parseReadme(md) {
  const lines = stripFrontmatter(md).split(/\r?\n/);
  let title = "";
  const intro = [];
  const sections = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (!inFence && !title && /^# /.test(line)) {
      title = line.slice(2).trim();
      continue;
    }
    if (!inFence && /^## /.test(line)) {
      sections.push({ heading: line.slice(3).trim(), lines: [] });
      continue;
    }
    (sections.length ? sections[sections.length - 1].lines : intro).push(line);
  }
  return { title, intro: intro.join("\n").trim(), sections };
}

function cleanTitle(title) {
  return title.replace(/\s*[-–—]\s*safetensors\s*$/i, "").trim();
}

// Relative links and images in a README point into the model repo.
function absolutizeLinks(md, id) {
  return md.replace(/(!?\[[^\]]*\]\()(?!https?:|#|mailto:|\/)([^)\s]+)\)/g, (_, pre, href) => {
    const kind = pre.startsWith("!") ? "resolve" : "blob";
    return `${pre}${HF}/${id}/${kind}/main/${href.replace(/^\.?\//, "")})`;
  });
}

// The README's headings sit inside a card on the Add-ons page: one level
// below the card's own title.
function demoteHeadings(md) {
  let inFence = false;
  return md
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      return !inFence && /^#{1,4} /.test(line) ? line.replace(/^(#+)/, "$1##") : line;
    })
    .join("\n");
}

function buildBody({ id, readme, tags, license, fileName }) {
  const parts = [];
  const fromReadme = (md) => absolutizeLinks(md, id);
  if (readme.intro) parts.push(fromReadme(readme.intro));

  const command = COMMANDS.find((c) => tags.includes(c.tag));
  if (command) {
    parts.push(
      `**In EVAnalyzer:** add an [${command.name}](${command.href}) step and set its **Model path** to the downloaded \`${fileName}\`.`,
    );
  }

  for (const section of readme.sections) {
    if (SKIPPED_SECTIONS.some((re) => re.test(section.heading))) continue;
    if (/^credits$/i.test(section.heading)) continue; // re-added last, below
    parts.push(`## ${section.heading}\n\n${fromReadme(section.lines.join("\n").trim())}`);
  }
  const credits = readme.sections.find((s) => /^credits$/i.test(s.heading));
  if (credits) parts.push(`## Credits\n\n${fromReadme(credits.lines.join("\n").trim())}`);

  if (!readme.sections.some((s) => /^licen[cs]e$/i.test(s.heading)) && license) {
    parts.push(`**License:** ${license}`);
  }
  parts.push(`[Model page on Hugging Face →](${HF}/${id})`);

  return demoteHeadings(parts.join("\n\n")) + "\n";
}

async function fetchModel(summary) {
  const id = summary.id;
  const info = await getJson(`${HF}/api/models/${id}?blobs=true`);
  if (info.private || info.disabled || info.gated) return null;

  const files = (info.siblings || []).filter((s) => MODEL_EXTS.some((ext) => s.rfilename.toLowerCase().endsWith(ext)));
  if (!files.length) {
    console.warn(`[fetch-models] ${id}: no ${MODEL_EXTS.join(" or ")} file - skipped.`);
    return null;
  }
  // One model file per repo; with several, the largest is the model.
  const file = files.sort((a, b) => (b.size ?? 0) - (a.size ?? 0))[0];

  const readme = parseReadme(await getText(`${HF}/${id}/raw/main/README.md`));
  const repoName = id.split("/")[1];
  const title = cleanTitle(readme.title) || repoName;
  const firstParagraph = readme.intro.split(/\n\s*\n/).find((p) => p.trim() && !p.trim().startsWith("!["));
  const description = shorten(plainText(firstParagraph || "") || title);

  const tags = (info.tags || []).filter(
    (t) => !HIDDEN_TAGS.has(t) && !HIDDEN_TAG_PREFIXES.some((p) => t.startsWith(p)),
  );
  const license = info.cardData?.license || (info.tags || []).find((t) => t.startsWith("license:"))?.slice(8);

  const frontmatter = [
    "---",
    `title: "${frontmatterEscape(title)}"`,
    `description: "${frontmatterEscape(description)}"`,
    "category: model",
    `file: "${HF}/${id}/resolve/main/${encodeURI(file.rfilename)}?download=true"`,
  ];
  const size = formatSize(file.size ?? file.lfs?.size);
  if (size) frontmatter.push(`fileSize: "${size}"`);
  if (tags.length) frontmatter.push(`tags: [${tags.map((t) => `"${frontmatterEscape(t)}"`).join(", ")}]`);
  frontmatter.push("---");

  return {
    slug: slugify(repoName),
    content: frontmatter.join("\n") + "\n\n" + buildBody({ id, readme, tags, license, fileName: file.rfilename }),
  };
}

async function main() {
  try {
    const list = await getJson(`${HF}/api/models?author=${AUTHOR}&limit=1000`);
    const models = (await Promise.all(list.map(fetchModel))).filter(Boolean);
    if (!models.length) throw new Error(`no public models with a ${MODEL_EXTS.join(" or ")} file`);

    rmSync(OUT, { recursive: true, force: true });
    mkdirSync(OUT, { recursive: true });
    for (const m of models) writeFileSync(path.join(OUT, `${m.slug}.md`), m.content);
    console.log(`[fetch-models] Updated ${models.length} models from ${HF}/${AUTHOR}.`);
  } catch (err) {
    const hasFallback = existsSync(OUT) && readdirSync(OUT).length > 0;
    if (hasFallback) {
      console.warn(`[fetch-models] Could not refresh models from ${HF}/${AUTHOR} (${err.message}) - keeping the committed copies.`);
    } else {
      console.error(`[fetch-models] Could not fetch models from ${HF}/${AUTHOR} (${err.message}) and no committed fallback exists.`);
      process.exitCode = 1;
    }
  }
}

await main();
