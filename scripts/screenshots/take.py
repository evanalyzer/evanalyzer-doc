#!/usr/bin/env python3
"""Takes the documentation screenshots by driving the real EVAnalyzer GUI.

EVAnalyzer runs on its own virtual X display (Xvfb, 1440 x 900) with a
throw-away home folder, so nothing touches your desktop or your settings.
Every scene restarts the app, clicks its way to one screen and saves a PNG
into src/assets/screenshots/.

    python3 scripts/screenshots/take.py              # every scene
    python3 scripts/screenshots/take.py pipeline compare   # only these
    python3 scripts/screenshots/take.py --list
    python3 scripts/screenshots/take.py --check      # shots go to .cache only

Set up once with scripts/screenshots/setup.sh (see README.md there).

The clicks are screen coordinates of the 1440 x 900 window. When the UI's
layout changes, a scene clicks into the wrong place: run it alone with
--check, look at .cache/screenshots/check/<name>.png and the step images
(--steps), and fix the coordinates in SCENES below.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".cache" / "screenshots"
OUT = ROOT / "src" / "assets" / "screenshots"
DISPLAY = os.environ.get("EVA_DISPLAY", ":99")
APP = Path(os.environ.get("EVA_APP", ROOT / "tools" / "evanalyzer-linux-x86_64" / "evanalyzer"))
DATA = Path(os.environ.get("EVA_DATA", "/data/ev_plate"))
PROJECT = DATA / "ev_plate.evaproj"
# The time-lapse for the Tracks screenshots (make_tracks.py).
TRACKS = Path(os.environ.get("EVA_TRACKS", "/data/ev_tracks"))
TRACKS_PROJECT = TRACKS / "ev_tracks.evaproj"
# The z-stack for the orthogonal views and the 3D view (make_zstack.py).
ZSTACK = Path(os.environ.get("EVA_ZSTACK", "/data/ev_zstack"))
ZSTACK_PROJECT = ZSTACK / "ev_zstack.evaproj"
# The H&E-like colour image for the RGB screenshots (make_rgb.py).
RGB = Path(os.environ.get("EVA_RGB", "/data/ev_rgb"))
RGB_PROJECT = RGB / "ev_rgb.evaproj"
# The neurons for the Trees view and the Sholl profile (make_neurons.py).
NEURONS = Path(os.environ.get("EVA_NEURONS", "/data/ev_neurons"))
NEURONS_PROJECT = NEURONS / "ev_neurons.evaproj"
# Spot images annotated for training a SpotNet (make_spots.py).
SPOTS = Path(os.environ.get("EVA_SPOTS", "/data/ev_spots"))
SPOTS_PROJECT = SPOTS / "ev_spots.evaproj"
# A file with several image series, for the "Which series" question
# (the app repo's tests/Slide1_distal_zoom_40x.vsi). Optional.
SERIES_IMAGE = os.environ.get("EVA_SERIES_IMAGE", "")
W, H = 1440, 900

env = dict(os.environ, DISPLAY=DISPLAY, HOME=str(CACHE / "home"), SLINT_BACKEND="winit-software")
env.pop("WAYLAND_DISPLAY", None)  # else the window opens on the desktop's Wayland session


# -- Low level --------------------------------------------------------------

def sh(*args, **kw):
    return subprocess.run(args, env=env, check=False, capture_output=True, text=True, **kw)


def sleep(s):
    time.sleep(s)


def app_command():
    """The app, through the newer glibc of setup.sh when the system's is too old."""
    loader = CACHE / "glibc" / "usr" / "lib" / "x86_64-linux-gnu" / "ld-linux-x86-64.so.2"
    if loader.exists():
        lib = loader.parent
        return [str(loader), "--library-path", f"{lib}:/lib/x86_64-linux-gnu:/usr/lib/x86_64-linux-gnu", str(APP)]
    return [str(APP)]


def ensure_display():
    if sh("xdotool", "getdisplaygeometry").returncode == 0:
        return
    subprocess.Popen(["Xvfb", DISPLAY, "-screen", "0", f"{W}x{H}x24", "-nolisten", "tcp"],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
        if sh("xdotool", "getdisplaygeometry").returncode == 0:
            return
        sleep(0.1)
    sys.exit("Xvfb didn't start")


_proc = None


def stop_app():
    global _proc
    if _proc and _proc.poll() is None:
        _proc.terminate()
        try:
            _proc.wait(10)
        except subprocess.TimeoutExpired:
            _proc.kill()
    _proc = None


def start_app(*args):
    """Starts the app (args go to it, e.g. --project) and sizes its window.
    Tries three times: now and then the app can't reach the X server at once."""
    global _proc
    for attempt in range(3):
        stop_app()
        log = open(CACHE / "app.log", "w")
        _proc = subprocess.Popen(app_command() + list(args), env=env, stdout=log, stderr=subprocess.STDOUT,
                                 stdin=subprocess.DEVNULL)
        for _ in range(160):
            if _proc.poll() is not None:
                break                  # it exited - try again
            win = sh("xdotool", "search", "--onlyvisible", "--name", "EVAnalyzer").stdout.split()
            if win:
                sh("xdotool", "windowsize", win[0], str(W), str(H))
                geo = sh("xdotool", "getwindowgeometry", win[0]).stdout
                if f"{W}x{H}" in geo:
                    sh("xdotool", "windowfocus", win[0])
                    sleep(3)
                    return
            sleep(0.25)
        ensure_display()
        sleep(2)
    sys.exit("EVAnalyzer's window didn't appear - see .cache/screenshots/app.log")


def fit_window():
    """Back to W x H when the window grew: some views (Results with a wide
    table) ask for more width once and the window keeps it - the right edge
    then falls off the screen and every right-aligned button moves."""
    win = sh("xdotool", "search", "--onlyvisible", "--name", "EVAnalyzer").stdout.split()
    if win and f"{W}x{H}" not in sh("xdotool", "getwindowgeometry", win[0]).stdout:
        sh("xdotool", "windowsize", win[0], str(W), str(H))
        sleep(1.5)


def click(x, y, wait=0.8):
    sh("xdotool", "mousemove", str(x), str(y), "click", "1")
    sleep(wait)
    fit_window()


def right_click(x, y, wait=0.8):
    sh("xdotool", "mousemove", str(x), str(y), "click", "3")
    sleep(wait)


def hover(x, y, wait=0.8):
    sh("xdotool", "mousemove", str(x), str(y))
    sleep(wait)


def away():
    """The pointer off every button, so no hover state or tooltip shows."""
    sh("xdotool", "mousemove", str(W - 1), str(H - 1))
    sleep(0.3)


def type_text(text, wait=0.8):
    sh("xdotool", "type", "--delay", "60", text)
    sleep(wait)


def key(*keys, wait=0.6):
    sh("xdotool", "key", *keys)
    sleep(wait)


def scroll(x, y, clicks):
    """Mouse wheel at x, y: positive clicks scroll up (zoom in on the image)."""
    button = "4" if clicks > 0 else "5"
    sh("xdotool", "mousemove", str(x), str(y))
    for _ in range(abs(clicks)):
        sh("xdotool", "click", button)
        sleep(0.25)
    sleep(0.8)


def drag_steps(start, delta, steps=12, wait=2.5):
    """A drag in small steps - the 3D view turns by the motion it sees."""
    x, y = start
    sh("xdotool", "mousemove", str(x), str(y), "mousedown", "1")
    for i in range(1, steps + 1):
        sh("xdotool", "mousemove", str(x + delta[0] * i // steps), str(y + delta[1] * i // steps))
        sleep(0.05)
    sh("xdotool", "mouseup", "1")
    sleep(wait)


def drag(points, wait=1.5):
    x, y = points[0]
    sh("xdotool", "mousemove", str(x), str(y), "mousedown", "1")
    for x, y in points[1:]:
        sh("xdotool", "mousemove", str(x), str(y))
        sleep(0.06)
    sh("xdotool", "mouseup", "1")
    sleep(wait)


_target = OUT
_steps = False
_step_n = 0


def shot(name, wait=1.0):
    sleep(wait)
    fit_window()
    _target.mkdir(parents=True, exist_ok=True)
    path = _target / f"{name}.png"
    for _ in range(3):             # now and then import writes an empty file
        sh("import", "-window", "root", str(path))
        if path.exists() and path.stat().st_size > 0:
            break
        sleep(1)
    print(f"  -> {path.relative_to(ROOT)}")


def step_shot(label):
    """With --steps, an image after each helper - to find where a scene goes wrong."""
    global _step_n
    if _steps:
        _step_n += 1
        d = CACHE / "steps"
        d.mkdir(parents=True, exist_ok=True)
        sh("import", "-window", "root", str(d / f"{_step_n:03d}-{label}.png"))


# -- Places in the window ------------------------------------------------------
# One name per thing clicked more than once, so a moved button is fixed once.

EVA = (36, 20)
ANNOTATE = (195, 20)
REFRESH_PREVIEW = (1139, 20)     # in the preview group left of "Auto preview"
COMPARE = (1110, 20)            # only with a breakpoint image, left of the preview group
RUN = (1343, 20)
MODE_IMAGES, MODE_PIPELINES, MODE_RESULTS = (34, 885), (104, 885), (175, 885)
IMAGE_ROW = (200, 360)           # 6th image of the list: A03_02
PICK_CY5 = (92, 142)             # the Pipelines area's 2nd row: CY5 spots
STEPS_HEAD = (140, 72)           # the switcher head's pipeline: opens the pipeline list
PIPELINES_EXPAND = (352, 72)     # ⌄ at the switcher head's end: the Pipelines area again
PIPELINE_MENU_X = 348            # a hovered pipeline row's ⋯ (Pipelines area), after its eye
STEP_Y = {1: 123, 2: 165, 3: 207, 4: 249, 5: 291, 6: 333, 7: 375, 8: 417}
STEP_GUTTER_X, STEP_EXPAND_X, STEP_EYE_X, STEP_MENU_X = 34, 305, 327, 349   # hover buttons: ⤢, eye, ⋯ last
ADD_STEP = (68, 838)             # "+ Add step" at the steps panel's foot
IMAGE_CENTER = (745, 450)
OVERLAY_KNOB = (503, 838)
EVA_VIEW = (70, 387)
VIEW_COLORS = {"light": (423, 625), "dark": (482, 625), "dim": (539, 625)}
# The views sit in the top bar after the analysis' name ("dilution_series ▾").
RESULTS_VIEW = {"list": (348, 20), "plate": (394, 20), "charts": (449, 20)}
RESULTS_FULL, RESULTS_SPLIT = (1161, 20), (1260, 20)
EXPORT = (1383, 20)
CARD_BUTTON = (1277, 151)        # "Open well ›" / "Open image ›" on the right-hand card


# -- Steps used by several scenes --------------------------------------------

def open_project():
    start_app("--project", str(PROJECT))
    step_shot("project")


def open_image():
    click(*IMAGE_ROW, wait=3)
    step_shot("image")


def preview():
    click(*REFRESH_PREVIEW, wait=7)
    step_shot("preview")


def pipeline_cy5(with_preview=True):
    """Pipelines mode, CY5 spots shown, previewed, zoomed to ~200 %, overlay 34 %."""
    open_project()
    open_image()
    click(*MODE_PIPELINES, wait=1.5)
    click(*PICK_CY5, wait=1)
    if with_preview:
        preview()
        scroll(*IMAGE_CENTER, 11)
        drag([OVERLAY_KNOB, (490, 838), (478, 838)], wait=1)
    away()
    step_shot("pipeline")


def eva_view_menu():
    click(*EVA)
    hover(60, 380, wait=0.1)
    hover(*EVA_VIEW)


def set_colors(scheme):
    eva_view_menu()
    hover(400, 520, wait=0.1)
    click(*VIEW_COLORS[scheme])
    key("Escape")


def results(view="list"):
    open_project()
    click(*MODE_RESULTS, wait=2)
    click(595, 148, wait=5)        # the analysis in the "Analyses" list
    if view != "list":
        click(*RESULTS_VIEW[view], wait=4)
    away()
    step_shot(f"results-{view}")


# -- The scenes ---------------------------------------------------------------
# name -> function. A scene starts the app itself and saves one or more shots.

def sc_start_page():
    open_project()                 # so the recent projects list holds it
    start_app()
    shot("screenshot-start-page", 2)


def sc_series():
    if not SERIES_IMAGE:
        print("  (skipped - set EVA_SERIES_IMAGE to a file with several series)")
        return
    folder = DATA.parent / "slide"
    folder.mkdir(parents=True, exist_ok=True)
    dst = folder / Path(SERIES_IMAGE).name
    if not dst.exists():
        shutil.copy(SERIES_IMAGE, dst)
    # A project of just that folder (the folder dialog isn't scripted).
    project = json.loads(PROJECT.read_text())
    project["images"] = {"root": str(folder), "list": {}, "settings": project["images"]["settings"]}
    project["pipelines"], project["meta"]["name"] = [], "Slide"
    (folder / "slide.evaproj").write_text(json.dumps(project, indent=2))
    start_app("--project", str(folder / "slide.evaproj"))
    click(372, 72, wait=3)         # refresh the image list
    click(200, 140, wait=5)        # the slide: asks which series
    away()
    shot("screenshot-series")


def sc_images():
    open_project()
    open_image()
    away()
    shot("screenshot-images-list")
    click(238, 72, wait=1.5)       # Plate
    click(237, 243, wait=1.5)      # well C4
    away()
    shot("screenshot-images-plate")


def sc_image_ortho():
    start_app("--project", str(ZSTACK_PROJECT))
    click(200, 140, wait=5)        # the z-stack
    for _ in range(23):            # Z › up to plane 24 of 48
        click(809, 838, wait=0.15)
    sleep(2)
    click(932, 838, wait=3)        # Orthogonal views
    hover(1300, 880)
    shot("screenshot-image-ortho")
    click(1001, 838, wait=25)      # 3D view (the bar is wider with the orthogonal views); it
    drag_steps((700, 450), (16, -24))   # turns only once the volume is loaded - in software
    drag_steps((700, 450), (16, -24))   # rendering that takes a while
    hover(1300, 880)
    shot("screenshot-image-3d")


def sc_image_rgb():
    start_app("--project", str(RGB_PROJECT))
    click(372, 72, wait=3)         # read the folder
    click(200, 140, wait=5)        # the H&E section
    away()
    shot("screenshot-image-rgb")
    click(*MODE_PIPELINES, wait=1.5)
    click(92, 112, wait=1)         # the Pipelines area's only row: Nuclei
    click(89, STEP_Y[1], wait=1.5) # Color Filter opens on the line: its colour range editor
    away()
    shot("screenshot-color-filter-editor")


def sc_file_dialog():
    open_project()
    key("ctrl+o", wait=2)          # EVA › Open…
    click(565, 120, wait=1.5)      # "data" in the path
    click(328, 585, wait=1.5)      # Add this folder: a place of its own
    click(300, 143, wait=1.5)      # back to the place Project
    hover(320, 279)                # the new place shows its ×
    shot("screenshot-file-dialog", 0.5)
    key("Escape")


def sc_go_to_image():
    open_project()
    open_image()
    click(365, 20, wait=1.5)       # the image chip: Go to image
    type_text("C0")
    hover(1000, 600)
    shot("screenshot-go-to-image")


def sc_image_panel():
    open_project()
    open_image()
    click(1220, 376)               # CY5 in the Image panel
    click(1265, 662)               # Values ›
    away()
    shot("screenshot-image-panel")
    click(340, 524, wait=1)        # All metadata ›
    away()
    shot("screenshot-image-meta")
    click(362, 429, wait=1)        # Less ‹
    click(31, 744, wait=1)         # CY7's color swatch
    away()
    shot("screenshot-image-channel-color")


def sc_workspace():
    pipeline_cy5()
    shot("screenshot-workspace")


def sc_pipeline():
    pipeline_cy5()
    click(89, STEP_Y[4])           # Threshold opens on the line
    away()
    shot("screenshot-pipeline")
    click(STEP_EXPAND_X, STEP_Y[4], wait=1.5)
    away()
    shot("screenshot-step-settings")


def sc_pick_pipeline():
    open_project()
    open_image()
    click(*MODE_PIPELINES, wait=1.5)
    away()
    shot("screenshot-pipeline-pick")


def sc_add_step():
    pipeline_cy5()
    click(*ADD_STEP, wait=1.5)
    click(520, 354, wait=1)        # Colocalization
    away()
    shot("screenshot-add-pipeline-step")


def sc_add_step_trackers():
    pipeline_cy5(with_preview=False)
    click(*ADD_STEP, wait=1.5)
    click(855, 181)                # Object chip off
    click(952, 181, wait=1.5)      # Measure chip off: Dataset's four trackers are left
    click(600, 310, wait=1)        # Track LAP
    hover(700, 600, wait=1.5)
    shot("screenshot-add-step-trackers")


def sc_step_menu():
    pipeline_cy5(with_preview=False)
    hover(200, STEP_Y[1])
    click(STEP_MENU_X, STEP_Y[1])
    shot("screenshot-step-menu")


def sc_eva_menu():
    pipeline_cy5()
    click(*EVA)
    shot("screenshot-eva-menu")
    hover(60, 380, wait=0.1)
    hover(*EVA_VIEW)
    shot("screenshot-eva-view")


def sc_colors():
    pipeline_cy5()
    shot("screenshot-colors-light")
    for scheme in ("dark", "dim"):
        set_colors(scheme)
        click(*IMAGE_CENTER)
        away()
        shot(f"screenshot-colors-{scheme}")
    set_colors("light")            # the scheme is a user setting: leave it light


def sc_palette():
    pipeline_cy5(with_preview=False)
    click(142, 838)                # "Ctrl K" at the steps panel's foot
    type_text("min")
    away()
    shot("screenshot-command-palette")
    key("Escape")


def sc_tuning():
    pipeline_cy5()
    hover(200, STEP_Y[8])
    click(STEP_MENU_X, STEP_Y[8])
    click(213, 595, wait=1.5)      # ⋯ › Pin settings to Tuning: all settings of ClassifyObjects
    away()
    shot("screenshot-tuning")


def sc_compare():
    pipeline_cy5()
    click(STEP_GUTTER_X, STEP_Y[4])          # breakpoint: stop
    preview()
    click(*COMPARE, wait=5)
    away()
    shot("screenshot-compare")


def sc_switcher():
    pipeline_cy5(with_preview=False)
    click(*STEPS_HEAD)
    away()
    shot("screenshot-pipeline-switcher")
    key("Escape")
    click(*PIPELINES_EXPAND, wait=1.2)
    click(322, 72, wait=1.5)       # + : New pipeline
    away()
    shot("screenshot-add-pipeline-dialog")
    key("Escape", wait=1)          # Cancel - a pipeline is only made on Add
    hover(150, PICK_CY5[1])
    hover(PIPELINE_MENU_X, PICK_CY5[1])
    click(PIPELINE_MENU_X, PICK_CY5[1])   # CY5's ⋯
    click(214, 227, wait=2)        # Focus on this pipeline (2nd item)
    away()
    shot("screenshot-pipeline-focus")


def sc_classes():
    pipeline_cy5(with_preview=False)
    click(1410, 72)                # Classes ⋯
    shot("screenshot-classification")
    key("Escape")
    hover(1250, 174)
    hover(1408, 174)               # the ⋯ takes a click only once the pointer rests on it
    click(1408, 174)               # cy5@spot's ⋯
    click(1296, 228, wait=1.5)     # Edit name, color, …
    away()
    shot("screenshot-class-settings")
    click(860, 413, wait=1)        # Results: Intermediate - not applied, Cancel follows
    away()
    shot("screenshot-class-results")
    key("Escape")


def sc_annotate():
    pipeline_cy5()
    click(*ANNOTATE)
    click(875, 74)                 # Paint as
    click(916, 247)                # 05 tetraspeck@bead
    click(676, 74)                 # Brush (the bar re-lays out once a class is picked)
    path = [(600, 420), (620, 430), (650, 445), (680, 455), (710, 470), (740, 480), (770, 500),
            (790, 520), (800, 545), (795, 570), (775, 590), (745, 600), (715, 598), (690, 585),
            (670, 565), (655, 540), (640, 515), (625, 490), (612, 465), (604, 440)]
    drag(path, wait=2)
    hover(1000, 760)
    shot("screenshot-annotate-brush")


def sc_objects():
    open_project()
    open_image()
    preview()
    click(1250, 812, wait=1.5)     # 2nd object of the list
    away()
    shot("screenshot-roi-list")
    click(1410, 677)               # Objects ⋯
    shot("screenshot-objects-menu")
    click(1240, 715, wait=1.5)     # Show as a table
    click(915, 557)
    type_text("area > 40", wait=1.5)
    away()
    shot("screenshot-objects-table")


def sc_settings():
    open_project()
    open_image()
    click(*EVA)
    click(93, 322, wait=1.5)       # Project settings…
    hover(700, 899)
    shot("screenshot-project-settings")
    click(1070, 147)               # fold General
    click(1070, 238, wait=1)       # open Object merging
    hover(700, 899)
    shot("screenshot-project-settings-cross-tile-merging")


def sc_dialogs():
    open_project()
    open_image()
    click(*EVA)
    click(80, 448, wait=1.5)       # AI training…
    hover(700, 899)
    shot("screenshot-ai-training")
    key("Escape")                  # Close
    click(*EVA)
    click(98, 285, wait=1.5)       # Save as template…
    hover(700, 899)
    shot("screenshot-save-as-template")


# The Deep-Learning tab of the training panel (spot project, panel scrolled
# to its end so INPUT ... DEVICE show).
DL_TAB = (1345, 118)
DL_REFERENCE = (1270, 375)       # Reference channel field; its menu: None, Spots, Serum
DL_REFERENCE_SERUM = (1180, 461)
DL_SPOT_CLASS = (1270, 487)      # (moves down once a reference channel is set)
DL_SPOT_CLASS_SPOT = (1175, 547)
DL_AREA_CLASS = (1270, 567)
DL_AREA_CLASS_AREA = (1195, 679)
DL_MODEL_NAME, DL_TRAIN = (1180, 833), (1401, 834)


def sc_deep_learning():
    """Set up and train a SpotNet on the spot project: the tab ready to
    train, then training - progress, and the best epoch's spots as rings on
    the image (not on the serum aggregates)."""
    start_app("--project", str(SPOTS_PROJECT))
    click(120, 209, wait=4)        # spots_01
    click(*EVA)
    click(80, 448, wait=2)         # AI training…
    click(*DL_TAB, wait=1.5)
    scroll(1200, 500, -10)
    click(*DL_REFERENCE)
    click(*DL_REFERENCE_SERUM)
    click(*DL_SPOT_CLASS)
    click(*DL_SPOT_CLASS_SPOT, wait=1.5)
    click(*DL_AREA_CLASS)
    click(*DL_AREA_CLASS_AREA, wait=1.5)
    hover(700, 899)
    shot("screenshot-ai-deep-learning")
    click(*DL_MODEL_NAME)
    type_text("spots")
    click(*DL_TRAIN)
    sleep(75)                      # ~30 epochs on 4 CPU cores
    hover(700, 899)
    shot("screenshot-ai-deep-learning-training")


def sc_modules():
    pipeline_cy5(with_preview=False)
    hover(200, STEP_Y[1])
    click(STEP_MENU_X, STEP_Y[1])
    click(194, 366, wait=1.5)      # Create module
    click(520, 159)
    type_text("Spot detection")
    click(680, 227)                # To
    click(577, 443, wait=1.5)      # #8 ClassifyObjects
    hover(700, 899)
    shot("screenshot-create-module")
    click(782, 377, wait=3)        # Create module
    hover(200, STEP_Y[1])
    click(STEP_MENU_X, STEP_Y[1])
    click(198, 236, wait=2)        # Edit this module
    click(324, 162, wait=1.5)      # Settings
    click(985, 72, wait=1.5)       # Parameters
    hover(700, 899)
    shot("screenshot-module-settings")


def sc_measurements():
    """A copy of the project whose CY5 pipeline ends with two measure steps
    and an Exclude Image that leaves the image out - the demo project
    itself stays as it is (its step counts show in other shots)."""
    project = json.loads(PROJECT.read_text())
    steps = project["pipelines"][1]["steps"]
    extra = [{"type": "MEASURE_OBJECT_SHAPE", "id": "shape_01", "objects": {"GLOBAL": 2}},
             {"type": "MEASURE_IMAGE_INTENSITY", "id": "intensity_01", "channel": 1},
             {"type": "EXCLUDE_IMAGE", "excludeWhen": "ANY_RULE",
              "rules": [{"measurement": "intensity_01/mean", "comparison": "ABOVE", "value": 250.0}]}]
    steps += [{"id": len(steps) + i + 1, "enabled": True, "command": c} for i, c in enumerate(extra)]
    measure_project = DATA / "ev_plate_measure.evaproj"
    measure_project.write_text(json.dumps(project, indent=2))
    start_app("--project", str(measure_project))
    open_image()
    click(*MODE_PIPELINES, wait=1.5)
    click(*PICK_CY5, wait=1)
    preview()
    click(1175, 192, wait=1)       # fold Image,
    click(1180, 72, wait=1)        # Classes
    click(1175, 549, wait=1.5)     # and Objects: room for the Measurements panel
    away()
    shot("screenshot-measurements-panel")


def sc_results_list():
    results("list")
    click(600, 227, wait=1)
    away()
    shot("screenshot-results-list")
    click(150, 711)                # A row per
    click(58, 646, wait=3)         # Images
    click(38, 363, wait=1.5)       # untick Background (no objects: NaN rows)
    click(150, 763)                # Aggregate
    click(43, 762)                 # + Sum
    key("Escape")
    scroll(150, 410, -3)           # the class list down to tetraspeck@bead
    click(38, 443, wait=2)         # untick it
    away()
    shot("screenshot-results-table-view-group-by-image")
    click(266, 794, wait=3)        # Transpose
    away()
    shot("screenshot-results-side-by-side")


def sc_results_plate():
    results("plate")
    click(787, 545, wait=2)        # well C4
    away()
    shot("screenshot-results-matrix-plate-view")
    click(*CARD_BUTTON, wait=0)    # Open well ›
    sleep(3)
    # The vanished button's tooltip stays (app quirk): hover the button now
    # there and leave it, that clears it.
    hover(*CARD_BUTTON, wait=1.2)
    hover(900, 760, wait=1)
    click(516, 470, wait=1.5)      # its first image
    click(1277, 600, wait=1.5)     # the card's empty part - drops a stale tooltip
    away()
    shot("screenshot-matrix-well-view")
    click(*CARD_BUTTON, wait=0)    # Open image ›
    sleep(3)
    hover(*CARD_BUTTON, wait=1.2)
    hover(900, 760, wait=1)
    click(150, 552)                # Square size
    click(52, 671, wait=3)         # 128 px
    click(894, 410, wait=1.5)
    hover(900, 600, wait=0.2)
    away()
    shot("screenshot-results-heatmap")


def sc_results_charts():
    results("charts")
    shot("screenshot-results-histogram")
    click(222, 113, wait=4)        # Boxplot
    away()
    shot("screenshot-results-boxplot")
    click(83, 173, wait=4)         # Scatter
    click(150, 323)                # Y
    click(66, 470, wait=4)         # Circularity
    away()
    shot("screenshot-results-scatter")


def sc_results_split():
    results("list")
    click(*RESULTS_SPLIT, wait=5)
    click(300, 557, wait=4)        # a row whose object sits mid-image
    away()
    shot("screenshot-results-split-list")
    click(*RESULTS_VIEW["plate"], wait=5)
    click(*RESULTS_SPLIT, wait=5)  # every view keeps its own Full / Split
    click(475, 375, wait=4)        # well C5
    away()
    shot("screenshot-results-split-plate")
    click(*RESULTS_FULL, wait=2)   # "split" is saved with the view: leave it off


def sc_results_on_image():
    results("list")
    click(600, 227, wait=1)        # a row: its "Show on image ↗" appears at the end
    click(1368, 229, wait=5)       # Show on image ↗
    away()
    shot("screenshot-results-on-image")


def sc_results_views():
    results("plate")
    click(551, 20, wait=1.5)       # + : NEW VIEW
    click(620, 253, wait=3)        # A copy of the view shown (below List … Trees)
    sh("xdotool", "mousemove", "579", "20", "click", "--repeat", "2", "--delay", "80", "1")
    sleep(1)                       # double-click: rename it
    key("ctrl+a")
    type_text("Wells by count")
    key("Return", wait=1.5)
    click(706, 20, wait=1.5)       # + again, now after the renamed view
    hover(820, 300)
    shot("screenshot-results-views")


def sc_results_delete():
    open_project()
    click(*MODE_RESULTS, wait=2)
    right_click(700, 149, wait=1.5)  # the analysis in the "Analyses" list
    shot("screenshot-results-analyses-menu")
    click(785, 260, wait=1.5)      # Delete from disk…
    hover(1000, 760, wait=0.5)
    shot("screenshot-results-delete-analysis")
    click(788, 570, wait=1)        # Cancel - the analysis stays


def sc_results_tracks():
    start_app("--project", str(TRACKS_PROJECT))
    click(372, 72, wait=3)         # read the folder: the viewer needs the image list
    click(200, 140, wait=4)
    click(*MODE_RESULTS, wait=2)
    click(595, 148, wait=5)        # the analysis "tracking"
    # The views follow the analysis' name, "tracking" is shorter: they shift.
    click(470, 20, wait=4)         # Tracks
    # The track numbers differ from run to run: sort by speed, take the fastest.
    click(625, 125, wait=2)        # the head of VCL
    click(150, 156, wait=4)        # the first row - a fast, straight mover
    away()
    shot("screenshot-results-tracks")
    click(1119, 828, wait=8)       # Show in image
    click(1307, 127, wait=1.5)     # Trail: Whole track
    click(1121, 828, wait=4)       # the last time point
    away()
    shot("screenshot-results-tracks-split")
    click(*RESULTS_FULL, wait=2)
    click(410, 20, wait=4)         # Charts
    click(213, 173, wait=5)        # Over time
    click(266, 446, wait=4)        # Individual tracks, faint
    away()
    shot("screenshot-results-over-time")


def neuron_results():
    """The neurons' analysis in Results (Trace Filaments, Filament Tree, Sholl)."""
    start_app("--project", str(NEURONS_PROJECT))
    click(*MODE_RESULTS, wait=2)
    click(595, 148, wait=5)        # the analysis "neurons"


def sc_image_ruler():
    start_app("--project", str(NEURONS_PROJECT))
    click(200, 140, wait=6)        # A01_01: four neurons
    click(*ANNOTATE)
    click(566, 74)                 # Ruler (L)
    drag([(552, 267), (440, 222)])  # from the soma of the top-left neuron to a tip
    hover(760, 790)
    shot("screenshot-image-ruler")


def sc_results_trees():
    neuron_results()
    click(513, 20, wait=2)         # + New view
    click(553, 216, wait=5)        # Trees
    click(80, 158, wait=4)         # the second neuron of the list
    hover(1300, 880)
    shot("screenshot-results-trees")


def sc_results_profile():
    neuron_results()
    click(*RESULTS_SPLIT, wait=8)  # List beside the image: select a skeleton
    click(210, 72, wait=2)         # Classes
    click(212, 106, wait=1.5)      # None (leaves Background ticked - it has no objects)
    click(173, 223, wait=2)        # map2@skeleton
    click(400, 600, wait=1.5)      # close the list
    click(100, 167, wait=5)        # a skeleton of A01_01
    click(410, 20, wait=5)         # Charts (the layout goes back to Full)
    click(150, 180, wait=4)        # Profile (2nd row of tiles): sholl_01 - the class's band, the selected curve
    hover(1300, 880)
    shot("screenshot-results-profile")


def sc_results_paths():
    start_app("--project", str(TRACKS_PROJECT))
    click(372, 72, wait=3)         # read the folder: the viewer needs the image list
    click(200, 140, wait=4)
    click(*MODE_RESULTS, wait=2)
    click(595, 148, wait=5)        # the analysis "tracking"
    click(513, 20, wait=2)         # + New view
    click(553, 188, wait=6)        # Paths
    hover(1300, 880)
    shot("screenshot-results-paths")


def sc_run():
    open_project()
    open_image()
    click(*RUN, wait=1.5)
    hover(1000, 760)
    shot("screenshot-start-analysis")
    click(1247, 134)
    type_text("replicate_2", wait=0.2)
    click(1381, 260, wait=0.4)     # Run - the demo plate takes ~2 s
    away()                         # else the eye under the pointer shows its "Hide" tip
    shot("screenshot-analysis-running", 0)
    wait_for_run_button()
    shot("screenshot-analysis-finished", 0.3)


def pixel_luma(x, y):
    out = subprocess.run(["sh", "-c", f"import -window root -crop 1x1+{x}+{y} -depth 8 txt:- | tail -1"],
                         env=env, capture_output=True, text=True).stdout
    try:
        r, g, b = (int(v) for v in out.split("(")[1].split(")")[0].split(",")[:3])
    except (IndexError, ValueError):
        return 255
    return (r * 299 + g * 587 + b * 114) // 1000


def wait_for_run_button(timeout=120):
    """Until the analysis is done: the black Run button is back in the top bar
    (while it runs, the bar shows the light progress pill there)."""
    end = time.time() + timeout
    while time.time() < end:
        if pixel_luma(RUN[0] - 25, RUN[1]) < 80:
            return
        sleep(0.3)
    print("  (the analysis didn't finish in time)")


def sc_about_system():
    """EVA › About › System: the GPU row (on the virtual display: no GPU, AI on the CPU)."""
    open_project()
    click(*EVA)
    click(60, 569, wait=2)         # About
    click(703, 176, wait=6)        # System - the GPU check takes a moment
    away()
    shot("screenshot-about-system")


# The Exports mode (Ctrl+4): the list left, the export's entries in the
# middle, the selected entry's settings right.
EXPORTS_NEW = (270, 74)
EXPORT_NAME = (510, 78)
EXPORT_RUN_MENU = (780, 78)


def sc_exports():
    open_project()
    key("ctrl+4", wait=2)
    click(*EXPORTS_NEW, wait=1.5)  # a data export: images.csv
    click(*EXPORT_NAME)
    key("ctrl+a")
    type_text("Spot counts")
    key("Return")
    click(877, 151)                # Outputs: A row per Objects
    click(877, 427)                # and Plate heatmap
    click(816, 508, wait=1)        # Run after analysis
    click(*EXPORTS_NEW, wait=1.5)
    click(*EXPORT_NAME)
    key("ctrl+a")
    type_text("Overlays for the paper")
    key("Return")
    click(506, 234, wait=1.5)      # Add: Drawn images (selected)
    click(884, 480)                # CLASSES: untick cy7@spot,
    click(884, 552)                # coloc@cy5_fitc
    click(884, 576, wait=1)        # and tetraspeck@bead - cy5 and fitc stay
    click(1100, 760)               # off the name field: no caret
    away()
    shot("screenshot-exports-drawn-images")
    click(160, 121, wait=1.5)      # the first export
    click(530, 178, wait=1.5)      # its data entry: Outputs
    away()
    shot("screenshot-exports-list")
    click(1054, 74, wait=1.5)      # Columns
    away()
    shot("screenshot-exports-columns")
    click(*EXPORT_RUN_MENU, wait=1.5)
    click(494, 184, wait=1)        # tick the older analysis too: "Run on 2 analyses"
    away()
    shot("screenshot-exports-run-on")


def sc_exports_this_view():
    results("list")
    click(*EXPORT, wait=2)         # Export… : Export this view
    hover(1000, 899)
    shot("screenshot-exports-this-view")


SCENES = {
    "images": sc_images, "image-panel": sc_image_panel, "image-ortho": sc_image_ortho, "image-rgb": sc_image_rgb, "go-to-image": sc_go_to_image, "file-dialog": sc_file_dialog, "workspace": sc_workspace, "pipeline": sc_pipeline,
    "pick-pipeline": sc_pick_pipeline, "add-step": sc_add_step,
    "add-step-trackers": sc_add_step_trackers, "step-menu": sc_step_menu,
    "eva-menu": sc_eva_menu, "colors": sc_colors, "palette": sc_palette, "tuning": sc_tuning,
    "compare": sc_compare, "switcher": sc_switcher, "classes": sc_classes, "annotate": sc_annotate,
    "objects": sc_objects, "measurements": sc_measurements, "settings": sc_settings, "dialogs": sc_dialogs, "deep-learning": sc_deep_learning, "modules": sc_modules,
    "results-list": sc_results_list, "results-plate": sc_results_plate, "results-charts": sc_results_charts,
    "results-split": sc_results_split, "results-on-image": sc_results_on_image,
    "results-views": sc_results_views, "results-delete": sc_results_delete,
    "results-tracks": sc_results_tracks, "results-paths": sc_results_paths,
    "results-trees": sc_results_trees, "results-profile": sc_results_profile,
    "image-ruler": sc_image_ruler,
    "run": sc_run,                 # writes a second analysis: after the results scenes
    "exports": sc_exports,         # Run ▾ lists both analyses: after "run"
    "exports-this-view": sc_exports_this_view, "about-system": sc_about_system,
    "series": sc_series,
    "start-page": sc_start_page,
}


def fresh_home():
    """No settings, no recent projects: the app remembers panels, the open
    pipeline list, colors and more per user - a scene mustn't inherit them."""
    shutil.rmtree(CACHE / "home", ignore_errors=True)
    (CACHE / "home").mkdir(parents=True)


def prepare_data():
    """The synthetic plate, its project and one analysis (job "dilution_series")."""
    here = Path(__file__).parent
    if not list(DATA.glob("*.ome.tif")):
        subprocess.run([sys.executable, str(here / "make_plate.py"), str(DATA)], check=True)
    subprocess.run([sys.executable, str(here / "make_project.py"), str(DATA)], check=True)
    shutil.rmtree(DATA / "results", ignore_errors=True)
    analyze(PROJECT, "dilution_series")
    # An older project (without Measure Track Motion) is made again.
    if (not list(TRACKS.glob("*.ome.tif")) or not TRACKS_PROJECT.exists()
            or "MEASURE_TRACK_MOTION" not in TRACKS_PROJECT.read_text()):
        subprocess.run([sys.executable, str(here / "make_tracks.py"), str(TRACKS)], check=True)
    shutil.rmtree(TRACKS / "results", ignore_errors=True)
    analyze(TRACKS_PROJECT, "tracking", "--images", str(TRACKS))
    if not NEURONS_PROJECT.exists():
        subprocess.run([sys.executable, str(here / "make_neurons.py"), str(NEURONS)], check=True)
    shutil.rmtree(NEURONS / "results", ignore_errors=True)
    analyze(NEURONS_PROJECT, "neurons")
    if not RGB_PROJECT.exists():
        subprocess.run([sys.executable, str(here / "make_rgb.py"), str(RGB)], check=True)
    if not SPOTS_PROJECT.exists() or '"training"' not in SPOTS_PROJECT.read_text():
        subprocess.run([sys.executable, str(here / "make_spots.py"), str(SPOTS)], check=True)
    shutil.rmtree(SPOTS / "models", ignore_errors=True)
    if not ZSTACK_PROJECT.exists():
        subprocess.run([sys.executable, str(here / "make_zstack.py"), str(ZSTACK)], check=True)


def analyze(project, job, *extra):
    r = subprocess.run(app_command() + ["cli", "analyze", "--project", str(project), *extra,
                                        "--job-name", job, "--threads", "4"],
                       env=env, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("cli analyze failed:\n" + r.stdout + r.stderr)


def stop_strays():
    """Closes EVAnalyzer windows left on the display by an aborted run - a
    second window on top of the first takes the clicks."""
    me = str(APP)
    for line in subprocess.run(["ps", "-eo", "pid=,args="], capture_output=True, text=True).stdout.splitlines():
        pid, _, args = line.strip().partition(" ")
        if me in args and "take.py" not in args and not args.startswith(("bash", "/bin/sh", "sh ")):
            try:
                os.kill(int(pid), 15)
            except (ProcessLookupError, PermissionError):
                pass
    time.sleep(1)


def main():
    global _target, _steps
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("scenes", nargs="*", help="scenes to run (default: all)")
    p.add_argument("--list", action="store_true", help="list the scenes")
    p.add_argument("--check", action="store_true", help="write to .cache/screenshots/check, not the docs")
    p.add_argument("--steps", action="store_true", help="also an image after each step, in .cache/screenshots/steps")
    a = p.parse_args()
    if a.list:
        print("\n".join(SCENES))
        return
    unknown = [s for s in a.scenes if s not in SCENES]
    if unknown:
        sys.exit(f"unknown scene(s): {', '.join(unknown)} - see --list")
    if not APP.exists():
        sys.exit(f"no EVAnalyzer at {APP} - set EVA_APP")
    _target = CACHE / "check" if a.check else OUT
    _steps = a.steps
    CACHE.mkdir(parents=True, exist_ok=True)
    fresh_home()
    ensure_display()
    stop_strays()
    prepare_data()
    try:
        for name in a.scenes or SCENES:
            print(name)
            stop_app()
            fresh_home()
            SCENES[name]()
    finally:
        stop_app()


if __name__ == "__main__":
    main()
