/* LOOM-8 guide: the Live FM-1's explainer. LOOM-8 tells its screen reader what is on the screen (the page, the track
   and the four knobs) and what changed (a knob turned). This file turns that text into plain words: which page you're
   on, which button gets you there, what it's for, and what each knob does. Written for this guide from the LOOM-8
   0.34 manual and firmware source (MPL-2.0, Charles Vestal). */
(function () {
  "use strict";
  const L = window.LOOM = window.LOOM || {};

  /* ---------- pages, by the name the firmware gives them ---------- */
  const P = (btn, what, ch) => ({ btn, what, ch });
  const ENGINE_EXTRA = "More of this engine's own knobs. Turn SELECT to move between the engine's pages.";
  const PAGES = {
    "arrange": P("HOME", "Scenes for the whole project: white keys pick a scene, black keys mute a track's notes in it. The knobs set tempo, groove, and the track's pattern in this scene.", "#arrange"),
    "song": P("HOME", "The song: scenes in a row, each for a number of bars. White keys add a scene after the selected slot.", "#arrange"),
    "steps": P("SEQ", "Where you write the track's pattern. White keys are the 16 steps of the bar on screen; OCT− and OCT+ show other bars.", "#steps"),
    "feel": P("SEQ", "How the pattern plays: quantize for recording, the default note length, groove, and smoothing locks into ramps.", "#steps"),
    "engine": P("EDIT", "The sound itself: the engine and its four main knobs. PRESETS picks a preset; hold EDIT and turn ALGORITHM to change the engine.", "#engines"),
    "notes": P("EDIT", "How the track plays notes: voice mode, glide, bend range and octave. The same four knobs on every synth.", "#engines"),
    "output": P("EDIT", "The track's group (drums or melodic), its low cut and its volume.", "#engines"),
    "sub": P("EDIT", ENGINE_EXTRA, "#engines"), "osc 2": P("EDIT", "Knit's second oscillator: its interval, fine tune, wave and shape.", "#engines"),
    "mod": P("EDIT", "Knit's Mod page: osc 2 shapes osc 1 (sync, sweep, cross) and you choose the sub's wave.", "#engines"),
    "levels": P("EDIT", "Knit's mixer: osc 2, sub, noise, and analog drift.", "#engines"),
    "ops": P("EDIT", "Rayon's operators 3 and 4: off, stacked or layered, and their ratio, depth and feedback.", "#engines"),
    "grain": P("EDIT", "Tulle's grain shape and direction.", "#engines"), "exciter": P("EDIT", "What sets lace ringing: the exciter, stretch, spread and hardness.", "#engines"),
    "voices": P("EDIT on tartan, GLO on LOOM-8 SD", "On tartan: the four voices' waves, shape, width and FM. Under GLO on LOOM-8 SD: how many voices are in use.", "#engines"),
    "morph": P("EDIT", "Tartan's voices move: how loud each is, where each sits, and a slow sway.", "#engines"),
    "loop": P("EDIT", "The sample's loop: where it starts and how long it is (loop modes only).", "#engines"),
    "slices": P("EDIT", "The break's slices: pick one and move its start (custom slices).", "#engines"),
    "engine 2": P("EDIT", "The second page of knobs: a drum model's extra knobs, or a MIDI track's knobs 5 to 8.", "#kit"),
    "sound": P("EDIT on a kit", "The shown drum key: its model, random variation, pan and volume. Black keys pick the key.", "#kit"),
    "envelope": P("ENV", "The amp envelope: how each note's volume rises, holds and fades.", "#shaping"),
    "filter": P("ENV", "The filter makes the sound darker or brighter. PRESETS changes its type.", "#shaping"),
    "filter env": P("ENV", "A second envelope that moves the filter on every note.", "#shaping"),
    "kit env": P("ENV on a kit", "The whole kit's envelope: delay, attack, random and length for every key.", "#kit"),
    "kit filter": P("ENV on a kit", "The kit's bus, after the keys are mixed: low cut, compression, drive, high cut.", "#kit"),
    "mod env 1": P("ENV", "An extra envelope on every note, aimed at one knob (its target is in SEL).", "#shaping"),
    "mod env 2": P("ENV", "A second extra envelope on every note, aimed at one knob (its target is in SEL).", "#shaping"),
    "insert 1": P("FX", "An effect on this track only. PRESETS picks the effect; KNOB 4 is its mix.", "#fx"),
    "insert 2": P("FX", "A second effect on this track only, after Insert 1. PRESETS picks it; KNOB 4 is its mix.", "#fx"),
    "sends": P("FX (EDIT on a kit)", "How much goes to the shared effects FX I and FX II, plus pan and level.", "#fx"),
    "throws": P("FX", "Throws: hold a key for a moment of stutter, echo, build and more. Lower octave for drums, upper for the rest.", "#throws"),
    "lfo": P("LFO", "An LFO: a repeating movement aimed at one setting, like a wobble on the filter.", "#shaping"),
    "lfo 2": P("LFO", "The LFO's extra knobs: which knob of its target it moves, and its shape or envelope.", "#shaping"),
    "players": P("ARP", "Players play the keys for you: off, arp, strum, hold or random.", "#players"),
    "players 2": P("ARP", "The player's second page: for the arp, gate, style, glide and stereo.", "#players"),
    "players 3": P("ARP", "The random player's octave range.", "#players"),
    "hold": P("ARP", "The arp's hold, and KEYS: notes, or a chord on each key.", "#players"),
    "weave": P("ARP", "Weave another track's pattern into this one: from which track, which pattern, and the rule.", "#weave"),
    "mix": P("GLO", "The mixer. Black keys mute (tap) and solo (hold); the knobs are the sends, pan and level.", "#mix"),
    "fx i": P("GLO", "The first shared send effect, which every track can feed. KNOB 4 is how loud it comes back.", "#fx"),
    "fx ii": P("GLO", "The second shared send effect. KNOB 4 is how loud it comes back.", "#fx"),
    "master eq": P("GLO", "EQ and drive on the whole mix.", "#mix"),
    "master fx": P("GLO", "One effect on the whole mix. KNOB 4 is the mix; at 0 it's off.", "#mix"),
    "master filter": P("GLO", "DJ filters: drums, melodic tracks and the whole mix. Left is low-pass, right is high-pass, off in the middle.", "#mix"),
    "master out": P("GLO", "The drums and melodic levels, the compressor, and pump (the mix ducks on each kick).", "#mix"),
    "setup": P("GLO", "Lights, MIDI clock, notes out and the screen theme.", "#midi"),
    "lanes": P("SEQ on the MOD track", "The MOD track's lanes: knob moves that play back over many bars.", "#mod"),
    "follow": P("EDIT on COND", "Which track's notes set the conductor's chords.", "#conductor"),
    "debug": P("GLO", "LOOM-8's own numbers: how busy it is, voices in use, dropouts.", "#internals")
  };
  const GLO_LFO = P("GLO", "The shared LFO: one movement every track can feel, aimed at one target.", "#shared-lfo");

  /* ---------- knobs: "page|name" first, then the name alone ---------- */
  const STEP = { "pattern": "Which of the track's 8 patterns plays. While it plays, the new one comes in at the next bar line.",
    "length": "How many steps the pattern has, up to 256 (16 bars).",
    "scale": "How long one step lasts, in sixteenths. 4 makes one step a beat.",
    "groove": "How much of the project's groove (swing or another feel) this track gets." };
  const K = {
    "steps|pattern": STEP.pattern, "steps|length": STEP.length, "steps|scale": STEP.scale, "steps|groove": STEP.groove,
    "held|velocity": "How hard the held step plays.", "held|length": "How long the held step's note lasts.",
    "held|chance": "How often the held step plays: a percentage, A:B cycles, FILL, LAST or NOT FILL.",
    "held|pitch": "The held step's note (on a kit, the sound's tuning).",
    "trick 1": "The held step's first trick: pulse, ratchet, flam and more.", "trick 2": "The held step's second trick.",
    "value": "How much of the trick to its left.",
    "tempo": "The project's speed in beats per minute. Hold HOME and turn KNOB 1 for tenths.",
    "arrange|groove": "The project's groove: straight, swing, lilt, drunk and more. Each track takes as much as its amount says.",
    "arrange|amount": "How much of the groove this track gets.",
    "arrange|pattern": "Which pattern this track plays in this scene.", "mod pat": "Which MOD pattern plays in this scene.",
    "quant": "How much live-recorded notes snap to the steps: 0 keeps your timing, 100 puts them on the step.",
    "feel|gate": "How long notes last on steps with no length of their own, as a percentage of a step.",
    "feel|groove": STEP.groove,
    "feel|shape": "Turns the track's locks into ramps: each lock moves smoothly toward the next.",
    "lanes|pattern": "Which MOD pattern this is.", "lanes|length": "How many steps the MOD pattern has.", "lanes|scale": "How long one step of the MOD pattern lasts.",
    "mode": "Voice mode: poly, mono, legato or retrig.",
    "porta": "Portamento: how long each note glides from the last one's pitch.",
    "bend": "The pitch bend range: off, 1 to 7 semitones, or an octave.",
    "octave": "Moves the whole sound up or down, up to two octaves each way.",
    "group": "Puts the track with the drums or the melodic tracks. That decides which throws, fills and master filter it gets.",
    "output|low cut": "Takes the lows out of each note before the filter (off at 0, then 20 Hz to 2 kHz). Thins pads so they sit above the bass.",
    "volume": "How loud this sound is.",
    "attack": "How quickly the sound rises when a note starts.",
    "decay": "How quickly it falls from its peak.",
    "sustain": "The level it holds at while the key stays down.",
    "release": "How long it fades after you let go.",
    "cutoff": "Where the filter starts cutting. Lower is darker, higher is brighter.",
    "reso": "Resonance: a ringing peak at the cutoff. High values whistle.",
    "env": "How far the filter envelope moves the cutoff, up or down. 0 is in the middle.",
    "keytrack": "How much higher notes open the filter.",
    "env mod": "How far the 303's envelope opens the filter.", "acc dec": "How quickly an accented note's filter sweep falls.",
    "envelope|length": "How long a held note takes to fade.",
    "mod env 1|amount": "How far the envelope pushes its target: right pushes up, left pulls down, 0 in the middle.",
    "mod env 2|amount": "How far the envelope pushes its target: right pushes up, left pulls down, 0 in the middle.",
    "kit env|delay": "Waits a moment before every key's sound starts.", "kit env|attack": "Softens the start of every key's hit.",
    "kit env|random": "Varies every key's knobs a little on each hit.", "kit env|length": "Makes every key's sound longer or shorter.",
    "low cut": "Takes out the lows below this point.", "high cut": "Takes out the highs above this point.",
    "comp": "Compression: evens out loud and soft hits so they sound denser.",
    "drive": "Pushes the sound into saturation.",
    "delay": "Waits a moment before the sound starts.", "hold": "How long it stays at full level before it decays.",
    "model": "The drum model on this key (kick, snare, hat, clap, fm and more).",
    "random": "A little variation on every hit.",
    "fx i": "How much goes to the shared send effect FX I.", "fx ii": "How much goes to the shared send effect FX II.",
    "pan": "Where it sits from left to right.", "level": "How loud it is in the mix.",
    "effect": "Which effect is in this slot. PRESETS changes it too.",
    "mix": "From dry to wet: how much of the effect you hear. At 0 it's off.",
    "return": "How loud the send effect comes back into the mix.",
    "tone": "Brighter or darker.",
    "send to fx ii": "How much of FX I goes on into FX II.",
    "lfo|type": "The LFO's kind: wave, drift, wobble or pump.",
    "lfo|rate": "How fast it moves. Left: synced to the tempo, from 2/1 to 1/64. Right: free, in Hz.",
    "lfo|amount": "How far it moves its target, either way. 0 is in the middle.",
    "lfo|target": "What it moves: the synth's knobs, the envelope, the filter, or the voice (volume, pitch, pan, Insert 1).",
    "control": "Which knob of the target it moves.",
    "lfo 2|shape": "The wave's shape: square, sine, ramp, saw or random.",
    "envelope": "Makes the LFO start or swell on each note.", "vibrato": "How much the wobble bends the pitch.",
    "source": "What makes the pump duck: a track, the conductor, the metronome, or kicks from every kit.",
    "glo lfo|shape": "The shared LFO's wave: sine, triangle, saw up, saw down, square or random. Off stops it.",
    "glo lfo|rate": "How fast it moves: from 16 bars to 1/16 synced, then free in Hz.",
    "glo lfo|amount": "How far it moves its target, either way. 0 is in the middle.",
    "glo lfo|target": "What it moves: cutoff, resonance, pitch, pan, volume, FX I, FX II or Insert 1.",
    "player": "What plays the keys: off, arp, strum, hold or random.",
    "players|rate": "How fast the arp plays, from 1/4 dotted to 1/64.",
    "players|pattern": "The arp's order: up, down, bounce, bounce+, played or random.",
    "range": "How many octaves the arp climbs.",
    "gate": "How long each played note lasts, up to touching the next.",
    "style": "The arp's style.", "glide": "Glide between the arp's notes.", "stereo": "Spreads the arp's notes across left and right.",
    "keys": "notes: the arp plays the keys you hold. chords: each key gives the arp a whole chord in the conductor's key.",
    "density": "The chance that a step sounds.", "new note": "The chance the notes change when a cycle ends.",
    "new beat": "The chance the rhythm changes when a cycle ends.", "late %": "The chance a step comes a little late.",
    "vel %": "The chance a step's velocity changes.", "gate %": "The chance a step's note length changes.",
    "oct down": "How many octaves below the step's own a note may go.", "oct up": "How many octaves above the step's own a note may go.",
    "players 3|length": "How long one cycle is, in steps (1 to 64).",
    "from": "The track whose pattern is woven in. Black keys pick it too.",
    "weave|pattern": "Which of that track's patterns is woven in.",
    "keep": "The rule: what the woven result takes from each pattern (rhythm, pitch and so on).",
    "plays": "always: as soon as it's set. on WEAVE: only while the WEAVE track's key is on.",
    "latch": "On: a tap keeps a throw going until you tap again.",
    "mix|fx i": "This track's send to FX I.", "mix|fx ii": "This track's send to FX II.",
    "low": "The whole mix's bass.", "mid": "The whole mix's middle.", "high": "The whole mix's treble.",
    "drums": "The drums' level in the mix.", "melodic": "The melodic tracks' level in the mix.",
    "master out|comp": "A compressor on the whole mix.",
    "pump": "How much everything but the drums ducks on each kick and swells back.",
    "pump by": "What drives the pump.",
    "master out|release": "How quickly the pump swells back.",
    "master out|level": "The whole mix's output level.",
    "drums lp": "The drums' filter is a low-pass now: further left is darker, the middle is off.",
    "drums hp": "The drums' filter is a high-pass now: further right is thinner, the middle is off.",
    "mel lp": "The melodic tracks' filter is a low-pass now: further left is darker, the middle is off.",
    "mel hp": "The melodic tracks' filter is a high-pass now: further right is thinner, the middle is off.",
    "mix lp": "The whole mix's filter is a low-pass now: further left is darker, the middle is off.",
    "mix hp": "The whole mix's filter is a high-pass now: further right is thinner, the middle is off.",
    "master filter|drums": "The drums' filter: left low-pass, right high-pass, off in the middle.",
    "master filter|melodic": "The melodic tracks' filter: left low-pass, right high-pass, off in the middle.",
    "master filter|mix": "The whole mix's filter: left low-pass, right high-pass, off in the middle.",
    "res": "Resonance for the master filters.",
    "lights": "How the panel's lights behave.", "clock": "MIDI clock: whether LOOM-8 leads, follows or ignores it.",
    "notes out": "Whether the tracks' notes also go out over MIDI.", "theme": "The screen's look: tape deck, blueprint or b/w.",
    "click": "The metronome while you record.", "count": "Count-in before recording: off, 1 bar, 2 bars or first note.",
    "rec|mode": "What a recording does: auto, overdub, replace or extend.",
    /* engine pages beyond the engine's four (from the manual) */
    "interval": "How far osc 2 sits above or below the note, up to 24 semitones.",
    "fine": "Fine-tunes it, up to 50 cents either way.", "sync": "Restarts osc 2 with osc 1's cycle: the classic sync sound.",
    "sweep": "Lets the filter envelope raise osc 2's pitch (with sync: a sync lead).",
    "cross": "Lets osc 2 move osc 1's frequency, for metallic and growling tones.",
    "sub": "The sub oscillator under the note.", "osc 2": "How loud osc 2 is (0 turns it off).", "noise": "Adds noise.",
    "analog": "Makes knit drift and vary like an analog synth. 0 is exact.",
    "fm decay": "How quickly the FM brightness falls after the strike.", "fm hold": "How long the FM brightness holds first.",
    "keyscale": "How much brightness changes across the keyboard.", "ops": "Rayon's ops 3 and 4: off, stacked into the modulator, or layered.",
    "ratio": "The operators' pitch ratio.", "depth": "How much they modulate.", "feedback": "Feeds the sound back into itself for grit.",
    "waves": "The four voices' waves.", "fm": "Lets the first voice bend the other three, for bells and metal.",
    "morph": "How loud each voice is, from sixteen shapes.", "sway": "Slowly moves each voice's shape, a quarter cycle apart.",
    "size": "How long each grain is.", "pitch": "Transposes it.",
    "exciter": "What sets the modes ringing.", "stretch": "Stretches the modes apart.", "spread": "Spreads the voices or modes.",
    "hardness": "How hard the strike is.", "loop start": "Where the loop starts.", "loop len": "How long the loop is.",
    "shaper": "How square the square wave is (wave on square only).", "acid|type": "The distortion: off, soft or rat.",
    "reverse": "Plays grains backwards."
  };
  const GENERIC = "Turn it and watch the value on screen. The two lines at the bottom of the screen say what the controls do here.";

  const lc = (s) => String(s || "").toLowerCase().trim();
  const ENG = () => L.ENGINES || [], EFX = () => L.EFFECTS || [];

  /* the page announcement: "Steps, page 1 of 2. T1 kit, P1, S1: PATTERN 1, LENGTH 45, SCALE 1, GROOVE 0." */
  function parseFront(raw) {
    const m = /^(.+?)(?:, page (\d+) of (\d+)| page)(?:\. ([^:]*))?(?:: (.*))?$/.exec(raw.replace(/\s+/g, " ").trim());
    if (!m) return null;
    const knobsTxt = (m[5] || "").split(/\. /)[0].replace(/\.$/, "");
    return { name: m[1].trim(), n: m[2] ? +m[2] : 0, of: m[3] ? +m[3] : 0, tag: (m[4] || "").trim(),
      knobs: knobsTxt ? knobsTxt.split(/, (?=[A-Za-z])/).map((s) => s.trim()).filter(Boolean) : [] };
  }
  /* "LENGTH 45" -> "length"; "fx II 30%" -> "fx ii"; "drums LP 2.1 kHz" -> "drums lp" */
  const KNOWN = () => Object.keys(K).map((k) => k.split("|").pop());
  function knobName(item, known) {
    const s = lc(item);
    let best = "";
    (known || []).concat(KNOWN()).forEach((n) => { n = lc(n); if (n && (s === n || s.startsWith(n + " ")) && n.length > best.length) best = n; });
    if (best) return best;
    const w = s.split(" ");
    if (/^t\d pat$/.test(w.slice(0, 2).join(" "))) return w.slice(0, 2).join(" ");
    return w.length > 1 ? w.slice(0, -1).join(" ") : s;
  }

  /* a master filter's knob is named by its value ("mix", "mix LP", "mix HP"): one knob all the same */
  const slotOf = (n) => lc(n).replace(/^mel( (lp|hp))?$/, "melodic").replace(/^(drums|melodic|mix) (lp|hp)$/, "$1");
  const state = { page: null, knobs: [], held: false, last: "", engine: "", effect: "", kind: "page" };

  function engineOf(tag) {
    const m = /\bT\d+ ([a-z]+)/i.exec(tag || "");
    const id = m && lc(m[1]);
    return ENG().some((e) => e.id === id) ? id : "";
  }
  function effectOf(tag) {
    const words = lc(tag).split(/[ ,]+/);
    const e = EFX().find((x) => words.indexOf(x.name) >= 0);
    return e ? e.name : "";
  }
  function pageKey() {
    const p = state.page; if (!p) return "";
    const n = lc(p.name);
    if (n === "lfo" && state.knobs.some((k) => /^shape$/.test(knobName(k)))) return "glo lfo";
    return n;
  }
  function pageInfo() {
    const k = pageKey(); if (!k) return null;
    return k === "glo lfo" ? GLO_LFO : PAGES[k] || null;
  }

  /* what one knob does, here */
  function knobInfo(name) {
    const n = lc(name), pk = pageKey();
    const ctx = state.held && pk === "steps" ? "held" : pk;
    const slot = /^(insert [12]|fx i|fx ii|master fx)$/.test(pk);
    if (slot && state.effect && !/^(mix|return|effect)$/.test(n)) {
      const e = EFX().find((x) => x.name === state.effect);
      const kn = e && e.knobs.find((s) => lc(s).startsWith(n));
      if (kn) return `${state.effect}: ${kn}. ${e.what}`;
    }
    if (pk === "engine" && state.engine) {
      const e = ENG().find((x) => x.id === state.engine);
      const kn = e && e.knobs.find((x) => lc(x[0]) === n);
      if (kn) return kn[1];
    }
    if (pk === "envelope" && state.engine === "acid" && n === "length") return K["envelope|length"];
    if (pk === "sub" && state.engine === "acid" && n === "type") return K["acid|type"];
    if (/^t\d pat$/.test(n)) return K["arrange|pattern"];
    return K[ctx + "|" + n] || K[pk + "|" + n] || (/^mod env/.test(pk) && K["mod env 1|" + n]) || K[n] || GENERIC;
  }

  /* a message from the firmware: what kind it is, and what changed */
  /* short messages LOOM-8 flashes over the screen ("STEP RECORD play to add notes"): the title, what it means */
  const MSGS = {
    "STEP RECORD": "Step record is on (REC tapped while stopped). Each note or chord you play lands on the next step. Tap REC again to stop.",
    "RECORDING": "Live recording is on: what you play is written into the pattern as it loops. Press REC to stop.",
    "RECORD OFF": "Recording stopped. What you played stays in the pattern.",
    "LOOPING": "The song now loops this scene instead of moving on.",
    "SOLO": "Only this track plays now. Tap again to end the solo.",
    "SOLO OFF": "Every track plays again.",
    "LEARN": "Turn any knob on any page: it becomes this MOD lane's target.",
    "NUDGE": "The held step moved earlier (minus) or later (plus) inside its slot.",
    "PLAY FROM BAR": "Playback started from the bar on screen (SEQ held + PLAY).",
    "OCTAVE": "The keys now play this many octaves up or down.",
    "ALL NOTES OFF": "Every sound was cut at once (SEL held + PLAY). The song keeps playing.",
    "WOVEN IN": "This pattern now borrows its rhythm from the pattern named here.",
    "WEAVE OFF": "This track plays its own rhythm again.",
    "LOOKING": "Bluetooth is searching for headphones or speakers.",
    "SAVED": "The project is stored on the FM-1.",
    "NOT SAVED": "Saving failed; the number says why. Try SAVE again.",
    "CAN'T": "LOOM-8 refused that action; the rest of the line says why."
  };
  const DONE = ["LOCKS CLEARED", "STEP CLEARED", "STEPS CLEARED", "PRESET SAVED", "NEW PROJECT", "COPIED TO", "KIT SAVED",
    "CLEARED", "COPIED", "PASTED", "ROTATED", "DUPLICATED", "RECORDED", "LOADED", "SCRAMBLED", "RANDOMIZED", "RESET",
    "INSERTED", "DELETED", "REMOVED", "SHIFTED", "DOUBLED", "LANE ADDED", "NEW SCENE", "FORGOTTEN", "UNDO", "REDO"];
  const MSG_KEYS = Object.keys(MSGS).sort((a, b) => b.length - a.length);
  function msgOf(raw) {
    const t = MSG_KEYS.find((k) => raw === k || raw.indexOf(k + " ") === 0);
    if (t) return { title: t, rest: raw.slice(t.length).trim(), what: MSGS[t] };
    const d = DONE.find((k) => raw === k || raw.indexOf(k + " ") === 0);   /* LOOM-8's "done" banners */
    if (d) return { title: d, rest: raw.slice(d.length).trim(), what: "" };
    return null;
  }

  function onRaw(raw) {
    raw = String(raw || "").trim(); if (!raw) return null;
    const f = parseFront(raw);
    if (f && (PAGES[lc(f.name)] || f.n || / page$/.test(raw.split(".")[0]))) {
      state.page = f; state.knobs = f.knobs; state.last = ""; state.kind = "page";
      state.held = f.knobs.some((k) => /^(velocity|chance)\b/i.test(k));
      const e = engineOf(f.tag); if (e) state.engine = e;
      state.effect = effectOf(f.tag) || effectOf(f.knobs.join(" "));
      return "page";
    }
    if (/ list\. /.test(raw)) { state.kind = "list"; return "list"; }
    if (/ button\. /.test(raw) && /^[A-Z+\-/ ]+ button\./.test(raw)) { state.kind = "card"; return "card"; }
    if (/: /.test(raw)) return "hint";                 /* the two hint lines ("white keys: steps. SELECT: page.") */
    if (/^(Play|Stop|Play, count-in|Scene \d+)$/.test(raw)) return "state";
    const msg = msgOf(raw);
    /* a knob turned: "LENGTH 45", or several: "cutoff 2.1 kHz, reso 30%" */
    const known = state.knobs.map((k) => knobName(k)), slots = known.map(slotOf);
    const parts = raw.replace(/\.$/, "").split(/, (?=[A-Za-z])/);
    const hit = parts.map((p) => knobName(p, known)).filter((n) => slots.indexOf(slotOf(n)) >= 0);
    if (hit.length) {
      state.last = hit[hit.length - 1]; state.kind = "page";
      /* keep the page's knob list current */
      parts.forEach((p) => { const i = slots.indexOf(slotOf(knobName(p, known))); if (i >= 0) state.knobs[i] = p; });
      return "knob";
    }
    if (msg) { state.msg = msg; state.kind = "msg"; return "msg"; }
    return "other";
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* the explainer, short (two lines) or full */
  function html(full) {
    if (state.kind === "list") return `<b>A SEL list</b> <span class="muted">(press SEL to open, HOME to go back)</span>: this page's settings and actions. Turn SELECT to move, ALGORITHM to change a value, and press SEL to choose.`;
    if (state.kind === "card") return `<b>A help card</b>: holding a button shows what it does. Let go to close it.`;
    const p = state.page, info = pageInfo();
    if (!p) return `<span class="muted">Switch it on, then press a button or turn a knob: I'll explain each page and knob here.</span>`;
    const where = [info && info.btn, p.n ? `page ${p.n} of ${p.of}` : ""].filter(Boolean).join(" · ");
    let h = `<b>${esc(p.name)}</b>${where ? ` <span class="muted">(${esc(where)})</span>` : ""}: ${esc(info ? info.what : "A page of " + (state.engine || "this track") + "'s settings.")}`;
    const names = state.knobs.map((k) => knobName(k));
    if (state.kind === "msg" && state.msg) {
      const m = state.msg;
      h = `<b>${esc(m.title)}</b>${m.rest ? " " + esc(m.rest) : ""}: ${esc(m.what || "Done: LOOM-8 confirms what you just did.")}` +
        (full ? "<br>" + h : ` <span class="muted">· on ${esc(p.name)}</span>`);
    } else if (state.last) {
      const i = names.map(slotOf).indexOf(slotOf(state.last));
      h = `<b>${i >= 0 ? "KNOB " + (i + 1) + " · " : ""}${esc(state.last)}</b>: ${esc(knobInfo(state.last))}` + (full ? "<br>" + h : ` <span class="muted">· on ${esc(p.name)}</span>`);
    }
    if (full) {
      if (names.length) h += `<ul class="emu-ex-knobs">${names.map((n, i) => `<li><b>KNOB ${i + 1} · ${esc(n)}</b>: ${esc(knobInfo(n))}</li>`).join("")}</ul>`;
      if (info && info.ch) h += `<a href="${info.ch}" class="emu-ex-link">More in the guide ›</a>`;
    }
    return h;
  }

  L.liveExplain = { onRaw, html, state, parseFront, knobName, knobInfo, PAGES, K };
})();
