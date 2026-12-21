// "Edit page" links: the manual's pages are written in the app repo
// (docs/manual/), so their link goes there. The site's own pages keep the
// link to this repo that `editLink.baseUrl` in astro.config.mjs gives them.
import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
// Written by scripts/fetch-content.mjs: every file it copied from the manual.
import manual from "./content/docs/.manual-files.json";
import { APP_REPO } from "../scripts/app-ref.mjs";

const DOCS = "src/content/docs/";
const copied = new Set<string>(manual.files);

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const file = route.entry.filePath;
  // No link (`editUrl: false`, as on the generated command reference) stays none.
  if (!route.editUrl || !file?.startsWith(DOCS)) return;
  const rel = file.slice(DOCS.length);
  if (copied.has(rel)) {
    route.editUrl = new URL(`https://github.com/${APP_REPO}/edit/main/docs/manual/${rel}`);
  }
});
