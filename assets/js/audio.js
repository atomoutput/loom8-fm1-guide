/* LOOM-8 FM-1 Field Guide — sound labs (Web Audio).
   These are small browser models that show what a control does. They are NOT LOOM-8's DSP code,
   and they will not sound exactly like the FM-1. */
"use strict";

(function () {
  const $ = (s) => document.querySelector(s);
  let ctx = null, master = null;
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.5;
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12;
      master.connect(lim); lim.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- short percussive voices for the groove lab ---------- */
  function click(t, vel, accent) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    const n = c.createBufferSource();
    const buf = c.createBuffer(1, c.sampleRate * 0.06, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.012));
    n.buffer = buf; f.type = "highpass"; f.frequency.value = 6000;
    g.gain.value = (vel / 127) * (accent ? 0.9 : 0.6);
    n.connect(f); f.connect(g); g.connect(master); n.start(t);
    void o;
  }
  function kick(t) {
    const c = ac(); const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.32);
  }

  /* ---------- the master-filter listening loop ---------- */
  let loop = null, mfNode = null;
  function startFilterLoop() {
    const c = ac(); if (!c) return false;
    mfNode = c.createBiquadFilter(); mfNode.type = "allpass";
    mfNode.connect(master);
    const bpm = 120, sx = 60 / bpm / 4;
    let next = c.currentTime + 0.05, step = 0;
    const seq = [36, 0, 48, 36, 0, 43, 36, 46, 36, 0, 48, 0, 39, 41, 36, 48];
    const tick = () => {
      while (next < c.currentTime + 0.2) {
        if (step % 4 === 0) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(120, next); o.frequency.exponentialRampToValueAtTime(45, next + 0.1); g.gain.setValueAtTime(0.9, next); g.gain.exponentialRampToValueAtTime(0.001, next + 0.28); o.connect(g); g.connect(mfNode); o.start(next); o.stop(next + 0.3); }
        const n = seq[step % 16];
        if (n) { const o = c.createOscillator(), g = c.createGain(); o.type = "sawtooth"; o.frequency.value = mtof(n + 12); g.gain.setValueAtTime(0.25, next); g.gain.exponentialRampToValueAtTime(0.001, next + sx * 0.95); o.connect(g); g.connect(mfNode); o.start(next); o.stop(next + sx); }
        if (step % 2 === 1) { const b = c.createBufferSource(), buf = c.createBuffer(1, 2000, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < 2000; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 300); b.buffer = buf; const g = c.createGain(); g.gain.value = 0.3; b.connect(g); g.connect(mfNode); b.start(next); }
        next += sx; step++;
      }
    };
    loop = setInterval(tick, 40); tick();
    return true;
  }
  function stopFilterLoop() { clearInterval(loop); loop = null; if (mfNode) { try { mfNode.disconnect(); } catch (e) { /* already gone */ } } mfNode = null; }

  LOOM.audio = {
    ctx: ac,
    playGroove(hits, bpm) {
      const c = ac(); if (!c) return;
      const sx = 60 / bpm / 4, t0 = c.currentTime + 0.08;
      for (let bar = 0; bar < 2; bar++) hits.forEach((h, i) => {
        const t = t0 + (bar * 16 + i + h.off) * sx;
        if (i % 4 === 0) kick(t0 + (bar * 16 + i) * sx);
        click(Math.max(c.currentTime, t), h.vel, i % 4 === 0);
      });
    },
    toggleFilterLoop() { if (loop) { stopFilterLoop(); return false; } return startFilterLoop(); },
    setFilter(m, q) {
      if (!mfNode || !ctx) return;
      const now = ctx.currentTime;
      if (m.type === "off") { mfNode.type = "allpass"; return; }
      mfNode.type = m.type; mfNode.frequency.setTargetAtTime(Math.min(20000, m.f), now, 0.02); mfNode.Q.setTargetAtTime(0.707 + q / 100 * 12, now, 0.02);
    }
  };

  /* ================= FM lab (rayon-style 2-operator) ================= */
  const FM_WORKLET = `
  class FM extends AudioWorkletProcessor {
    static get parameterDescriptors(){return [];}
    constructor(){super();this.voices=[];this.p={bright:0.4,ratio:3.5,edge:0,tine:0.2,decay:0.4,hold:0.3};
      this.port.onmessage=(e)=>{const d=e.data;if(d.p)Object.assign(this.p,d.p);if(d.note)this.voices.push({f:d.note.f,v:d.note.v,t:0,pc:0,pm:0,pt:0,fb1:0,fb2:0,len:d.note.len});};}
    process(ins,outs){const o=outs[0],L=o[0],R=o[1]||o[0],sr=sampleRate,p=this.p,TAU=Math.PI*2;
      for(let i=0;i<L.length;i++){let s=0;
        for(const v of this.voices){const t=v.t/sr;
          const amp=v.v*(t<0.005?t/0.005:1)*(t<v.len?Math.exp(-t*1.2):Math.exp(-(v.len)*1.2)*Math.exp(-(t-v.len)*8));
          const dec=p.decay<=0.001?1:(p.hold+(1-p.hold)*Math.exp(-t/(0.02+p.decay*1.5)));
          const idx=p.bright*8*v.v*dec;
          const fb=(v.fb1+v.fb2)*0.5*p.edge*1.6;
          const m=Math.sin(TAU*v.pm+fb); v.fb2=v.fb1; v.fb1=m;
          const car=Math.sin(TAU*v.pc+idx*m);
          const tine=Math.sin(TAU*v.pt)*p.tine*v.v*Math.exp(-t/0.06)*0.5;
          s+=(car+tine)*amp*0.35;
          v.pc+=v.f/sr; v.pm+=v.f*p.ratio/sr; v.pt+=v.f*14/sr; if(v.pc>1)v.pc-=1; if(v.pm>1)v.pm-=1; if(v.pt>1)v.pt-=1; v.t++;}
        L[i]=s; if(R!==L)R[i]=s;}
      this.voices=this.voices.filter(v=>v.t/sampleRate<v.len+0.8);
      return true;}}
  registerProcessor('fm-lab',FM);`;
  let fmNode = null, fmLoading = null;
  async function fm() {
    const c = ac(); if (!c || !c.audioWorklet) return null;
    if (fmNode) return fmNode;
    if (!fmLoading) fmLoading = (async () => {
      const url = URL.createObjectURL(new Blob([FM_WORKLET], { type: "application/javascript" }));
      await c.audioWorklet.addModule(url);
      fmNode = new AudioWorkletNode(c, "fm-lab", { outputChannelCount: [2] });
      fmNode.connect(master);
      return fmNode;
    })();
    return fmLoading;
  }
  // offline render of one note for the pictures
  function fmRender(p, f, vel, seconds, sr) {
    const n = Math.floor(seconds * sr), out = new Float32Array(n), TAU = Math.PI * 2;
    let pc = 0, pm = 0, pt = 0, fb1 = 0, fb2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const dec = p.decay <= 0.001 ? 1 : (p.hold + (1 - p.hold) * Math.exp(-t / (0.02 + p.decay * 1.5)));
      const idx = p.bright * 8 * vel * dec, fb = (fb1 + fb2) * 0.5 * p.edge * 1.6;
      const m = Math.sin(TAU * pm + fb); fb2 = fb1; fb1 = m;
      out[i] = Math.sin(TAU * pc + idx * m) + Math.sin(TAU * pt) * p.tine * vel * Math.exp(-t / 0.06) * 0.5;
      pc += f / sr; pm += f * p.ratio / sr; pt += f * 14 / sr; pc %= 1; pm %= 1; pt %= 1;
    }
    return out;
  }
  function spectrum(x, size) {
    const N = size, mags = new Float32Array(N / 2);
    for (let k = 1; k < N / 2; k++) {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N); const a = 2 * Math.PI * k * n / N; re += x[n] * w * Math.cos(a); im -= x[n] * w * Math.sin(a); }
      mags[k] = Math.sqrt(re * re + im * im) / N;
    }
    return mags;
  }
  function drawWave(cv, data, color, label) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H); g.strokeStyle = "#30291f"; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
    g.strokeStyle = color; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < data.length; i++) { const x = i / (data.length - 1) * W, y = H / 2 - data[i] * H * 0.42; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.fillStyle = "#b9aa92"; g.font = "12px system-ui"; g.fillText(label, 8, 16);
  }
  function drawBars(cv, mags, color, label) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    const n = Math.min(mags.length, 160), bw = W / n;
    let mx = 1e-9; for (let k = 1; k < n; k++) mx = Math.max(mx, mags[k]);
    g.fillStyle = color;
    for (let k = 1; k < n; k++) { const db = 20 * Math.log10(mags[k] / mx + 1e-6); const h = Math.max(0, (db + 60) / 60) * (H - 22); g.fillRect(k * bw, H - h, Math.max(1, bw - 1), h); }
    g.fillStyle = "#b9aa92"; g.font = "12px system-ui"; g.fillText(label, 8, 16);
  }

  function initFM() {
    const host = $("#lab-fm");
    if (!host) return;
    const R = (id, lbl, min, max, val, step) => `<label class="ctrl">${lbl}<input type="range" id="${id}" min="${min}" max="${max}" step="${step || 1}" value="${val}"><output id="${id}-o"></output></label>`;
    host.innerHTML = `<div class="controls">${R("fm-bright", "bright (KNOB 1)", 0, 99, 47)}${R("fm-ratio", "ratio (KNOB 2)", 0.5, 8, 3.5, 0.5)}${R("fm-edge", "edge (KNOB 3)", 0, 99, 0)}${R("fm-tine", "tine (KNOB 4)", 0, 99, 23)}
      ${R("fm-decay", "fm decay (Sub)", 0, 99, 40)}${R("fm-hold", "fm hold (Sub)", 0, 99, 30)}${R("fm-vel", "how hard you play", 10, 127, 100)}</div>
      <div class="controls"><button class="btn primary" id="fm-play">▶ Play C4</button><button class="btn" id="fm-chord">▶ Play a chord</button>
      <button class="btn" data-pre="ep">e-piano</button><button class="btn" data-pre="bell">bell</button><button class="btn" data-pre="bass">FM bass</button><button class="btn" data-pre="pluck">pluck</button></div>
      <div class="grid2"><canvas class="scope" id="fm-wave" width="560" height="170" aria-label="Waveform"></canvas><canvas class="scope" id="fm-spec" width="560" height="170" aria-label="Harmonics"></canvas></div>
      <div class="explain" id="fm-explain"></div>
      <p class="disclaimer">A two-operator model built for this guide to show what rayon's knobs mean. Rayon itself has a detuned-1:1 half on the ratio knob, a second operator pair on the Ops page, keyscale and its own tuning of every curve.</p>`;
    const ids = ["bright", "ratio", "edge", "tine", "decay", "hold", "vel"];
    const P = () => ({ bright: +$("#fm-bright").value / 99, ratio: +$("#fm-ratio").value, edge: +$("#fm-edge").value / 99, tine: +$("#fm-tine").value / 99, decay: +$("#fm-decay").value / 99, hold: +$("#fm-hold").value / 99 });
    function draw() {
      ids.forEach((k) => { const r = $("#fm-" + k); $("#fm-" + k + "-o").textContent = k === "ratio" ? (+r.value).toFixed(1) + ":1" : r.value; });
      const p = P(), vel = +$("#fm-vel").value / 127, sr = 44100, f = 261.63;
      const x = fmRender(p, f, vel, 0.25, sr);
      const per = Math.round(sr / f * 2), start = Math.round(0.01 * sr);
      drawWave($("#fm-wave"), x.slice(start, start + per), "#e6b432", "two cycles of the sound, 10 ms after the strike");
      const N = 512, seg = x.slice(start, start + N);
      drawBars($("#fm-spec"), spectrum(seg, N), "#46aaa0", "harmonics (left = low); FM adds sidebands at note ± n × modulator");
      const ratio = p.ratio, intRatio = Math.abs(ratio - Math.round(ratio)) < 0.01;
      $("#fm-explain").innerHTML = `<b>What you see:</b> the modulator runs at ${ratio.toFixed(1)}× the note. ${intRatio ? "A whole-number ratio keeps the new partials in tune with the note (harmonic)." : "A half-number ratio adds partials between the harmonics: hollow or an octave-down feel."} ` +
        `More <b>bright</b> spreads energy into more partials; <b>fm decay</b> and <b>fm hold</b> let the brightness fall after the strike, which is what makes FM sound plucked. <b>edge</b> turns the modulator toward a saw for grit; <b>tine</b> is the short high ping of an e-piano.`;
      fm().then((n) => n && n.port.postMessage({ p }));
    }
    ids.forEach((k) => $("#fm-" + k).addEventListener("input", draw));
    const play = (notes) => fm().then((n) => { if (!n) { $("#fm-explain").textContent = "This browser can't run the sound lab (it needs Web Audio worklets)."; return; } n.port.postMessage({ p: P() }); notes.forEach((m, i) => setTimeout(() => n.port.postMessage({ note: { f: mtof(m), v: +$("#fm-vel").value / 127, len: 0.9 } }), i * 25)); });
    $("#fm-play").addEventListener("click", () => play([60]));
    $("#fm-chord").addEventListener("click", () => play([57, 60, 64, 67]));
    const PRE = { ep: [40, 1, 0, 60, 45, 25], bell: [55, 3.5, 0, 10, 70, 10], bass: [70, 0.5, 30, 0, 20, 30], pluck: [80, 2, 10, 20, 10, 5] };
    host.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => { const v = PRE[b.dataset.pre];["bright", "ratio", "edge", "tine", "decay", "hold"].forEach((k, i) => { $("#fm-" + k).value = v[i]; }); draw(); play(b.dataset.pre === "bass" ? [36] : [60]); }));
    draw();
  }

  /* ================= unison lab (knit-style) ================= */
  function initUnison() {
    const host = $("#lab-unison");
    if (!host) return;
    const R = (id, lbl, min, max, val) => `<label class="ctrl">${lbl}<input type="range" id="${id}" min="${min}" max="${max}" value="${val}"><output id="${id}-o"></output></label>`;
    host.innerHTML = `<div class="controls">${R("un-voices", "voices (KNOB 3)", 1, 7, 5)}${R("un-detune", "detune (KNOB 2)", 0, 99, 30)}${R("un-width", "width (KNOB 4)", 0, 99, 70)}${R("un-cut", "filter cutoff", 10, 99, 70)}
      <button class="btn primary" id="un-play">▶ Hold a chord (2 s)</button></div>
      <div class="svgbox"><svg id="un-svg" viewBox="0 0 800 170" role="img" aria-label="Unison voices spread in pitch and stereo"></svg></div>
      <div class="explain">Each dot is one copy of the wave. Up/down is its pitch offset in cents, left/right its place in the stereo field. More voices and more detune make the classic supersaw shimmer; width spreads it out of the middle. <span class="muted">(With one voice, knit's detune becomes a slow pitch drift; not modelled here.)</span></div>
      <p class="disclaimer">Browser model with plain saw waves. The detune curve (fine at first, wide at the end) follows the manual's description, not LOOM-8's exact numbers.</p>`;
    const cents = (d) => 2 + Math.pow(d / 99, 2) * 60; // max spread in cents
    function offs() {
      const v = +$("#un-voices").value, d = +$("#un-detune").value, w = +$("#un-width").value / 99;
      return Array.from({ length: v }, (_, i) => { const k = v === 1 ? 0 : (i / (v - 1)) * 2 - 1; return { c: k * cents(d), pan: v === 1 ? 0 : k * w * (i % 2 ? -1 : 1) }; });
    }
    function draw() {
      ["voices", "detune", "width", "cut"].forEach((k) => { $("#un-" + k + "-o").textContent = $("#un-" + k).value; });
      let s = `<line x1="400" y1="10" x2="400" y2="160" stroke="#3d342c"/><line x1="40" y1="85" x2="760" y2="85" stroke="#3d342c"/>
        <text x="44" y="160" fill="#7d7061" font-size="11">left</text><text x="740" y="160" fill="#7d7061" font-size="11">right</text><text x="406" y="20" fill="#7d7061" font-size="11">+cents</text><text x="406" y="158" fill="#7d7061" font-size="11">−cents</text>`;
      offs().forEach((o) => { s += `<circle cx="${400 + o.pan * 340}" cy="${85 - o.c}" r="9" fill="#e8b84a" stroke="#15110e" stroke-width="2"/>`; });
      $("#un-svg").innerHTML = s;
    }
    ["voices", "detune", "width", "cut"].forEach((k) => $("#un-" + k).addEventListener("input", draw));
    $("#un-play").addEventListener("click", () => {
      const c = ac(); if (!c) return;
      const t = c.currentTime + 0.03, lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 200 * Math.pow(80, +$("#un-cut").value / 99); lp.Q.value = 0.8; lp.connect(master);
      const os = offs();
      [57, 60, 64].forEach((m) => os.forEach((o) => {
        const osc = c.createOscillator(), g = c.createGain(), pan = c.createStereoPanner ? c.createStereoPanner() : null;
        osc.type = "sawtooth"; osc.frequency.value = mtof(m); osc.detune.value = o.c;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5 / os.length / 2, t + 0.08); g.gain.setValueAtTime(0.5 / os.length / 2, t + 1.8); g.gain.linearRampToValueAtTime(0, t + 2.3);
        osc.connect(g); if (pan) { pan.pan.value = o.pan; g.connect(pan); pan.connect(lp); } else g.connect(lp);
        osc.start(t); osc.stop(t + 2.4);
      }));
    });
    draw();
  }

  LOOM.initAudioLabs = function () { initFM(); initUnison(); };
})();
