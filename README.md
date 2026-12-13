# LOOM-8 for the M-VAVE FM-1: an interactive guide

An unofficial, visual manual and tutorial for **[LOOM-8](https://github.com/charlesvestal/fm1-loom)**, Charles Vestal's
eight-track groovebox firmware for the M-VAVE FM-1 mini keyboard. It goes from first boot to DSP internals, with
three reading depths (Beginner, Core, Everything).

**Read it here: https://atomoutput.github.io/loom8-fm1-guide/**

Written for LOOM-8 **v0.34** (12 December 2026).

## What's inside

- **Sound and music from zero**: for someone who has never made music. What sound, pitch, notes, scales, chords,
  beats and bars are, and what oscillators, filters, envelopes, LFOs and effects do, each with something to hear and play.
- **"I want to…" coach**: 17 goals (make a beat, record, add reverb, save…) walked through step by step. The controls
  to touch light up on a drawn FM-1, the little screen shows roughly what you should see, and each step says why.
- **Plain-words notes** at the top of every chapter for beginners, linked to the matching goals.
- **Clickable FM-1 panel**: every knob, button and key, with what it does on each page (Notes, Steps, Drums, Arrange, Throws, Mix, Weave).
- **Guided first-beat tour** that lights up the controls step by step.
- **27 chapters**: basics, goal coach, install, panel, quick start, core concepts, steps and tricks, recording, players, conductor, weave,
  all 14 engines, drum kits, envelopes/filters/LFOs, effects, arrange and song, throws, MOD lanes, mixing and the master
  chain, MIDI/Bluetooth/USB audio, saving and files, recipes, internals, version history, troubleshooting, reference.
- **Interactive labs**: trick simulator, groove and swing player, conductor (follow modes), weave, MOD lane drawer,
  master DJ filter, sample-bank budget, clickable signal flow, project hierarchy, throw map.
- **Sound labs (Web Audio)**: a two-operator FM model with live waveform and spectrum, and a unison/supersaw model.
- **Search** across chapters, controls and a 56-entry "How do I…" list, plus a glossary.

The labs are small teaching models written for this site. They follow LOOM-8's documented behaviour but are not its DSP code.

## Running locally

It's a static site with no build step:

```
python3 -m http.server
```

then open http://localhost:8000/. Sound labs need a browser with Web Audio (any current desktop or mobile browser).

## Layout

```
index.html            all chapters
assets/css/style.css  the theme
assets/js/data.js     facts: controls, engines, effects, tricks, grooves, CCs, versions, how-to, glossary
assets/js/panel.js    the SVG FM-1 panel
assets/js/guide.js    tables, engine browser, panel explorer, tour
assets/js/labs.js     interactive labs
assets/js/audio.js    Web Audio labs
assets/js/basics.js   "from zero" sound labs (waves, keys, scales, rhythm, filter, envelope, LFO)
assets/js/coach.js    "I want to…" goal coach and the screen map
assets/js/app.js      routing, search, depth selector
```

## Sources

- LOOM-8 source and manual: https://github.com/charlesvestal/fm1-loom (manual in `docs/MANUAL.md`)
- LOOM-8 site (installer, emulator, samples, presets, backup, export): https://charlesvestal.github.io/fm1-loom/
- Release notes: https://github.com/charlesvestal/fm1-loom/releases
- Video: https://www.youtube.com/watch?v=d84QXnfulRE
- Hardware layer: https://github.com/charlesvestal/fm1-base and https://github.com/hugelton/felucca-bsp

Things this guide could not confirm are marked **unverified** on the page (for example the master filter knob's exact
curve, and conductor behaviour on non-seven-note scales).

## Credits and licensing

LOOM-8 is by Charles Vestal, built on Felucca / felucca-bsp by Leo Kuroshita (Hügelton Instruments), with code from
Mutable Instruments Braids (Émilie Gillet), Open303 (Robin Schmidt), 9W9, ER-99, MACHINEDRUM, Sophie and others listed
on the guide's Sources page. LOOM-8 is GPL-3.0 as a whole (MPL-2.0 for most files and for its manual).

This guide's text, drawings and code are original and released under the MIT licence (see `LICENSE`). No text or images
from the LOOM-8 manual are copied; facts are summarised in our own words with links to the source.

Not affiliated with M-VAVE, teenage engineering or the LOOM-8 author. Corrections welcome as issues.
