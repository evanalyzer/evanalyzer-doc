# Screenshots

The screenshots of the app are taken automatically by
`scripts/screenshots/take.py` - see [scripts/screenshots/README.md](scripts/screenshots/README.md).
Re-run it after a design change:

```sh
python3 scripts/screenshots/take.py
```

The current shots are taken with a build of EVAnalyzer's `remove-libtorch`
branch (commit `882fd22`: main with project exports, plus AI on burn). See
[scripts/screenshots/README.md](scripts/screenshots/README.md#the-binary) for
how to build it.

Not retaken yet - their scenes click at places the redesigned panels (Results
view bar, images list, step menus) moved, so they still show the older UI:

- Results: `results-list`, `results-table-view-group-by-image`,
  `results-side-by-side`, `results-boxplot`, `results-scatter`,
  `results-over-time`, `results-profile`
- Images: `images-plate` (the view is gone - remove or replace the shot),
  `image-meta`, `image-channel-color`, `image-panel`, `image-ortho`,
  `image-3d`, `image-rgb`, `image-ruler`, `color-filter-editor`
- Pipelines and classes: `create-module`, `module-settings`, `pipeline-focus`,
  `step-menu`, `classification`, `class-results`, `class-settings`,
  `colors-*`, `analysis-finished`

Still placeholders in the docs (a dashed `evx-shot-todo` box), not scripted yet:

- [ ] **Marker and pixel values** - `guide/images.md` - `src/assets/screenshots/screenshot-image-measure-points.png`
- [ ] **Coloc pairs** - `guide/results.md` - `src/assets/screenshots/screenshot-results-coloc-details-view.png` (A row per: Coloc pairs - the demo plate's rows show no partner columns)
- [ ] **Saving a chart** - `guide/results.md` - `src/assets/screenshots/screenshot-results-boxplot-save.png`
- [ ] **Note and marker** - `guide/images.md` - `src/assets/screenshots/screenshot-images-note-marker.png`
- [ ] **Parents and children** - `guide/results.md` - `src/assets/screenshots/screenshot-results-children.png` (the neuron project has Relate Objects: skeletons in somata - CHILDREN "map2@skeleton in dapi@soma")

Find the placeholders with `grep -rn evx-shot-todo src/content/docs`.
