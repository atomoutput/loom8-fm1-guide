/* LOOM-8 FM-1 Field Guide — an original SVG drawing of the M-VAVE FM-1 panel.
   Layout proportions follow the public panel geometry in fm1-base (web/fm1panel.js); the drawing is our own. */
"use strict";

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const TRACK_COLORS = ["#e8b84a", "#c8643c", "#9aa84a", "#3fa59a", "#5b8fd6", "#a8649c", "#c8a878", "#8fb48c"];

  function Panel(container, opts) {
    opts = opts || {};
    const svg = el("svg", { viewBox: "0 0 1000 640", role: "img", "aria-label": "Drawing of the FM-1 panel. Click a control to learn what it does." });
    const ctls = {};
    let selected = null;
    let ctx = opts.context || "notes";
    const uid = "p" + (Panel.n = (Panel.n || 0) + 1);

    // body
    const defs = el("defs", {}, svg);
    const grad = el("linearGradient", { id: uid + "-body", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": "#ece6da" }, grad);
    el("stop", { offset: "1", "stop-color": "#d8d0c2" }, grad);
    const kg = el("radialGradient", { id: uid + "-knob", cx: ".38", cy: ".32", r: ".8" }, defs);
    el("stop", { offset: "0", "stop-color": "#5a514a" }, kg);
    el("stop", { offset: "1", "stop-color": "#24201c" }, kg);
    el("rect", { x: 4, y: 4, width: 992, height: 632, rx: 44, fill: "url(#" + uid + "-body)", stroke: "#b9b0a0", "stroke-width": 2 }, svg);
    el("rect", { x: 14, y: 14, width: 972, height: 612, rx: 36, fill: "none", stroke: "#ffffff88", "stroke-width": 1.5 }, svg);

    function addCtl(id, group, title) {
      group.setAttribute("class", "ctl");
      group.setAttribute("data-id", id);
      group.setAttribute("tabindex", opts.interactive === false ? -1 : 0);
      group.setAttribute("role", "button");
      group.setAttribute("aria-label", title);
      const t = el("title", {}, group); t.textContent = title;
      ctls[id] = group;
      if (opts.interactive !== false) {
        group.addEventListener("click", () => api.select(id, true));
        group.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.select(id, true); } });
      }
      return group;
    }

    // knobs
    const knob = (id, label, cx, cy, r) => {
      const g = addCtl(id, el("g", {}, svg), label + " encoder");
      el("circle", { cx, cy, r: r + 7, fill: "#c9c0b1" }, g);
      el("circle", { class: "face", cx, cy, r, fill: "url(#" + uid + "-knob)", stroke: "#15110e", "stroke-width": 2 }, g);
      el("line", { x1: cx, y1: cy - r + 4, x2: cx, y2: cy - r / 2.4, stroke: "#f1e6d2", "stroke-width": 3, "stroke-linecap": "round" }, g);
      const tx = el("text", { x: cx, y: cy + r + 23, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#4a4038", "font-family": "system-ui, sans-serif", "letter-spacing": ".04em" }, g);
      tx.textContent = label;
    };
    knob("master", "MASTER", 105, 100, 24); knob("select", "SELECT", 215, 100, 24);
    knob("presets", "PRESETS", 105, 205, 24); knob("algorithm", "ALGORITHM", 215, 205, 24);
    for (let i = 0; i < 4; i++) knob("k" + (i + 1), "KNOB " + (i + 1), 610 + i * 104, 100, 22);

    // screen
    const sg = addCtl("screen", el("g", {}, svg), "Screen");
    el("rect", { class: "face", x: 300, y: 44, width: 236, height: 236, rx: 26, fill: "#2a2522", stroke: "#15110e", "stroke-width": 2 }, sg);
    const scr = el("g", {}, sg);
    el("rect", { x: 316, y: 60, width: 204, height: 204, rx: 6, fill: "#16110d" }, scr);
    const sHeader = el("text", { x: 324, y: 79, "font-size": 12, fill: "#f1e6d2", "font-family": "ui-monospace, monospace", "font-weight": 700 }, scr);
    const sRight = el("text", { x: 512, y: 79, "font-size": 11, fill: "#b9aa92", "font-family": "ui-monospace, monospace", "text-anchor": "end" }, scr);
    el("line", { x1: 322, y1: 86, x2: 514, y2: 86, stroke: "#3d342c" }, scr);
    const sMid = el("g", {}, scr);
    const sTag = el("text", { x: 324, y: 214, "font-size": 10, fill: "#b9aa92", "font-family": "ui-monospace, monospace" }, scr);
    const sKnobs = [];
    for (let i = 0; i < 4; i++) {
      el("rect", { x: 322 + i * 49, y: 222, width: 45, height: 4, rx: 2, fill: "#3d342c" }, scr);
      const bar = el("rect", { x: 322 + i * 49, y: 222, width: 20, height: 4, rx: 2, fill: TRACK_COLORS[1] }, scr);
      const t = el("text", { x: 322 + i * 49, y: 238, "font-size": 9, fill: "#f1e6d2", "font-family": "ui-monospace, monospace" }, scr);
      sKnobs.push({ bar, t });
    }
    const sHelp = el("text", { x: 324, y: 255, "font-size": 8.5, fill: "#7d7061", "font-family": "ui-monospace, monospace" }, scr);
    const sImg = el("image", { x: 316, y: 60, width: 204, height: 204, preserveAspectRatio: "xMidYMid meet", visibility: "hidden" }, sg);

    // button tray
    el("rect", { x: 568, y: 160, width: 400, height: 140, rx: 18, fill: "#cfc6b6" }, svg);
    const btn = (id, label, x, y, w, h, color) => {
      const g = addCtl(id, el("g", {}, svg), label + " button");
      el("rect", { class: "face", x, y, width: w, height: h, rx: 11, fill: color || "#3a332d", stroke: "#15110e", "stroke-width": 1.5 }, g);
      const fs = label.length > 5 ? 10 : 13;
      const tx = el("text", { x: x + w / 2, y: y + h / 2 + 4.5, "text-anchor": "middle", "font-size": fs, "font-weight": 800, fill: "#f1e6d2", "font-family": "system-ui, sans-serif", "letter-spacing": ".03em" }, g);
      tx.textContent = label;
    };
    ["fx", "sel", "env", "lfo", "edit", "glo"].forEach((id, i) => btn(id, LOOM.CONTROLS[id].name, 582 + i * 63, 174, 54, 48));
    ["home", "save", "arp", "seq", "play", "rec"].forEach((id, i) => btn(id, id === "play" ? "PLAY" : LOOM.CONTROLS[id].name, 582 + i * 63, 236, 54, 48, id === "rec" ? "#6a2a22" : id === "play" ? "#2f4a2c" : null));
    el("rect", { x: 58, y: 258, width: 210, height: 58, rx: 14, fill: "#cfc6b6" }, svg);
    btn("octdown", "OCT−", 72, 268, 82, 38); btn("octup", "OCT+", 170, 268, 82, 38);
    const brand = el("text", { x: 300, y: 312, "font-size": 15, "font-weight": 800, fill: "#8d8273", "font-family": "system-ui, sans-serif", "letter-spacing": ".18em" }, svg);
    brand.textContent = "FM-1 · LOOM-8";

    // keybed
    const x0 = 36, y0 = 340, w = 928, h = 270;
    el("rect", { x: x0, y: y0, width: w, height: h, rx: 22, fill: "#2b2520" }, svg);
    const pitch = (w - 24) / 16, kw = pitch * 0.78;
    const keyLabels = [];
    LOOM.BLACK_AFTER.forEach((a, j) => {
      const n = j + 1;
      const cx = x0 + 12 + (a + 1) * pitch;
      const g = addCtl("b" + n, el("g", {}, svg), "Black key " + n);
      el("rect", { class: "face", x: cx - kw / 2, y: y0 + h * 0.06, width: kw, height: h * 0.33, rx: kw / 2, fill: "#151210", stroke: "#000", "stroke-width": 1.5 }, g);
      const lt = el("text", { class: "keylabel", x: cx, y: y0 + h * 0.06 + h * 0.33 - 14, "text-anchor": "middle", style: "fill:#cdbfa8;font-size:11px" }, g);
      const nt = el("text", { x: cx, y: y0 + h * 0.06 + 20, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#6b6158", "font-family": "system-ui" }, g);
      nt.textContent = n;
      keyLabels.push({ type: "b", n, t: lt });
    });
    for (let i = 0; i < 16; i++) {
      const n = i + 1;
      const x = x0 + 12 + i * pitch + (pitch - kw) / 2;
      const g = addCtl("w" + n, el("g", {}, svg), "White key " + n);
      el("rect", { class: "face", x, y: y0 + h * 0.43, width: kw, height: h * 0.52, rx: 12, fill: "#efe9de", stroke: "#8d8273", "stroke-width": 1.5 }, g);
      const nt = el("text", { x: x + kw / 2, y: y0 + h * 0.43 + 20, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#a39784", "font-family": "system-ui" }, g);
      nt.textContent = n;
      const lt = el("text", { class: "keylabel", x: x + kw / 2, y: y0 + h * 0.43 + h * 0.52 - 16, "text-anchor": "middle", style: "font-size:11px" }, g);
      keyLabels.push({ type: "w", n, t: lt });
    }
    container.appendChild(svg);

    const api = {
      svg, ctls,
      select(id, fromUser) {
        if (selected && ctls[selected]) ctls[selected].classList.remove("sel");
        selected = id;
        if (ctls[id]) ctls[id].classList.add("sel");
        if (opts.onSelect) opts.onSelect(id, ctx, fromUser);
      },
      highlight(ids, cls) {
        cls = cls || "hl";
        Object.values(ctls).forEach((g) => g.classList.remove("hl", "hl2", "pulse"));
        (ids || []).forEach((id) => { if (ctls[id]) { ctls[id].classList.add(cls); ctls[id].classList.add("pulse"); } });
      },
      setContext(c) {
        ctx = c;
        keyLabels.forEach((k) => {
          let s = LOOM.keyLabel(c, k.type, k.n) || "";
          if (s.length > 7) s = s.slice(0, 6) + "…";
          k.t.textContent = s;
        });
      },
      setScreen(s) {
        s = s || {};
        if (s.img) { sImg.setAttribute("href", s.img); sImg.setAttribute("visibility", "visible"); scr.setAttribute("visibility", "hidden"); return; }
        sImg.setAttribute("visibility", "hidden"); scr.removeAttribute("visibility");
        sHeader.textContent = s.header || "";
        sRight.textContent = s.right || "S1 120";
        while (sMid.firstChild) sMid.removeChild(sMid.firstChild);
        if (s.grid) {
          for (let i = 0; i < 16; i++) {
            const on = s.grid[i];
            el("rect", { x: 324 + (i % 8) * 24, y: 100 + Math.floor(i / 8) * 42, width: 20, height: 34, rx: 3,
              fill: on ? (s.gridColor || TRACK_COLORS[0]) : "#2a221c", opacity: on ? (s.playing === i ? 1 : 0.6) : 1,
              stroke: s.playing === i ? "#f1e6d2" : "none" }, sMid);
          }
        }
        (s.lines || []).forEach((line, i) => {
          const t = el("text", { x: 324, y: (s.grid ? 196 : 108) + i * 17, "font-size": i === 0 && !s.grid ? 13 : 11,
            fill: i === 0 ? "#e6b432" : "#e9dcc5", "font-family": "ui-monospace, monospace" }, sMid);
          t.textContent = line;
        });
        sTag.textContent = s.tag || "";
        (s.knobs || ["", "", "", ""]).forEach((k, i) => {
          sKnobs[i].t.textContent = (k || "").slice(0, 8);
          sKnobs[i].bar.setAttribute("width", k ? 10 + ((i * 13 + 7) % 30) : 0);
        });
        sHelp.textContent = s.help || "";
      }
    };
    api.setContext(ctx);
    // start dark: a drawn page would look like something LOOM-8 shows, and it isn't
    api.setScreen(Panel.BLANK);
    return api;
  }

  /* Screen mock-ups for the panel explorer, keyed by control id. Our own simplified drawing, not a screenshot. */
  const SCREENS = {
    seq: { header: "SEQ Steps", grid: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], tag: "T1 kit › P1 › S1", knobs: ["P1", "16", "1/16", "grv 0"], help: "keys: steps  hold SEQ: play" },
    edit: { header: "EDIT Engine", lines: ["knit", "wave detune voices width"], tag: "T3 knit › P1 › S1", knobs: ["wave", "detune", "voices", "width"], help: "PRESETS: sound  SEL: list" },
    env: { header: "ENV Envelope", lines: ["A    D    S    R", "/\\___", "amp envelope"], tag: "T2 knit › P1 › S1", knobs: ["attack", "decay", "sustain", "release"], help: "SELECT: filter, mod envs" },
    fx: { header: "FX Insert 1", lines: ["drive", "dirt group"], tag: "T2 knit › P1 › S1", knobs: ["amount", "tone", "", "mix"], help: "PRESETS: next effect" },
    lfo: { header: "LFO", lines: ["wave  ~ sine", "target filter"], tag: "T4 rayon › P1 › S1", knobs: ["type", "rate", "amount", "target"], help: "SELECT: page 2" },
    arp: { header: "ARP Players", lines: ["arp", "up · 1/16 · 2 oct"], tag: "T5 knit › P1 › S1", knobs: ["player", "rate", "pattern", "range"], help: "SELECT: more, Weave" },
    glo: { header: "GLO Mix", lines: ["▮▮▯▮▮▯▮▮  meters", "T1 .. T8"], tag: "mix", knobs: ["FX I", "FX II", "pan", "level"], help: "black: mute/solo" },
    home: { header: "HOME Arrange", lines: ["T1 P1 ▸", "T2 P2 ▸", "MD -"], tag: "S1 › song off", knobs: ["120.0", "swing", "0", "T1 P1"], help: "white: scenes  black: mutes" },
    sel: { header: "SEL list", lines: ["▸ COPY PATTERN ↵", "  PASTE", "  DOUBLE PATTERN ↵", "  ROTATE R1 ↵"], tag: "T2 knit › P1 › S1", knobs: ["", "", "", ""], help: "SELECT: row  SEL: do" },
    rec: { header: "REC setup", lines: ["CLICK rec only", "COUNT 1 bar", "QUANT 100%", "MODE auto"], tag: "hold REC while stopped", knobs: ["click", "count", "quant", "mode"], help: "release REC when done" },
    save: { header: "✓ saved", lines: ["PROJ 1", "autosaves when stopped"], tag: "", knobs: ["", "", "", ""], help: "SAVE+white 1-3: slot" },
    play: { header: "SEQ Steps", grid: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0], playing: 6, gridColor: "#c8643c", tag: "T2 knit › P1 › S1", knobs: ["P1", "16", "1/16", "grv 0"], help: "PLAY green while playing" },
    algorithm: { header: "track", lines: ["T1 T2 T3 T4", "T5 T6 T7 T8", "COND THROW", "WEAVE MOD"], tag: "turn to choose", knobs: ["", "", "", ""], help: "" },
    presets: { header: "EDIT Engine", lines: ["PAD 3/11", "next preset"], tag: "T4 knit › P1 › S1", knobs: ["wave", "detune", "voices", "width"], help: "" },
    select: { header: "EDIT Notes", lines: ["page 2 of 5", "• • ○ ○ ○"], tag: "T3 knit › P1 › S1", knobs: ["mode", "porta", "bend", "octave"], help: "" }
  };
  Panel.SCREENS = SCREENS;
  Panel.BLANK = { header: "", right: "", lines: [], tag: "", knobs: ["", "", "", ""], help: "" };
  /* the real LOOM-8 screen each control opens, where one was captured (assets/screens/x-*.png) */
  Panel.REAL = { seq: "x-steps", play: "x-steps", edit: "x-engine", presets: "x-engine", fx: "x-fx", glo: "x-mix",
    home: "x-arrange", sel: "x-list", rec: "x-rec" };
  Panel.REAL_KEYS = { notes: "x-engine", steps: "x-steps", drums: "x-drum", arrange: "x-arrange", throws: "x-throws", mix: "x-mix" };
  Panel.shot = (name) => (name ? { img: "assets/screens/" + name + ".png" } : Panel.BLANK);
  LOOM.Panel = Panel;
})();
