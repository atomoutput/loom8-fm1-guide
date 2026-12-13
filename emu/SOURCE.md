# The Live FM-1 in this folder

This folder is the browser emulator of **LOOM-8 0.34** by Charles Vestal, copied unchanged from the LOOM-8 site
(its `gh-pages` branch, commit `a24b784`, "Site for LOOM-8 0.34 (from fd3b7854)"). It runs the real LOOM-8 firmware,
compiled for the web, so the guide can show it beside its lessons. The folder `../words/` (the screen reader's words)
comes from the same place.

- Source code: <https://github.com/charlesvestal/fm1-loom> (this build: commit `fd3b7854`), with fm1-base and
  felucca-bsp in its `base/` submodule. Building it: `./build.sh --web` (see `BUILDING.md` there).
- Licence: as a whole the emulator is under the **GNU General Public License, version 3 only** (`COPYING` here),
  because the acid engine and the 909 kit models are GPL-3.0-only; most of its files are under the Mozilla Public
  License 2.0 (`LICENSE-MPL-2.0` here). See LOOM-8's `LICENSING.md` for every part and its origin.
- The screen reader's built-in voice (`reader/espeak/`) is eSpeak NG, under its own licence (`reader/espeak/LICENSE`).

The rest of this repository (the guide itself) is under the MIT licence in `../LICENSE`; that licence does not cover
this folder or `../words/`.
