/* LOOM-8 FM-1 Field Guide — "I want to…" coach and screen anatomy.
   Each goal is a short walk-through: which control to touch (lit on the drawn FM-1), what the screen should
   roughly show, and why it works. Screens are simplified drawings, not screenshots. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (s) => (LOOM.fmtButtons ? LOOM.fmtButtons(esc(s)) : esc(s));

  const TAG = (t, eng, p, extra) => `T${t} ${eng} › P${p || 1} › S1${extra ? " " + extra : ""}`;
  const GRID = (on) => Array.from({ length: 16 }, (_, i) => (on.includes(i + 1) ? 1 : 0));
  const S = {
    start: { header: "HOME Arrange", lines: ["T1 P1 ▸", "T2 P1 ▸", "T3 P1 ▸"], tag: "S1 › song off", knobs: ["120.0", "swing", "0", "T1 P1"], help: "white: scenes  black: mutes" },
    track3: { header: "EDIT Engine", lines: ["knit", "PAD 1/11"], tag: TAG(3, "knit"), knobs: ["wave", "detune", "voices", "width"], help: "PRESETS: sound  SEL: list" },
    preset: { header: "EDIT Engine", lines: ["knit", "PAD 4/11"], tag: TAG(3, "knit"), knobs: ["wave", "detune", "voices", "width"], help: "PRESETS: next sound" },
    kitSteps: { header: "SEQ Steps", grid: GRID([]), tag: TAG(1, "kit"), knobs: ["P1", "16", "1/16", "grv 0"], help: "black: drum  white: step" },
    kick: { header: "SEQ Steps · kick", grid: GRID([1, 5, 9, 13]), tag: TAG(1, "kit"), knobs: ["P1", "16", "1/16", "grv 0"], help: "black: drum  white: step" },
    snare: { header: "SEQ Steps · snare", grid: GRID([5, 13]), gridColor: "#e6b432", tag: TAG(1, "kit"), knobs: ["P1", "16", "1/16", "grv 0"], help: "black: drum  white: step" },
    hat: { header: "SEQ Steps · hat", grid: GRID([3, 7, 11, 15]), gridColor: "#46aaa0", tag: TAG(1, "kit"), knobs: ["P1", "16", "1/16", "grv 0"], help: "black: drum  white: step" },
    beatPlay: { header: "SEQ Steps · kick", grid: GRID([1, 5, 9, 13]), playing: 4, tag: TAG(1, "kit"), knobs: ["P1", "16", "1/16", "grv 0"], help: "PLAY: stop" },
    tempo: { header: "HOME Arrange", lines: ["T1 P1 ▸", "T2 P1 ▸"], tag: "S1 › song off", knobs: ["96.0", "swing", "0", "T1 P1"], help: "hold HOME: tenths" },
    bass: { header: "SEQ Steps", grid: GRID([1, 4, 7, 11]), gridColor: "#c8643c", tag: TAG(2, "acid"), knobs: ["P1", "16", "1/16", "grv 0"], help: "hold SEQ: play a note" },
    bass2: { header: "SEQ Steps", grid: GRID([1, 4, 7, 11, 14]), gridColor: "#c8643c", tag: TAG(2, "acid"), knobs: ["P1", "16", "1/16", "grv 0"], help: "hold a step: edit it" },
    recSet: { header: "REC setup", lines: ["CLICK rec only", "COUNT 1 bar", "QUANT 100%", "MODE auto"], tag: "hold REC while stopped", knobs: ["click", "count", "quant", "mode"], help: "let go of REC: done" },
    recOn: { header: "● REC  Steps", grid: GRID([1, 4, 9]), playing: 9, gridColor: "#c8643c", tag: TAG(3, "knit"), knobs: ["P1", "16", "1/16", "grv 0"], help: "PLAY: stop  REC: overdub" },
    undo: { header: "undo", lines: ["undone: pattern T3 P1", "HOME+PLAY: redo"], tag: TAG(3, "knit"), knobs: ["", "", "", ""], help: "" },
    filter: { header: "ENV Filter", lines: ["lp24", "cutoff ▁▂▃▅▆ ▏"], tag: TAG(2, "knit"), knobs: ["cutoff", "reso", "env", "keytrk"], help: "SELECT: next page" },
    env: { header: "ENV Envelope", lines: ["A    D    S    R", " /\\____", "/    \\___\\"], tag: TAG(3, "knit"), knobs: ["attack", "decay", "sustain", "release"], help: "SELECT: filter, mod envs" },
    sends: { header: "FX Sends", lines: ["FX I  delay", "FX II lush S"], tag: TAG(3, "knit"), knobs: ["FX I", "FX II", "pan", "level"], help: "GLO: change the effects" },
    insert: { header: "FX Insert 1", lines: ["drive", "dirt group"], tag: TAG(2, "acid"), knobs: ["amount", "tone", "", "mix"], help: "PRESETS: next effect" },
    mutes: { header: "HOME Arrange", lines: ["T1 P1 ▸", "T2 P1 muted", "T3 P1 ▸"], tag: "S1 › song off", knobs: ["120.0", "swing", "0", "T1 P1"], help: "black: mute notes" },
    mixMute: { header: "GLO Mix", lines: ["▮▮▯▮▮▯▮▮  meters", "T2 muted"], tag: "mix", knobs: ["FX I", "FX II", "pan", "level"], help: "black: mute  hold: solo" },
    scene2: { header: "HOME Arrange", lines: ["T1 P1 ▸", "T2 P2 ▸", "T3 P1 ▸"], tag: "S2 › song off", right: "S2 120", knobs: ["120.0", "swing", "0", "T2 P2"], help: "white: scenes  black: mutes" },
    song: { header: "HOME Song", lines: ["1  S1  4 bars", "2  S2  4 bars", "3  S1  8 bars"], tag: "song: loop", knobs: ["slot 3", "S1", "8", "loop"], help: "white: add scene" },
    saved: { header: "✓ saved", lines: ["PROJ 1", "autosaves when stopped"], tag: "", knobs: ["", "", "", ""], help: "SAVE+white 1-3: slot" },
    projects: { header: "GLO list", lines: ["▸ PROJECTS ↵", "  PROJ 1  120  4 sc", "  NEW PROJECT ↵"], tag: "SELECT: row  SEL: do", knobs: ["", "", "", ""], help: "HOME: back" },
    cond: { header: "COND Engine", lines: ["C major", "chord: C"], tag: "COND › P1 › S1", knobs: ["key", "scale", "keys to", "snap"], help: "play a key: new chord" },
    condF: { header: "COND Engine", lines: ["C major", "chord: F"], tag: "COND › P1 › S1", knobs: ["key", "scale", "keys to", "snap"], help: "play a key: new chord" },
    p2: { header: "SEQ Steps", grid: GRID([]), gridColor: "#c8643c", tag: TAG(2, "acid", 2, ""), knobs: ["P2", "16", "1/16", "grv 0"], help: "hold SEQ: play a note" },
    condSel: { header: "SEL list", lines: ["▸ FOLLOWS CONDUCTOR", "    diatonic", "  MIDI OUT ..."], tag: TAG(2, "acid"), knobs: ["", "", "", ""], help: "ALGORITHM: change value" },
    trick: { header: "SEQ step 7", lines: ["ratchet  3", "—"], grid: GRID([1, 5, 7, 9, 13]), tag: TAG(1, "kit"), knobs: ["ratchet", "3", "trick 2", ""], help: "let go: done" },
    help: { header: "help: SEQ", lines: ["Steps: keys are the", "16 steps of a bar"], tag: "let go to close", knobs: ["", "", "", ""], help: "" },
  };

  /* step: do (what to touch), hl (controls lit), ctx (what keys mean), scr (screen), see (what you'll notice), why */
  const GOALS = [
    { id: "sound", cat: "First steps", lvl: "novice", title: "Hear a sound and pick one I like", basics: "b-wave", steps: [
      { do: "Switch the FM-1 on (in the live emulator, press Switch on). LOOM-8 opens your last project.", hl: [], ctx: "arrange", scr: S.start, see: "A page with its name at the top and a tag line near the bottom, like T1 kit › P1 › S1: track 1, a drum kit.", why: "A track is one instrument. You have eight of them." },
      { do: "Press EDIT, then turn ALGORITHM until the tag line says T3.", hl: ["edit", "algorithm"], ctx: "notes", scr: S.track3, see: "EDIT Engine at the top, and the tag line (just above the knob names) reads T3 and the track's engine, its kind of synth, like rayon.", why: "ALGORITHM always picks the track you're working on, on every page." },
      { do: "Play some keys.", hl: ["w5", "w7", "w9"], ctx: "notes", scr: S.track3, see: "You hear T3's sound. Hold three keys together for a chord.", why: "On the EDIT page the keys play the selected track. On Steps (SEQ) they write steps instead, so play from EDIT." },
      { do: "Turn PRESETS slowly, playing a key after each click.", hl: ["presets"], ctx: "notes", scr: S.preset, see: "A card like \"BASS 4/20 SLAP\": the kind of sound, where you are in that list, and the sound's name.", why: "A preset is a saved sound. PRESETS steps to the next one." },
      { do: "Stop on one you like. It stays on this track; nothing else to press.", hl: [], ctx: "notes", scr: S.preset, see: "The header may say \"unsaved\" for a moment.", why: "LOOM-8 saves by itself a few seconds after you stop playing." }] },

    { id: "beat", cat: "First steps", lvl: "novice", title: "Make a drum beat", basics: "b-rhythm", steps: [
      { do: "Turn ALGORITHM until the tag line says T1 kit.", hl: ["algorithm"], ctx: "notes", scr: S.kitSteps, see: "T1 kit on the tag line.", why: "T1 holds a drum kit in a new project." },
      { do: "Press SEQ.", hl: ["seq"], ctx: "drums", scr: S.kitSteps, see: "Sixteen boxes: one bar, split into 16 steps.", why: "On this page each white key is one step, and each black key picks a drum." },
      { do: "Press black key 1 (kick), then white keys 1, 5, 9 and 13.", hl: ["b1", "w1", "w5", "w9", "w13"], ctx: "drums", scr: S.kick, see: "Four boxes fill in, one on every beat.", why: "A kick on every beat is the \"four on the floor\" of house and techno." },
      { do: "Press black key 2 (snare), then white keys 5 and 13.", hl: ["b2", "w5", "w13"], ctx: "drums", scr: S.snare, see: "The grid now shows the snare's steps.", why: "Snare on beats 2 and 4 is the backbeat in most pop, rock and hip-hop." },
      { do: "Press black key 3 (closed hat), then white keys 3, 7, 11 and 15.", hl: ["b3", "w3", "w7", "w11", "w15"], ctx: "drums", scr: S.hat, see: "Hats between the beats.", why: "Offbeat hats make it move. The grid shows one drum at a time; the other drums are still there." },
      { do: "Press PLAY. Press it again to stop.", hl: ["play"], ctx: "drums", scr: S.beatPlay, see: "A bright box walks across the steps; PLAY glows.", why: "The pattern repeats until you stop it. Tap white keys while it plays to add or remove hits." }] },

    { id: "tempo", cat: "First steps", lvl: "novice", title: "Make it faster or slower", basics: "b-rhythm", steps: [
      { do: "Press HOME.", hl: ["home"], ctx: "arrange", scr: S.start, see: "Arrange, with the tempo above KNOB 1.", why: "Tempo belongs to the whole project, so it lives on the home page." },
      { do: "Turn KNOB 1.", hl: ["k1"], ctx: "arrange", scr: S.tempo, see: "The number changes: beats per minute (BPM).", why: "Roughly: 70–90 hip-hop, 120–128 house, 130–140 techno, 170+ drum & bass." },
      { do: "For fine steps, hold HOME while you turn KNOB 1.", hl: ["home", "k1"], ctx: "arrange", scr: S.tempo, see: "The tempo moves by tenths.", why: "HOME works like a shift key on the FM-1." }] },

    { id: "bass", cat: "Make music", lvl: "novice", title: "Add a bass line", basics: "b-keys", steps: [
      { do: "Turn ALGORITHM to T2 and press SEQ.", hl: ["algorithm", "seq"], ctx: "steps", scr: S.bass, see: "T2 on the tag line and the 16 step boxes.", why: "Each track has its own pattern, so the bass gets its own grid." },
      { do: "Hold SEQ and play a low key.", hl: ["seq", "w2"], ctx: "notes", scr: S.bass, see: "You hear the note.", why: "While SEQ is held, the keys play notes and LOOM-8 remembers the last one." },
      { do: "Let go of SEQ, then tap white keys 1, 4, 7 and 11.", hl: ["w1", "w4", "w7", "w11"], ctx: "steps", scr: S.bass, see: "Those steps fill in with that note.", why: "Tapping a step writes the remembered note into it." },
      { do: "Hold SEQ, play a different note, let go and tap white key 14.", hl: ["seq", "w14"], ctx: "steps", scr: S.bass2, see: "Step 14 has the new note.", why: "A bass line is just a few notes on a few steps, locked to the kick." },
      { do: "Press PLAY.", hl: ["play"], ctx: "steps", scr: S.bass2, see: "Drums and bass play together.", why: "All eight tracks play at once." }] },

    { id: "record", cat: "Make music", lvl: "novice", title: "Record what I play, live", basics: "b-rhythm", steps: [
      { do: "Pick the track with ALGORITHM (T3 for chords, say).", hl: ["algorithm"], ctx: "notes", scr: S.track3, see: "T3 on the tag line.", why: "Recording goes into the selected track's pattern." },
      { do: "While stopped, hold REC and turn KNOB 2 to \"1 bar\". Let go.", hl: ["rec", "k2"], ctx: "notes", scr: S.recSet, see: "The recording settings: CLICK, COUNT, QUANT, MODE.", why: "A one-bar count-in gives you time to get ready. QUANT pulls your timing onto the steps." },
      { do: "Hold REC and press PLAY.", hl: ["rec", "play"], ctx: "notes", scr: S.recOn, see: "A red dot in the header, a count-in, then the pattern runs.", why: "Every track starts from step 1, so you play along with the beat." },
      { do: "Play. Press PLAY to stop.", hl: ["play"], ctx: "notes", scr: S.recOn, see: "Your notes appear on the steps.", why: "On an empty pattern LOOM-8 grows the pattern as you play, so what you play sets its length." },
      { do: "Didn't like it? Hold HOME and press REC.", hl: ["home", "rec"], ctx: "notes", scr: S.undo, see: "An \"undone\" message.", why: "One level of undo. HOME + PLAY puts it back." }] },

    { id: "brightness", cat: "Shape the sound", lvl: "novice", title: "Make a sound brighter or darker", basics: "b-filter", steps: [
      { do: "Pick the track with ALGORITHM.", hl: ["algorithm"], ctx: "notes", scr: S.track3, see: "Its name on the tag line.", why: "Sound pages always change the selected track." },
      { do: "Press ENV and turn SELECT to the Filter page.", hl: ["env", "select"], ctx: "notes", scr: S.filter, see: "\"ENV Filter\" in the header; cutoff over KNOB 1.", why: "SELECT moves between the pages of a button." },
      { do: "Play and turn KNOB 1 (cutoff).", hl: ["k1"], ctx: "notes", scr: S.filter, see: "Left = darker and muffled, right = brighter.", why: "The filter removes high harmonics above the cutoff." },
      { do: "Turn KNOB 2 (resonance) up for a squelchy edge.", hl: ["k2"], ctx: "notes", scr: S.filter, see: "The value rises over KNOB 2.", why: "Resonance boosts the frequencies right at the cutoff." },
      { do: "Want the move to repeat every bar? Hold REC while it plays and turn KNOB 1.", hl: ["rec", "k1"], ctx: "notes", scr: S.filter, see: "A red mark on the cutoff bar: that's a lock, the knob move stored on the steps.", why: "Your knob motion is stored on the steps and plays back each time." }] },

    { id: "length", cat: "Shape the sound", lvl: "novice", title: "Make notes short and punchy, or long and soft", basics: "b-env", steps: [
      { do: "Pick the track, then press ENV.", hl: ["algorithm", "env"], ctx: "notes", scr: S.env, see: "\"ENV Envelope\" and attack, decay, sustain, release over the knobs.", why: "The envelope shapes each note's volume over time." },
      { do: "Short and punchy: KNOB 1 attack and KNOB 3 sustain all the way down, KNOB 2 decay low.", hl: ["k1", "k2", "k3"], ctx: "notes", scr: S.env, see: "The curve becomes a quick spike.", why: "Fast start, nothing held: a pluck." },
      { do: "Long and soft: turn KNOB 1 attack and KNOB 4 release up.", hl: ["k1", "k4"], ctx: "notes", scr: S.env, see: "A slow ramp up and a long tail.", why: "Slow start and slow fade: a pad." },
      { do: "Hold HOME and turn a knob to put it back to its starting value.", hl: ["home", "k1"], ctx: "notes", scr: S.env, see: "The value jumps back.", why: "A safe way to experiment." }] },

    { id: "space", cat: "Shape the sound", lvl: "novice", title: "Add echo or reverb", basics: "fx-words", steps: [
      { do: "Pick the track with ALGORITHM and press FX.", hl: ["algorithm", "fx"], ctx: "notes", scr: S.insert, see: "The track's first insert effect.", why: "FX holds this track's own effects and how much it sends to the shared ones." },
      { do: "Turn SELECT twice, to the Sends page.", hl: ["select"], ctx: "notes", scr: S.sends, see: "\"T3 sends to\": FX I (delay) and FX II (reverb), over KNOB 1 and KNOB 2.", why: "A new project has a delay (echo) on FX I and a reverb on FX II." },
      { do: "Play and turn KNOB 1 up for echo, KNOB 2 up for reverb.", hl: ["k1", "k2"], ctx: "notes", scr: S.sends, see: "The values rise; you hear the space.", why: "Every track can send a bit to the same echo and reverb, which glues the mix together." },
      { do: "To change the echo or reverb itself, press GLO and turn SELECT once for FX I (twice for FX II).", hl: ["glo", "select"], ctx: "mix", scr: S.mixMute, see: "The effect's three knobs and its return.", why: "Send effects are shared, so they're set on the global pages." }] },

    { id: "grit", cat: "Shape the sound", lvl: "core", title: "Add distortion or another effect to one track", basics: "fx-words", steps: [
      { do: "Pick the track, press FX.", hl: ["algorithm", "fx"], ctx: "notes", scr: S.insert, see: "Insert 1.", why: "Inserts change the whole track's sound." },
      { do: "Turn PRESETS to step through effects.", hl: ["presets"], ctx: "notes", scr: S.insert, see: "A card with the effect's name, like EFFECT DRIVE, and a curve of what it does.", why: "One list of 18 effects is used everywhere." },
      { do: "Shape it with KNOB 1 (for drive, the amount). KNOB 4, mix, starts at 100%; turn it down to blend in the dry sound.", hl: ["k1", "k4"], ctx: "notes", scr: S.insert, see: "The value rises over KNOB 1 and the curve bends more.", why: "Effects are level-matched, so you compare tone, not loudness." }] },

    { id: "mute", cat: "Perform", lvl: "novice", title: "Drop tracks out and bring them back while playing", basics: "b-rhythm", steps: [
      { do: "Press PLAY, then HOME.", hl: ["play", "home"], ctx: "arrange", scr: S.start, see: "Arrange, with a row per track.", why: "On this page the black keys are mutes." },
      { do: "Press black key 2 to mute T2's notes; press it again to bring them back.", hl: ["b2"], ctx: "arrange", scr: S.mutes, see: "The row shows it's muted.", why: "This mute is part of the scene and stops new notes." },
      { do: "Or press GLO and tap a black key: that mutes the sound itself, and holding one solos it.", hl: ["glo", "b2"], ctx: "mix", scr: S.mixMute, see: "The mixer, with that channel muted.", why: "The mixer mute silences the sound; notes keep running underneath." }] },

    { id: "scene", cat: "Arrange", lvl: "core", title: "Make a second part and switch between them", basics: "b-rhythm", steps: [
      { do: "Press HOME. Scene 1 is lit on white key 1.", hl: ["home", "w1"], ctx: "arrange", scr: S.start, see: "S1 in the header.", why: "A scene says which pattern each track plays." },
      { do: "Press white key 2.", hl: ["w2"], ctx: "arrange", scr: S.scene2, see: "NEW SCENE S2: a copy of scene 1.", why: "An empty scene key copies the playing scene, so you start from what you have." },
      { do: "Turn ALGORITHM to T2 and KNOB 4 to P2.", hl: ["algorithm", "k4"], ctx: "arrange", scr: S.scene2, see: "T2 now shows P2 in this scene.", why: "Scene 2 plays T2's second pattern; scene 1 still plays P1." },
      { do: "Press SEQ and write a new bass on P2, then go back to HOME.", hl: ["seq", "home"], ctx: "steps", scr: S.p2, see: "An empty grid for P2.", why: "Each track has eight patterns." },
      { do: "While playing, press white key 1 or 2 to switch.", hl: ["w1", "w2", "play"], ctx: "arrange", scr: S.scene2, see: "The key blinks until the next bar, then the scene changes.", why: "Switching waits for the bar line so it stays in time." }] },

    { id: "song", cat: "Arrange", lvl: "core", title: "Chain my parts into a song", basics: "b-rhythm", steps: [
      { do: "Press HOME and turn SELECT to the Song page.", hl: ["home", "select"], ctx: "arrange", scr: S.song, see: "A list of slots.", why: "A song is a list of scenes and how many bars each plays." },
      { do: "Press scene keys in order, e.g. white 1, 2, 1.", hl: ["w1", "w2"], ctx: "arrange", scr: S.song, see: "Each press adds a slot.", why: "The first slot plays 4 bars; new slots copy the previous length." },
      { do: "Turn KNOB 1 to a slot and KNOB 3 to set its bars.", hl: ["k1", "k3"], ctx: "arrange", scr: S.song, see: "The bars change on that row.", why: "Longer slots let a part breathe." },
      { do: "Press PLAY.", hl: ["play"], ctx: "arrange", scr: S.song, see: "It plays from the selected slot.", why: "SEL › PLAY SONG starts from the top." }] },

    { id: "tricks", cat: "Make music", lvl: "core", title: "Make a step roll or change each time", basics: "b-rhythm", steps: [
      { do: "On Steps (SEQ), hold the step's white key and press ARP.", hl: ["seq", "w7", "arp"], ctx: "steps", scr: S.trick, see: "Two trick slots over the knobs.", why: "Tricks are things a step does as it plays." },
      { do: "Turn KNOB 1 to ratchet and KNOB 2 to 3.", hl: ["k1", "k2"], ctx: "steps", scr: S.trick, see: "\"ratchet 3\".", why: "The step now fires three quick hits: a drum roll." },
      { do: "Other ideas: chance on KNOB 3 (hold a step), jump, cycle step.", hl: ["k3"], ctx: "steps", scr: S.trick, see: "The step's settings.", why: "See the Steps chapter's tricks lab to watch each one play out." }] },

    { id: "chords", cat: "Make music", lvl: "core", title: "Make the whole band follow a chord change", basics: "b-scale", steps: [
      { do: "Turn ALGORITHM to COND and press EDIT.", hl: ["algorithm", "edit"], ctx: "notes", scr: S.cond, see: "Key, scale, keys to, snap.", why: "COND holds the song's key and chords; other tracks can follow it." },
      { do: "While playing, press F, then G, then C.", hl: ["w1", "w2", "w5"], ctx: "notes", scr: S.condF, see: "The lit key is the chord now sounding.", why: "Following tracks move their notes with the chord." },
      { do: "Turn ALGORITHM to a track, press EDIT, then SEL. Turn SELECT down to FOLLOWS CONDUCTOR.", hl: ["algorithm", "edit", "sel", "select"], ctx: "notes", scr: S.condSel, see: "FOLLOWS CONDUCTOR diatonic, picked out in the list. It starts on diatonic; ALGORITHM changes it.", why: "Drum tracks never follow." }] },

    { id: "save", cat: "Keep my work", lvl: "novice", title: "Save my work", basics: null, steps: [
      { do: "Stop playback.", hl: ["play"], ctx: "notes", scr: S.start, see: "\"unsaved\" in the header while there are changes.", why: "LOOM-8 saves three seconds after you stop, when it's silent (saving would cut the sound)." },
      { do: "Or press SAVE to save now.", hl: ["save"], ctx: "notes", scr: S.saved, see: "\"saved\".", why: "Handy before switching off." },
      { do: "To use another slot, hold SAVE and press white key 1, 2 or 3.", hl: ["save", "w1", "w2", "w3"], ctx: "notes", scr: S.saved, see: "SAVED SLOT 2 (for white key 2).", why: "There are three project slots. The Backup page copies them to your computer." }] },

    { id: "new", cat: "Keep my work", lvl: "novice", title: "Start a new project", basics: null, steps: [
      { do: "Save first if you want to keep the current one in another slot (SAVE + white 2 or 3).", hl: ["save", "w2"], ctx: "notes", scr: S.saved, see: "\"saved\".", why: "A new project replaces what's in the current slot once it saves." },
      { do: "Press GLO, then SEL. PROJECTS is first in the list, so press SEL again.", hl: ["glo", "sel"], ctx: "mix", scr: S.projects, see: "PROJ 1–3 with tempo and scenes, and NEW PROJECT.", why: "SEL opens the list of settings and actions for the page." },
      { do: "Turn SELECT down to NEW PROJECT and press SEL, then SEL again to say yes.", hl: ["select", "sel"], ctx: "mix", scr: S.projects, see: "NEW PROJECT at the top: a fresh project, ready to fill.", why: "In questions, SEL means yes and HOME means no." }] },

    { id: "stuck", cat: "Keep my work", lvl: "novice", title: "I'm lost: what does this button do?", basics: null, steps: [
      { do: "Hold any button except HOME for a second.", hl: ["seq"], ctx: "notes", scr: S.help, see: "A help card for that button.", why: "Built-in help, on the device." },
      { do: "Read the two bottom lines of the screen.", hl: [], ctx: "notes", scr: S.start, see: "What the keys and buttons do on this page.", why: "They always describe the current page." },
      { do: "Check the tag line.", hl: [], ctx: "notes", scr: S.track3, see: "Which track, pattern and scene you're on, and page dots.", why: "Most surprises are being on a different track or page than you think." }] },
  ];
  LOOM.GOALS = GOALS;

  const BASIC_NAMES = { "b-wave": "what sound is", "b-keys": "notes and the keyboard", "b-scale": "scales and chords", "b-rhythm": "beats, bars and steps", "b-filter": "filters", "b-env": "envelopes", "fx-words": "what effects do" };

  function initCoach() {
    const host = $("#coach"); if (!host) return;
    host.innerHTML = `<div class="coach-pick"><input type="search" id="coach-filter" placeholder="What do you want to do? (e.g. drums, record, save)" aria-label="Filter goals"><div id="coach-list"></div></div>
      <div class="coach-run" id="coach-run" hidden>
        <div class="coach-top"><button class="btn" id="coach-back">◀ All goals</button><div class="coach-title" id="coach-title"></div><div class="coach-prog" id="coach-prog"></div></div>
        <div class="panel-layout"><div class="panel-svg" id="coach-panel"></div>
        <div class="coach-card" id="coach-card"></div></div></div>`;
    const done = new Set(JSON.parse(localStorage.getItem("loom8-goals") || "[]"));
    let panel = null, g = null, i = 0;
    function list() {
      const q = ($("#coach-filter").value || "").toLowerCase();
      const cats = [...new Set(GOALS.map((x) => x.cat))];
      $("#coach-list").innerHTML = cats.map((c) => {
        const items = GOALS.filter((x) => x.cat === c && (!q || (x.title + " " + x.steps.map((s) => s.do).join(" ")).toLowerCase().includes(q)));
        if (!items.length) return "";
        return `<h4>${esc(c)}</h4><div class="coach-goals">${items.map((x) => `<button class="coach-goal${done.has(x.id) ? " done" : ""}" data-g="${x.id}"><span class="badge ${x.lvl}">${x.lvl === "novice" ? "Beginner" : "Core"}</span><b>${esc(x.title)}</b><span class="small muted">${x.steps.length} steps${done.has(x.id) ? " · done ✓" : ""}</span></button>`).join("")}</div>`;
      }).join("") || `<p class="muted">No goal matches. Try the <a href="#howto-sec">How do I… list</a>, which has 56 more.</p>`;
      $("#coach-list").querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => open(b.dataset.g)));
    }
    function open(id, n) {
      g = GOALS.find((x) => x.id === id); if (!g) return;
      i = n || 0;
      $(".coach-pick", host).hidden = true; $("#coach-run").hidden = false;
      if (!panel) panel = LOOM.Panel($("#coach-panel"), { interactive: false });
      render();
      $("#coach-run").scrollIntoView({ block: "start", behavior: "smooth" });
    }
    function render() {
      const st = g.steps[i];
      const shot = `assets/screens/${g.id}-${i + 1}.png`;
      $("#coach-title").textContent = g.title;
      $("#coach-prog").innerHTML = g.steps.map((_, n) => `<button class="${n === i ? "on" : n < i ? "done" : ""}" data-n="${n}" aria-label="Step ${n + 1}">${n + 1}</button>`).join("");
      $("#coach-prog").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { i = +b.dataset.n; render(); }));
      const last = i === g.steps.length - 1;
      $("#coach-card").innerHTML = `<div class="kicker">Step ${i + 1} of ${g.steps.length}</div>
        <div class="coach-do"><span class="coach-lbl">Do this</span><p>${fmt(st.do)}</p></div>
        <div class="coach-see"><span class="coach-lbl">You should see</span><p>${fmt(st.see)}</p>
          <figure class="real-shot"><img src="${shot}" width="240" height="240" alt="The real LOOM-8 screen after step ${i + 1}" loading="lazy"><figcaption>The real screen after this step</figcaption></figure></div>
        <div class="coach-why"><span class="coach-lbl">Why it works</span><p>${fmt(st.why)}</p></div>
        ${g.basics && i === 0 ? `<p class="small">New to this? Read <a href="#${g.basics}">${BASIC_NAMES[g.basics]}</a> first (2 minutes, with sound).</p>` : ""}
        <div class="tour-controls"><button class="btn" id="coach-prev"${i === 0 ? " disabled" : ""}>◀ Back</button>
        <button class="btn primary" id="coach-next">${last ? "Done ✓" : "Next ▶"}</button></div>
        <p class="small muted">The lit controls are the ones to touch. The screens are real: LOOM-8 0.34 running in its emulator, after each step. ${LOOM.emuOpen ? `<button class="btn small-btn" data-emu-open>Do it on the live FM-1 ▶</button>` : ""}</p>`;
      $("#coach-prev").onclick = () => { if (i > 0) { i--; render(); } };
      $("#coach-next").onclick = () => {
        if (!last) { i++; render(); return; }
        done.add(g.id); localStorage.setItem("loom8-goals", JSON.stringify([...done])); if (LOOM.learnRefresh) LOOM.learnRefresh();
        const nextG = GOALS[(GOALS.indexOf(g) + 1) % GOALS.length];
        $("#coach-card").innerHTML = `<div class="kicker">Done</div><h3>Nice: ${esc(g.title.toLowerCase())}.</h3>
          <p>Up next, if you like: <b>${esc(nextG.title)}</b>.</p><div class="tour-controls"><button class="btn" id="coach-again">Do it again</button><button class="btn primary" id="coach-nextg">Next goal ▶</button><button class="btn" id="coach-all">All goals</button></div>`;
        $("#coach-again").onclick = () => open(g.id);
        $("#coach-nextg").onclick = () => open(nextG.id);
        $("#coach-all").onclick = back;
      };
      panel.setContext(st.ctx || "notes");
      panel.highlight(st.hl);
      panel.setScreen({ img: shot });
      if (LOOM.emuGuide) LOOM.emuGuide({ goal: g, step: st, n: i, shot });
    }
    function back() { $("#coach-run").hidden = true; $(".coach-pick", host).hidden = false; list(); if (LOOM.emuGuide) LOOM.emuGuide(null); }
    $("#coach-back").addEventListener("click", back);
    $("#coach-filter").addEventListener("input", list);
    list();
    LOOM.openGoal = (id) => { location.hash = "#coach-sec"; setTimeout(() => open(id), 50); };
    document.addEventListener("click", (e) => { const a = e.target.closest("[data-goal]"); if (a) { e.preventDefault(); LOOM.openGoal(a.dataset.goal); } });
  }

  /* ---------- screen anatomy: click a part of the screen ---------- */
  const PARTS = [
    { k: "header", x: 10, y: 8, w: 380, h: 30, name: "Header", txt: "The page you're on (\"SEQ Steps\"), the scene playing (S1) and the tempo. A red dot means recording; \"unsaved\" means changes that haven't been saved yet." },
    { k: "middle", x: 10, y: 44, w: 380, h: 112, name: "Middle", txt: "The page itself: the 16 steps on SEQ, the envelope curve on ENV, meters on the mixer. On Steps, the bright box is the step playing now." },
    { k: "tag", x: 10, y: 162, w: 380, h: 22, name: "Tag line", txt: "Where you are: track (T2), its sound type (acid), pattern (P1) and scene (S1). The dots on the right show which page of this button you're on; turn SELECT to move." },
    { k: "knobs", x: 10, y: 190, w: 380, h: 36, name: "Knob strip", txt: "The four knob names and values, left to right = KNOB 1 to KNOB 4. They change on every page. A red value is a lock: a step overrides that knob." },
    { k: "help", x: 10, y: 232, w: 380, h: 30, name: "Help lines", txt: "What the keys and buttons do on this page, right now. When unsure, read these first, or hold any button for a help card." },
  ];
  function initAnatomy() {
    const host = $("#screen-anatomy"); if (!host) return;
    const cells = Array.from({ length: 16 }, (_, i) => `<rect x="${22 + (i % 8) * 46}" y="${54 + Math.floor(i / 8) * 50}" width="38" height="42" rx="4" fill="${[0, 3, 6, 10, 13].includes(i) ? "#c8643c" : "#2a221c"}" ${i === 6 ? 'stroke="#f1e6d2" stroke-width="2"' : ""}/>`).join("");
    host.innerHTML = `<div class="grid2"><svg viewBox="0 0 400 270" role="img" aria-label="Diagram of the LOOM-8 screen" class="anat">
      <rect x="0" y="0" width="400" height="270" rx="10" fill="#0f0c0a" stroke="#3a322b"/>
      <text x="20" y="29" fill="#e6b432" font-family="ui-monospace,monospace" font-size="15">SEQ Steps</text><text x="300" y="29" fill="#e9dcc5" font-family="ui-monospace,monospace" font-size="13">S1 120 ▮</text>
      ${cells}
      <text x="20" y="179" fill="#cdbfa8" font-family="ui-monospace,monospace" font-size="12">T2 acid › P1 › S1</text><text x="330" y="179" fill="#cdbfa8" font-size="12">● ○ ○</text>
      ${["P1", "16", "1/16", "grv 0"].map((t, i) => `<text x="${22 + i * 96}" y="212" fill="#c8643c" font-family="ui-monospace,monospace" font-size="13">${t}</text>`).join("")}
      <text x="20" y="246" fill="#9a8c78" font-family="ui-monospace,monospace" font-size="11">keys: steps   hold SEQ: play notes</text>
      <text x="20" y="260" fill="#9a8c78" font-family="ui-monospace,monospace" font-size="11">hold a step: edit it</text>
      ${PARTS.map((p) => `<rect class="anat-hit" data-k="${p.k}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="5" tabindex="0" role="button" aria-label="${p.name}"/>`).join("")}
      </svg><div class="explain" id="anat-explain"><b>Click any part of the screen</b> to see what it tells you.</div></div>`;
    const pick = (k) => {
      const p = PARTS.find((x) => x.k === k);
      host.querySelectorAll(".anat-hit").forEach((r) => r.classList.toggle("on", r.dataset.k === k));
      $("#anat-explain").innerHTML = `<b>${p.name}.</b> ${esc(p.txt)}`;
    };
    host.querySelectorAll(".anat-hit").forEach((r) => {
      r.addEventListener("click", () => pick(r.dataset.k));
      r.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(r.dataset.k); } });
    });
  }

  LOOM.initCoach = function () { initCoach(); initAnatomy(); };
})();
