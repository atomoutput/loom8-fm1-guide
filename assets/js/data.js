/* LOOM-8 FM-1 Field Guide — data.
   All descriptions are written for this guide, from the LOOM-8 manual (MPL-2.0, Charles Vestal) and the
   firmware source. Facts are summarised in our own words; see the Sources chapter for links. */
"use strict";

window.LOOM = window.LOOM || {};

/* hover explanations: after a page change the browser may report the still pointer as a fresh hover, so
   hovers are ignored for a moment after the page changes (taps and keyboard focus always work) */
(function () {
  let quietUntil = 0;
  LOOM.hoverQuiet = function () { quietUntil = Date.now() + 900; };
  LOOM.hoverOk = function () { return Date.now() > quietUntil; };
  window.addEventListener("hashchange", LOOM.hoverQuiet);
})();

/* ---------- note helpers ---------- */
LOOM.NOTE_NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
LOOM.noteName = function (midi) {
  return LOOM.NOTE_NAMES[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
};
/* FM-1 keybed: 27 keys, index k = 0 (F3, MIDI 53) to 26 (G5, MIDI 79). */
LOOM.WHITE_K = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26];
LOOM.BLACK_K = [1, 3, 5, 8, 10, 13, 15, 17, 20, 22, 25];
LOOM.BLACK_AFTER = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12, 14];
LOOM.KEY_BASE_MIDI = 53;

/* ---------- panel controls ---------- */
/* kind: knob | button | key | screen. "pages" lists the pages a button opens, in order. */
LOOM.CONTROLS = {
  master: { name: "MASTER", kind: "knob", where: "Top-left encoder",
    what: "The FM-1's own output volume. LOOM-8 leaves it as a hardware volume control.",
    tips: ["Mix levels inside the project live on GLO › Mix and Master out, not here."] },
  select: { name: "SELECT", kind: "knob", where: "Top-left cluster",
    what: "Turns to the next page of the button you pressed. Inside a SEL list it moves up and down the rows.",
    tips: ["The dots at the right of the tag line show which of the button's pages you are on.",
      "Hold HOME and turn SELECT on any page to change the tempo."] },
  presets: { name: "PRESETS", kind: "knob", where: "Top-left cluster",
    what: "Steps to the next item of whatever the page shows: a preset, a drum key, an effect, a filter type, a scene, a lane's shape.",
    tips: ["Hold HOME and turn PRESETS to cue scenes from any page.",
      "Hold SEQ and turn PRESETS on Steps to audition the track's sounds before you write notes.",
      "On a held drum step, PRESETS walks through the sounds on that step."] },
  algorithm: { name: "ALGORITHM", kind: "knob", where: "Top-left cluster",
    what: "Chooses the track: T1–T8, then the aux tracks COND, THROW, WEAVE and MOD. In a SEL list it changes the value of the row you're on.",
    tips: ["Hold EDIT and turn ALGORITHM to change the track's engine.",
      "On Mix it walks the mixer strips: T1–T8, then the FX I and FX II returns.",
      "On the MOD track's Lanes page it picks the lane."] },
  k1: { name: "KNOB 1", kind: "knob", where: "Right of the screen",
    what: "Sets the first of the four values shown in the knob strip at the bottom of the screen.",
    tips: ["Steps: pattern (P1–P8). Arrange: tempo. Held step: velocity. Held step + ARP: the first trick.",
      "Hold HOME and turn it to reset a sound, effect or mix value to its default."] },
  k2: { name: "KNOB 2", kind: "knob", where: "Right of the screen",
    what: "Sets the second value in the knob strip.",
    tips: ["Steps: pattern length. Arrange: groove type. Held step: note length. Held step + ARP: the first trick's value."] },
  k3: { name: "KNOB 3", kind: "knob", where: "Right of the screen",
    what: "Sets the third value in the knob strip.",
    tips: ["Steps: track scale (how long a step is). Held step: chance, then A:B cycles, FILL, LAST, NOT FILL.",
      "Master filter page: the whole-mix DJ filter."] },
  k4: { name: "KNOB 4", kind: "knob", where: "Right of the screen",
    what: "Sets the fourth value in the knob strip. On effect pages it is always the mix (or the return on FX I/II).",
    tips: ["Steps: the track's groove amount. Held step: pitch.", "Master out: pump. MOD Lanes: the value on a step."] },
  fx: { name: "FX", kind: "button", where: "Button row 1",
    what: "The track's effects: Insert 1, Insert 2, Sends (to FX I / FX II, pan, level) and the Throws page.",
    pages: ["Insert 1", "Insert 2", "Sends", "Throws"],
    tips: ["Hold a step and press FX to lock an effect knob on that step.",
      "The shared send effects themselves are on GLO, after Mix."] },
  sel: { name: "SEL", kind: "button", where: "Button row 1",
    what: "Opens the list of settings and actions for the page you're on. When LOOM-8 asks a question, SEL means yes.",
    tips: ["Hold SEL and turn a knob to clear its locks and recorded motion.",
      "Hold SEL and press PLAY to silence every sound at once (the song keeps running).",
      "On Mix, hold SEL and tap a track's black key to hear only its reverb and echoes (wet only)."] },
  env: { name: "ENV", kind: "button", where: "Button row 1",
    what: "Envelope pages: amp envelope, filter, filter envelope, then Mod env 1 and Mod env 2.",
    pages: ["Envelope", "Filter", "Filter env", "Mod env 1", "Mod env 2"],
    tips: ["On a kit: the key's Envelope and Filter, then Kit env and Kit filter.",
      "On the Filter page, PRESETS changes the filter type (lp24, ladder, lp12, hp12, bp12, off)."] },
  lfo: { name: "LFO", kind: "button", where: "Button row 1",
    what: "The track's own LFO. Types: wave, drift, wobble and pump. Page 2 has the type's fourth and fifth knobs.",
    pages: ["LFO", "LFO 2"],
    tips: ["A pump LFO set to 'kicks' ducks just this track on every kick, from any kit."] },
  edit: { name: "EDIT", kind: "button", where: "Button row 1",
    what: "The sound itself: the Engine page and the engine's own pages, then Notes (voice mode, glide, bend, octave) and Output (group, low cut, volume).",
    pages: ["Engine", "(engine pages)", "Notes", "Output"],
    tips: ["Hold EDIT and turn ALGORITHM to switch engine.", "On a kit, the white keys write the shown drum onto the bar's steps.",
      "On COND, WEAVE, THROW and MOD, EDIT opens that aux track's own page."] },
  glo: { name: "GLO", kind: "button", where: "Button row 1",
    what: "Global pages: Mix, FX I, FX II, Master EQ, Master FX, Master filter, Master out and the shared LFO (plus Voices on LOOM-8 SD).",
    pages: ["Mix", "FX I", "FX II", "Master EQ", "Master FX", "Master filter", "Master out", "LFO"],
    tips: ["Every GLO page's SEL list starts with PROJECTS and SETTINGS (Bluetooth, MIDI, theme, autosave…)."] },
  home: { name: "HOME", kind: "button", where: "Button row 2",
    what: "Opens Arrange (scenes, mutes, tempo, groove). Press again for the Song page. Also a shift key, and 'no' when LOOM-8 asks a question.",
    pages: ["Arrange", "Song"],
    tips: ["HOME + REC = undo, HOME + PLAY = redo.", "HOME + turn a knob = back to its default.",
      "HOME + turn SELECT = tempo; HOME + turn PRESETS = change scene."] },
  save: { name: "SAVE", kind: "button", where: "Button row 2",
    what: "Saves now. LOOM-8 also autosaves about three seconds after your last change, once it's stopped and silent.",
    tips: ["Hold SAVE + white 1–3 to save into project slot 1–3.", "On a sound page, hold SAVE + a white key to keep the sound as user preset U1–U16."] },
  arp: { name: "ARP", kind: "button", where: "Button row 2",
    what: "Players (off, arp, strum, hold, random), their extra pages, and Weave last.",
    pages: ["Players", "Players 2", "Hold / octaves", "Weave"],
    tips: ["Hold a step and press ARP to give that step tricks."] },
  seq: { name: "SEQ", kind: "button", where: "Button row 2",
    what: "Opens Steps, where you write patterns. Turn SELECT for the Feel page. Hold SEQ to play the keys and choose what a tap writes.",
    pages: ["Steps", "Feel"],
    tips: ["Hold SEQ + OCT−/OCT+ to move the whole pattern an octave.", "Hold SEQ + PLAY to start from the bar on screen.",
      "On the MOD track, SEQ opens Lanes."] },
  play: { name: "PLAY/STOP", kind: "button", where: "Button row 2",
    what: "Starts every track from step 1, or stops. Green while playing, red while recording.",
    tips: ["Hold REC + PLAY to record live.", "On the Song page it plays from the selected slot; hold SEQ + PLAY there to loop the change.",
      "Holding PLAY while switching on opens m-bootloader's recovery menu (if you installed it)."] },
  rec: { name: "REC", kind: "button", where: "Button row 2",
    what: "Record. Tap while playing to toggle, hold to record only while held. Tap while stopped for step record. Hold while stopped to set CLICK, COUNT, QUANT and MODE.",
    tips: ["Hold REC and turn a knob on a sound page to record its motion.", "Holding REC while switching on enters update mode."] },
  octdown: { name: "OCT−", kind: "button", where: "Left, under the encoders",
    what: "Moves the keys down an octave. On Steps: the previous bar. In step record: back one step.",
    tips: ["Hold a step + OCT− to nudge it earlier.", "On Arrange/Song: scenes 1–16 on the white keys."] },
  octup: { name: "OCT+", kind: "button", where: "Left, under the encoders",
    what: "Moves the keys up an octave. On Steps: the next bar. In step record: skip a step.",
    tips: ["Hold a step + OCT+ to nudge it later.", "On Arrange/Song: scenes 17–32 on the white keys."] },
  screen: { name: "Screen", kind: "screen", where: "Centre",
    what: "Header (page, scene, tempo, battery), the page itself, the tag line (track › pattern › scene), the knob strip, and two help lines saying what the encoders and keys do here.",
    tips: ["Three themes: tape deck, blueprint and b/w (SETTINGS › SCREEN › THEME).",
      "Hold any button (except HOME) for a second to see a card explaining it."] }
};

/* What the 27 keys do in each context. Function receives (type, n) with n = 1-based white/black number. */
LOOM.KEY_CONTEXTS = {
  notes: { label: "Note names", desc: "The keybed spans F3 to G5 at the default octave. OCT−/OCT+ shift it." },
  steps: { label: "Steps (SEQ)", desc: "White keys are the 16 steps of the bar on screen. On a synth track, hold SEQ and play the keys to choose the note the steps write." },
  drums: { label: "Kit keys", desc: "On a kit track the black keys are the eleven drum keys (in every factory kit's layout); on Steps the white keys are the steps they go on." },
  arrange: { label: "Arrange (HOME)", desc: "White keys are scenes (OCT+ for 17–32). Black keys mute notes in the playing scene: T1–T8, COND, THROW, MOD." },
  throws: { label: "Throws", desc: "Lower octave throws on the drums, upper octave on the melodic tracks. Hold to play, let go to return." },
  mix: { label: "Mix (GLO)", desc: "Black keys: tap to mute a track's sound, hold to solo, SEL+tap for wet only. 9 and 10 select FX I / FX II." },
  weave: { label: "WEAVE track", desc: "White keys 1–10 bring in the weave set up on T1–T8, COND and THROW, while held (or latched)." }
};
LOOM.DRUM_KEYS = ["kick", "snare", "closed hat", "open hat", "clap", "low tom", "high tom", "conga", "shaker", "string", "fm blip"];
LOOM.THROW_WHITE = ["mute", "stutter", "repeat", "echo", "build", "floor", "jumble"];
LOOM.THROW_BLACK = ["warble", "pan", "octave", "chop", "ring"];
LOOM.THROW_INFO = {
  mute: "silences the group", stutter: "fast loop from where the throw starts", repeat: "slow loop",
  echo: "loop that repeats and fades", build: "a fill that builds", floor: "four on the floor", jumble: "a random fill",
  warble: "drums high-passed, vibrato on melodic notes", pan: "sounds move across the stereo field",
  octave: "drums up an octave, melodic tracks down an octave", chop: "short notes", ring: "long notes"
};
LOOM.keyLabel = function (ctx, type, n) {
  const k = type === "w" ? LOOM.WHITE_K[n - 1] : LOOM.BLACK_K[n - 1];
  switch (ctx) {
    case "notes": return LOOM.noteName(LOOM.KEY_BASE_MIDI + k).replace("♯", "#");
    case "steps": return type === "w" ? String(n) : "";   /* drum names belong to a kit: see "drums" */
    case "drums": return type === "b" ? LOOM.DRUM_KEYS[n - 1].replace("closed ", "").replace(" blip", "") : String(n);
    case "arrange": return type === "w" ? "S" + n : (n <= 8 ? "T" + n : ["COND", "THRW", "MOD"][n - 9]);
    case "throws": {
      const oct = type === "w" ? (n <= 7 ? 0 : (n <= 14 ? 1 : 2)) : (n <= 5 ? 0 : (n <= 10 ? 1 : 2));
      const idx = type === "w" ? (n - 1) % 7 : (n - 1) % 5;
      if (oct === 2) return type === "w" ? LOOM.THROW_WHITE[idx] : LOOM.THROW_BLACK[idx];
      return type === "w" ? LOOM.THROW_WHITE[idx] : LOOM.THROW_BLACK[idx];
    }
    case "mix": return type === "b" ? (n <= 8 ? "T" + n : (n === 9 ? "FX I" : n === 10 ? "FX II" : "")) : "";
    case "weave": return type === "w" ? (n <= 8 ? "T" + n : n === 9 ? "COND" : n === 10 ? "THRW" : "") : "";
  }
  return "";
};
LOOM.keyInfo = function (ctx, type, n) {
  const k = type === "w" ? LOOM.WHITE_K[n - 1] : LOOM.BLACK_K[n - 1];
  const note = LOOM.noteName(LOOM.KEY_BASE_MIDI + k);
  const base = (type === "w" ? "White key " : "Black key ") + n + " · " + note;
  let body = "";
  switch (ctx) {
    case "notes": body = "Plays " + note + " at the default octave (OCT shifts it)."; break;
    case "steps": body = type === "w" ? "Step " + n + " of the bar on screen. Tap to write the remembered notes (or clear), hold to see velocity, length, chance and pitch." :
      "On a synth track's Steps page it has no step job: hold SEQ and play it to choose the note the steps write. On a kit it picks a drum sound (choose Kit keys above)."; break;
    case "drums": body = type === "b" ? "Drum key " + n + ": " + LOOM.DRUM_KEYS[n - 1] + " in the factory kit layout." : "Step " + n + ": on a kit's Steps page (and its EDIT pages) a tap puts the chosen drum on that step."; break;
    case "arrange": body = type === "w" ? "Scene " + n + " (or " + (n + 16) + " after OCT+). Press to cue it for the next bar; press again to switch now; hold a second to clear." :
      (n <= 8 ? "Mutes T" + n + "'s notes in this scene. Hold a kit's key and press white 1–11 to mute single drums." : "Mutes " + ["the conductor", "the throws", "the MOD track"][n - 9] + " in this scene."); break;
    case "throws": {
      const lab = LOOM.keyLabel("throws", type, n);
      const upper = (type === "w" && n >= 8) || (type === "b" && n >= 6);
      body = (lab ? lab + ": " + LOOM.THROW_INFO[lab] + ". " : "") + (upper ? "Upper octave → melodic tracks." : "Lower octave → drum tracks.");
      if (type === "w" && n >= 15) body = "Beyond the two throw octaves (a third-octave key repeats the layout).";
      if (type === "b" && n === 11) body = "Beyond the two throw octaves.";
      break;
    }
    case "mix": body = type === "b" ? (n <= 8 ? "T" + n + ": tap to mute its sound (notes keep running so reverb tails ring out), hold to solo, SEL+tap for wet only, double-tap to latch a solo." :
      (n <= 10 ? "Selects the " + (n === 9 ? "FX I" : "FX II") + " return strip." : "Not used on Mix.")) : "With a kit track's black key held: white 1–11 mute that kit's single sounds at the mixer."; break;
    case "weave": body = type === "w" && n <= 10 ? "Hold to weave " + LOOM.keyLabel("weave", "w", n) + " (as its ARP › Weave page is set). With latch on, tap to toggle." : "Not used on WEAVE."; break;
  }
  return { title: base, body: body };
};

/* ---------- tricks ---------- */
LOOM.TRICKS = [
  { n: 1, name: "pulse", what: "Plays the step again on the following steps; the steps it covers give way to it.", values: "1–9 times", def: "4" },
  { n: 2, name: "hold", what: "Sustains the note over the following steps; covered steps give way.", values: "1–9 steps", def: "4" },
  { n: 3, name: "ratchet", what: "Retriggers the step several times within its own length.", values: "1–9 hits", def: "2" },
  { n: 4, name: "velocity", what: "Overrides the step's velocity.", values: "4, 8, 16, 32, 64, 100, 112, 127, 0", def: "64" },
  { n: 5, name: "ramp up", what: "The note climbs the scale a little more each time around.", values: "2–6 steps over 1 octave, 2–5 over 3 octaves, random", def: "5 in 1 oct" },
  { n: 6, name: "ramp down", what: "Like ramp up, descending.", values: "as ramp up", def: "5 in 1 oct" },
  { n: 7, name: "random", what: "A different scale note each time around.", values: "as ramp up", def: "5 in 1 oct" },
  { n: 8, name: "glide", what: "Slides into the note (on acid it makes a 303 slide).", values: "10–80 %, off", def: "40 %" },
  { n: 9, name: "bend", what: "A pitch gesture on the note (on a kit it bends the whole kit).", values: "down-up, up-down, bumps, springs, fades, random 1/2", def: "down-up" },
  { n: 10, name: "tonality", what: "How this step follows the conductor; 'ignore' follows nothing.", values: "ignore, transpose, oct up, 5th up, 3rd up, semi up/down, snap 33/66/100 %", def: "5th up" },
  { n: 11, name: "jump", what: "Moves the playhead after the step plays.", values: "to step 1/5/9/13, forward, back, fwd or back, stay, align, random, step 17…253", def: "to 13" },
  { n: 12, name: "cycle lock", what: "The step's locks only apply every Nth time around.", values: "cycle 1–9 (three runs: every Nth, all but the last, only the first)", def: "2" },
  { n: 13, name: "cycle trick", what: "The step's other trick only happens every Nth time around.", values: "as cycle lock", def: "2" },
  { n: 14, name: "cycle step", what: "The whole step only plays every Nth time around.", values: "as cycle lock", def: "2" },
  { n: 15, name: "flam", what: "A soft grace hit, then the real hit a moment later.", values: "1–9 32nds of a step apart", def: "4" }
];

/* ---------- engines ---------- */
LOOM.ENGINES = [
  { id: "knit", family: "synth", presets: 42, color: "--t1", tag: "subtractive, unison",
    good: "basses, brass, strings, stabs, supersaw pads, SH-101 and Juno-style patches",
    knobs: [["wave", "Morphs saw → square → narrow pulse. Put an LFO on it for PWM."],
      ["detune", "Spreads the unison voices (fine at first, wide at the end). With one voice it becomes slow pitch drift."],
      ["voices", "1 to 7 stacked copies of the wave in unison."],
      ["width", "Spreads the unison voices across the stereo field."]],
    pages: ["Engine", "Osc 2 (interval, fine, wave, shape)", "Mod (sync, sweep, cross, sub)", "Levels (osc 2, sub, noise, analog)", "Notes", "Output"],
    notes: ["Hard sync + a filter-envelope sweep on osc 2 = the classic sync lead.", "'analog' adds per-oscillator drift, per-note variation and soft saturation.",
      "SWEEP TO (in SEL) can aim the filter envelope at osc 1's pulse width, Prophet-5 Poly-Mod style.", "OSC 1 LEVEL (in SEL, under the Mod page) turns osc 1 down to 0, so a synced patch plays osc 2 alone.", "The Mod page's sub chooses the sub's wave: sine or square an octave down, or low square or low pulse (narrow) two octaves down, as on the SH-101.", "At most 6 voices (5 with 7-voice unison)."] },
  { id: "rayon", family: "synth", presets: 20, color: "--t2", tag: "FM, 2 or 4 operators",
    good: "e-pianos, bells, mallets, clavs, FM basses and growls",
    knobs: [["bright", "How hard the modulator drives the carrier (the FM index). Softer notes get less."],
      ["ratio", "The modulator's pitch versus the note: left half a detuned 1:1 for beating, right half 0.5:1 to 8:1 including inharmonic bell ratios."],
      ["edge", "Feeds the modulator back into itself, turning its sine toward a saw."],
      ["tine", "A short high partial at the strike, gone within ~¼ s; louder when you play harder. The e-piano 'bark'."]],
    pages: ["Engine", "Sub (fm decay, fm hold, keyscale)", "Ops (ops off/stack/layer, ratio, depth, feedback)", "Notes", "Output"],
    notes: ["'stack' puts ops 3–4 into the modulator for harsher timbres; 'layer' adds a second pair beside the first.", "Try the presets clav, growl bass, digital, layer pad, bell layer."] },
  { id: "jacquard", family: "synth", presets: 14, color: "--t3", tag: "wavetable",
    good: "evolving leads and pads, vocal and glassy tones",
    knobs: [["table", "Nine built-in tables (shapes, nasal, grit, vocal, spiral, fold, octaves, glass, chirp) plus up to 16 of your own."],
      ["scan", "Moves through the table's frames."], ["bend", "Bends (warps) the wave's shape."],
      ["ripple", "Wobbles the wave with a second oscillator, from slow up to audio rate."]],
    pages: ["Engine", "Notes", "Output"],
    notes: ["Tables are kept as 16 frames of 128 samples (2 KB each).", "Your own tables (Serum/Vital-style or single-cycle WAVs) load from the samples page."] },
  { id: "bellows", family: "synth", presets: 9, color: "--t4", tag: "drawbar organ",
    good: "jazz, gospel, rock and church organ, combo organs",
    knobs: [["stops", "The registration: transistor, combo, jazz, gospel, rock, theater, pipe, church."],
      ["pedal", "Adds the low 16' bar (1 = out)."], ["rotor", "Depth of the rotating-speaker swirl (1 = none)."], ["rate", "Speed of the rotor."]],
    pages: ["Engine", "Notes", "Output"], notes: ["Six drawbars under the hood; the knobs run 1–8."] },
  { id: "tartan", family: "synth", presets: 16, color: "--t5", tag: "4-voice chord synth (Chordism)",
    good: "one-finger chord stabs, pads and keys that follow the song",
    knobs: [["chord", "Chord shape: octaves, fifth, minor…half-dim, plus 'in key' and 'conductor' which follow the conductor."],
      ["spread", "Pulls the voicing tighter (below 50) or wider (above 50)."],
      ["rotate", "Rotates which voice gets which level and pan (0–3)."], ["detune", "Each voice a little more detuned than the last."]],
    pages: ["Engine", "Voices (waves, shape, width, fm)", "Morph (morph, amount, pan, sway)", "Notes", "Output"],
    notes: ["'in key' stacks the conductor's scale in thirds on each note: in C major, D gives Dm7 and G gives G7.", "Plays two chords at a time (the new one and the last one's release)."] },
  { id: "cane", family: "synth", presets: 8, color: "--t6", tag: "physical models (Braids)",
    good: "plucked and bowed strings, reeds, flutes, bells, tuned drums",
    knobs: [["model", "pluck, bow, reed, flute, bell, drum."], ["timbre", "Braids' first knob; meaning depends on the model (e.g. ring time, bow pressure)."],
      ["color", "Braids' second knob (e.g. pluck width, bow position)."], ["damp", "LOOM-8's own: darkens the sound; on bell and drum, top partials die first."]],
    pages: ["Engine", "Notes", "Output"], notes: ["At most five voices (each keeps its strings and tubes in memory).", "Bow and breath carry on through legato notes."] },
  { id: "lace", family: "synth", presets: 14, color: "--t7", tag: "modal resonator",
    good: "mallets, church bells, singing bowls, glass, gongs, bowed wire",
    knobs: [["material", "What rings: bar, marimba, church, glass, plate, string, wood, gong, bowl."],
      ["bright", "Level of the higher modes."], ["damp", "How fast the modes die (high ones first)."], ["position", "Where it's struck; each spot leaves out different modes."]],
    pages: ["Engine", "Exciter (exciter, stretch, spread, hardness)", "Notes", "Output"],
    notes: ["Twelve tuned modes per note. Up to five lace notes across all tracks.", "Rings in the amp envelope's release, so its presets use long releases."] },
  { id: "voile", family: "synth", presets: 7, color: "--t8", tag: "voices (Braids)",
    good: "vowels, choirs, whispers, formant leads",
    knobs: [["model", "vosim, vowel, choir, whisper."], ["timbre", "First formant / vowel choice, depending on the model."],
      ["color", "Second formant / formant shift / singer from bass to soprano."], ["breath", "LOOM-8's own: noise in the voice, consonant, or whisper balance."]],
    pages: ["Engine", "Notes", "Output"], notes: ["Turn breath fully up on whisper for a pure whisper."] },
  { id: "acid", family: "synth", presets: 8, color: "--t2", tag: "TB-303 (Open303 + Devilfish)",
    good: "acid lines with real accent and slide behaviour",
    knobs: [["wave", "Saw or square."], ["accent", "How hard accented notes hit."], ["slide", "Slide time, 2–360 ms."], ["tune", "About ±1.5 semitones."]],
    pages: ["Engine", "Sub (drive, type off/soft/rat, shaper)", "Notes", "Output", "ENV: Envelope (attack, decay, acc dec, length)", "ENV: Filter (cutoff, reso, env mod, low cut)"],
    notes: ["Velocity ≥ 112 = accent. A note still sounding when the next starts = slide. A long step = tie.", "The 'glide' trick forces a slide even after a short note.", "Two acid tracks can play at once."] },
  { id: "sample", family: "sample", presets: 18, color: "--t4", tag: "sample player",
    good: "pianos, upright bass, strings, brass, flute, orchestra hits, vinyl",
    knobs: [["sample", "Chooses from the bank (factory sounds, then user 1–32)."], ["start", "Start point, 0–99 %."],
      ["length", "How much of the rest plays (100 % = to the end)."], ["mode", "one-shot, loop, reverse or ping-pong."]],
    pages: ["Engine", "Loop (loop start, loop len — loop modes only)", "Notes", "Output"],
    notes: ["Loop points are crossfaded over 8 ms so they never click.", "The sample's root note plays it at its own rate."] },
  { id: "slice", family: "sample", presets: 11, color: "--t1", tag: "break slicer",
    good: "replaying and re-ordering breaks, jungle, two-step",
    knobs: [["sample", "The loop (a factory break or yours)."], ["slices", "4, 8, 16, 32 even slices, or custom points."],
      ["pitch", "±24 semitones (slower and longer, or faster and shorter)."], ["length", "How much of each slice plays, with tiny fades."]],
    pages: ["Engine", "Slices (with 'custom': select, start, fine, zoom)", "Notes", "Output"],
    notes: ["The root note (F3 at the default octave) plays slice 1, then up chromatically and wrapping.", "Loops tagged with a bar count follow the tempo.", "Mono by default: each slice cuts the one before, like the original break."] },
  { id: "tulle", family: "sample", presets: 9, color: "--t6", tag: "granular",
    good: "pads, drones, frozen moments, shimmers, smears",
    knobs: [["sample", "The source sample."], ["position", "Where in the sample grains come from."],
      ["spray", "Scatters grain position and timing (0 = a steady pitched buzz)."], ["scan", "Moves the position on its own (0 = frozen)."]],
    pages: ["Engine", "Sub (size, density, pitch, width)", "Grain (shape, reverse)", "Notes", "Output"],
    notes: ["Grains 10 ms–0.5 s, 2–60 per second, up to 8 at once per note.", "Up to five tulle notes across all tracks."] },
  { id: "kit", family: "drums", presets: 11, color: "--t1", tag: "11-key drum synth",
    good: "everything percussive: synth drums, 909 circuits, FM metal, samples",
    knobs: [["(per key)", "The four knobs belong to the drum model on the key shown (a second Engine page holds extra knobs on some models)."],
      ["model", "On the Sound page: kick, snare, hat, clap, shaker, tambourine, string, conga, tom, fm, sample, x models, sophie, clang, 909 models."],
      ["random", "A little variation on every hit."], ["pan / volume", "Per key, on the Sound page."]],
    pages: ["Engine (+ Engine 2)", "Sound (model, random, pan, volume)", "Sends (per key)"],
    notes: ["Only three kit tracks can sound at once.", "See the Kit chapter for every model and the eleven factory kits."] },
  { id: "midi", family: "external", presets: 0, color: "--t8", tag: "plays an outside synth",
    good: "sequencing another synth over USB or Bluetooth MIDI",
    knobs: [["knob 1–4", "Each sends a CC on the track's channel (defaults 74, 71, 73, 72)."],
      ["knob 5–8", "On Engine 2 (defaults 1, 75, 91, 93)."], ["MIDI CHANNEL", "In SEL; the track sends and listens on it."], ["KNOB n CC", "In SEL; reassign each knob to CC 0–119."]],
    pages: ["Engine", "Engine 2", "Notes"],
    notes: ["No sound, envelope, filter, LFO, inserts or sends on the FM-1 itself.", "Locks and recorded motion move the CCs too."] }
];

/* ---------- kit ---------- */
LOOM.KIT_MODELS = [
  ["kick", "simple", "pitch, length, punch, tone"], ["snare", "simple", "pitch, length, wires, punch"],
  ["hat", "simple", "pitch, length, metal, focus"], ["clap", "simple", "tone, length, spread, tail"],
  ["shaker", "simple", "color, length, swell, return"], ["tambourine", "simple", "tone, length, jingle, hiss"],
  ["string", "simple", "pitch, length, bright, pluck"], ["conga", "simple", "pitch, length, slide, drive"],
  ["tom", "simple", "pitch, length, sweep, rate"], ["fm", "simple", "pitch, length, mod, feedback"],
  ["sample", "sample", "sample, pitch (±24 st), start, reverse"],
  ["x kick", "x (MACHINEDRUM)", "pitch, length, tone, sweep · click, harm, drive"], ["x snare", "x (MACHINEDRUM)", "pitch, length, tone, snap · wire, body, drive"],
  ["x hat", "x (MACHINEDRUM)", "pitch, length, tone, res · noise, metal, drive"], ["x clap", "x (MACHINEDRUM)", "tone, length, drive"],
  ["x tom", "x (MACHINEDRUM)", "pitch, length, tone, sweep · noise, fm, drive"], ["x rim", "x (MACHINEDRUM)", "pitch, length, tone, sweep · noise, drive"],
  ["x fm", "x (MACHINEDRUM)", "pitch, length, ratio, mod decay · click, index, drive"], ["x noise", "x (MACHINEDRUM)", "tone, length, drive"],
  ["sophie", "FM metal", "pitch, length, color, metal · model, feedback, sweep, crush"], ["clang", "FM metal", "pitch, length, color, metal · model, sweep, feedback, fold"],
  ["909 kick", "909 (9W9)", "pitch, decay, attack, sweep · depth, drive, shape"], ["909 snare", "909 (9W9)", "pitch, decay, snappy, tone · drive, shape"],
  ["909 tom", "909 (9W9)", "pitch, decay, attack, size · drive, shape"], ["909 rim", "909 (9W9)", "pitch, drive, shape"],
  ["909 clap", "909 (9W9)", "tone, tail, drive, shape"], ["909 hat / open", "909 cymbals", "pitch, decay, drive, shape"],
  ["909 ride / crash", "909 cymbals", "pitch, decay, drive, shape"]
];
LOOM.KITS = [
  ["Loom", "The starting kit, tuned to C."], ["Nylon", "All x models (MACHINEDRUM)."], ["Elastane", "All sophie: rubbery, bouncing kick, latex snap."],
  ["Wire", "All clang: hard, metallic, short, folded."], ["Burlap", "Rough and quick, ghost snare on the clap key, a ride."],
  ["Sequin", "Shiny: long boom, full snare and clap, FM toms, driven shaker."], ["Frayed", "Crushed and folded (Sophie's crusher, digisophie's fold)."],
  ["Denim", "Factory 909 samples with sophie toms and x conga/shaker."], ["Linen", "Short and dry: tight kick, ticking hats, small clap."],
  ["Velvet", "Deep: long round kick, 909 clap, dusty hats, round conga."], ["Twill", "The 909's own circuits and cymbals (9W9)."]
];

/* ---------- effects ---------- */
LOOM.EFFECTS = [
  { name: "drive", group: "dirt", knobs: ["amount", "tone (LP 400 Hz–20 kHz)"], mem: false, what: "Saturation that keeps the level steady." },
  { name: "rat", group: "dirt", knobs: ["distort", "filter", "level (80 = unity)"], mem: false, what: "Modelled on the RAT pedal: more gain gets darker." },
  { name: "fold", group: "dirt", knobs: ["amount", "bias"], mem: false, what: "Wavefolder; bias folds one side more." },
  { name: "crush", group: "dirt", knobs: ["amount", "bits/rate balance"], mem: false, what: "Lowers sample rate (left), bits (right) or both (middle)." },
  { name: "ring", group: "dirt", knobs: ["depth", "ratio 0.25:1–7:1"], mem: false, what: "Ring modulation; on a synth track the sine tracks each note's pitch." },
  { name: "tilt", group: "dirt", knobs: ["pivot 150 Hz–6 kHz", "tilt ±6 dB"], mem: false, what: "One-knob tone: darker left, brighter right." },
  { name: "tape", group: "color", knobs: ["amount (wow + saturation)", "tone 1.5–18 kHz"], mem: "on sends/master", what: "Worn tape with wow that deepens." },
  { name: "sampler", group: "color", knobs: ["amount (26 kHz/14-bit → 11 kHz/11-bit)", "tone 2–20 kHz"], mem: false, what: "An old sampler's grain." },
  { name: "lofi", group: "color", knobs: ["rate", "bits", "smooth", "(+ width)"], mem: true, what: "Rate and bit reduction with smoothing." },
  { name: "tremolo", group: "movement", knobs: ["rate (synced or free)", "depth", "pan"], mem: false, what: "Volume wobble that turns into auto-pan as pan goes up." },
  { name: "phaser", group: "movement", knobs: ["freq", "depth", "rate", "(+ feedback)"], mem: false, what: "Sweeping notches." },
  { name: "univibe", group: "movement", knobs: ["rate", "depth", "vibrato"], mem: false, what: "Classic Uni-Vibe chorus; vibrato up for pure pitch wobble." },
  { name: "chorus", group: "movement", knobs: ["rate", "depth", "feedback", "(+ width)"], mem: true, what: "Stereo chorus." },
  { name: "juno", group: "movement", knobs: ["mode I / II / I+II", "tone"], mem: true, what: "The Juno-60's chorus buttons; tone down for a darker bucket-brigade sound." },
  { name: "autowah", group: "movement", knobs: ["sense", "reso", "decay"], mem: false, what: "Envelope-following filter." },
  { name: "delay", group: "space", knobs: ["time 1/32–1/4D", "repeats", "tone"], mem: "a lot", what: "Tempo-synced delay; SEL adds fine, width, wobble, smear. Holds at most 1 s." },
  { name: "rumble", group: "space", knobs: ["decay (≈1.8 s start, up to 8 s)", "tone LP 80–320 Hz"], mem: true, what: "Techno rumble: the kick's tail as a ducking, filtered bass." },
  { name: "reverb", group: "space", knobs: ["size", "decay (plate: motion)", "tone", "(+ type, damp)"], mem: "by type", what: "13 types: lush S, 9 PSX types, lush, shimmer, plate." }
];
LOOM.REVERBS = ["lush S", "PSX room", "PSX studio S", "PSX studio M", "PSX studio L", "PSX hall", "PSX half echo", "PSX space echo", "PSX chaos echo", "PSX one echo", "lush", "shimmer", "plate"];

/* ---------- grooves (from app/seq/seq.c: ticks per 1/16 = 24, full at amount 99) ---------- */
LOOM.GROOVES = {
  "swing": { t: [0, 12], v: [0], rt: false, rv: false },
  "lilt": { t: [0, 6, 0, 4], v: [4], rt: false, rv: true },
  "weave": { t: [0, 0, 8, 0, 0, 0, -4, 0, 0, 0, 8, 0, 0, 0, -4, 0], v: [0, 0, 6, 0, 0, 0, -6, 0, 0, 0, 6, 0, 0, 0, -6, 0], rt: false, rv: false },
  "stretch": { t: [0, 0, 0, 0, -2, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0], v: [0, 0, 0, 0, 10, 0, 0, 0, 0, 0, 0, 0, 10, 0, 0, 0], rt: false, rv: false },
  "drunk": { t: [4, 6], v: [20], rt: true, rv: true },
  "jitter": { t: [2, 3], v: [24], rt: true, rv: true },
  "accent": { t: [0, 1, 1, 1], v: [20, -6, -6, -6, 10, -6, -6, -6, 20, -6, -6, -6, 10, -6, -6, -6], rt: false, rv: false },
  "lazy": { t: [0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0, 1, 2, 1, 0, 1], v: [-10, -16], rt: false, rv: false },
  "push pull": { t: [0, -2, 5, -2], v: [16], rt: false, rv: true },
  "sway": { t: [5], v: [8], rt: true, rv: true },
  "swell": { t: [0, 4], v: [-20, -7, 7, 20], rt: false, rv: false }
};
LOOM.grooveAt = function (arr, i) { return arr[i % arr.length]; };

/* ---------- scales (masks from seq.c, bit 0 = root) ---------- */
LOOM.SCALES = [
  ["major", 0x0AB5], ["minor", 0x05AD], ["dorian", 0x06AD], ["mixolydian", 0x06B5], ["lydian", 0x0AD5],
  ["phrygian", 0x05AB], ["harmonic minor", 0x09AD], ["pentatonic", 0x0295], ["minor pentatonic", 0x04A9], ["chromatic", 0x0FFF]
];
LOOM.scaleNotes = function (mask) { const s = []; for (let i = 0; i < 12; i++) if (mask & (1 << i)) s.push(i); return s; };

/* ---------- MIDI CC maps ---------- */
LOOM.CC_SYNTH = [
  ["7", "level", "level"], ["10", "pan", "pan"], ["91 / 93", "send to FX I / FX II", "every sound's send I / II (same amount)"],
  ["9", "mute (≥ 64 = muted)", "mute"], ["74", "cutoff", "kit bus hi cut"], ["71", "resonance", "kit bus low cut"],
  ["73", "attack", "kit attack"], ["72", "release", "kit length"], ["75", "decay", "–"], ["5", "glide", "–"],
  ["1", "LFO amount", "–"], ["76", "LFO rate (pump: its source)", "–"], ["94 / 95", "Insert 1 / Insert 2 mix", "Insert 1 / Insert 2 mix"],
  ["16–26", "–", "mute sound 1–11"], ["80–90", "–", "pan of sound 1–11"], ["102–112", "–", "level of sound 1–11"],
  ["113–116", "KNOB 1–4 on the page on screen (any channel, unless OTHER CHANNELS is set to ignore)", "same"]
];
LOOM.CC_MASTER = [
  ["7", "return level", "master level"], ["16–18 / 19", "effect knobs 1–3 / return", "EQ low / mid / high / drive"],
  ["20–23", "–", "Master FX: effect / knob 1 / knob 2 / mix"], ["24–27", "–", "drums level / melodic level / comp / pump"],
  ["28", "–", "pump release"], ["29", "–", "Master FX knob 3"], ["30 / 31", "–", "master filter: drums / melodic"],
  ["74 / 75", "low-pass / high-pass", "master filter: whole mix (74)"], ["71", "–", "master filter resonance"],
  ["93", "FX I → FX II feed (channel 9)", "–"]
];

/* ---------- versions (tags from github.com/charlesvestal/fm1-loom) ---------- */
LOOM.VERSIONS = [
  ["v0.5-beta", "2026-10-19", "First public beta tags, with the web samples page.", true],
  ["v0.5.4-beta", "2026-10-20", "Undo covers sounds, master, song and recorded takes; jumps past step 16."],
  ["v0.6.1", "2026-10-22", "Chord mode on Steps: hold a step, tap SEQ and play its new chord."],
  ["v0.7", "2026-10-24", "The breaks leave the firmware and move to the sample bank."],
  ["v0.8", "2026-10-25", "Relicensed (MPL-2.0 for most files); factory samples live in the bank.", true],
  ["v0.8.1", "2026-10-26", "Every FM-1 gets its own Bluetooth name, such as 'FM-1 5132'."],
  ["v0.9", "2026-10-26", "Its own Bluetooth stack (from Optimist): Bluetooth audio out and BT MIDI devices.", true],
  ["v0.9.1", "2026-10-27", "SEL lists reworked; each list reopens on the row you used last."],
  ["v0.9.3", "2026-10-27", "Hold several steps and edit them together."],
  ["v0.10", "2026-10-29", "Each sound on a kit step gets its own chance and tricks."],
  ["v0.12.1", "2026-11-01", "Ping width for the delay's bounce."],
  ["v0.15.1", "2026-11-13", "The install package carries the 909 cymbals and the large type."],
  ["v0.16.2", "2026-11-14", "Clearing steps while step recording (REC + OCT)."],
  ["v0.17", "2026-11-19", "The conductor lights the current chord's root on the keys."],
  ["v0.17.1", "2026-11-20", "Jacquard's picture shows its wavetable frames."],
  ["v0.18", "2026-11-22", "Modulation view follows free-running and shared LFOs."],
  ["v0.19", "2026-11-27", "New engines tulle, lace and tartan; one shared effects list; 64 user presets; the Presets web page.", true],
  ["v0.20.1", "2026-11-29", "Safer backup restore."],
  ["v0.22", "2026-12-02", "The manual rewritten in plain language."],
  ["v0.24.1", "2026-12-04", "A kit's black keys pick and play the key on every sound page."],
  ["v0.25", "2026-12-05", "Arp gate down to about 1 %."],
  ["v0.30–v0.33", "2026-12-10 – 12", "LOOM-8 SD (card build) fixes and polish."],
  ["v0.34", "2026-12-12", "Latest tag when this guide was written.", true]
];

/* ---------- How do I… (our own phrasing) ---------- */
LOOM.HOWTO = [
  ["choose a track", "Turn ALGORITHM (works on any page)."],
  ["write a drum beat", "SEQ → press the drum's black key (1 = kick) → tap white keys for the steps."],
  ["write a note", "On Steps, hold SEQ and play the note, let go, then tap the step's white key."],
  ["write a chord", "On Steps, hold SEQ and hold several keys together, let go, tap a step."],
  ["see or edit a step", "Hold its white key: KNOB 1 velocity, 2 length, 3 chance, 4 pitch."],
  ["make a note longer", "Hold its step and tap a later white key (or turn KNOB 2)."],
  ["nudge a step off the grid", "Hold the step and press OCT− or OCT+."],
  ["add a trick (ratchet, flam, jump…)", "Hold the step, press ARP. KNOB 1/2 = trick 1 and value, KNOB 3/4 = trick 2."],
  ["make a step play only sometimes", "Hold the step and turn KNOB 3 for chance; past 99 % come A:B cycles, FILL, LAST and NOT FILL."],
  ["lock a knob on one step", "Hold the step, press EDIT / ENV / FX / LFO and turn the knob (shown in red)."],
  ["clear a lock or recorded motion", "Hold SEL and turn that knob (hold steps first to clear only theirs)."],
  ["copy a pattern or bar", "On Steps press SEL → COPY PATTERN / COPY BAR; go elsewhere → SEL → PASTE."],
  ["make a variation", "SEL on Steps → COPY TO EMPTY; or HOME → tap an empty scene key to copy the scene."],
  ["double a pattern's length", "SEL on Steps → DOUBLE PATTERN."],
  ["transpose or rotate a pattern", "SEL on Steps → SHIFT NOTES or ROTATE; turn ALGORITHM for the amount."],
  ["change how long a step is", "On Steps turn KNOB 3 (track scale): 1, 2, 3, 4, 5, 6, 8 or 16 sixteenths; black key 9 makes it half a sixteenth."],
  ["switch pattern", "On Steps turn KNOB 1; while playing it waits for the bar line."],
  ["record live", "Hold REC and press PLAY (or tap REC while playing)."],
  ["record step by step", "While stopped, tap REC on Steps; play notes; OCT+ skips, OCT− goes back."],
  ["set click, count-in, quantize, record mode", "Hold REC while stopped and turn KNOB 1–4."],
  ["record a knob movement", "While playing, hold REC on a sound page and turn the knob."],
  ["undo / redo", "HOME + REC / HOME + PLAY (one level)."],
  ["set the tempo", "HOME → KNOB 1 (hold HOME for tenths), or HOME + turn SELECT anywhere."],
  ["change the sound", "EDIT → turn PRESETS. SEL → PRESET to choose by name."],
  ["change the engine", "Hold EDIT and turn ALGORITHM (or SEL → ENGINE)."],
  ["save a sound as a preset", "On a sound page hold SAVE + white key (U1–U16) or SEL → SAVE AS PRESET (U1–U64)."],
  ["edit one drum", "On a kit: EDIT → press the drum's black key; SELECT for model, random, pan, volume."],
  ["shape one drum's envelope or filter", "On a kit: ENV → press the drum's black key; SELECT for its filter."],
  ["put an effect on a track", "FX → turn PRESETS (or SEL to pick from the list); KNOB 4 = mix."],
  ["send to reverb / delay", "FX → SELECT to Sends; KNOB 1 = FX I, KNOB 2 = FX II."],
  ["change the send effects", "GLO → SELECT to FX I or FX II; PRESETS chooses the effect, KNOB 4 = return."],
  ["put an effect on the whole mix", "GLO → SELECT to Master FX."],
  ["make the mix pump with the kick", "GLO → SELECT to Master out → KNOB 4 (pump). SEL for source and release."],
  ["DJ-filter the drums or the mix", "GLO → SELECT to Master filter: KNOB 1 drums, 2 melodic, 3 whole mix (left LP, right HP)."],
  ["mute / solo / wet only", "GLO (Mix): tap black key = mute, hold = solo, SEL + tap = wet only."],
  ["mute a track in one scene only", "HOME (Arrange): press its black key."],
  ["make a new scene", "HOME → tap an empty white key (copies the playing scene)."],
  ["chain scenes into a song", "HOME → HOME again (Song page): press white keys to add scenes; KNOB 3 = bars."],
  ["loop the change into a song slot", "On Song, select the slot, hold SEQ and press PLAY."],
  ["add a riser before a slot", "On Song, select the slot → SEL → RISER (1, 2 or 4 bars)."],
  ["throw an effect live", "FX → SELECT to Throws (or the THROW track): hold keys, lower octave = drums."],
  ["set the key and chords", "ALGORITHM to COND → EDIT. Play chords; SEQ to write them on steps."],
  ["let a bass line lead the chords", "COND → EDIT → SELECT to Follow → press the track's black key."],
  ["harmonize a track to the chords", "On the track: EDIT → SEL → FOLLOWS CONDUCTOR → harmony (or degree)."],
  ["arpeggiate", "ARP → KNOB 1 to arp; KNOB 2/3/4 rate, pattern, range."],
  ["strum chords from one key", "ARP → KNOB 1 to strum. Hold up to eight keys to teach it a chord."],
  ["generate a melody", "ARP → KNOB 1 to random; tap steps for active slots; hold a step + SEQ to choose the note pool."],
  ["weave two patterns", "ARP → SELECT to Weave: black key = source track, white key = its pattern, KNOB 3 = rule."],
  ["sweep a filter over 32 bars", "ALGORITHM to MOD → SEQ → SEL → choose track/page/knob → ADD LANE; set values on steps."],
  ["sweep several tracks with one LFO", "GLO → SELECT to LFO; press black keys for tracks; KNOB 4 = destination."],
  ["stop every sound at once", "Hold SEL and press PLAY."],
  ["load another project", "GLO → SEL → PROJECTS; choose a slot, SEL."],
  ["listen on Bluetooth headphones", "GLO → SEL → SETTINGS → BLUETOOTH → AUDIO DEVICE."],
  ["load my own samples", "Open the LOOM-8 samples page in Chrome/Edge with the FM-1 on USB; add files; Send."],
  ["export a WAV, stems or MIDI", "Make a backup, then open the LOOM-8 export page and choose song or scene."],
  ["get new random sounds for T2–T8", "HOME → SEL → RANDOMIZE T2 TO T8."]
];

/* ---------- glossary ---------- */
LOOM.GLOSSARY = [
  ["beat", "The steady pulse you nod to. Four beats make a bar."],
  ["bar", "A group of four beats; 16 steps on LOOM-8."],
  ["BPM (tempo)", "Beats per minute: how fast the music goes. Set on HOME with KNOB 1."],
  ["note", "A fixed pitch with a letter name (C, D, E…). Black keys are the sharps (C♯, D♯…)."],
  ["semitone", "The smallest step between notes: one key to the very next one."],
  ["octave", "12 semitones; the same note name at twice the frequency."],
  ["scale", "A set of notes that sound good together, like C major or A minor."],
  ["key", "The home note of a scale, and the scale the song uses."],
  ["chord", "Three or more notes played together."],
  ["frequency (Hz)", "How many times per second a sound wave repeats; higher sounds higher."],
  ["harmonics", "Quieter copies of a note at 2×, 3×, 4× its frequency; they make the tone colour."],
  ["oscillator", "The part of a synth that makes the raw wave (sine, saw, square…)."],
  ["filter", "Takes harmonics away; a low-pass makes a sound darker as you turn the cutoff down."],
  ["cutoff / resonance", "Where the filter starts cutting, and how much it boosts right at that point."],
  ["envelope (ADSR)", "How a note's level changes over time: attack, decay, sustain, release."],
  ["LFO", "A slow wave that moves a knob for you, again and again (vibrato, wobble)."],
  ["velocity", "How hard a note is played, 1–127."],
  ["voices / polyphony", "How many notes can sound at once; mono plays one, poly plays chords."],
  ["sample", "A recording played back as a sound."],
  ["pan", "Where a sound sits between left and right."],
  ["mute / solo", "Silence a track / hear only that track."],
  ["MIDI", "The language music gear uses to send notes, knob moves and timing to each other."],
  ["track", "T1–T8: one sound plus its eight patterns. After them come aux tracks COND, THROW, WEAVE, MOD."],
  ["pattern", "P1–P8 per track; up to 256 steps (16 bars). All patterns share room for 320 bars per project."],
  ["step", "One cell: up to four notes, two tricks, a chance and locks. On a kit, any of the eleven sounds."],
  ["trick", "Something a step does as it plays (15 kinds); two per step."],
  ["lock", "A knob value stored on a step (parameter lock). Shown in red."],
  ["lane", "A MOD-track automation line for one knob over many bars, with a shape."],
  ["scene", "S1–S32: which pattern each track plays, note mutes, the conductor's key, the MOD pattern."],
  ["song", "A chain of scene slots, each with a bar count, optional riser."],
  ["engine", "How a track makes sound: 9 synths, 3 sample engines, the kit, midi (and multi on LOOM-8 SD)."],
  ["preset", "176 factory sounds plus 64 user slots (U1–U64) and 8 user kits."],
  ["player", "What the keys and steps feed: arp, strum, hold or random."],
  ["conductor", "COND: key, scale and current chord that following tracks obey."],
  ["throw", "A momentary performance effect on the drum or melodic group."],
  ["weave", "Crossing a track's pattern with another, by bars, steps, rhythm or pitch."],
  ["groove", "A timing-and-velocity feel; type per project, amount per track pattern."],
  ["pump", "Ducking on the kick: Master out (whole mix) or a track's pump LFO."],
  ["insert", "One of a track's two effect slots, in series after its filter."],
  ["send", "How much a track feeds the shared FX I / FX II effects."],
  ["group", "Drums or melodic: decides throws, fills and which master filter a track gets."],
  ["track scale", "How many sixteenths one step lasts (½ to 16)."],
  ["A:B cycle", "A step condition: plays on the A-th of every B passes."],
  ["FILL / LAST / NOT FILL", "Step conditions tied to an upcoming scene change."],
  ["wet only", "A mixer state where only a track's sends are heard."]
];
