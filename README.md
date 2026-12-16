# evanalyzer-doc

Run in devel mode

```sh
npm run dev -- --host
```

## Where the manual lives

The user manual is written in the app repo,
[evanalyzer/evanalyzer](https://github.com/evanalyzer/evanalyzer), under
[`docs/manual/`](https://github.com/evanalyzer/evanalyzer/tree/main/docs/manual).
Its README explains how pages are written there.

This repo holds only the site: the theme, the start page and the site's own
pages (`index.mdx`, `add-ons.mdx`, `getting-started/installation.mdx`,
`about.md`, `citation.md`, `support.md`, `comparison.md`). Everything else under
`src/content/docs/` is copied from the app repo by `scripts/fetch-content.mjs`
and is gitignored. The script also builds `scripting/command-reference.md` from
the app repo's `docs/reference/script_reference.md`.

- `npm run build` downloads the manual every time (`prebuild`). CI does the same.
- `npm run dev` downloads it only if no copy of the pinned version is there, so
  it works offline after the first run. `npm run fetch-content` refreshes it.
- `node scripts/fetch-content.mjs --from ../evanalyzer` copies from a local
  checkout of the app repo, to preview manual changes before pushing them.

**Text changes go to the app repo.** Don't edit the copied pages here: they are
overwritten on the next fetch. "Edit page" on a manual page opens it in the app
repo.

### Bumping the manual's version

The app repo version is pinned in one place, `APP_REF` in
[`scripts/app-ref.mjs`](scripts/app-ref.mjs). It sets the manual, the command
reference and the project schema. Set it to a commit SHA or a release tag (for
now it is the `llm-integration` branch), then run `npm run build`. A page that
moved or was removed in the app repo needs a redirect in `astro.config.mjs`,
and a new page needs a sidebar entry there.

A new page of this site's own must also be added to the `!` exceptions in
`.gitignore`; otherwise git ignores it.

Documentation of EVAnalyzer
All files are created. Here's what was set up:

Project structure:

package.json - Astro + Starlight dependencies
astro.config.mjs - Starlight config with sidebar
tsconfig.json - TypeScript config
src/content/docs/index.mdx - Hello World splash page
src/content/docs/guides/getting-started.md - Getting started guide
DevContainer:

.devcontainer/devcontainer.json - Node 22 + Astro VS Code extension, auto-runs npm install, forwards port 4321
CI/CD:

.github/workflows/deploy.yml - Builds on push to main and deploys to GitHub Pages
Before pushing, you need to do two things:

Update astro.config.mjs - change site to your actual GitHub username URL (https://<your-username>.github.io). The base: '/evanalyzer-doc' is already set to match your repo name.

Enable GitHub Pages in repo settings - go to Settings → Pages → Source → select GitHub Actions.

Then run locally:

npm install
npm run dev
My pipelone in github shows

Run actions/setup-node@v4
Found in cache @ /opt/hostedtoolcache/node/22.22.3/x64
Environment details
/opt/hostedtoolcache/node/22.22.3/x64/bin/npm config get cache
/home/runner/.npm
Error: Dependencies lock file is not found in /home/runner/work/evanalyzer-doc/evanalyzer-doc. Supported file patterns: package-lock.json,npm-shrinkwrap.json,yarn.lock
Show more
The npm ci command requires a committed package-lock.json. Let me check if npm is available and generate it.

Bash Check if npm is available
IN
which npm && npm --version

OUT
Exit code 1
npm isn't available locally so we can't generate a package-lock.json. The error comes from actions/setup-node's cache: npm option, which requires a lock file. I'll fix the workflow to use npm install without the npm cache dependency.

Read deploy.yml
Edit deploy.yml
Removed 1 line
The fix: removed cache: npm and switched npm ci to npm install. The cache: npm option in setup-node strictly requires a package-lock.json to exist - without it, the step fails before even reaching the install command.

If you later want to restore caching (which speeds up builds), just run npm install locally once to generate a package-lock.json, commit it, and then you can revert to npm ci + cache: npm.
