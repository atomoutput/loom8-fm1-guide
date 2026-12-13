/* LOOM-8 FM-1 Field Guide — "Sound and music from zero" labs.
   Small Web Audio toys for someone who has never made music or used a synth.
   They teach general ideas (pitch, waveforms, filters, envelopes, rhythm); they are not LOOM-8's sound. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const nn = (m) => NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const ftom = (f) => 69 + 12 * Math.log2(f / 440);
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
  const R = (id, lbl, min, max, val, step) => `<label class="ctrl">${lbl}<input type="range" id="${id}" min="${min}" max="${max}" step="${step || 1}" value="${val}"><output id="${id}-o"></output></label>`;

  let ctx = null, out = null;
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      out = ctx.createGain(); out.gain.value = 0.35;
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 10;
      out.connect(lim); lim.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const noAudio = (el) => { if (el) el.innerHTML = "<b>No sound here:</b> this browser doesn't support Web Audio."; };

  /* one short note: oscillator → lowpass → envelope */
  function blip(m, opts) {
    const c = ac(); if (!c) return;
    const o = Object.assign({ wave: "triangle", len: 0.5, a: 0.005, d: 0.25, s: 0.35, r: 0.25, vel: 0.8, cut: 5000, when: 0 }, opts || {});
    const t = c.currentTime + 0.01 + o.when;
    const osc = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    osc.type = o.wave; osc.frequency.value = mtof(m);
    f.type = "lowpass"; f.frequency.value = o.cut;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.vel, t + o.a);
    g.gain.setTargetAtTime(o.vel * o.s, t + o.a, Math.max(0.01, o.d / 3));
    const off = t + Math.max(o.len, o.a);
    g.gain.cancelScheduledValues(off); g.gain.setValueAtTime(g.gain.value || o.vel * o.s, off);
    g.gain.setTargetAtTime(0, off, Math.max(0.01, o.r / 3));
    osc.connect(f); f.connect(g); g.connect(out);
    osc.start(t); osc.stop(off + o.r * 2 + 0.1);
  }

  /* ---------- canvas helpers ---------- */
  function fitCanvas(cv) {
    const w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height, dpr = window.devicePixelRatio || 1;
    if (w && cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext("2d"); if (!g) return null;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    return { g, W: cv.width, H: cv.height, s: dpr };
  }
  function label(k, txt) {
    const g = k.g, s = k.s, room = g.canvas.width - 16 * s;
    g.fillStyle = "#9a8c78"; let px = 11;
    g.font = `${px * s}px system-ui, sans-serif`;
    while (px > 9 && g.measureText(txt).width > room) { px -= 0.5; g.font = `${px * s}px system-ui, sans-serif`; }
    if (g.measureText(txt).width <= room) { g.fillText(txt, 8 * s, 15 * s); return; }
    // still too long: break onto two lines at a space
    const w = txt.split(" "); let a = "";
    while (w.length && g.measureText((a ? a + " " : "") + w[0]).width <= room) a = (a ? a + " " : "") + w.shift();
    g.fillText(a, 8 * s, 14 * s); g.fillText(w.join(" "), 8 * s, (15 + px + 2) * s);
  }
  const WAVES = {
    sine: (p) => Math.sin(2 * Math.PI * p),
    triangle: (p) => 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5),
    square: (p) => ((p % 1) < 0.5 ? 1 : -1),
    sawtooth: (p) => 2 * (p % 1) - 1,
  };
  const HARM = {
    sine: (n) => (n === 1 ? 1 : 0),
    triangle: (n) => (n % 2 ? 1 / (n * n) : 0),
    square: (n) => (n % 2 ? 1 / n : 0),
    sawtooth: (n) => 1 / n,
  };
  const WAVE_WORDS = {
    sine: "a <b>sine</b> is the purest sound there is: one frequency and nothing else. Soft, round, like a flute or a whistle.",
    triangle: "a <b>triangle</b> adds a few quiet odd harmonics: still soft, a little hollow, like a recorder.",
    square: "a <b>square</b> has strong odd harmonics: hollow and buzzy, like an old video game or a clarinet.",
    sawtooth: "a <b>saw</b> has every harmonic: bright and buzzy, like brass or strings. Most classic synth sounds start here, because a filter can take away what you don't want.",
  };

  /* ---------- A. what a sound is: pitch, loudness, waveform ---------- */
  function initWave() {
    const host = $("#b-wave"); if (!host) return;
    host.innerHTML = `<div class="controls">${R("bw-pitch", "pitch (how high)", 0, 100, 40)}${R("bw-loud", "loudness", 0, 100, 60)}
      <label class="ctrl">wave shape<select id="bw-shape"><option value="sine">sine</option><option value="triangle">triangle</option><option value="square">square</option><option value="sawtooth">saw</option></select></label>
      <button class="btn primary" id="bw-play">▶ Play tone</button></div>
      <div class="grid2"><canvas class="scope" id="bw-scope" aria-label="Picture of the sound wave"></canvas><canvas class="scope" id="bw-harm" aria-label="Harmonics of the sound"></canvas></div>
      <div class="explain" id="bw-explain"></div>`;
    let osc = null, gain = null;
    const freq = () => 55 * Math.pow(2, (+$("#bw-pitch").value / 100) * 5); // 55 Hz … 1760 Hz
    function draw() {
      const f = freq(), loud = +$("#bw-loud").value / 100, shape = $("#bw-shape").value, m = Math.round(ftom(f));
      $("#bw-pitch-o").textContent = `${f.toFixed(0)} Hz · close to ${nn(m)}`;
      $("#bw-loud-o").textContent = Math.round(loud * 100) + " %";
      const k = fitCanvas($("#bw-scope"));
      if (k) {
        const { g, W, H } = k, ms = 20; // show 20 milliseconds
        g.strokeStyle = "#ffffff18"; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
        g.strokeStyle = "#e6b432"; g.lineWidth = 2 * k.s; g.beginPath();
        for (let x = 0; x <= W; x++) { const t = (x / W) * ms / 1000; const y = H / 2 - WAVES[shape](t * f) * loud * (H * 0.42); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke(); label(k, `20 milliseconds of sound: ${Math.round(f * 0.02)} waves fit in`);
      }
      const h = fitCanvas($("#bw-harm"));
      if (h) {
        const { g, W, H } = h, N = 16, bw = W / N;
        for (let n = 1; n <= N; n++) { const a = HARM[shape](n) * loud; g.fillStyle = n === 1 ? "#e6b432" : "#46aaa0"; g.fillRect((n - 1) * bw + 3, H - 6 - a * (H - 30), bw - 6, a * (H - 30)); }
        label(h, "harmonics: the note itself (left) plus quieter copies at 2×, 3×, 4×…");
      }
      $("#bw-explain").innerHTML = `<b>Sound is air shaking.</b> The line on the left is how a speaker cone moves back and forth. ` +
        `How many times per second it shakes is the <b>frequency</b>, counted in hertz (Hz): more shakes sound <b>higher</b>. Right now it's ${f.toFixed(0)} Hz, near the note ${nn(m)}. ` +
        `How far it moves is the <b>amplitude</b>, which you hear as <b>loudness</b>. ` +
        `The <b>shape</b> of the wave is the tone colour (timbre): ${WAVE_WORDS[shape]}`;
      if (osc && ctx) { osc.type = shape; osc.frequency.setTargetAtTime(f, ctx.currentTime, 0.02); gain.gain.setTargetAtTime(loud * 0.5, ctx.currentTime, 0.02); }
    }
    ["bw-pitch", "bw-loud", "bw-shape"].forEach((id) => { $("#" + id).addEventListener("input", draw); $("#" + id).addEventListener("change", draw); });
    $("#bw-play").addEventListener("click", () => {
      const b = $("#bw-play");
      if (osc) { const o = osc; gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03); setTimeout(() => o.stop(), 200); osc = null; b.textContent = "▶ Play tone"; return; }
      const c = ac(); if (!c) return noAudio($("#bw-explain"));
      osc = c.createOscillator(); gain = c.createGain(); gain.gain.value = 0;
      osc.type = $("#bw-shape").value; osc.frequency.value = freq();
      osc.connect(gain); gain.connect(out); osc.start(); b.textContent = "■ Stop tone"; draw();
    });
    window.addEventListener("resize", draw);
    draw();
  }

  /* ---------- keyboard builder (FM-1 range F3–G5 = 53–79) ---------- */
  function keyboard(host, lo, hi, onKey) {
    host.classList.add("minikb");
    host.innerHTML = "";
    for (let m = lo; m <= hi; m++) {
      const k = document.createElement("button");
      k.type = "button"; k.className = "k" + (isBlack(m) ? " b" : ""); k.dataset.m = m;
      k.innerHTML = `<span>${nn(m).replace(/\d+$/, "")}</span>`; k.setAttribute("aria-label", nn(m));
      k.addEventListener("pointerdown", (e) => { e.preventDefault(); onKey(m, k); });
      k.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onKey(m, k); } });
      host.appendChild(k);
    }
    if (window.pianoLayout) window.pianoLayout(host);
    return (fn) => host.querySelectorAll(".k").forEach((k) => fn(k, +k.dataset.m));
  }
  const flash = (k) => { k.classList.add("on"); setTimeout(() => k.classList.remove("on"), 250); };

  /* ---------- B. notes, octaves, semitones ---------- */
  function initKeys() {
    const host = $("#b-keys"); if (!host) return;
    host.innerHTML = `<div id="bkey-kb"></div><div class="explain" id="bkey-explain">Press any key. This drawing has the same 27 keys as the FM-1, from F3 to G5.</div>`;
    let last = null;
    keyboard($("#bkey-kb"), 53, 79, (m, k) => {
      if (!ac()) return noAudio($("#bkey-explain"));
      blip(m); flash(k);
      let s = `<b>${nn(m)}</b>: ${mtof(m).toFixed(1)} Hz, a ${isBlack(m) ? "black" : "white"} key. `;
      if (last !== null && last !== m) {
        const d = m - last, a = Math.abs(d);
        const word = a === 12 ? "exactly <b>one octave</b>: the same note name, twice (or half) the frequency" : a % 12 === 0 ? `<b>${a / 12} octaves</b>` : `<b>${a} semitone${a > 1 ? "s" : ""}</b>${a > 12 ? ` (an octave and ${a - 12} more)` : ""}`;
        s += `From ${nn(last)} you went ${d > 0 ? "up" : "down"} ${word}.`;
      } else s += "Now press another key to see the distance between them.";
      $("#bkey-explain").innerHTML = s; last = m;
    });
  }

  /* ---------- C. keys, scales, chords ---------- */
  const SCALES_B = {
    major: { steps: [0, 2, 4, 5, 7, 9, 11], words: "sounds bright and settled (most pop songs, \"Happy Birthday\")" },
    minor: { steps: [0, 2, 3, 5, 7, 8, 10], words: "sounds darker or more serious (much techno, hip-hop and film music)" },
    "minor pentatonic": { steps: [0, 3, 5, 7, 10], words: "has only five notes and almost nothing can sound wrong (blues, rock and trap riffs)" },
  };
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
  function initScale() {
    const host = $("#b-scale"); if (!host) return;
    host.innerHTML = `<div class="controls"><label class="ctrl">key (home note)<select id="bs-key">${NAMES.map((n, i) => `<option value="${i}"${i === 9 ? " selected" : ""}>${n}</option>`).join("")}</select></label>
      <label class="ctrl">scale<select id="bs-scale">${Object.keys(SCALES_B).map((s) => `<option${s === "minor" ? " selected" : ""}>${s}</option>`).join("")}</select></label>
      <button class="btn primary" id="bs-play">▶ Play the scale</button></div>
      <div id="bs-kb"></div><div class="controls" id="bs-chords"></div><div class="explain" id="bs-explain"></div>`;
    const each = keyboard($("#bs-kb"), 53, 79, (m, k) => { blip(m); flash(k); });
    function inScale(m) { const key = +$("#bs-key").value, st = SCALES_B[$("#bs-scale").value].steps; return st.includes((((m - key) % 12) + 12) % 12); }
    function scaleNotes() { const key = +$("#bs-key").value, st = SCALES_B[$("#bs-scale").value].steps; const root = 53 + ((key - 5 + 12) % 12); return { root, st }; /* F3…E4, inside the FM-1 range */ }
    function chord(i) {
      const { root, st } = scaleNotes(), n = st.length;
      return [0, 2, 4].map((j) => { const idx = i + j; return root + st[idx % n] + 12 * Math.floor(idx / n); });
    }
    function quality(c) { const a = c[1] - c[0], b = c[2] - c[0]; return a === 4 && b === 7 ? "major" : a === 3 && b === 7 ? "minor" : a === 3 && b === 6 ? "diminished" : a === 3 && b === 8 ? "" : ""; }
    function draw() {
      each((k, m) => { k.classList.toggle("inscale", inScale(m)); k.classList.remove("chord"); });
      const sc = $("#bs-scale").value, key = NAMES[+$("#bs-key").value], st = SCALES_B[sc].steps;
      const box = $("#bs-chords");
      if (st.length === 7) {
        box.innerHTML = st.map((_, i) => { const c = chord(i), q = quality(c); return `<button class="btn" data-ch="${i}">${ROMAN[i]} · ${nn(c[0]).replace(/\d+$/, "")}${q === "minor" ? "m" : q === "diminished" ? "°" : ""}</button>`; }).join("");
        box.querySelectorAll("[data-ch]").forEach((b) => b.addEventListener("click", () => {
          if (!ac()) return noAudio($("#bs-explain"));
          const c = chord(+b.dataset.ch); c.forEach((m) => blip(m, { len: 0.9, vel: 0.5 }));
          each((k, m) => k.classList.toggle("chord", c.includes(m)));
          $("#bs-explain").innerHTML = `<b>${b.textContent.split(" · ")[1]}</b> is the chord built on step ${+b.dataset.ch + 1} of the scale: take a note, skip one, take one, skip one, take one (${c.map(nn).join(", ")}). ${quality(c) === "major" ? "A <b>major</b> chord sounds bright." : quality(c) === "minor" ? "A <b>minor</b> chord sounds darker." : "A <b>diminished</b> chord sounds tense and wants to move on."} Try I → VI → III → VII, or I → IV → V → I.`;
        }));
      } else box.innerHTML = `<span class="small muted">Chords are shown for seven-note scales; pick major or minor to try them.</span>`;
      $("#bs-explain").innerHTML = `A <b>scale</b> is a set of notes that sound good together. <b>${key} ${sc}</b> ${SCALES_B[sc].words}. Its notes have the dotted outline; <b>${key}</b> is the <b>key</b>, the home note that the music keeps coming back to. ` +
        `If you only play outlined keys, you can't hit a "wrong" note. A <b>chord</b> is three or more notes played together: press the buttons to hear the chords that live in this scale.`;
    }
    $("#bs-key").addEventListener("change", draw); $("#bs-scale").addEventListener("change", draw);
    $("#bs-play").addEventListener("click", () => {
      if (!ac()) return noAudio($("#bs-explain"));
      const { root, st } = scaleNotes(); const ns = st.map((s) => root + s).concat([root + 12]);
      ns.forEach((m, i) => { blip(m, { when: i * 0.28, len: 0.22 }); setTimeout(() => each((k, km) => { if (km === m) flash(k); }), i * 280); });
    });
    draw();
  }

  /* ---------- drums for the rhythm lab ---------- */
  function drum(kind, t) {
    const c = ctx; if (!c) return;
    const g = c.createGain(); g.connect(out);
    if (kind === "kick") {
      const o = c.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); o.start(t); o.stop(t + 0.4); return;
    }
    const len = kind === "snare" ? 0.18 : 0.05, buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = buf;
    f.type = kind === "snare" ? "bandpass" : "highpass"; f.frequency.value = kind === "snare" ? 1800 : 7000;
    g.gain.setValueAtTime(kind === "snare" ? 0.8 : 0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    n.connect(f); f.connect(g); n.start(t);
    if (kind === "snare") { const o = c.createOscillator(), g2 = c.createGain(); o.frequency.value = 190; g2.gain.setValueAtTime(0.5, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(g2); g2.connect(out); o.start(t); o.stop(t + 0.12); }
  }

  /* ---------- D. rhythm: beats, bars, tempo, steps ---------- */
  const BEATS = {
    "four on the floor (house)": { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },
    "rock beat": { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    "hip-hop": { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14, 15] },
    "empty": { kick: [], snare: [], hat: [] },
  };
  function initRhythm() {
    const host = $("#b-rhythm"); if (!host) return;
    const rows = ["kick", "snare", "hat"];
    host.innerHTML = `<div class="controls">${R("br-bpm", "tempo (BPM)", 60, 180, 100)}
      <label class="ctrl">start from<select id="br-pre">${Object.keys(BEATS).map((k) => `<option>${k}</option>`).join("")}</select></label>
      <button class="btn primary" id="br-play">▶ Play</button></div>
      <div class="seqrow"><div class="lbl">count</div>${Array.from({ length: 16 }, (_, i) => `<div class="c off${i % 4 ? "" : " beat"}" data-cnt="${i}">${["1", "e", "&", "a"][i % 4] === "1" ? i / 4 + 1 : ["1", "e", "&", "a"][i % 4]}</div>`).join("")}</div>
      ${rows.map((r) => `<div class="seqrow" data-row="${r}"><div class="lbl">${r}</div>${Array.from({ length: 16 }, (_, i) => `<div class="c click${i % 4 ? "" : " beat"}" data-i="${i}" role="button" tabindex="0" aria-label="${r} step ${i + 1}"></div>`).join("")}</div>`).join("")}
      <div class="explain" id="br-explain"></div>`;
    const grid = { kick: new Set(), snare: new Set(), hat: new Set() };
    const COL = { kick: "a", snare: "y", hat: "g" };
    function paint() {
      rows.forEach((r) => host.querySelectorAll(`[data-row="${r}"] .c`).forEach((c) => { c.className = "c click" + (+c.dataset.i % 4 ? "" : " beat") + (grid[r].has(+c.dataset.i) ? " " + COL[r] : ""); }));
    }
    function load() { const p = BEATS[$("#br-pre").value]; rows.forEach((r) => { grid[r] = new Set(p[r]); }); paint(); }
    rows.forEach((r) => host.querySelectorAll(`[data-row="${r}"] .c`).forEach((c) => {
      const tog = () => { const i = +c.dataset.i; grid[r].has(i) ? grid[r].delete(i) : grid[r].add(i); paint(); if (!timer && ac()) drum(r, ctx.currentTime + 0.01); };
      c.addEventListener("click", tog); c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } });
    }));
    function words() {
      const bpm = +$("#br-bpm").value;
      $("#br-bpm-o").textContent = bpm + " BPM";
      $("#br-explain").innerHTML = `The <b>beat</b> is the pulse you tap your foot to. <b>Tempo</b> is how fast it goes, in beats per minute: ${bpm} BPM is one beat every ${(60 / bpm).toFixed(2)} seconds. ` +
        `Beats come in groups of four called a <b>bar</b> (count "1 2 3 4"). Split each beat in four ("1 e & a") and you get the 16 <b>steps</b> of a bar. ` +
        `Click squares to turn sounds on or off; the row of squares is a <b>pattern</b>, and it repeats over and over. A machine that plays patterns for you is a <b>sequencer</b>: that's most of what LOOM-8 is.`;
    }
    let timer = null, step = 0, next = 0;
    function tick() {
      const sx = 60 / +$("#br-bpm").value / 4;
      while (next < ctx.currentTime + 0.1) {
        rows.forEach((r) => { if (grid[r].has(step)) drum(r, next); });
        const s = step, delay = Math.max(0, (next - ctx.currentTime) * 1000);
        setTimeout(() => host.querySelectorAll("[data-cnt]").forEach((c) => c.classList.toggle("y", +c.dataset.cnt === s)), delay);
        step = (step + 1) % 16; next += sx;
      }
    }
    $("#br-play").addEventListener("click", () => {
      const b = $("#br-play");
      if (timer) { clearInterval(timer); timer = null; b.textContent = "▶ Play"; host.querySelectorAll("[data-cnt]").forEach((c) => c.classList.remove("y")); return; }
      if (!ac()) return noAudio($("#br-explain"));
      step = 0; next = ctx.currentTime + 0.05; timer = setInterval(tick, 25); tick(); b.textContent = "■ Stop";
    });
    $("#br-bpm").addEventListener("input", words); $("#br-pre").addEventListener("change", load);
    load(); words();
  }

  /* ---------- E. filter ---------- */
  function initFilter() {
    const host = $("#b-filter"); if (!host) return;
    host.innerHTML = `<div class="controls">${R("bf-cut", "cutoff (KNOB 1 on ENV › Filter)", 0, 100, 55)}${R("bf-res", "resonance", 0, 100, 20)}
      <button class="btn primary" id="bf-play">▶ Play a saw chord</button></div>
      <canvas class="scope" id="bf-svg" aria-label="What the filter lets through"></canvas><div class="explain" id="bf-explain"></div>`;
    let nodes = null;
    const cut = () => 60 * Math.pow(200, +$("#bf-cut").value / 100); // 60 Hz … 12 kHz
    const Q = () => 0.7 + (+$("#bf-res").value / 100) * 14;
    function draw() {
      const fc = cut(), q = Q();
      $("#bf-cut-o").textContent = fc < 1000 ? fc.toFixed(0) + " Hz" : (fc / 1000).toFixed(1) + " kHz";
      $("#bf-res-o").textContent = $("#bf-res").value;
      const k = fitCanvas($("#bf-svg"));
      if (k) {
        const { g, W, H } = k, fx = (x) => 30 * Math.pow(20000 / 30, x / W);
        // harmonics of the saw chord as faint bars
        [110, 130.8, 164.8].forEach((f0) => { for (let n = 1; f0 * n < 20000; n++) { const x = W * Math.log(f0 * n / 30) / Math.log(20000 / 30); g.fillStyle = "#ffffff12"; g.fillRect(x, H * 0.2 + (H * 0.7) * (1 - 1 / n), 2 * k.s, (H * 0.7) / n); } });
        g.strokeStyle = "#46aaa0"; g.lineWidth = 2.5 * k.s; g.beginPath();
        for (let x = 0; x <= W; x += 2) { const r = fx(x) / fc, mag = 1 / Math.sqrt((1 - r * r) ** 2 + (r / q) ** 2), db = 20 * Math.log10(mag); const y = H * 0.25 - db * (H * 0.012); x ? g.lineTo(x, Math.min(H, y)) : g.moveTo(x, Math.min(H, y)); }
        g.stroke(); label(k, "low ← frequency → high · the green line is how much of each frequency gets through");
      }
      $("#bf-explain").innerHTML = `A <b>filter</b> takes harmonics away. This one is a <b>low-pass</b>: it lets low frequencies pass and cuts the highs above the <b>cutoff</b>. ` +
        `Turn cutoff down and the bright saw goes dark and muffled, like music through a wall; turn it up and it opens. <b>Resonance</b> makes a peak right at the cutoff, giving a whistling, squelchy edge (the "acid" sound). ` +
        `Starting with a bright wave and filtering it is called <b>subtractive synthesis</b>.`;
      if (nodes && ctx) { nodes.f.frequency.setTargetAtTime(fc, ctx.currentTime, 0.03); nodes.f.Q.setTargetAtTime(q, ctx.currentTime, 0.03); }
    }
    $("#bf-cut").addEventListener("input", draw); $("#bf-res").addEventListener("input", draw);
    $("#bf-play").addEventListener("click", () => {
      const b = $("#bf-play");
      if (nodes) { const n = nodes; n.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => n.o.forEach((o) => o.stop()), 300); nodes = null; b.textContent = "▶ Play a saw chord"; return; }
      const c = ac(); if (!c) return noAudio($("#bf-explain"));
      const f = c.createBiquadFilter(), g = c.createGain(); f.type = "lowpass"; f.frequency.value = cut(); f.Q.value = Q(); g.gain.value = 0;
      const o = [45, 48, 52].map((m) => { const x = c.createOscillator(); x.type = "sawtooth"; x.frequency.value = mtof(m); x.connect(f); x.start(); return x; });
      f.connect(g); g.connect(out); g.gain.setTargetAtTime(0.25, c.currentTime, 0.05); nodes = { f, g, o }; b.textContent = "■ Stop";
    });
    window.addEventListener("resize", draw);
    draw();
  }

  /* ---------- F. envelope (ADSR) ---------- */
  const ENV_PRE = { pluck: [0, 25, 0, 20], pad: [70, 60, 70, 75], organ: [0, 0, 100, 5], brass: [20, 40, 60, 30] };
  function initEnv() {
    const host = $("#b-env"); if (!host) return;
    host.innerHTML = `<div class="controls">${R("be-a", "attack", 0, 100, 5)}${R("be-d", "decay", 0, 100, 35)}${R("be-s", "sustain", 0, 100, 50)}${R("be-r", "release", 0, 100, 35)}</div>
      <div class="controls"><button class="btn primary" id="be-play">Hold me to play ▶</button>${Object.keys(ENV_PRE).map((k) => `<button class="btn" data-pre="${k}">${k}</button>`).join("")}</div>
      <canvas class="scope" id="be-cv" aria-label="Envelope shape"></canvas><div class="explain" id="be-explain"></div>`;
    const sec = (v) => 0.002 + Math.pow(+v / 100, 2) * 3; // 2 ms … 3 s
    const P = () => ({ a: sec($("#be-a").value), d: sec($("#be-d").value), s: +$("#be-s").value / 100, r: sec($("#be-r").value) });
    function draw() {
      const p = P();
      ["a", "d", "r"].forEach((k) => { $("#be-" + k + "-o").textContent = p[k] < 1 ? Math.round(p[k] * 1000) + " ms" : p[k].toFixed(2) + " s"; });
      $("#be-s-o").textContent = Math.round(p.s * 100) + " %";
      const k = fitCanvas($("#be-cv"));
      if (k) {
        const { g, W, H } = k, hold = 0.8, total = p.a + p.d + hold + p.r, X = (t) => 10 * k.s + (t / total) * (W - 20 * k.s), Y = (v) => H - 12 * k.s - v * (H - 34 * k.s);
        g.fillStyle = "#ffffff0a"; g.fillRect(X(0), 0, X(p.a + p.d + hold) - X(0), H);
        g.strokeStyle = "#e6b432"; g.lineWidth = 2.5 * k.s; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(p.a), Y(1)); g.lineTo(X(p.a + p.d), Y(p.s)); g.lineTo(X(p.a + p.d + hold), Y(p.s)); g.lineTo(X(total), Y(0)); g.stroke();
        g.fillStyle = "#cdbfa8"; g.font = `${12 * k.s}px system-ui`;
        [["A", p.a / 2], ["D", p.a + p.d / 2], ["S", p.a + p.d + hold / 2], ["R", p.a + p.d + hold + p.r / 2]].forEach(([l, t]) => g.fillText(l, X(t) - 4 * k.s, H - 1 * k.s));
        label(k, "loudness over time · shaded part = while the key is held");
      }
      $("#be-explain").innerHTML = `An <b>envelope</b> shapes how a sound changes over time, from the moment you press a key until after you let go. ` +
        `<b>Attack</b>: how long it takes to get loud (short = a hit, long = a swell). <b>Decay</b>: how fast it falls after that. <b>Sustain</b>: the level it stays at while you hold the key. <b>Release</b>: how long it fades after you let go. ` +
        `Together: <b>ADSR</b>. Try the buttons: a pluck has no sustain, a pad swells and fades slowly, an organ is on/off.`;
    }
    ["a", "d", "s", "r"].forEach((k) => $("#be-" + k).addEventListener("input", draw));
    let v = null;
    const start = (e) => {
      if (e) e.preventDefault(); if (v) return;
      const c = ac(); if (!c) return noAudio($("#be-explain"));
      const p = P(), t = c.currentTime + 0.01, g = c.createGain(), f = c.createBiquadFilter();
      f.type = "lowpass"; f.frequency.value = 2500; g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.5, t + p.a); g.gain.setTargetAtTime(0.5 * p.s, t + p.a, p.d / 3 + 0.001);
      const o = [57, 64].map((m) => { const x = c.createOscillator(); x.type = "sawtooth"; x.frequency.value = mtof(m); x.connect(f); x.start(t); return x; });
      f.connect(g); g.connect(out); v = { g, o }; $("#be-play").classList.add("primary");
    };
    const stop = () => {
      if (!v || !ctx) return; const p = P(), t = ctx.currentTime, n = v;
      n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.setTargetAtTime(0, t, p.r / 3 + 0.001);
      n.o.forEach((o) => o.stop(t + p.r * 2 + 0.1)); v = null;
    };
    const b = $("#be-play");
    b.addEventListener("pointerdown", start); b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop);
    b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) start(e); });
    b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") stop(); });
    host.querySelectorAll("[data-pre]").forEach((x) => x.addEventListener("click", () => { ENV_PRE[x.dataset.pre].forEach((val, i) => { $("#be-" + "adsr"[i]).value = val; }); draw(); }));
    window.addEventListener("resize", draw);
    draw();
  }

  /* ---------- G. LFO ---------- */
  function initLfo() {
    const host = $("#b-lfo"); if (!host) return;
    host.innerHTML = `<div class="controls">${R("bl-rate", "rate (speed)", 1, 100, 30)}${R("bl-depth", "amount", 0, 100, 40)}
      <label class="ctrl">what it moves<select id="bl-tgt"><option value="pitch">pitch (vibrato)</option><option value="volume">volume (tremolo)</option><option value="filter">filter cutoff (wah)</option></select></label>
      <button class="btn primary" id="bl-play">▶ Play</button></div><div class="explain" id="bl-explain"></div>`;
    let n = null;
    const rate = () => 0.1 * Math.pow(150, +$("#bl-rate").value / 100), depth = () => +$("#bl-depth").value / 100;
    function apply() {
      $("#bl-rate-o").textContent = rate().toFixed(2) + " times a second"; $("#bl-depth-o").textContent = $("#bl-depth").value;
      const t = $("#bl-tgt").value;
      $("#bl-explain").innerHTML = `An <b>LFO</b> (low-frequency oscillator) is a wave too slow to hear. Instead of making sound, it <b>moves a knob for you</b>, back and forth, over and over. ` +
        `Here it moves the ${t}: ${t === "pitch" ? "the note wobbles up and down, like a singer's <b>vibrato</b>" : t === "volume" ? "the sound pulses louder and softer: <b>tremolo</b>" : "the tone opens and closes, a <b>wah</b>"}. <b>Rate</b> is how fast, <b>amount</b> how far.`;
      if (!n || !ctx) return;
      const now = ctx.currentTime, d = depth();
      n.lfo.frequency.setTargetAtTime(rate(), now, 0.02);
      [n.toP, n.toV, n.toF].forEach((x) => x.gain.setTargetAtTime(0, now, 0.02));
      if (t === "pitch") n.toP.gain.setTargetAtTime(d * 40, now, 0.02);
      if (t === "volume") n.toV.gain.setTargetAtTime(d * 0.2, now, 0.02);
      if (t === "filter") n.toF.gain.setTargetAtTime(d * 1800, now, 0.02);
    }
    ["bl-rate", "bl-depth", "bl-tgt"].forEach((id) => { $("#" + id).addEventListener("input", apply); $("#" + id).addEventListener("change", apply); });
    $("#bl-play").addEventListener("click", () => {
      const b = $("#bl-play");
      if (n) { const x = n; x.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => { x.o.stop(); x.lfo.stop(); }, 300); n = null; b.textContent = "▶ Play"; return; }
      const c = ac(); if (!c) return noAudio($("#bl-explain"));
      const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator();
      const toP = c.createGain(), toV = c.createGain(), toF = c.createGain();
      o.type = "sawtooth"; o.frequency.value = mtof(57); f.type = "lowpass"; f.frequency.value = 2000; f.Q.value = 4; g.gain.value = 0.22;
      lfo.connect(toP); toP.connect(o.frequency); lfo.connect(toV); toV.connect(g.gain); lfo.connect(toF); toF.connect(f.frequency);
      o.connect(f); f.connect(g); g.connect(out); o.start(); lfo.start();
      n = { o, g, lfo, toP, toV, toF }; b.textContent = "■ Stop"; apply();
    });
    apply();
  }

  LOOM.initBasics = function () { initWave(); initKeys(); initScale(); initRhythm(); initFilter(); initEnv(); initLfo(); };
})();
