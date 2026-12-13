/* LOOM-8 FM-1 Field Guide — interactive labs.
   Each lab is a small model of behaviour the manual and source describe. They are teaching models,
   not LOOM-8's own code, and are labelled that way on the page. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NN = (m) => LOOM.noteName(m);
  const PC = (m) => LOOM.NOTE_NAMES[((m % 12) + 12) % 12];

  function ctrl(label, inner) { return `<label class="ctrl">${esc(label)}${inner}</label>`; }
  function select(id, opts, val) {
    return `<select id="${id}">${opts.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(val) ? " selected" : ""}>${esc(t)}</option>`; }).join("")}</select>`;
  }
  function range(id, min, max, val, step) {
    return `<input type="range" id="${id}" min="${min}" max="${max}" step="${step || 1}" value="${val}"><output id="${id}-o">${val}</output>`;
  }
  function bindRange(id, fmt, cb) {
    const r = document.getElementById(id), o = document.getElementById(id + "-o");
    const upd = () => { o.textContent = fmt ? fmt(+r.value) : r.value; cb && cb(); };
    r.addEventListener("input", upd); upd();
  }
  // small seeded RNG so "roll again" is reproducible per click
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

  /* ================= conductor ================= */
  LOOM.follow = function (n, key, S, deg, mode, snap) {
    const len = S.length;
    const rel = n - key, oct = Math.floor(rel / 12), pc = ((rel % 12) + 12) % 12;
    const sAt = (j) => S[((j % len) + len) % len] + 12 * Math.floor(j / len);
    // index of the scale note at or below pc
    let i = 0; for (let j = 0; j < len; j++) if (S[j] <= pc) i = j;
    let off = pc - S[i];
    const chord = [sAt(deg), sAt(deg + 2), sAt(deg + 4)];
    const nearestScaleIdx = () => { // nearest scale note, ties go down
      const up = (i + 1 < len ? S[i + 1] : 12 + S[0]) - pc;
      return off <= up ? i : i + 1;
    };
    switch (mode) {
      case "no": return { out: n, why: "plays its own note" };
      case "transpose": {
        const sh = S[deg % len] + 12 * Math.floor(deg / len) - S[0];
        return { out: n + sh, why: "moved " + sh + " semitone" + (sh === 1 ? "" : "s") + " (the chord's distance from the key)" };
      }
      case "diatonic": {
        let ii = i, o = off, why;
        if (snap && off) { ii = nearestScaleIdx(); o = 0; why = "snapped into the scale, then "; } else why = "";
        const out = key + 12 * oct + sAt(ii + deg) + o;
        return { out, why: why + "moved " + deg + " scale step" + (deg === 1 ? "" : "s") + (o ? ", keeping its " + o + "-semitone offset" : "") };
      }
      case "harmony": {
        let best = null, bd = 99;
        for (let o = -2; o <= 2; o++) chord.forEach((c) => {
          const cand = key + 12 * (oct + o) + c, d = Math.abs(cand - n);
          if (d < bd || (d === bd && cand < best)) { bd = d; best = cand; }
        });
        return { out: best, why: "nearest chord note" + (bd ? " (" + bd + " semitone" + (bd === 1 ? "" : "s") + " away)" : " (already one)") };
      }
      case "degree": {
        const di = snap || off ? nearestScaleIdx() : i;
        const absIdx = di + len * oct; // scale degree counted from the key
        const ci = ((di % 3) + 3) % 3;
        const tonePc = chord[ci];
        let best = null, bd = 99;
        for (let o = -2; o <= 2; o++) { const cand = key + 12 * (oct + o) + tonePc; const d = Math.abs(cand - n); if (d < bd || (d === bd && cand < best)) { bd = d; best = cand; } }
        void absIdx;
        return { out: best, why: "scale degree " + (di + 1) + " → chord note " + (ci + 1) + " (" + ["root", "third", "fifth"][ci] + "), nearest octave" };
      }
    }
    return { out: n, why: "" };
  };
  function chordName(key, S, deg) {
    const len = S.length, sAt = (j) => S[j % len] + 12 * Math.floor(j / len);
    const r = sAt(deg), t = sAt(deg + 2) - r, f = sAt(deg + 4) - r;
    const q = t === 4 && f === 7 ? "" : t === 3 && f === 7 ? "m" : t === 3 && f === 6 ? "°" : t === 4 && f === 8 ? "+" : "(" + t + "," + f + ")";
    return PC(key + r) + q;
  }
  /* lay out a row of .k keys like a real piano: black keys sit between and above the white ones */
  function pianoLayout(host) {
    const kids = [...host.children].filter((k) => k.classList.contains("k"));
    const nW = kids.filter((k) => !k.classList.contains("b")).length; if (!nW) return;
    const w = 100 / nW; let wi = 0;
    host.classList.add("piano"); host.style.setProperty("--nw", nW);
    kids.forEach((k) => {
      if (k.classList.contains("b")) { k.style.left = Math.max(0, wi * w - w * 0.31) + "%"; k.style.width = w * 0.62 + "%"; }
      else { k.style.left = wi * w + "%"; k.style.width = w + "%"; wi++; }
    });
  }
  window.pianoLayout = pianoLayout;
  function miniKb(host, lo, hi, marks, onClick) {
    host.innerHTML = "";
    for (let m = lo; m <= hi; m++) {
      const black = [1, 3, 6, 8, 10].includes(m % 12);
      const d = document.createElement("div");
      d.className = "k" + (black ? " b" : "") + (marks.on.has(m) ? " on" : "") + (marks.chord && marks.chord.has(m % 12) ? " chord" : "") + (marks.scale && marks.scale.has(m % 12) ? " inscale" : "");
      d.textContent = (m % 12 === 0 ? "C" + (m / 12 - 1) : PC(m).replace("♯", "#"));
      d.title = NN(m);
      if (onClick) { d.style.cursor = "pointer"; d.tabIndex = 0; d.setAttribute("role", "button"); d.setAttribute("aria-pressed", marks.on.has(m)); d.addEventListener("click", () => onClick(m)); d.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(m); } }); }
      host.appendChild(d);
    }
    pianoLayout(host);
  }
  function initConductor() {
    const host = $("#lab-conductor");
    if (!host) return;
    const notesIn = new Set([60, 64, 67]);
    host.innerHTML = `<div class="controls">
      ${ctrl("Key", select("cd-key", LOOM.NOTE_NAMES.map((n, i) => [i, n]), 0))}
      ${ctrl("Scale", select("cd-scale", LOOM.SCALES.map((s, i) => [i, s[0]]), 0))}
      ${ctrl("Conductor's chord", select("cd-deg", [0, 1, 2, 3, 4, 5, 6].map((d) => [d, String(d)]), 1))}
      ${ctrl("FOLLOWS CONDUCTOR", select("cd-mode", ["no", "diatonic", "transpose", "harmony", "degree"], "diatonic"))}
      <label class="ctrl">SNAP (COND, KNOB 4)<span><input type="checkbox" id="cd-snap"> on</span></label>
      <button class="btn" id="cd-ex">Try C♯ (manual's example)</button>
    </div>
    <div class="rowlabel">The track plays (click keys to change):</div><div class="minikb" id="cd-in"></div>
    <div class="rowlabel">You hear: <span class="muted small">(teal underline = conductor's chord, dashed = in the scale)</span></div><div class="minikb" id="cd-out"></div>
    <div class="explain" id="cd-explain"></div>
    <p class="disclaimer">A teaching model of the follow modes, checked against every example in the LOOM-8 manual (C major, D minor chord). Pentatonic and chromatic chords are stacked the same way and may not match the firmware exactly.</p>`;
    const kIn = $("#cd-in"), kOut = $("#cd-out");
    function update() {
      const key = +$("#cd-key").value, mask = LOOM.SCALES[+$("#cd-scale").value][1], S = LOOM.scaleNotes(mask);
      const degSel = $("#cd-deg");
      const dv = Math.min(+degSel.value, S.length - 1);
      degSel.innerHTML = S.map((_, d) => `<option value="${d}"${d === dv ? " selected" : ""}>degree ${d} · ${chordName(key, S, d)}</option>`).join("");
      const deg = dv, mode = $("#cd-mode").value, snap = $("#cd-snap").checked;
      const sorted = [...notesIn].sort((a, b) => a - b);
      const res = sorted.map((n) => ({ n, ...LOOM.follow(n, key, S, deg, mode, snap) }));
      const len = S.length, sAt = (j) => S[j % len] + 12 * Math.floor(j / len);
      const chordPcs = new Set([deg, deg + 2, deg + 4].map((j) => (key + sAt(j)) % 12));
      const scalePcs = new Set(S.map((s) => (key + s) % 12));
      miniKb(kIn, 55, 79, { on: notesIn, scale: scalePcs }, (m) => { notesIn.has(m) ? notesIn.delete(m) : notesIn.add(m); update(); });
      miniKb(kOut, 55, 84, { on: new Set(res.map((r) => r.out)), chord: chordPcs, scale: scalePcs });
      $("#cd-explain").innerHTML = res.length ? res.map((r) => `<div><b>${NN(r.n)}</b> → <b>${NN(r.out)}</b> <span class="muted">— ${esc(r.why)}</span></div>`).join("") +
        `<div class="small muted" style="margin-top:6px">Conductor: ${PC(key)} ${LOOM.SCALES[+$("#cd-scale").value][0]}, chord ${chordName(key, S, deg)} (degree ${deg}).</div>` : "Click some keys above.";
    }
    ["cd-key", "cd-scale", "cd-deg", "cd-mode", "cd-snap"].forEach((id) => document.getElementById(id).addEventListener("change", update));
    $("#cd-ex").addEventListener("click", () => { notesIn.clear(); notesIn.add(61); $("#cd-key").value = 0; $("#cd-scale").value = 0; update(); $("#cd-deg").value = 1; update(); });
    update();
  }

  /* ================= tricks & conditions ================= */
  function initTricks() {
    const host = $("#lab-tricks");
    if (!host) return;
    const base = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0];
    let seed = 7;
    host.innerHTML = `<div class="rowlabel">The written pattern (click to toggle steps):</div><div class="seqrow" id="tr-base"></div>
      <div class="controls">
      ${ctrl("Step with the trick", select("tr-step", Array.from({ length: 16 }, (_, i) => [i, "step " + (i + 1)]), 8))}
      ${ctrl("Trick / condition", select("tr-kind", [["none", "–"], ["pulse", "pulse"], ["hold", "hold"], ["ratchet", "ratchet"], ["flam", "flam"], ["cycle", "cycle step"], ["jump1", "jump → step 1"], ["jump5", "jump → step 5"], ["jump13", "jump → step 13"], ["stay", "jump: stay"], ["chance", "chance %"], ["ab", "A:B cycle"], ["fill", "FILL"], ["last", "LAST"], ["notfill", "NOT FILL"]], "ratchet"))}
      ${ctrl("Value", `<input type="number" id="tr-val" min="1" max="99" value="3">`)}
      ${ctrl("A (for A:B)", `<input type="number" id="tr-a" min="1" max="8" value="2">`)}
      <label class="ctrl">Scene change after bar 4<span><input type="checkbox" id="tr-change" checked> yes</span></label>
      <button class="btn" id="tr-roll">Roll the dice again</button></div>
      <div class="rowlabel">What you hear over four bars (each cell = one sixteenth of time; the number is the step that played):</div>
      <div id="tr-out"></div>
      <div class="legend"><span><i style="background:var(--t2)"></i>step plays</span><span><i style="background:var(--ok)"></i>pulse repeat</span><span><i style="background:#ffffff1c"></i>held over</span><span><i style="background:#ffffff08;border:1px solid #3d342c"></i>skipped</span><span>▮▮▮ ratchet hits · ʼ flam · ↩ jump</span></div>
      <div class="explain" id="tr-explain"></div>
      <p class="disclaimer">A simplified model of one trick on one step of a one-bar drum pattern. It is meant to build intuition; LOOM-8 itself also handles two tricks per step, per-sound tricks on kits, and more jump targets.</p>`;
    const baseEl = $("#tr-base");
    function drawBase() {
      baseEl.innerHTML = '<div class="lbl">written</div>' + base.map((b, i) => `<div class="c click${i % 4 === 0 ? " beat" : ""} ${b ? "a" : "off"}" data-i="${i}" tabindex="0" role="button" aria-pressed="${!!b}">${i + 1}</div>`).join("");
      baseEl.querySelectorAll(".c").forEach((c) => {
        const t = () => { base[+c.dataset.i] ^= 1; drawBase(); run(); };
        c.addEventListener("click", t);
        c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
      });
    }
    function run() {
      const st = +$("#tr-step").value, kind = $("#tr-kind").value, val = Math.max(1, +$("#tr-val").value || 1);
      const A = Math.max(1, +$("#tr-a").value || 1), change = $("#tr-change").checked;
      const r = rng(seed);
      const cells = [];
      let p = 0, pass = 0, cover = 0, coverKind = "", coverStep = -1;
      for (let tick = 0; tick < 64; tick++) {
        const bar = Math.floor(tick / 16);
        let cell = { cls: "off", txt: "" };
        if (cover > 0) {
          cell = coverKind === "pulse" ? { cls: "g", txt: (coverStep + 1) + "·" } : { cls: "ghost", txt: "—" };
          cover--;
          // the playhead keeps moving underneath
        } else if (base[p]) {
          let plays = true, txt = String(p + 1), cls = "a";
          if (p === st) {
            if (kind === "cycle") plays = pass % val === 0;
            if (kind === "chance") plays = r() * 100 < Math.min(99, val);
            if (kind === "ab") plays = (pass % Math.max(A, val)) === (Math.min(A, Math.max(A, val)) - 1) % Math.max(A, val);
            if (kind === "fill") plays = change && bar === 3;
            if (kind === "last") plays = change && bar === 3;
            if (kind === "notfill") plays = !(change && bar === 3);
            if (plays) {
              if (kind === "ratchet") txt += " " + "▮".repeat(Math.min(val, 9));
              if (kind === "flam") txt = "ʼ" + txt;
              if (kind === "pulse") { cover = Math.min(val, 9); coverKind = "pulse"; coverStep = p; }
              if (kind === "hold") { cover = Math.min(val, 9); coverKind = "hold"; coverStep = p; }
            }
          }
          cell = plays ? { cls, txt } : { cls: "off", txt: "×" };
        } else cell = { cls: "off", txt: "" };
        // advance the playhead (jumps happen after the step plays)
        let next = p + 1;
        if (p === st && base[p] && cell.cls === "a" && kind.startsWith("jump")) { next = +kind.slice(4) - 1; cell.txt += "↩"; }
        if (p === st && base[p] && cell.cls === "a" && kind === "stay") { next = p; cell.txt += "↩"; }
        if (next > 15) next = 0;
        if (next <= p) pass++;
        p = next;
        cells.push(cell);
      }
      $("#tr-out").innerHTML = [0, 1, 2, 3].map((b) => `<div class="seqrow"><div class="lbl">bar ${b + 1}${change && b === 3 ? " ⟶ change" : ""}</div>${cells.slice(b * 16, b * 16 + 16).map((c, i) => `<div class="c ${c.cls}${i % 4 === 0 ? " beat" : ""}">${esc(c.txt)}</div>`).join("")}</div>`).join("");
      const EX = {
        none: "No trick: the pattern repeats exactly.",
        pulse: "Pulse plays the step again on the next steps. Those steps give way, and the playhead keeps moving, so the bar still lines up.",
        hold: "Hold keeps the note sounding over the next steps; the steps it covers give way.",
        ratchet: "Ratchet retriggers the step inside its own sixteenth: rolls and stutters.",
        flam: "Flam adds a soft grace hit just before the real one (1–9 32nds of a step apart).",
        cycle: "Cycle step plays the step only every Nth time around (in this model, passes 1, 1+N, 1+2N …).",
        jump1: "Jump moves the playhead after the step plays. A jump back starts a new pass, so cycles keep counting.",
        jump5: "Jump to step 5 makes a shorter loop inside the bar; notice how the bar lines drift against the grid.",
        jump13: "Jump forward skips the steps in between.",
        stay: "Stay repeats the same step until something else (a chance, a cycle) lets it go.",
        chance: "Chance rolls the dice on every pass. With a jump on the same step, the jump only happens when the step plays.",
        ab: "A:B plays on the A-th of every B passes, e.g. 2:4 plays on the second of every four.",
        fill: "FILL plays only in the bar right before a scene change. Untick the scene change and it never plays.",
        last: "LAST plays on the pattern's last pass before a change; on a one-bar pattern that is the same bar as FILL.",
        notfill: "NOT FILL plays everywhere except the bar before a change: drop the kick before the drop."
      };
      $("#tr-explain").textContent = EX[kind] || "";
    }
    drawBase();
    ["tr-step", "tr-kind", "tr-val", "tr-a", "tr-change"].forEach((id) => { const e = document.getElementById(id); e.addEventListener("change", run); e.addEventListener("input", run); });
    $("#tr-roll").addEventListener("click", () => { seed = (seed * 1103515245 + 12345) >>> 0; run(); });
    run();
  }

  /* ================= groove ================= */
  function initGroove() {
    const host = $("#lab-groove");
    if (!host) return;
    let seed = 3;
    host.innerHTML = `<div class="controls">
      ${ctrl("Groove type (Arrange, KNOB 2)", select("gr-type", Object.keys(LOOM.GROOVES), "swing"))}
      ${ctrl("Amount (−99…99)", range("gr-amt", -99, 99, 60))}
      <button class="btn" id="gr-roll">Roll random hits</button><button class="btn primary" id="gr-play">▶ Listen</button></div>
      <div class="svgbox"><svg id="gr-svg" viewBox="0 0 800 230" role="img" aria-label="Groove timing and velocity per sixteenth"></svg></div>
      <div class="explain" id="gr-explain"></div>
      <p class="disclaimer">Offsets and velocities come straight from LOOM-8's groove tables (24 ticks per sixteenth, full strength at 99). A negative amount mirrors the timing (early instead of late). Random types roll each hit inside the shaded range.</p>`;
    const svg = $("#gr-svg");
    function calc() {
      const g = LOOM.GROOVES[$("#gr-type").value], amt = +$("#gr-amt").value, r = rng(seed);
      return Array.from({ length: 16 }, (_, i) => {
        const tBase = LOOM.grooveAt(g.t, i), vBase = LOOM.grooveAt(g.v, i);
        const tk = g.rt ? Math.round((r() * 2 - 1) * tBase) : tBase;
        const vv = g.rv ? Math.round((r() * 2 - 1) * vBase) : vBase;
        return { off: tk * amt / 99 / 24, vel: Math.max(1, Math.min(127, 100 + vv * Math.abs(amt) / 99)), range: g.rt ? Math.abs(tBase * amt / 99 / 24) : 0, vrange: g.rv ? Math.abs(vBase * amt / 99) : 0 };
      });
    }
    function draw() {
      const hits = calc(), W = 760, x0 = 30, cw = W / 16;
      let s = "";
      for (let i = 0; i <= 16; i++) s += `<line x1="${x0 + i * cw}" y1="20" x2="${x0 + i * cw}" y2="200" stroke="${i % 4 === 0 ? "#6b5e50" : "#3d342c"}" stroke-width="${i % 4 === 0 ? 2 : 1}"/>`;
      s += `<text x="${x0}" y="14" fill="#b9aa92" font-size="11">timing (dot = when the sixteenth fires; grid line = straight time)</text>`;
      s += `<text x="${x0}" y="222" fill="#b9aa92" font-size="11">velocity (bar height, 100 = no change)</text>`;
      hits.forEach((hh, i) => {
        const cx = x0 + i * cw + hh.off * cw;
        if (hh.range) s += `<rect x="${x0 + i * cw - hh.range * cw}" y="40" width="${2 * hh.range * cw}" height="20" fill="#e6b43230" rx="4"/>`;
        s += `<line x1="${x0 + i * cw}" y1="50" x2="${cx}" y2="50" stroke="#e6b432" stroke-width="2"/>`;
        s += `<circle cx="${cx}" cy="50" r="7" fill="${i % 4 === 0 ? "#e0503c" : "#e6b432"}"/>`;
        s += `<text x="${x0 + i * cw + cw / 2}" y="85" text-anchor="middle" fill="#7d7061" font-size="11">${i + 1}</text>`;
        const vh = (hh.vel / 127) * 90;
        if (hh.vrange) s += `<rect x="${x0 + i * cw + 8}" y="${195 - ((100 + hh.vrange) / 127) * 90}" width="${cw - 16}" height="${(2 * hh.vrange / 127) * 90}" fill="#46aaa030" rx="3"/>`;
        s += `<rect x="${x0 + i * cw + 12}" y="${195 - vh}" width="${cw - 24}" height="${vh}" fill="#46aaa0" rx="3"/>`;
        s += `<line x1="${x0 + i * cw + 6}" x2="${x0 + i * cw + cw - 6}" y1="${195 - (100 / 127) * 90}" y2="${195 - (100 / 127) * 90}" stroke="#f1e6d244" stroke-dasharray="3 3"/>`;
      });
      svg.innerHTML = s;
      const t = $("#gr-type").value;
      const D = {
        "swing": "Every second sixteenth is pushed late, up to half a sixteenth at 99. At about 50 you get the classic shuffle (a quarter of a sixteenth).",
        "lilt": "A gentle push on the off-sixteenths, with a little random velocity on every hit.",
        "weave": "A pattern over the bar: some sixteenths late, some early, with matching accents.",
        "stretch": "Beat 2 pulled slightly early and beat 4 pushed late, both accented: an elastic bar.",
        "drunk": "Every hit rolls a random timing and a big random velocity change.",
        "jitter": "Small random timing, large random velocity: humanised, nervous hats.",
        "accent": "Almost straight timing, but strong velocity on the beats and softer in between.",
        "lazy": "Notes slightly behind, and everything a bit softer.",
        "push pull": "The 2nd and 4th sixteenths of each beat early, the 3rd late, with random velocity.",
        "sway": "Every hit rolls its timing inside a range, with random velocity: loose, not swung.",
        "swell": "Off-sixteenths late, and velocity rising through each beat."
      };
      $("#gr-explain").textContent = D[t] + " The type belongs to the project; the amount belongs to each track's pattern (Steps KNOB 4, Feel KNOB 3, Arrange KNOB 3).";
      return hits;
    }
    ["gr-type"].forEach((id) => document.getElementById(id).addEventListener("change", draw));
    bindRange("gr-amt", null, draw);
    $("#gr-roll").addEventListener("click", () => { seed = (seed * 69069 + 1) >>> 0; draw(); });
    $("#gr-play").addEventListener("click", () => { const hits = draw(); LOOM.audio && LOOM.audio.playGroove(hits, 104); });
    draw();
  }

  /* ================= weave ================= */
  function initWeave() {
    const host = $("#lab-weave");
    if (!host) return;
    const A = [60, 0, 0, 63, 0, 0, 67, 0, 60, 0, 0, 63, 0, 70, 0, 0];   // this track
    const B = [0, 0, 72, 0, 74, 0, 0, 75, 0, 0, 77, 0, 0, 0, 79, 79];   // the other pattern
    host.innerHTML = `<div class="controls">${ctrl("KEEP (the rule)", select("wv-rule", ["bars", "steps", "rhythm", "pitch"], "rhythm"))}
      <button class="btn" id="wv-rand">Randomise the other pattern</button></div>
      <div id="wv-grid"></div><div class="explain" id="wv-explain"></div>
      <p class="disclaimer">Click cells to add or remove notes. A model of the four weave rules for two one-bar melodic patterns.</p>`;
    function row(lbl, arr, cls, click) {
      return `<div class="seqrow"><div class="lbl">${lbl}</div>${arr.map((n, i) => `<div class="c${click ? " click" : ""}${i % 4 === 0 ? " beat" : ""} ${n ? cls : "off"}" data-i="${i}" data-r="${click || ""}">${n ? esc(PC(n).replace("♯", "#")) : ""}</div>`).join("")}</div>`;
    }
    function weave(rule) {
      const out = [];
      const pitchesB = B.filter(Boolean), pitchesA = A.filter(Boolean);
      let ca = 0, cb = 0;
      for (let bar = 0; bar < 2; bar++) for (let i = 0; i < 16; i++) {
        const k = bar * 16 + i;
        if (rule === "bars") out.push(bar === 0 ? { n: A[i], c: "a" } : { n: B[i], c: "bb" });
        if (rule === "steps") out.push(k % 2 === 0 ? { n: A[i], c: "a" } : { n: B[i], c: "bb" });
        if (rule === "rhythm") out.push(A[i] && pitchesB.length ? { n: pitchesB[cb++ % pitchesB.length], c: "y" } : { n: 0 });
        if (rule === "pitch") out.push(B[i] && pitchesA.length ? { n: pitchesA[ca++ % pitchesA.length], c: "y" } : { n: 0 });
      }
      return out;
    }
    function draw() {
      const rule = $("#wv-rule").value, w = weave(rule);
      $("#wv-grid").innerHTML = row("this track", A, "a", "A") + row("woven in", B, "bb", "B") +
        `<div class="rowlabel">Result, two bars:</div>` +
        [0, 1].map((b) => `<div class="seqrow"><div class="lbl">bar ${b + 1}</div>${w.slice(b * 16, b * 16 + 16).map((x, i) => `<div class="c${i % 4 === 0 ? " beat" : ""} ${x.n ? x.c : "off"}">${x.n ? esc(PC(x.n).replace("♯", "#")) : ""}</div>`).join("")}</div>`).join("");
      $("#wv-grid").querySelectorAll(".c.click").forEach((c) => c.addEventListener("click", () => {
        const arr = c.dataset.r === "A" ? A : B, i = +c.dataset.i;
        const pool = c.dataset.r === "A" ? [60, 63, 65, 67, 70] : [72, 74, 75, 77, 79];
        arr[i] = arr[i] ? 0 : pool[i % pool.length];
        draw();
      }));
      const D = {
        bars: "bars: this track's bar, then the other pattern's bar, in turn. Each pattern loops at its own length.",
        steps: "steps: odd steps come from this track, even steps from the other pattern.",
        rhythm: "rhythm: this track's rhythm stays, but it plays the other pattern's pitches in order, around and around. Great for riffs from a drum groove.",
        pitch: "pitch: the other pattern's rhythm, playing this track's pitches in order."
      };
      $("#wv-explain").textContent = D[rule] + " Only the track you set the weave up on changes; the source keeps playing as written. KEEP AS PATTERN (SEL on the Weave page) writes the result into the first empty pattern.";
    }
    $("#wv-rule").addEventListener("change", draw);
    $("#wv-rand").addEventListener("click", () => { for (let i = 0; i < 16; i++) B[i] = Math.random() < 0.4 ? [72, 74, 75, 77, 79, 82][Math.floor(Math.random() * 6)] : 0; draw(); });
    draw();
  }

  /* ================= MOD lane shapes ================= */
  function initLanes() {
    const host = $("#lab-lanes");
    if (!host) return;
    const vals = Array(16).fill(null); vals[0] = 15; vals[8] = 90; vals[12] = 40; vals[15] = 70;
    host.innerHTML = `<div class="controls">${ctrl("Shape (PRESETS on Lanes)", select("ln-shape", ["step", "ramp", "slow start", "slow end", "smooth"], "smooth"))}
      <button class="btn" id="ln-clear">Clear values</button></div>
      <div class="svgbox"><svg id="ln-svg" viewBox="0 0 800 260" role="img" aria-label="A MOD lane; click to set step values"></svg></div>
      <div class="explain">Click above a step to set its value; click a dot again to remove it. A moving shape travels from each value to the next over the steps between. After the last value the knob stays put until the pattern comes round; before the first value a <b>step</b> lane leaves the knob alone.</div>`;
    const svg = $("#ln-svg"), X0 = 40, W = 740, H = 200, Y0 = 20, cw = W / 16;
    const ease = { step: () => 0, ramp: (t) => t, "slow start": (t) => t * t, "slow end": (t) => 1 - (1 - t) * (1 - t), smooth: (t) => t * t * (3 - 2 * t) };
    function draw() {
      const shape = $("#ln-shape").value, f = ease[shape];
      let s = "";
      for (let i = 0; i <= 16; i++) s += `<line x1="${X0 + i * cw}" y1="${Y0}" x2="${X0 + i * cw}" y2="${Y0 + H}" stroke="${i % 4 === 0 ? "#5a4e42" : "#30291f"}"/>`;
      for (let i = 0; i < 16; i++) s += `<text x="${X0 + i * cw + cw / 2}" y="${Y0 + H + 18}" text-anchor="middle" font-size="11" fill="#7d7061">${i + 1}</text>`;
      const pts = []; vals.forEach((v, i) => { if (v != null) pts.push([i, v]); });
      const y = (v) => Y0 + H - (v / 99) * H;
      let d = "";
      if (pts.length) {
        const first = pts[0], last = pts[pts.length - 1];
        d = `M ${X0} ${y(first[1])}`;
        if (shape === "step") d = `M ${X0 + first[0] * cw} ${y(first[1])}`;
        for (let k = 0; k < pts.length; k++) {
          const [i, v] = pts[k], nx = pts[k + 1];
          const xs = X0 + i * cw;
          d += ` L ${xs} ${y(v)}`;
          if (nx) {
            const [j, w] = nx; const span = (j - i) * cw;
            for (let t = 1; t <= 24; t++) { const tt = t / 24; const vv = shape === "step" ? (tt < 1 ? v : w) : v + (w - v) * f(tt); d += ` L ${xs + span * tt} ${y(vv)}`; }
          }
        }
        d += ` L ${X0 + 16 * cw} ${y(last[1])}`;
      }
      s += `<path d="${d}" fill="none" stroke="#c8643c" stroke-width="3"/>`;
      pts.forEach(([i, v]) => { s += `<circle cx="${X0 + i * cw}" cy="${y(v)}" r="7" fill="#e6b432" stroke="#15110e" stroke-width="2" data-i="${i}" style="cursor:pointer"/>`; });
      s += `<rect id="ln-hit" x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="transparent" style="cursor:crosshair"/>`;
      pts.forEach(([i, v]) => { s += `<circle cx="${X0 + i * cw}" cy="${y(v)}" r="9" fill="transparent" data-i="${i}" class="ln-dot" style="cursor:pointer"/>`; });
      svg.innerHTML = s;
      $("#ln-hit").addEventListener("click", (e) => {
        const r = svg.getBoundingClientRect(), sx = 800 / r.width;
        const px = (e.clientX - r.left) * sx, py = (e.clientY - r.top) * (260 / r.height);
        const i = Math.max(0, Math.min(15, Math.round((px - X0) / cw)));
        vals[i] = Math.max(0, Math.min(99, Math.round((Y0 + H - py) / H * 99)));
        draw();
      });
      svg.querySelectorAll(".ln-dot").forEach((c) => c.addEventListener("click", () => { vals[+c.dataset.i] = null; draw(); }));
    }
    $("#ln-shape").addEventListener("change", draw);
    $("#ln-clear").addEventListener("click", () => { vals.fill(null); draw(); });
    draw();
  }

  /* ================= master filter ================= */
  LOOM.masterFilter = function (v) { // knob 0..127, our approximation of the documented ends
    if (v >= 62 && v <= 66) return { type: "off" };
    if (v < 62) return { type: "lowpass", f: 60 * Math.pow(20000 / 60, v / 61) };
    return { type: "highpass", f: 20 * Math.pow(8000 / 20, (v - 67) / 60) };
  };
  function initMasterFilter() {
    const host = $("#lab-mfilter");
    if (!host) return;
    host.innerHTML = `<div class="controls">${ctrl("Filter knob (0–127)", range("mf-v", 0, 127, 40))}${ctrl("Resonance (KNOB 4)", range("mf-q", 0, 100, 30))}
      <button class="btn primary" id="mf-play">▶ Listen (loop)</button></div>
      <div class="svgbox"><svg id="mf-svg" viewBox="0 0 800 220" role="img" aria-label="Master filter frequency response"></svg></div>
      <div class="explain" id="mf-explain"></div>
      <p class="disclaimer">The ends (LP 20 kHz→60 Hz, off at 62–66, HP 20 Hz→8 kHz) come from the manual; the curve between them is our own exponential sketch, not the firmware's exact table. The listening loop is a browser filter, not LOOM-8's.</p>`;
    const svg = $("#mf-svg");
    function resp(f, fc, q, type) { // 2-pole magnitude
      const w = f / fc, Q = 0.707 + q / 100 * 6;
      const den = Math.sqrt((1 - w * w) ** 2 + (w / Q) ** 2);
      return type === "lowpass" ? 1 / den : (w * w) / den;
    }
    function draw() {
      const v = +$("#mf-v").value, q = +$("#mf-q").value, m = LOOM.masterFilter(v);
      const fx = (f) => 40 + (Math.log10(f / 20) / 3) * 740;
      let s = "";
      [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].forEach((f) => { s += `<line x1="${fx(f)}" y1="10" x2="${fx(f)}" y2="190" stroke="#30291f"/><text x="${fx(f)}" y="208" text-anchor="middle" fill="#7d7061" font-size="11">${f >= 1000 ? f / 1000 + "k" : f}</text>`; });
      const dbY = (db) => 100 - db * 3.2;
      [12, 0, -12, -24].forEach((db) => { s += `<text x="34" y="${dbY(db) + 4}" text-anchor="end" fill="#7d7061" font-size="10">${db}</text><line x1="40" x2="780" y1="${dbY(db)}" y2="${dbY(db)}" stroke="#30291f"/>`; });
      let d = "";
      for (let i = 0; i <= 200; i++) {
        const f = 20 * Math.pow(1000, i / 200);
        let db = 0;
        if (m.type !== "off") { const g = resp(f, m.f, q, m.type); db = 20 * Math.log10(Math.max(g, 1e-4)) - (q / 100) * 4; }
        d += (i ? " L " : "M ") + fx(f) + " " + Math.min(190, Math.max(10, dbY(db)));
      }
      s += `<path d="${d}" fill="none" stroke="${m.type === "off" ? "#7d7061" : "#e6b432"}" stroke-width="3"/>`;
      svg.innerHTML = s;
      $("#mf-explain").innerHTML = m.type === "off" ? "<b>Off</b> — in the middle dead-zone the sound passes untouched (a sweep rests here for a couple of clicks)." :
        `<b>${m.type === "lowpass" ? "Low-pass" : "High-pass"}</b> at about ${Math.round(m.f)} Hz. ${m.type === "lowpass" ? "Turn further left to close it toward 60 Hz." : "Turn further right to thin it out toward 8 kHz."}`;
      if (LOOM.audio) LOOM.audio.setFilter(m, q);
    }
    bindRange("mf-v", null, draw); bindRange("mf-q", null, draw);
    $("#mf-play").addEventListener("click", (e) => { if (!LOOM.audio) return; const on = LOOM.audio.toggleFilterLoop(); e.target.textContent = on ? "■ Stop" : "▶ Listen (loop)"; draw(); });
  }

  /* ================= sample bank calculator ================= */
  function initBank() {
    const host = $("#lab-bank");
    if (!host) return;
    const rows = [["kick", 0.6, 32000], ["snare", 0.5, 32000], ["vocal chop", 2.0, 22050], ["pad loop", 4.0, 16000]];
    host.innerHTML = `<div class="controls"><label class="ctrl">LOOM-8's own sounds (~110 KB)<span><input type="checkbox" id="bk-fac" checked> keep</span></label>
      <label class="ctrl">The four breaks (92 KB)<span><input type="checkbox" id="bk-brk"> add</span></label><button class="btn" id="bk-add">+ Add a sample</button></div>
      <div class="tablewrap"><table><thead><tr><th>Name</th><th>Seconds</th><th>Rate</th><th>Size</th><th></th></tr></thead><tbody id="bk-rows"></tbody></table></div>
      <div style="margin-top:12px"><div style="height:22px;border-radius:8px;background:#ffffff10;overflow:hidden;display:flex" id="bk-bar"></div></div>
      <div class="explain" id="bk-explain"></div>
      <p class="disclaimer">The bank holds 200 KB of 4-bit ADPCM. This calculator uses the manual's own capacity figures (e.g. 17.3 s at 22.05 kHz), which include about 7 % of overhead.</p>`;
    const RATES = [[32000, "32 kHz (bright drums)"], [22050, "22 kHz (most sounds)"], [16000, "16 kHz (bass, pads)"], [11025, "11 kHz (lo-fi)"]];
    const BANK = 204800, EFF = 0.932;
    const kb = (sec, rate) => sec * rate / 2 / EFF;
    function draw() {
      const tb = $("#bk-rows");
      tb.innerHTML = rows.map((r, i) => `<tr><td><input aria-label="name" data-i="${i}" data-k="0" value="${esc(r[0])}" style="width:120px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:4px"></td>
        <td><input aria-label="seconds" type="number" step="0.1" min="0" data-i="${i}" data-k="1" value="${r[1]}" style="width:80px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:4px"></td>
        <td><select data-i="${i}" data-k="2" style="background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:4px">${RATES.map(([v, t]) => `<option value="${v}"${v === r[2] ? " selected" : ""}>${t}</option>`).join("")}</select></td>
        <td>${(kb(r[1], r[2]) / 1024).toFixed(1)} KB</td><td><button class="btn" data-del="${i}" aria-label="remove">✕</button></td></tr>`).join("");
      tb.querySelectorAll("input,select").forEach((e) => e.addEventListener("change", () => { const r = rows[+e.dataset.i]; const k = +e.dataset.k; r[k] = k === 0 ? e.value : +e.value; draw(); }));
      tb.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { rows.splice(+b.dataset.del, 1); draw(); }));
      const fac = $("#bk-fac").checked ? 110 * 1024 : 0, brk = $("#bk-brk").checked ? 92 * 1024 : 0;
      const parts = [["LOOM-8 sounds", fac, "#7d7061"], ["breaks", brk, "#5b8fd6"], ...rows.map((r, i) => [r[0], kb(r[1], r[2]), ["#e8b84a", "#c8643c", "#9aa84a", "#3fa59a", "#a8649c", "#c8a878"][i % 6]])];
      const used = parts.reduce((a, p) => a + p[1], 0);
      $("#bk-bar").innerHTML = parts.filter((p) => p[1] > 0).map((p) => `<div title="${esc(p[0])}" style="width:${Math.min(100, p[1] / BANK * 100)}%;background:${p[2]}"></div>`).join("");
      const left = BANK - used;
      $("#bk-explain").innerHTML = left >= 0 ? `<b>${(used / 1024).toFixed(1)} KB of 200 KB used.</b> Room left: ${RATES.map(([v]) => (left / (v / 2 / EFF)).toFixed(1) + " s at " + (v / 1000).toFixed(v === 22050 || v === 11025 ? 2 : 0) + " kHz").join(" · ")}. Up to 32 user samples.` :
        `<b style="color:var(--rec)">Over by ${(-left / 1024).toFixed(1)} KB.</b> Lower some rates (a lower rate loses everything above half of it), shorten samples, or leave out LOOM-8's own sounds.`;
    }
    $("#bk-fac").addEventListener("change", draw); $("#bk-brk").addEventListener("change", draw);
    $("#bk-add").addEventListener("click", () => { rows.push(["sample " + (rows.length + 1), 1, 22050]); draw(); });
    draw();
  }

  /* ================= signal flow ================= */
  function initFlow() {
    const host = $("#lab-flow");
    if (!host) return;
    const N = {
      voice: ["Engine voice", 20, 40, "The engine makes the notes (knit, rayon … or the kit's keys). Each note has its own amp envelope, filter envelope and two mod envelopes."],
      filt: ["Filter", 150, 40, "Per-voice filter: lp24, ladder, lp12, hp12, bp12 or off, with its envelope and key tracking. (Acid uses its own 303 filter.)"],
      ins1: ["Insert 1", 280, 40, "First of two effects in series on the whole track, after the filter. On a kit it comes after the kit's bus filter."],
      ins2: ["Insert 2", 410, 40, "Second insert. A chord passes through together, so a driven chord growls as one."],
      lvl: ["Level · pan", 540, 40, "The track's level and pan (Sends page / Mix). Also where its pump LFO ducks it."],
      sends: ["Sends", 540, 150, "Each track feeds FX I and FX II. On a kit, each key has its own sends, taken before the inserts."],
      fx1: ["FX I", 410, 150, "Shared send effect (a delay in a new project). High-pass about 130 Hz keeps the lows dry. Can also feed FX II."],
      fx2: ["FX II", 280, 150, "Shared send effect (lush S reverb in a new project), high-passed around 230 Hz. Risers feed it too."],
      grp: ["Drums / melodic groups", 670, 40, "Each track belongs to the drum or melodic group (Output › group). The master filter's drum and melodic knobs work here, sends included."],
      mix: ["Mix bus", 670, 150, "Tracks and FX returns meet here."],
      eq: ["Master EQ", 670, 260, "Low, mid, high (64 = flat)."],
      mfx: ["Master FX", 540, 260, "One effect from the shared list on the whole mix."],
      comp: ["Compressor", 410, 260, "Master out's comp knob."],
      pump: ["Pump", 280, 260, "Ducks the mix on each kick (melodic tracks only when a kit drives it)."],
      mfilt: ["Mix DJ filter", 150, 260, "Master filter KNOB 3: the whole mix, after comp and pump."],
      clip: ["Drive → limiter", 20, 260, "Master EQ's drive pushes into a soft clipper, then the limiter, then the output (and USB audio channels 1–2)."]
    };
    const E = [["voice", "filt"], ["filt", "ins1"], ["ins1", "ins2"], ["ins2", "lvl"], ["lvl", "grp"], ["lvl", "sends"], ["sends", "fx1"], ["fx1", "fx2"], ["fx1", "mix"], ["fx2", "mix"], ["grp", "mix"], ["mix", "eq"], ["eq", "mfx"], ["mfx", "comp"], ["comp", "pump"], ["pump", "mfilt"], ["mfilt", "clip"]];
    const bw = 116, bh = 46;
    let s = `<defs><marker id="arw" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#b9aa92"/></marker></defs>`;
    const cen = (k) => [N[k][1] + bw / 2, N[k][2] + bh / 2];
    E.forEach(([a, b]) => {
      const [x1, y1] = cen(a), [x2, y2] = cen(b);
      let sx = x1, sy = y1, ex = x2, ey = y2;
      if (Math.abs(y1 - y2) < 5) { sx = x1 + (x2 > x1 ? bw / 2 : -bw / 2); ex = x2 + (x2 > x1 ? -bw / 2 : bw / 2); }
      else { sy = y1 + (y2 > y1 ? bh / 2 : -bh / 2); ey = y2 + (y2 > y1 ? -bh / 2 : bh / 2); if (Math.abs(x1 - x2) > 5) { const mx = (y1 + y2) / 2; s += `<path d="M${sx} ${sy} L${sx} ${mx} L${ex} ${mx} L${ex} ${ey}" fill="none" stroke="#b9aa92" stroke-width="2" marker-end="url(#arw)"/>`; return; } }
      s += `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="#b9aa92" stroke-width="2" marker-end="url(#arw)"/>`;
    });
    Object.keys(N).forEach((k) => {
      const [t, x, y] = N[k];
      const col = ["fx1", "fx2", "sends"].includes(k) ? "#2c4a47" : ["eq", "mfx", "comp", "pump", "mfilt", "clip", "mix"].includes(k) ? "#3f3424" : "#3a2b24";
      s += `<g class="flow-node" data-k="${k}" tabindex="0" role="button" style="cursor:pointer"><rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="${col}" stroke="#6b5e50" stroke-width="1.5"/>
        <text x="${x + bw / 2}" y="${y + bh / 2 + 4}" text-anchor="middle" fill="#f1e6d2" font-size="${t.length > 14 ? 10.5 : 12.5}" font-weight="600">${esc(t)}</text></g>`;
    });
    host.innerHTML = `<div class="svgbox"><svg viewBox="0 0 800 320" role="img" aria-label="LOOM-8 signal flow; click a block">${s}</svg></div><div class="explain" id="flow-explain">Click a block to see what happens there. Top row: one track. Middle: the shared sends. Bottom row: the master chain, right to left.</div>`;
    host.querySelectorAll(".flow-node").forEach((g) => {
      const act = () => {
        host.querySelectorAll(".flow-node rect").forEach((r) => r.setAttribute("stroke", "#6b5e50"));
        g.querySelector("rect").setAttribute("stroke", "#e6b432");
        $("#flow-explain").innerHTML = `<b>${esc(N[g.dataset.k][0])}</b> — ${esc(N[g.dataset.k][3])}`;
      };
      g.addEventListener("click", act);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
    });
  }

  /* ================= hierarchy diagram ================= */
  function initHierarchy() {
    const host = $("#lab-hier");
    if (!host) return;
    const C = ["#e8b84a", "#c8643c", "#9aa84a", "#3fa59a", "#5b8fd6", "#a8649c", "#c8a878", "#8fb48c"];
    let s = `<text x="10" y="22" fill="#b9aa92" font-size="13" font-weight="700">PROJECT (3 slots)</text>`;
    // song strip
    s += `<text x="10" y="50" fill="#e6b432" font-size="12" font-weight="700">SONG</text>`;
    const song = [[1, 4], [1, 4], [2, 8], [3, 4], [2, 8]];
    let x = 70;
    song.forEach(([sc, bars], i) => { const w = bars * 16; s += `<rect x="${x}" y="36" width="${w - 4}" height="22" rx="5" fill="#3f3424" stroke="#e6b432"/><text x="${x + 6}" y="52" fill="#f1e6d2" font-size="11">S${sc} · ${bars} bars</text>`; x += w; void i; });
    s += `<text x="10" y="92" fill="#e6b432" font-size="12" font-weight="700">SCENE S2</text>`;
    for (let t = 0; t < 8; t++) {
      const y = 104 + t * 22;
      s += `<rect x="70" y="${y}" width="44" height="18" rx="4" fill="${C[t]}"/><text x="92" y="${y + 13}" text-anchor="middle" font-size="11" font-weight="700" fill="#15110e">T${t + 1}</text>`;
      for (let p = 0; p < 8; p++) {
        const on = p === [0, 1, 0, 2, 0, 1, 0, 0][t];
        s += `<rect x="${124 + p * 30}" y="${y}" width="26" height="18" rx="4" fill="${on ? C[t] : "#2a221c"}" opacity="${on ? 1 : 0.9}" stroke="${on ? "#f1e6d2" : "none"}"/><text x="${137 + p * 30}" y="${y + 13}" text-anchor="middle" font-size="10" fill="${on ? "#15110e" : "#7d7061"}">P${p + 1}</text>`;
      }
    }
    s += `<text x="124" y="300" fill="#b9aa92" font-size="11">a scene picks one pattern per track (+ mutes, key, MOD pattern)</text>`;
    // pattern detail
    s += `<text x="400" y="92" fill="#e6b432" font-size="12" font-weight="700">PATTERN T2 · P2 (1–16 bars)</text>`;
    for (let b = 0; b < 4; b++) s += `<rect x="${400 + b * 92}" y="104" width="86" height="22" rx="4" fill="${b === 0 ? "#c8643c" : "#3a2b24"}"/><text x="${443 + b * 92}" y="119" text-anchor="middle" font-size="11" fill="${b === 0 ? "#15110e" : "#b9aa92"}">bar ${b + 1}</text>`;
    for (let i = 0; i < 16; i++) s += `<rect x="${400 + i * 23}" y="140" width="20" height="30" rx="3" fill="${[0, 3, 6, 10, 13].includes(i) ? "#c8643c" : "#2a221c"}" stroke="${i === 6 ? "#f1e6d2" : "none"}" stroke-width="2"/>`;
    s += `<path d="M 541 172 L 541 190 L 470 200" stroke="#f1e6d2" fill="none"/>`;
    s += `<rect x="400" y="200" width="360" height="92" rx="10" fill="#241e19" stroke="#6b5e50"/>
      <text x="414" y="222" fill="#e6b432" font-size="12" font-weight="700">STEP 7</text>
      <text x="414" y="242" fill="#f1e6d2" font-size="11.5">notes: up to 4 · velocity · length · pitch</text>
      <text x="414" y="260" fill="#f1e6d2" font-size="11.5">chance / A:B / FILL / LAST / NOT FILL</text>
      <text x="414" y="278" fill="#f1e6d2" font-size="11.5">2 tricks · locks (knob values, shown red)</text>`;
    host.innerHTML = `<div class="svgbox"><svg viewBox="0 0 780 310" role="img" aria-label="How a LOOM-8 project is organised: song, scenes, tracks, patterns, steps">${s}</svg></div>`;
  }

  /* ================= throw keys ================= */
  function initThrowMap() {
    const host = $("#throw-map");
    if (!host) return;
    host.innerHTML = `<div class="panel-svg" id="tm-panel"></div><div class="explain" id="tm-explain">Click a key: the lower octave (F3–E4 and its black keys) throws on the drums, the upper octave on the melodic tracks.</div>`;
    const p = LOOM.Panel($("#tm-panel"), { context: "throws", onSelect: (id) => {
      const m = /^([wb])(\d+)$/.exec(id);
      if (!m) { $("#tm-explain").textContent = "Only the keys throw. Press FX and turn SELECT to Throws, or choose the THROW track."; return; }
      const ki = LOOM.keyInfo("throws", m[1], +m[2]);
      $("#tm-explain").innerHTML = `<b>${esc(ki.title)}</b> — ${esc(ki.body)}`;
    } });
    p.setContext("throws");
  }

  LOOM.initLabs = function () { initThrowMap(); initConductor(); initTricks(); initGroove(); initWeave(); initLanes(); initMasterFilter(); initBank(); initFlow(); initHierarchy(); };
})();
