---
title: Keyboard Shortcuts
description: Every keyboard shortcut in EVAnalyzer, grouped by context.
---

Press **F1**, or choose **EVA › Help › Shortcuts**, to open this same reference inside the app at any time.

## File

| Shortcut       | Action                |
| -------------- | --------------------- |
| `Ctrl+S`       | Save                  |
| `Ctrl+Shift+S` | Save As               |
| `Ctrl+O`       | Open                  |
| `Ctrl+I`       | Open one image        |
| `Ctrl+Shift+O` | Select an image folder |

## Edit

| Shortcut                  | Action                         |
| ------------------------- | ------------------------------ |
| `Ctrl+Z`                  | Undo                           |
| `Ctrl+Y` / `Ctrl+Shift+Z` | Redo                           |
| `Delete`                  | Delete the selected object/ROI |

`Delete` opens the same confirmation as **Delete object** in the [Objects](/guide/classification/#managing-objects) panel, rather than deleting immediately. With no object selected, it removes the selected step instead (see below).

Every brush stroke and every drawn shape is an undo step of its own.

## Pipeline

| Shortcut          | Action                                             |
| ----------------- | -------------------------------------------------- |
| `F5`              | Refresh the preview                                |
| `Shift+F5`        | Preview the whole image                            |
| `F`               | Focus on the selected pipeline (again: show all)   |
| `Alt`+click       | Focus on a pipeline (again: show all)              |
| `Ctrl+Page Up` / `Ctrl+Page Down` | The previous / next pipeline           |
| Double-click      | Edit a pipeline's name and image source            |
| `Enter`           | The selected step's settings                       |
| `Ctrl+/`          | Disable / enable the selected step                 |
| `F9`              | Breakpoint on the selected step                    |
| `Ctrl+D`          | Duplicate the selected step                        |
| `Alt+↑` / `Alt+↓` | Move the selected step                             |
| `Delete`          | Remove the selected step (no object selected)      |

`F5` re-runs the pipeline preview once - the same as **Refresh preview** in the top bar - a single dry-run, distinct from switching **Auto preview** on or off. `Shift+F5` runs it once on the [whole image](/guide/pipelines/#live-preview) instead of only the part in view.

`F` and `Alt`+click are the quick way into [Focus Mode](/guide/pipelines/#focus-mode): they show only the channel and classes of one pipeline. Plain `F` is used because `Ctrl+F` is the image search.

`F9` steps through the [breakpoint](/guide/pipelines/#breakpoints) states: stop, snapshot, off.

In the [pipeline list](/guide/pipelines/#pipeline-switcher) of the switcher head, `↑` / `↓` move, `Enter` shows the pipeline, `Space` leaves it out of the run or takes it back in, `Alt+↑` / `Alt+↓` move it in the order and `Escape` closes.

**Number fields** also take `↑` / `↓`, `Ctrl` + mouse wheel and their **-** / **+**; dragging sideways over the number doesn't change it.

## Canvas tools

| Shortcut       | Action            |
| -------------- | ----------------- |
| `M` / `Escape` | Move              |
| `S`            | Select            |
| `K`            | Paint marker      |
| `L`            | Ruler (measure a line's length) |
| `X`            | Spot (mark a one-pixel spot; needs a class) |
| `R`            | Paint rectangle   |
| `E`            | Paint ellipse     |
| `P`            | Paint polygon     |
| `W`            | Wand              |
| `O`            | Show / hide the objects |
| `A`            | Show / hide the annotate tool bar |

These are unmodified single-letter mnemonics, so they only fire when the image (not a text field) has keyboard focus - typing into a search box or name field types the letter normally instead of switching tools.

While [comparing](/guide/pipelines/#compare-with-the-original) a breakpoint image with the original, hold `Space` to see the whole original.

## Image notes

| Shortcut | Action |
| -------- | ------ |
| `1` … `6` | Mark the open image (red, orange, yellow, green, blue, purple) |
| `0`      | Remove the marker |
| `N`      | Note and marker of the open image |

In Images and Pipelines, with an image open. See [Notes, markers and leaving out](/guide/images/#notes-markers-and-leaving-out). Not in Results: there the notes are the results' own.

## Z stack and time series

| Shortcut                | Action                      |
| ----------------------- | --------------------------- |
| `Page Up` / `Page Down` | The previous / next Z slice (with **Slice** or **3D**) |
| `,` / `.`               | The previous / next frame   |

## Navigation

| Shortcut | Action                                              |
| -------- | --------------------------------------------------- |
| `Ctrl+K` | Command palette: find an action, a step, a command  |
| `Ctrl+1` | Images                                              |
| `Ctrl+2` | Pipelines                                           |
| `Ctrl+3` | Results                                             |
| `Ctrl+4` | Exports                                             |
| `Ctrl+F` | Jump to the image search field                      |
| `Tab`    | Hide / show all panels (nothing focused)            |
| `Alt+1`…`5` | Show / hide Steps, Classes, Image, Objects, Measurements |
| `Ctrl++` / `Ctrl+-` | Bigger / smaller buttons and text ([interface size](/guide/workspace/#view)) |
| `Ctrl+0` | Buttons and text at 100 % |

`Ctrl+1`..`4` switch the [modes](/guide/workspace/#bottom-bar-and-modes) in the bottom bar, `Alt+1`..`5` the [panels](/guide/workspace/#view) (also in **EVA › View**). `Tab` hides all panels only while no field or button has the keyboard focus - there it still moves the focus. `Ctrl+F` switches to Images first if it isn't already active, then focuses its search field.

In the [command palette](/guide/workspace/#command-palette), `↑` / `↓` choose, `Enter` runs and `Escape` closes.

## Results, split with the image

| Shortcut  | Action                       |
| --------- | ---------------------------- |
| `↑` / `↓` | The previous / next object   |
| `Escape`  | Clear the selected object    |

See [Split with the image](/guide/results/#split-with-the-image).

## Dialogs

| Shortcut | Action                |
| -------- | --------------------- |
| `Escape` | Close the open dialog |
| `F1`     | Show this help        |

Dialogs don't block the window, so `Escape` closes the open dialog even after you clicked into the image. In a dialog that edits something - like the module settings - `Escape` works like **Cancel** and undoes the changes made while it was open.

Otherwise `Tab` moves between buttons, switches, list rows and steps; `Space` or `Enter` presses the focused one. The focus ring only shows when you use the keyboard.
