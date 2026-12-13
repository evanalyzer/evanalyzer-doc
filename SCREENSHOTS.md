# Screenshots

The screenshots of the app are taken automatically by
`scripts/screenshots/take.py` - see [scripts/screenshots/README.md](scripts/screenshots/README.md).
Re-run it after a design change:

```sh
python3 scripts/screenshots/take.py
```

The current shots are taken with a build of EVAnalyzer's `sections` branch
(commit `4853a43`, the one `scripts/app-ref.mjs` names). See
[scripts/screenshots/README.md](scripts/screenshots/README.md#the-binary) for
how to build it.

Still a placeholder in the docs (a dashed `evx-shot-todo` box), not scripted yet:

- [ ] **Parents and children** - `guide/results.md` - `src/assets/screenshots/screenshot-results-children.png` (the neuron project has Relate Objects: skeletons in somata - CHILDREN "map2@skeleton in dapi@soma")

Find the placeholders with `grep -rn evx-shot-todo src/content/docs`.
