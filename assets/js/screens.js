/* LOOM-8 guide: the screen explainer (point at any part of a real screen) and the combo finder.
   The screens are LOOM-8 0.34 running in its emulator; every part's place is in the screen's own 240 x 240 pixels. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const NAME = (id) => ({ k1: "KNOB 1", k2: "KNOB 2", k3: "KNOB 3", k4: "KNOB 4", select: "SELECT", algorithm: "ALGORITHM", presets: "PRESETS",
    master: "MASTER", octdown: "OCT−", octup: "OCT+" })[id] || (/^w\d+$/.test(id) ? "white key " + id.slice(1) : /^b\d+$/.test(id) ? "black key " + id.slice(1) : id.toUpperCase());

  /* ---------- the parts every page shares (header, tag line, knob strip, the two hint lines) ---------- */
  const KX = [[6, 64], [64, 122], [122, 180], [180, 236]];
  function common(o) {
    const P = [];
    if (o.track) {
      P.push({ id: "trk", r: [8, 3, 26, 18], name: "Track pill", what: "The track you're working on, in its own color (T1 pink, T2 teal, T3 yellow…). A small meter just left of it moves while the track plays.", how: "Turn ALGORITHM to choose another track.", hl: ["algorithm"], rel: ["tag"] });
      P.push({ id: "page", r: [34, 3, 92, 18], name: "Page button and name", what: "Which button's pages you're on (" + o.btn + ") and the page's name.", how: "Press " + o.btn + " to come back here; turn SELECT for the button's other pages.", hl: [o.btn.toLowerCase(), "select"], rel: ["dots"] });
    } else {
      P.push({ id: "page", r: [3, 3, 120, 18], name: "Page button and name", what: "Which button's pages you're on (" + o.btn + ") and the page's name. These pages are for the whole project, not one track, so no track pill.", how: "Press " + o.btn + " to come back here; turn SELECT for its other pages.", hl: [o.btn.toLowerCase(), "select"], rel: ["dots"] });
    }
    if (o.unsaved) P.push({ id: "unsaved", r: [126, 3, 46, 18], name: "unsaved", what: "The project has changes that aren't saved yet. LOOM-8 also saves by itself a few seconds after you stop.", how: "Tap SAVE to save now.", hl: ["save"] });
    P.push({ id: "scene", r: [172, 3, 24, 18], name: "Scene playing", what: "The scene that's playing (S1 to S32). A scene picks each track's pattern and the mutes.", how: "Press HOME, then a white key, to switch scenes.", hl: ["home"], rel: ["tag"] });
    P.push({ id: "tempo", r: [197, 3, 41, 18], name: "Tempo", what: "Beats per minute. A red dot appears here while you record, and messages cover the whole header for a moment.", how: "Hold HOME and turn SELECT, on any page. On Arrange, KNOB 1.", hl: ["home", "select"] });
    if (o.tag !== false) {
      P.push({ id: "tag", r: [40, 144, 166, 14], name: "Tag line", what: o.tagWhat || "Where you are: track and engine › pattern › scene. With a step held it adds the step's number.", how: "ALGORITHM changes the track; KNOB 1 on Steps changes the pattern.", hl: ["algorithm"], rel: ["trk", "scene"] });
      P.push({ id: "dots", r: [206, 144, 32, 14], name: "Page dots", what: "One dot per page of this button; the bright one is where you are.", how: "Turn SELECT to move between them.", hl: ["select"], rel: ["page"] });
    }
    (o.knobs || []).forEach((k, i) => {
      if (!k) return;
      P.push({ id: "k" + (i + 1), r: [KX[i][0], 160, KX[i][1] - KX[i][0], 46], name: "KNOB " + (i + 1) + ": " + k[0], what: k[1], how: k[2] || "Turn KNOB " + (i + 1) + ". The bar under the value shows where it is, in the track's color.", hl: ["k" + (i + 1)] });
    });
    if (o.enc) P.push({ id: "enc", r: [0, 208, 240, 16], name: "Hint line 1", what: o.enc, how: "These two lines always tell you what the controls do on this page, so read them when you're unsure.", hl: o.encHl || [] , rel: ["foot"] });
    if (o.foot) P.push({ id: "foot", r: [0, 224, 240, 16], name: "Hint line 2", what: o.foot, how: "They change as you hold buttons or steps, so they also show what a combo will do.", hl: o.footHl || [], rel: ["enc"] });
    return P;
  }
  /* a cell on the Steps page: column 1-8, row 1-2 */
  const cell = (n) => { const c = (n - 1) % 8, r = n > 8 ? 1 : 0; return [4 + c * 29, 44 + r * 52, 28, 46]; };

  const STEP_KNOBS = [["PATTERN", "Which of the track's 8 patterns plays. While it plays, the new one comes in at the next bar line."],
    ["LENGTH", "How many steps the pattern has, up to 256 (16 bars)."],
    ["SCALE", "How long one step lasts: 1, 2, 3, 4, 5, 6, 8 or 16 sixteenths. 4 makes one step a beat."],
    ["GROOVE", "How much of the project's groove (swing or another feel) this track gets."]];

  const SCREENS = [
    { id: "steps", img: "x-steps", title: "Steps (a synth track)", ctx: "steps", lead: "The page where you write a track's patterns. Press SEQ to get here. This is T3 playing a few notes, a chord and some tricks.",
      parts: [
        { id: "writes", r: [2, 24, 110, 16], name: "What a key press writes", what: "The engine (rayon) and the remembered note (F4). Tapping a white key puts this note on that step.", how: "Hold SEQ and play notes to change it; hold several for a chord.", hl: ["seq"], rel: ["c1", "c9"] },
        { id: "bars", r: [168, 24, 70, 16], name: "Bars", what: "Up to 4 bars of the pattern; the lit square is the bar shown on the 16 cells. Longer patterns have more.", how: "OCT− and OCT+ show the bar before or after.", hl: ["octdown", "octup"], rel: ["k2"] },
        { id: "c1", r: cell(1), name: "A chord on step 1", what: "Step 1 holds a chord: its name (F) over its lowest note (F3). A cell shows up to two note names, or a chord's name.", how: "Hold SEQ, hold the chord's keys, let go, then tap the step.", hl: ["seq", "w1"], rel: ["len", "writes"] },
        { id: "len", r: [4, 86, 116, 6], name: "Length line", what: "The line under cells 1 to 4 shows how far step 1's note lasts. An arrow at a bar's edge means it carries on into the next bar.", how: "Hold step 1 and tap a later white key (here 4).", hl: ["w1", "w4"], rel: ["c1"] },
        { id: "c7", r: cell(7), name: "A trick letter", what: "M at the bottom right means step 7 has the ratchet trick. Each trick has a letter: P pulse, H hold, M ratchet, V velocity, ^ ramp up, v ramp down, ? random, ~ glide, B bend, T tonality, J jump, L cycle lock, C cycle trick, S cycle step, F flam.", how: "Hold the step and press ARP; KNOB 1 picks the trick, KNOB 2 its value.", hl: ["w7", "arp"], rel: [] },
        { id: "c9", r: cell(9), name: "A chance mark", what: "The small % at the bottom left means step 9 plays only some of the time. An F means it plays only in a fill, L only on the last pass, and a crossed F never in a fill.", how: "Hold the step and turn KNOB 3.", hl: ["w9", "k3"] },
        { id: "lock", r: [80, 96, 12, 9], name: "Lock dot", what: "The red dot means step 11 changes a knob as it plays (a parameter lock). Red on LOOM-8 means recording or locks.", how: "Hold the step, press EDIT, ENV, FX or LFO, and turn a knob. To clear it, hold SEL and turn that knob.", hl: ["w11", "edit"], rel: ["c11"] },
        { id: "c11", r: [62, 105, 28, 37], name: "The step playing", what: "The bright cell is the step playing right now. Dim cells in the track's color have notes; dark ones are empty.", how: "PLAY starts and stops.", hl: ["play"], rel: ["lock"] },
        { id: "c5", r: cell(5), name: "An empty step", what: "Nothing on it. The number is the step: white keys 1 to 16 are these 16 cells, left to right, top row then bottom row.", how: "Tap white key 5 to put the remembered note here; tap again to clear it.", hl: ["w5"], rel: ["writes"] },
      ].concat(common({ track: true, btn: "SEQ", unsaved: true, knobs: STEP_KNOBS, enc: "SELECT page: a second page (Feel) has quantize, gate, groove and shape. WHITE steps: the white keys write and clear steps.", encHl: ["select"], foot: "SEQ hold to choose notes: while SEQ is held, the keys play the track and set what a tap writes.", footHl: ["seq"] })) },

    { id: "drum", img: "x-drum", title: "Steps (a drum track)", ctx: "drums", lead: "On a kit, the black keys choose which drum sound the white keys write. Here the snare is chosen.",
      parts: [
        { id: "writes", r: [2, 24, 90, 16], name: "Sound shown", what: "kit snare: the white keys write and show the snare. Only that sound's name shows in the cells.", how: "Press a black key to choose another sound (black 1 kick, 2 snare, 3 closed hat…).", hl: ["b1", "b2", "b3"], rel: ["c5"] },
        { id: "c5", r: cell(5), name: "Step with the shown sound", what: "Step 5 has the snare (sna). The ticks under the name are every sound on the step; the bright one is the snare.", how: "Tap white key 5 to add or remove the snare here.", hl: ["w5"], rel: ["c1", "writes"] },
        { id: "c1", r: cell(1), name: "Step with other sounds", what: "A tick but no name: step 1 has a sound that isn't the one shown (the kick).", how: "Press black key 1 to show the kick's steps instead.", hl: ["b1"], rel: ["c5"] },
        { id: "bars", r: [168, 24, 70, 16], name: "Bars", what: "The pattern's bars; the lit one is on screen.", how: "OCT− / OCT+.", hl: ["octdown", "octup"] },
      ].concat(common({ track: true, btn: "SEQ", unsaved: true, knobs: STEP_KNOBS, enc: "WHITE steps (the 16 steps of the bar shown). BLACK sound (choose the drum).", encHl: ["w1", "b1"], foot: "SEQ hold to choose sound: hold SEQ and press a black key to choose it without hearing it.", footHl: ["seq"] })) },

    { id: "held", img: "x-held", title: "A step held", ctx: "steps", lead: "Hold a white key on Steps and the knobs show that one step. The hint lines change to the combos you can use now.",
      parts: [
        { id: "c9", r: cell(9), name: "Held step", what: "The white outline is what you're touching: step 9, held. Hold several steps to edit them together.", how: "Keep white key 9 down while you turn knobs.", hl: ["w9"], rel: ["tag", "k1", "k2", "k3", "k4"] },
      ].concat(common({ track: true, btn: "SEQ", unsaved: true, tagWhat: "With a step held the tag line ends with its number: step 9.",
        knobs: [["VELOCITY", "How hard the step plays, 0 to 127."], ["LENGTH", "How long its note lasts in steps. '1/2 auto' is the pattern's own note length."], ["CHANCE", "How often it plays: always, a percentage, then A:B cycles, fill, last and not fill. 7% here."], ["PITCH", "Its note (a drum step: its hits higher or lower)."]],
        enc: "WHITE set length: tap a later white key and the note lasts until there. ARP tricks: give the step its tricks.", encHl: ["arp"], foot: "EDIT ENV FX LFO lock: press one and turn a knob to lock it on this step. SEQ notes: tap SEQ to play a new chord into it.", footHl: ["edit", "env", "fx", "lfo", "seq"] })) },

    { id: "tricks", img: "x-tricks", title: "A step's tricks", ctx: "steps", lead: "Hold a step and press ARP. A step can have two tricks.",
      parts: [{ id: "c7", r: cell(7), name: "Held step with a trick", what: "Step 7, held (white outline). The M is its ratchet.", how: "Let go of the step when you're done.", hl: ["w7"], rel: ["k1", "k2"] }]
        .concat(common({ track: true, btn: "SEQ", unsaved: true,
          knobs: [["TRICK 1", "The first trick: pulse, hold, ratchet, velocity, ramp up, ramp down, random, glide, bend, tonality, jump, cycle lock, cycle trick, cycle step, flam. '-' is none."], ["VALUE", "The first trick's setting. Ratchet 2 plays two quick hits."], ["TRICK 2", "A second trick, chosen the same way."], ["VALUE", "The second trick's setting."]],
          enc: "SELECT page. ALGO track.", encHl: ["select", "algorithm"], foot: "KNOB 1 3 trick, KNOB 2 4 value: the odd knobs choose, the even knobs set.", footHl: ["k1", "k2", "k3", "k4"] })) },

    { id: "engine", img: "x-engine", title: "Engine (the sound)", ctx: "notes", lead: "Press EDIT on a track: the first page is the engine that makes its sound. T2's engine is knit.",
      parts: [
        { id: "eng", r: [2, 24, 44, 16], name: "Engine", what: "knit: the way this track makes sound. There are nine synths, three sample engines and the drum kit.", how: "Hold EDIT and turn ALGORITHM to change it, or press SEL and set ENGINE.", hl: ["edit", "algorithm"], rel: ["pic"] },
        { id: "sub", r: [48, 24, 60, 16], name: "Part shown", what: "osc 1: which part of the engine the picture and knobs belong to.", how: "Turn SELECT for the engine's other pages (Osc 2, Mod, Levels, Play, Output).", hl: ["select"], rel: ["dots"] },
        { id: "preset", r: [150, 24, 88, 16], name: "Preset name", what: "round sub: the sound loaded. Turning a knob makes it your own version.", how: "Turn PRESETS for the next sound; hold SAVE + a white key to keep yours as U1–U16.", hl: ["presets"] },
        { id: "pic", r: [4, 44, 232, 98], name: "Picture", what: "A live picture of the sound: here the wave's shape. It changes as you turn the knobs.", how: "Turn KNOB 1 to see the wave change.", hl: ["k1"], rel: ["k1"] },
      ].concat(common({ track: true, btn: "EDIT", knobs: [["wave", "The oscillator's wave shape."], ["detune", "How far the voices drift apart."], ["voices", "How many copies of the note sound together."], ["width", "How wide they spread in stereo."]],
        enc: "SELECT page. ALGO track: turn ALGORITHM for another track.", encHl: ["select", "algorithm"], foot: "PRESET next sound. SEL engine: the SEL list lets you pick the engine and more.", footHl: ["presets", "sel"] })) },

    { id: "filter", img: "x-filter", title: "Filter", ctx: "notes", lead: "ENV, then SELECT once: the filter that shapes the sound's brightness.",
      parts: [
        { id: "curve", r: [4, 26, 232, 104], name: "Filter curve", what: "Which frequencies pass: low ones on the left, high ones on the right. The bend is the cutoff; a bump there is resonance.", how: "KNOB 1 moves the bend left and right.", hl: ["k1", "k2"], rel: ["k1", "k2"] },
        { id: "type", r: [4, 130, 40, 13], name: "Filter type", what: "lp24: a low-pass filter (lets lows through, cuts highs) with a steep slope.", how: "Turn PRESETS to change the type.", hl: ["presets"], rel: ["curve"] },
        { id: "kt", r: [130, 130, 108, 13], name: "Key tracking", what: "On: higher notes open the filter more, so they stay as bright as low ones.", how: "KNOB 4.", hl: ["k4"] },
      ].concat(common({ track: true, btn: "ENV", knobs: [["cutoff", "Where the filter starts cutting. Lower is darker."], ["reso", "A boost at the cutoff; high values whistle."], ["env", "How much the filter envelope opens it on each note."], ["keytrack", "How much higher notes open it."]],
        enc: "SELECT page. ALGO track.", encHl: ["select", "algorithm"], foot: "PRESET filter type. KEYS play: the keys play the track so you can hear it.", footHl: ["presets"] })) },

    { id: "fx", img: "x-fx", title: "An effect (Insert 1)", ctx: "notes", lead: "Press FX: each track has two insert effects. Here T2 has Drive.",
      parts: [
        { id: "name", r: [4, 26, 110, 34], name: "Effect", what: "Drive: the effect in this slot. A new track starts with Off.", how: "Turn PRESETS for the next effect, or press SEL for the whole list.", hl: ["presets", "sel"], rel: ["desc"] },
        { id: "desc", r: [4, 62, 120, 40], name: "What it does and where", what: "A short description, and where it sits: after T2's filter, so it shapes the filtered sound.", how: "", hl: [] },
        { id: "pic", r: [124, 26, 114, 116], name: "Picture", what: "How the effect bends the sound. For drive: the input on one axis, the output on the other; the flatter top is the saturation.", how: "Turn KNOB 1 and watch it change.", hl: ["k1"], rel: ["k1"] },
      ].concat(common({ track: true, btn: "FX", unsaved: true, tagWhat: "The track and the effect.", knobs: [["amount", "How hard the effect works."], ["tone", "Its brightness."], null, ["mix", "How much of the effect you hear: 100% is all effect."]],
        enc: "SELECT insert 2: the next page is the second effect slot, then Sends and Throws. ALGO track.", encHl: ["select", "algorithm"], foot: "PRESET effect. KEYS play.", footHl: ["presets"] })) },

    { id: "mix", img: "x-mix", title: "Mix", ctx: "mix", lead: "Press GLO: the mixer for all tracks. T2 is selected and muted here.",
      parts: [
        { id: "faders", r: [2, 26, 150, 88], name: "Track faders", what: "One per track, T1 to T8, moving with each track's level. The outlined one is the track ALGORITHM chose; the knobs set its strip.", how: "Turn ALGORITHM to choose a strip.", hl: ["algorithm"], rel: ["nums", "k4"] },
        { id: "fxr", r: [156, 26, 40, 102], name: "Effect returns", what: "F1 and F2: the send effects FX I and FX II coming back into the mix.", how: "Turn ALGORITHM past T8 to reach them.", hl: ["algorithm"] },
        { id: "db", r: [198, 26, 40, 80], name: "Level scale", what: "dB marks for the faders: 0 is full, −12 and −24 quieter.", how: "", hl: [] },
        { id: "nums", r: [2, 116, 196, 16], name: "Track numbers", what: "The speaker with a cross means that track is muted (T2).", how: "Tap a track's black key to mute it, hold it to solo.", hl: ["b2"], rel: ["faders"] },
      ].concat(common({ track: false, btn: "GLO", unsaved: true, knobs: [["FX I", "How much of this track goes to send effect FX I (a delay to start)."], ["FX II", "How much goes to FX II (a reverb to start)."], ["pan", "Left or right."], ["level", "The track's volume."]],
        enc: "SELECT page: Mix, FX I, FX II, Master EQ, Master FX, Master filter, Master out, LFO. BLACK mute.", encHl: ["select", "b1"], foot: "SEL + BLACK wet only: hear just the track's reverb and echo. hold to solo: hold a black key.", footHl: ["sel", "b1"] })) },

    { id: "master", img: "x-master", title: "Master out", ctx: "notes", lead: "GLO, then SELECT to Master out: the last stage before the headphones.",
      parts: [
        { id: "bars", r: [18, 26, 200, 104], name: "The four levels", what: "Drums, melodic tracks, the compressor and the pump, as bars that follow the knobs.", how: "The knobs under each bar set it.", hl: ["k1", "k2", "k3", "k4"], rel: ["k1", "k2", "k3", "k4"] },
      ].concat(common({ track: false, btn: "GLO", tagWhat: "all tracks: this page acts on the whole mix.", knobs: [["drums", "Level of the drum tracks together."], ["melodic", "Level of everything else."], ["comp", "Glue compression on the mix."], ["pump", "Ducks everything but the drums on each kick, so the mix breathes."]],
        enc: "SELECT page.", encHl: ["select"], foot: "SEL set pump and level: the SEL list chooses what drives the pump and how fast it swells back. KEYS play.", footHl: ["sel"] })) },

    { id: "arrange", img: "x-arrange", title: "Arrange (scenes)", ctx: "arrange", lead: "Press HOME: the scenes and what each track plays in them. Scene 2 is playing.",
      parts: [
        { id: "rows", r: [2, 24, 164, 82], name: "Track rows", what: "T1 to T8: each row's P1 is the pattern the track plays in this scene; the dot moves along as it plays. A muted track's row dims.", how: "Black keys 1 to 8 mute a track's notes in this scene. KNOB 4 changes the selected track's pattern.", hl: ["b4", "k4"], rel: ["k4"] },
        { id: "aux", r: [2, 106, 164, 34], name: "Aux tracks", what: "CO the conductor, TH the throws, MD the MOD lanes: they have patterns too.", how: "Turn ALGORITHM past T8 to reach them.", hl: ["algorithm"] },
        { id: "big", r: [168, 26, 70, 76], name: "Scene", what: "The scene playing, big. While another waits for the bar line it says 'next bar' and the count.", how: "Tap a white key to cue a scene; tap it twice to switch at once.", hl: ["w1", "w2"], rel: ["grid"] },
        { id: "grid", r: [168, 108, 70, 34], name: "Scene map", what: "The 32 scenes as dots: used ones glow, the playing one is bright.", how: "OCT+ puts scenes 17 to 32 on the white keys.", hl: ["octup"], rel: ["big"] },
      ].concat(common({ track: false, btn: "HOME", unsaved: true, tagWhat: "The scene shown.", knobs: [["TEMPO", "Beats per minute (hold HOME and turn for tenths)."], ["GROOVE", "The project's feel: swing and others."], ["AMOUNT", "How strong the groove is."], ["T1 PAT", "The pattern the selected track plays in this scene."]],
        enc: "WHITE cue scene, tap twice to jump.", encHl: ["w1"], foot: "BLACK mute (a track's notes, in this scene). ALGO track. OCT 17-32: the other scenes.", footHl: ["b1", "algorithm", "octup"] })) },

    { id: "song", img: "x-song", title: "Song", ctx: "arrange", lead: "Press HOME twice: a chain of scenes, each for a number of bars.",
      parts: [
        { id: "slots", r: [2, 24, 176, 28], name: "Slots", what: "The song in order: scene and bars (S1 for 4 bars, then S2 for 15, then S1). The outlined slot is the one the knobs edit.", how: "White keys add scenes; KNOB 1 or PRESETS chooses a slot.", hl: ["w1", "k1", "presets"], rel: ["k1", "k2", "k3"] },
        { id: "end", r: [178, 24, 60, 28], name: "At the end", what: "What happens after the last slot: loop back, or stop.", how: "KNOB 4.", hl: ["k4"] },
      ].concat(common({ track: false, btn: "HOME", unsaved: true, tagWhat: "song › how many slots.", knobs: [["SLOT", "Which slot you're editing."], ["SCENE", "The scene in it."], ["BARS", "How many bars it plays."], ["AT END", "loop or stop after the last slot."]],
        enc: "SELECT page. PRESET slot.", encHl: ["select", "presets"], foot: "HOME + REC undo: hold HOME and press REC.", footHl: ["home", "rec"] })) },

    { id: "throws", img: "x-throws", title: "Throws", ctx: "throws", lead: "FX, then SELECT to the last page: momentary effects you play on the keys.",
      parts: [
        { id: "say", r: [4, 26, 232, 18], name: "Throw name", what: "Says what to do, then the name of the throw you're holding (stutter, repeat…).", how: "", hl: [] },
        { id: "low", r: [4, 64, 112, 56], name: "Lower octave: drums", what: "Hold one of these keys to throw an effect on the drums: m mute, s stutter, r repeat, e echo, b build, f floor, j jumble.", how: "Hold white keys 1 to 7; let go and the drums come back in time.", hl: ["w1", "w2", "w3", "w4", "w5", "w6", "w7"], rel: ["high"] },
        { id: "high", r: [118, 64, 118, 56], name: "Upper octave: melodic", what: "The same throws on the melodic tracks.", how: "Hold white keys 8 to 14.", hl: ["w8", "w9", "w10", "w11", "w12", "w13", "w14"], rel: ["low"] },
        { id: "letters", r: [4, 120, 120, 22], name: "Letters", what: "The first letter of each throw, under its key.", how: "", hl: [] },
      ].concat(common({ track: false, btn: "FX", unsaved: true, tagWhat: "The track selected (COND here: throws play on every track).", knobs: [["LATCH", "off: a throw lasts while you hold the key. on: tap to start, tap to stop."]],
        enc: "SELECT page.", encHl: ["select"], foot: "KEYS hold to throw. REC hold to record: hold REC while playing to record throws into the THROW track.", footHl: ["rec"] })) },

    { id: "rec", img: "x-rec", title: "REC held: recording setup", ctx: "notes", lead: "Hold REC while stopped: the knobs set up recording.",
      parts: common({ track: true, btn: "SEQ", unsaved: true, knobs: [["CLICK", "When the metronome clicks: off, rec only, or on."], ["COUNT", "A count-in before recording: off, 1 bar, 2 bars, or 'first note' (waits for you)."], ["QUANT", "How much notes snap to the steps: 100 is fully on the grid."], ["MODE", "auto, overdub (add), replace, or extend (makes the pattern longer)."]],
        enc: "SELECT page. ALGO track.", encHl: ["select"], foot: "KNOBS set up recording. PLAY record: keep REC held and press PLAY to start recording.", footHl: ["rec", "play"] }) },

    { id: "list", img: "x-list", title: "A SEL list", ctx: "steps", lead: "Press SEL on any page: a list of what you can do there.",
      parts: [
        { id: "group", r: [4, 25, 120, 13], name: "Group", what: "pattern: the rows under it act on the whole pattern; 'bar 1' further down acts on the bar shown.", how: "", hl: [] },
        { id: "selrow", r: [4, 40, 226, 18], name: "Chosen row", what: "COPY TO EMPTY P2 ↵: the bright row is the one SEL will run. ↵ means an action; ▸ a setting; › a shorter list.", how: "Turn SELECT to move; press SEL to run it.", hl: ["select", "sel"], rel: ["value"] },
        { id: "value", r: [180, 40, 50, 18], name: "Row value", what: "P2: where the action goes. Some actions have a value to choose first.", how: "Turn ALGORITHM to change it.", hl: ["algorithm"], rel: ["selrow"] },
        { id: "dim", r: [4, 80, 226, 16], name: "Dimmed row", what: "PASTE can't be used yet, and its value says why: nothing copied. It keeps its place so the rows don't jump.", how: "Copy something first.", hl: [] },
        { id: "scroll", r: [230, 38, 10, 186], name: "Scroll bar", what: "There's more list below.", how: "Keep turning SELECT.", hl: ["select"] },
        { id: "foot", r: [0, 224, 240, 16], name: "Hint line", what: "SEL confirm, HOME back: HOME goes back one level or closes the list.", how: "", hl: ["sel", "home"] },
      ] },

    { id: "ask", img: "x-ask", title: "A question", ctx: "notes", lead: "Some actions ask first. The header turns red with a ?.",
      parts: [
        { id: "q", r: [2, 2, 236, 20], name: "Question", what: "NEW PROJECT?: LOOM-8 waits for your answer before it does anything.", how: "SEL means yes, HOME means no.", hl: ["sel", "home"], rel: ["foot"] },
        { id: "row", r: [4, 104, 226, 20], name: "What you chose", what: "The list row that asked, still highlighted.", how: "", hl: [] },
        { id: "foot", r: [0, 224, 240, 16], name: "Answer keys", what: "SEL yes, HOME no.", how: "", hl: ["sel", "home"], rel: ["q"] },
      ] },

    { id: "card", img: "x-card", title: "A help card", ctx: "steps", lead: "Hold any button except HOME for about a second: a card says what it does on this page.",
      parts: [
        { id: "title", r: [12, 30, 216, 24], name: "Button and title", what: "SEQ Steps: the button you're holding and what it opens.", how: "The card changes with the page: SAVE says one thing on Steps and another on a sound page.", hl: ["seq"] },
        { id: "text", r: [12, 56, 216, 84], name: "Explanation", what: "Two short paragraphs in LOOM-8's own words: the first line is the main use, the dimmer one a tip.", how: "", hl: [] },
        { id: "foot", r: [0, 224, 240, 16], name: "Hint line", what: "let go to close the help.", how: "", hl: [] },
      ].concat(common({ track: true, btn: "SEQ", knobs: STEP_KNOBS }).filter((p) => /^(trk|page|scene|tempo|tag)$/.test(p.id))) },
  ];

  SCREENS.forEach((s) => s.parts.forEach((p) => { p.rel = (p.rel || []).filter((r) => s.parts.some((q) => q.id === r)); }));

  /* ---------- the combos: what to hold, what to press, where it works, and when you'd want it ---------- */
  const C = (place, keys, does, when, hl) => ({ place, keys, does, when, hl });
  const COMBOS = [
    C("Anywhere", [["hold", "HOME"], ["press", "REC"]], "Undo", "You cleared or changed something by mistake.", ["home", "rec"]),
    C("Anywhere", [["hold", "HOME"], ["press", "PLAY"]], "Redo", "You undid one step too many.", ["home", "play"]),
    C("Anywhere", [["hold", "HOME"], ["turn", "SELECT"]], "Set the tempo", "Speed up or slow down without leaving the page you're on.", ["home", "select"]),
    C("Anywhere", [["hold", "HOME"], ["turn", "PRESETS"]], "Change scene", "Switch scenes while you stay on a sound page.", ["home", "presets"]),
    C("Sound, effect and mix pages", [["hold", "HOME"], ["turn", "a knob"]], "Put the knob back to its default", "You've lost track of a setting and want the starting value.", ["home", "k1"]),
    C("Anywhere", [["hold", "SEL"], ["press", "PLAY"]], "Stop every sound at once", "A note is stuck, or a long sample is still ringing.", ["sel", "play"]),
    C("Anywhere", [["hold", "a button"], ["wait", "1 second"]], "Help card for that button", "You're not sure what a button does on this page (not HOME).", ["seq"]),
    C("Anywhere", [["press", "PLAY"], ["press", "PLAY"]], "Play from the top", "Press twice quickly to restart everything from step 1.", ["play"]),
    C("Anywhere", [["hold", "SEL"], ["turn", "a knob"]], "Clear a knob's automation", "Remove recorded knob motion and its locks in the pattern (only the held steps' if you hold some).", ["sel", "k1"]),
    C("Anywhere", [["hold", "SAVE"], ["press", "white 1–3"]], "Save to project slot 1 to 3", "Keep a version in another slot before you try something bold.", ["save", "w1", "w2", "w3"]),
    C("A sound page", [["hold", "SAVE"], ["press", "a white key"]], "Keep the sound as user preset U1–U16", "You made a sound you like and want it in other tracks or projects.", ["save", "w1"]),
    C("Sound pages", [["hold", "EDIT"], ["turn", "ALGORITHM"]], "Change the engine", "The track needs a different kind of sound (e.g. knit to rayon).", ["edit", "algorithm"]),
    C("Sound pages", [["hold", "EDIT"], ["play", "keys"]], "Play the track on the keys", "On a kit's EDIT pages, where the white keys are steps, play the drums instead.", ["edit", "w1"]),

    C("Steps", [["hold", "SEQ"], ["play", "keys"]], "Choose what a step writes", "Pick the note or chord before tapping steps (on a kit: the drum).", ["seq", "w1", "w3", "w5"]),
    C("Steps", [["hold", "SEQ"], ["press", "OCT− / OCT+"]], "Move the whole pattern an octave", "A bass line sits too high or too low.", ["seq", "octdown", "octup"]),
    C("Steps", [["hold", "SEQ"], ["turn", "PRESETS"]], "Try other sounds", "Audition the track's presets while you play the notes.", ["seq", "presets"]),
    C("Steps", [["hold", "SEQ"], ["press", "PLAY"]], "Play from the bar on screen", "You're working on bar 3 of a long pattern and don't want to wait.", ["seq", "play"]),
    C("Steps", [["hold", "SEQ"], ["press", "a black key"]], "Choose a drum without hearing it", "Change the sound shown while the beat plays, silently.", ["seq", "b1"]),
    C("Steps", [["press", "OCT− / OCT+"]], "See the bar before or after", "Patterns longer than 16 steps.", ["octdown", "octup"]),
    C("A step held", [["hold", "a step"], ["turn", "KNOB 1–4"]], "Velocity, length, chance, pitch", "Make one hit softer, longer, sometimes, or another note.", ["w5", "k1", "k2", "k3", "k4"]),
    C("A step held", [["hold", "a step"], ["press", "a later white key"]], "Make its note last until there", "Long notes and held chords.", ["w1", "w4"]),
    C("A step held", [["hold", "a step"], ["press", "ARP"]], "Its tricks", "Ratchets, flams, jumps, cycles: make the step do more.", ["w5", "arp"]),
    C("A step held", [["hold", "a step"], ["press", "EDIT / ENV / FX / LFO"], ["turn", "a knob"]], "Lock a knob on that step", "One note brighter, one hit with more reverb.", ["w5", "edit", "env", "fx", "lfo", "k1"]),
    C("A step held", [["hold", "a step"], ["press", "OCT− / OCT+"]], "Nudge it earlier or later", "Push a hit off the grid for feel.", ["w5", "octdown", "octup"]),
    C("A step held", [["hold", "a step"], ["press", "SEL"]], "Its notes, clear, copy and paste", "Remove one note of a chord, or copy a step with its locks.", ["w5", "sel"]),
    C("A step held", [["hold", "a step"], ["tap", "SEQ"], ["play", "a chord"]], "Play a new chord into it", "Change a step's chord but keep its length, tricks and locks.", ["w5", "seq"]),
    C("A step held", [["hold", "a step"], ["press", "a black key"]], "Put a drum sound on it, or take it off", "Add a clap to the snare's step.", ["w5", "b5"]),
    C("A step held", [["hold", "a step"], ["turn", "PRESETS"]], "Choose which drum on the step you edit", "Give the hat its own chance or tricks on a step it shares with the kick.", ["w5", "presets"]),
    C("A step held", [["hold", "a step"], ["press", "more steps"]], "Edit several steps together", "Set the velocity of every hat at once.", ["w1", "w3", "w5"]),
    C("Steps", [["hold", "a step"], ["press", "SEQ"]], "Random player: the step's note pool", "With the random player, choose which notes a step may pick.", ["w5", "seq"]),

    C("Recording", [["hold", "REC"], ["press", "PLAY"]], "Record live from step 1", "Play a part in instead of writing it step by step (count-in if you set one).", ["rec", "play"]),
    C("Recording", [["tap", "REC"]], "Record while it plays (tap again to stop)", "Add notes on the next pass around.", ["rec"]),
    C("Recording", [["hold", "REC"], ["play", "keys"]], "Record only while held", "Drop in a few notes and nothing more.", ["rec", "w1"]),
    C("Recording", [["hold", "REC"], ["turn", "a knob"]], "Record a knob's motion", "A filter sweep that comes back every time around.", ["rec", "k1"]),
    C("Recording", [["hold", "REC (stopped)"], ["turn", "KNOB 1–4"]], "Click, count-in, quantize, mode", "Set up recording before you start.", ["rec", "k1", "k2", "k3", "k4"]),
    C("Recording", [["tap", "REC (stopped, Steps)"], ["play", "notes"]], "Step record", "Write one note or chord at a time, at your own pace.", ["rec"]),
    C("Recording", [["hold", "REC"], ["press", "OCT+ / OCT−"]], "Step record: clear a step and move", "Fix a wrong note while step recording.", ["rec", "octup", "octdown"]),
    C("Recording", [["hold", "REC"], ["play", "throws"]], "Record throws into the THROW track", "Keep a stutter or build as part of the song.", ["rec", "w2"]),

    C("Arrange", [["press", "a white key"]], "Cue a scene (it starts at the next bar)", "Move to the chorus in time.", ["w2"]),
    C("Arrange", [["press", "a white key"], ["press", "it again"]], "Switch scenes at once", "Jump without waiting for the bar line.", ["w2"]),
    C("Arrange", [["press", "an empty white key"]], "New scene, copied from the one playing", "Make a variation: change patterns or mutes in the copy.", ["w2"]),
    C("Arrange", [["hold", "a white key"], ["wait", "1 second"]], "Clear a scene (it asks first)", "Start a scene again.", ["w2"]),
    C("Arrange", [["press", "a black key"]], "Mute a track's notes in this scene", "Drop the drums out for a break.", ["b1"]),
    C("Arrange", [["hold", "a kit's black key"], ["press", "white 1–11"]], "Mute single drum sounds in this scene", "Take only the hats out.", ["b1", "w3"]),
    C("Arrange", [["hold", "HOME"], ["turn", "KNOB 1"]], "Tempo in tenths", "Match another song's tempo exactly.", ["home", "k1"]),
    C("Arrange / Song", [["press", "OCT+ / OCT−"]], "Scenes 17–32 or 1–16 on the keys", "You use more than 16 scenes.", ["octup", "octdown"]),
    C("Song", [["hold", "SEQ"], ["press", "PLAY"]], "Loop the change into the chosen slot", "Rehearse one transition of the song.", ["seq", "play"]),

    C("Mix (GLO)", [["tap", "a black key"]], "Mute a track's sound", "Hear the mix without one track (its reverb rings out).", ["b2"]),
    C("Mix (GLO)", [["hold", "a black key"]], "Solo it while held (several together)", "Check one part on its own.", ["b2"]),
    C("Mix (GLO)", [["tap", "a black key"], ["tap", "it again"]], "Keep the solo", "Work on one track for a while.", ["b2"]),
    C("Mix (GLO)", [["hold", "SEL"], ["tap", "a black key"]], "Wet only: just its reverb and echo", "Ghostly breakdowns.", ["sel", "b2"]),
    C("Mix (GLO)", [["hold", "a kit's black key"], ["press", "white 1–11"]], "Mute single drum sounds in every scene", "One drum is too loud everywhere.", ["b1", "w3"]),
    C("Throws (FX, last page)", [["hold", "white 1–7"]], "Throw an effect on the drums", "Stutter, repeat, build or jumble a fill live.", ["w1", "w2", "w7"]),
    C("Throws (FX, last page)", [["hold", "white 8–14"]], "Throw an effect on the melodic tracks", "Echo a phrase, mute the synths for a drop.", ["w8", "w11"]),
    C("Slices (slice engine)", [["hold", "a slice's key"], ["press", "OCT+ / OCT−"]], "Split a slice / merge it back", "Chop a break exactly where you want.", ["w1", "octup", "octdown"]),
    C("Slices (slice engine)", [["hold", "HOME"], ["turn", "KNOB 2 or 3"]], "Put a slice's start back where the sample has it", "You moved a start and want the original back (same number of slices only).", ["home", "k2", "k3"]),
    C("A SEL list", [["turn", "SELECT"], ["press", "SEL"]], "Choose a row and run it", "Copy, paste, clear, double a pattern…", ["select", "sel"]),
    C("A SEL list", [["turn", "ALGORITHM"]], "Change the row's value", "Pick where a paste goes, or set a setting.", ["algorithm"]),
    C("A SEL list", [["press", "HOME"]], "Back one level", "You opened a submenu such as SETTINGS › MIDI and want the list above it.", ["home"]),
    C("A question", [["press", "SEL"], ["or", "HOME"]], "Yes / no", "LOOM-8 asks before it does something you can't easily undo.", ["sel", "home"]),
  ];

  /* ---------- the screen explainer ---------- */
  function initScreens() {
    const host = $("#scr-explorer");
    if (!host) return;
    host.innerHTML = `<div class="scr-tabs" role="tablist" aria-label="Screens"></div>
      <div class="scr-body">
        <div class="scr-left"><p class="scr-lead small muted"></p>
          <div class="scr-frame"><img alt=""><svg viewBox="0 0 240 240" class="scr-map" aria-label="Parts of the screen"></svg></div>
          <div class="scr-btns"><button class="btn small-btn" data-scr-all aria-pressed="false">Show every part</button>
            <button class="btn small-btn" data-scr-step="1">Next part ▶</button>
            <button class="btn small-btn" data-emu-open>Try it on the live FM-1 ▶</button></div></div>
        <div class="scr-right"><div class="scr-info card" aria-live="polite"></div><div class="scr-panel panel-svg"></div></div>
      </div>`;
    const tabs = $(".scr-tabs", host), img = $(".scr-frame img", host), svg = $(".scr-map", host), info = $(".scr-info", host);
    const panel = LOOM.Panel($(".scr-panel", host), { interactive: false });
    let scr = SCREENS[0], part = null;
    SCREENS.forEach((s) => {
      const b = document.createElement("button");
      b.className = "chip"; b.textContent = s.title; b.setAttribute("role", "tab"); b.dataset.id = s.id;
      b.addEventListener("click", () => show(s.id));
      tabs.appendChild(b);
    });
    function show(id) {
      LOOM.hoverQuiet();
      scr = SCREENS.find((s) => s.id === id) || SCREENS[0];
      tabs.querySelectorAll(".chip").forEach((b) => { const on = b.dataset.id === scr.id; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      img.src = `assets/screens/${scr.img}.png`;
      img.alt = "LOOM-8 screen: " + scr.title;
      $(".scr-lead", host).textContent = scr.lead;
      panel.setContext(scr.ctx);
      panel.setScreen({ img: `assets/screens/${scr.img}.png` });
      // smaller parts on top, so a dot inside a cell can still be reached
      const parts = scr.parts.slice().sort((a, b) => b.r[2] * b.r[3] - a.r[2] * a.r[3]);
      svg.innerHTML = parts.map((p) => `<rect class="hot" tabindex="0" role="button" data-p="${p.id}" x="${p.r[0]}" y="${p.r[1]}" width="${p.r[2]}" height="${p.r[3]}" rx="2"><title>${esc(p.name)}</title></rect>`).join("");
      svg.querySelectorAll(".hot").forEach((r) => {
        const go = () => pick(r.dataset.p);
        r.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && LOOM.hoverOk()) go(); }); r.addEventListener("focus", go);
        r.addEventListener("click", () => { go(); narrowShow(info); });
        r.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      pick(null);
    }
    function pick(id) {
      part = id ? scr.parts.find((p) => p.id === id) : null;
      svg.querySelectorAll(".hot").forEach((r) => {
        r.classList.toggle("on", !!part && r.dataset.p === part.id);
        r.classList.toggle("rel", !!part && (part.rel || []).includes(r.dataset.p));
      });
      if (!part) {
        info.innerHTML = `<div class="kicker">${esc(scr.title)}</div><p>Point at any part of the screen, or tap it, to see what it is and which control changes it. <b>Tab</b> moves through the parts with the keyboard.</p>
          <p class="small muted">${scr.parts.length} parts on this screen. Good places to start:</p>
          <p>${scr.parts.slice(0, 3).map((p) => `<button class="linkish" data-go="${p.id}">${esc(p.name)}</button>`).join(" · ")}</p>`;
        info.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.go)));
        panel.highlight([]);
        if (LOOM.emuGuide) LOOM.emuGuide(null, "#screens");
        return;
      }
      const rel = (part.rel || []).map((r) => scr.parts.find((p) => p.id === r)).filter(Boolean);
      info.innerHTML = `<div class="kicker">${esc(scr.title)}</div><h3>${esc(part.name)}</h3><p>${esc(part.what)}</p>
        ${part.how ? `<p><b>How to change it:</b> ${esc(part.how)}</p>` : ""}
        ${(part.hl || []).length ? `<p class="small">Lit on the drawing: ${part.hl.map((h) => `<span class="key-name">${esc(NAME(h))}</span>`).join(" ")}</p>` : ""}
        ${rel.length ? `<p class="small muted">Goes with: ${rel.map((r) => `<button class="linkish" data-go="${r.id}">${esc(r.name)}</button>`).join(", ")} (dashed on the screen)</p>` : ""}`;
      info.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.go)));
      panel.highlight(part.hl || []);
      if (LOOM.emuGuide) LOOM.emuGuide({ goal: { title: "Screen: " + scr.title, steps: [part] }, step: { do: part.name + ": " + (part.how || part.what), hl: part.hl || [] }, n: 0, noNav: true }, "#screens");
    }
    host.querySelector("[data-scr-all]").addEventListener("click", (e) => {
      const on = host.classList.toggle("scr-all"); e.currentTarget.setAttribute("aria-pressed", on);
    });
    host.querySelector("[data-scr-step]").addEventListener("click", () => {
      const ids = scr.parts.map((p) => p.id), i = part ? ids.indexOf(part.id) : -1;
      pick(ids[(i + 1) % ids.length]);
    });
    show("steps");
    LOOM._screens = { SCREENS, show, pick };
  }

  /* ---------- the combo finder ---------- */
  function initCombos() {
    const host = $("#combo-finder");
    if (!host) return;
    /* six plain groups for the filter; each combo still shows its exact place */
    const GROUPS = [
      ["Anywhere", /^(Anywhere|A question|A SEL list)$/],
      ["Steps", /^(Steps|A step held)$/],
      ["Recording", /^Recording$/],
      ["Sounds & effects", /^(Sound pages|A sound page|Sound, effect and mix pages|Throws|Slices)/],
      ["Song & scenes", /^(Arrange|Song)/],
      ["Mix", /^Mix/],
    ];
    const groupOf = (c) => (GROUPS.find((g) => g[1].test(c.place)) || ["Anywhere"])[0];
    const count = (g) => COMBOS.filter((c) => groupOf(c) === g).length;
    host.innerHTML = `<div class="combo-tools"><input type="search" class="filter" placeholder="Search: undo, solo, chord, tempo…" aria-label="Search combos">
        <div class="chips combo-places"><button class="chip on" data-place="">All (${COMBOS.length})</button>${GROUPS.map(([g]) => `<button class="chip" data-place="${esc(g)}">${esc(g)} (${count(g)})</button>`).join("")}</div></div>
      <div class="combo-body"><ol class="combo-list"></ol>
        <div class="combo-side"><div class="combo-panel panel-svg"></div><div class="combo-info card small" aria-live="polite">Point at a combo to light its controls.</div>
          <button class="btn small-btn" data-emu-open>Try it on the live FM-1 ▶</button></div></div>`;
    const list = $(".combo-list", host), inp = $("input", host), side = $(".combo-info", host);
    const panel = LOOM.Panel($(".combo-panel", host), { interactive: false });
    panel.setScreen(LOOM.Panel.BLANK);
    // the real screen where the combo is used (none for "Anywhere": it works on every page)
    const shotOf = (c) => /question/.test(c.place) ? "x-ask" : /SEL list/.test(c.place) ? "x-list" : /step held/.test(c.place) ? "x-held"
      : /Throws/.test(c.place) ? "x-throws" : /Mix/.test(c.place) ? "x-mix" : /^Song/.test(c.place) ? "x-song" : /Arrange/.test(c.place) ? "x-arrange"
      : /count-in/.test(c.does) ? "x-rec" : /Steps|Recording/.test(c.place) ? "x-steps" : /[Ss]ound|effect/.test(c.place) ? "x-engine" : "";
    let place = "";
    const VERB = { hold: "Hold", press: "press", turn: "turn", tap: "tap", play: "play", wait: "wait", or: "or" };
    const keysHtml = (c) => c.keys.map((k, i) => `${i ? '<span class="combo-then">→</span>' : ""}<span class="combo-k combo-${k[0]}"><small>${esc(i ? VERB[k[0]] : VERB[k[0]].replace(/^./, (m) => m.toUpperCase()))}</small><b>${esc(k[1])}</b></span>`).join("");
    function render() {
      const q = inp.value.trim().toLowerCase();
      const rows = COMBOS.filter((c) => (!place || groupOf(c) === place) && (!q || (c.does + " " + c.when + " " + c.place + " " + c.keys.map((k) => k[1]).join(" ")).toLowerCase().includes(q)));
      list.innerHTML = rows.map((c) => `<li tabindex="0" data-i="${COMBOS.indexOf(c)}"><div class="combo-keys">${keysHtml(c)}</div>
        <div class="combo-what"><b>${esc(c.does)}</b><span class="combo-place">${esc(c.place)}</span><p class="small muted">When: ${esc(c.when)}</p></div></li>`).join("") || `<li class="muted">No combo matches. Try another word.</li>`;
      list.querySelectorAll("li[data-i]").forEach((li) => {
        const go = () => pick(+li.dataset.i, li);
        li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && LOOM.hoverOk()) go(); }); li.addEventListener("focus", go);
        li.addEventListener("click", () => { go(); narrowShow(side.closest(".combo-side") || side); });
      });
    }
    function pick(i, li) {
      const c = COMBOS[i];
      list.querySelectorAll("li").forEach((x) => x.classList.toggle("on", x === li));
      panel.setContext(/Arrange|Song/.test(c.place) ? "arrange" : /Mix/.test(c.place) ? "mix" : /Throws/.test(c.place) ? "throws" : /step|Steps/.test(c.place) ? "steps" : "notes");
      panel.highlight(c.hl);
      panel.setScreen(LOOM.Panel.shot(shotOf(c)));
      side.innerHTML = `<b>${esc(c.does)}</b><br>Where: ${esc(c.place)}.<br>Lit: ${c.hl.map((h) => `<span class="key-name">${esc(NAME(h))}</span>`).join(" ")}`;
      if (LOOM.emuGuide) LOOM.emuGuide({ goal: { title: "Combo", steps: [c] }, step: { do: c.keys.map((k) => VERB[k[0]] + " " + k[1]).join(", then ") + ": " + c.does + ".", hl: c.hl }, n: 0, noNav: true }, "#combos");
    }
    inp.addEventListener("input", render);
    host.querySelectorAll("[data-place]").forEach((b) => b.addEventListener("click", () => {
      host.querySelectorAll("[data-place]").forEach((x) => x.classList.remove("on")); b.classList.add("on"); place = b.dataset.place; render();
    }));
    render();
    LOOM._combos = { COMBOS, pick };
  }

  LOOM.SCREENS_EX = SCREENS;
  LOOM.COMBOS = COMBOS;
  /* on a phone the explanation sits below (or above) what was tapped: bring it into view */
  function narrowShow(el) {
    if (!el || !window.matchMedia || !window.matchMedia("(max-width: 860px)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  LOOM.initScreens = function () { initScreens(); initCombos(); };
})();
