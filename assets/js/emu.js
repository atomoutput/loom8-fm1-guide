/* The live FM-1: LOOM-8's own browser emulator (emu/, the real firmware compiled for the web) in a dock beside the
   guide. When a goal runs in "I want to…", the dock shows the step and lights the real control to press, and it
   shows what the real screen says (LOOM-8's screen-reader text). */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NAMES = { k1: "KNOB 1", k2: "KNOB 2", k3: "KNOB 3", k4: "KNOB 4", select: "SELECT", algorithm: "ALGORITHM", presets: "PRESETS", master: "MASTER", octdown: "OCT−", octup: "OCT+" };
  const ENC = { k1: "KNOB1", k2: "KNOB2", k3: "KNOB3", k4: "KNOB4", select: "SELECT", algorithm: "ALGORITHM", presets: "PRESETS", master: "MASTER" };
  let dock, frame, guides = {}, loaded = false, saidTimer = null, lastSaid = "", hooked = false;

  function build() {
    if (dock) return;
    dock = document.createElement("aside");
    dock.id = "emu-dock";
    dock.setAttribute("aria-label", "Live FM-1");
    dock.hidden = true;
    dock.innerHTML = `
      <div class="emu-head">
        <b>Live FM-1</b><span class="small muted">LOOM-8 0.34, the real firmware</span>
        <span class="emu-head-btns">
          <button class="small-btn" id="emu-size" aria-label="Make the live FM-1 bigger" title="Bigger / smaller">⤢</button>
          <button class="small-btn" id="emu-close" aria-label="Close the live FM-1" title="Close">×</button>
        </span>
      </div>
      <p class="emu-rotate small">Turn your phone sideways for bigger knobs and keys.</p>
      <div class="emu-guide" id="emu-guide" aria-live="polite"></div>
      <div class="emu-now" id="emu-now">
        <div class="emu-said"><span class="coach-lbl"><span class="lbl-long">The real screen says</span><span class="lbl-short">Screen</span></span><span id="emu-said" class="small">Press Switch on below to start it.</span></div>
        <div class="emu-ex" id="emu-ex"></div>
        <button type="button" class="small-btn emu-ex-more" id="emu-ex-more" aria-expanded="false" aria-controls="emu-ex">More</button>
      </div>
      <div class="emu-pad" id="emu-pad" role="group" aria-label="Turn a knob">
        <span class="coach-lbl">Turn</span>
        <select id="emu-pad-knob" aria-label="Knob to turn">
          <option value="SELECT">SELECT</option><option value="PRESETS">PRESETS</option><option value="ALGORITHM">ALGORITHM</option>
          <option value="KNOB1">KNOB 1</option><option value="KNOB2">KNOB 2</option><option value="KNOB3">KNOB 3</option><option value="KNOB4">KNOB 4</option>
          <option value="MASTER">MASTER (volume)</option></select>
        <button type="button" class="emu-pad-btn" data-n="-1" aria-label="Turn it left">−</button>
        <button type="button" class="emu-pad-btn" data-n="1" aria-label="Turn it right">+</button>
        <span class="small muted emu-pad-tip">hold to keep turning, or drag a knob up and down</span>
      </div>
      <div class="emu-frame"><iframe id="emu-frame" title="LOOM-8 running in the browser" allow="autoplay; midi"></iframe></div>`;
    document.body.appendChild(dock);
    frame = $("#emu-frame", dock);
    frame.addEventListener("load", onLoad);
    $("#emu-close", dock).addEventListener("click", close);
    $("#emu-size", dock).addEventListener("click", () => setBig(!dock.classList.contains("big")));
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && dock.classList.contains("big") && phone()) setBig(false); });
    sizeLabel();
    window.addEventListener("resize", sizeLabel);
    initPad();
    const more = $("#emu-ex-more", dock);
    more.addEventListener("click", () => {
      const open = !$("#emu-now", dock).classList.contains("open");
      $("#emu-now", dock).classList.toggle("open", open);
      more.setAttribute("aria-expanded", String(open)); more.textContent = open ? "Less" : "More";
      renderEx();
    });
    renderEx();
  }
  /* the explainer under the real screen's words: the page, the knob just turned, and (More) every knob */
  function renderEx() {
    const X = LOOM.liveExplain, el = dock && $("#emu-ex", dock); if (!X || !el) return;
    el.innerHTML = X.html($("#emu-now", dock).classList.contains("open"));
  }
  function showSaid(t) {
    if (!t || t === lastSaid) return; lastSaid = t;
    const el = $("#emu-said", dock); if (!el) return;
    el.textContent = t; el.title = t;
  }
  /* every message LOOM-8 gives its screen reader, as the firmware wrote it: the explainer reads it, and the line
     shows it in words (the hint lines are already on the screen, so they're left out: they made the line jump) */
  function onRaw(raw) {
    const X = LOOM.liveExplain, kind = X ? X.onRaw(raw) : "other";
    if (kind === "hint") return;
    let t = raw;
    try { const w = frame.contentWindow, sp = w.eval("spoken"), wd = w.eval("words"); if (typeof sp === "function") t = sp(raw, wd || []); } catch (e) { /* the raw text then */ }
    showSaid(t);
    if (kind !== "state" && kind !== "other") renderEx();
  }
  function hookSaid() {
    const w = frame.contentWindow;
    try {
      w.__guideSaid = onRaw;
      return w.eval(`(function () {
        if (typeof onSaid !== "function") return false;
        if (onSaid.__guide) return true;
        var o = onSaid, h = function (b) {
          try {
            for (var i = 0; i < b.length; i++) {
              if (b[i] !== 0xf0) continue;
              var e = b.indexOf(0xf7, i); if (e < 0) break;
              var f = b.subarray(i + 1, e); i = e;
              if (f[0] === 0x7d && f[1] === 0x53 && f[2] === 0x52 && f[3] === 16) {
                var s = ""; for (var j = 5; j < f.length; j++) if (f[j] < 128) s += String.fromCharCode(f[j]);
                if (window.__guideSaid) window.__guideSaid(s);
              }
            }
          } catch (x) { /* the guide's: never in the way */ }
          return o(b);
        };
        h.__guide = true; onSaid = h; return true;
      })()`);
    } catch (e) { return false; }
  }
  /* the knob pad: on a touch screen a knob is small and a drag can turn into a scroll, so − and + turn the chosen
     knob (hold to keep turning). The other hand can hold a button on the FM-1 at the same time, for combos. */
  function turnKnob(name, n) {
    const P = parts(), w = frame.contentWindow; if (!P || !P.knobs[name]) return;
    try { w.eval("turn")(P.knobs[name], n); } catch (e) { return; }
    const h = P.knobs[name].hit; if (!h) return;
    h.classList.add("g-turn"); clearTimeout(h._gTurn); h._gTurn = setTimeout(() => h.classList.remove("g-turn"), 400);
  }
  function initPad() {
    const sel = $("#emu-pad-knob", dock);
    dock.querySelectorAll(".emu-pad-btn").forEach((b) => {
      const n = +b.dataset.n; let t = null, iv = null;
      const step = () => turnKnob(sel.value, n);
      const stop = () => { clearTimeout(t); clearInterval(iv); t = iv = null; b.classList.remove("on"); };
      b.addEventListener("pointerdown", (e) => {
        if (e.button > 0) return;
        e.preventDefault(); stop(); b.classList.add("on");
        try { b.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ }
        step(); t = setTimeout(() => { iv = setInterval(step, 70); }, 380);
      });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => b.addEventListener(ev, stop));
      b.addEventListener("contextmenu", (e) => e.preventDefault());
      b.addEventListener("click", (e) => { if (e.detail === 0) step(); });     // Enter or Space: one detent
    });
  }
  /* on a phone, "bigger" means the whole screen, sideways where the browser allows it */
  const phone = () => window.matchMedia("(max-width: 1099px) and (pointer: coarse), (max-width: 700px)").matches;
  function sizeLabel() {
    const b = $("#emu-size", dock); if (!b) return;
    const big = dock.classList.contains("big");
    const lbl = phone() ? (big ? "Leave full screen" : "Fill the screen with the live FM-1") : (big ? "Make the live FM-1 smaller" : "Make the live FM-1 bigger");
    b.setAttribute("aria-label", lbl); b.title = lbl;
  }
  function setBig(on) {
    dock.classList.toggle("big", on); document.body.classList.toggle("emu-big", on);
    if (phone()) {
      try {
        if (on && dock.requestFullscreen && !document.fullscreenElement) {
          dock.requestFullscreen().then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {}); }).catch(() => {});
        } else if (!on && document.fullscreenElement) {
          if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
          document.exitFullscreen().catch(() => {});
        }
      } catch (e) { /* the browser said no: the dock still fills the window */ }
    }
    sizeLabel();
  }

  function open() {
    build();
    if (!loaded) { frame.src = "emu/index.html"; loaded = true; }
    dock.hidden = false;
    document.body.classList.add("emu-open");
    document.querySelectorAll("[data-emu-toggle]").forEach((b) => b.setAttribute("aria-pressed", "true"));
    try { sessionStorage.setItem("loom8-emu", "1"); } catch (e) { /* private window */ }
    renderGuide();
    if (!saidTimer && !hooked) saidTimer = setInterval(readSaid, 500);
  }
  function close() {
    if (!dock) return;
    if (dock.classList.contains("big")) setBig(false);
    dock.hidden = true;
    document.body.classList.remove("emu-open");
    document.querySelectorAll("[data-emu-toggle]").forEach((b) => b.setAttribute("aria-pressed", "false"));
    try { sessionStorage.removeItem("loom8-emu"); } catch (e) { /* private window */ }
    clearInterval(saidTimer); saidTimer = null;
  }

  function doc() { try { return frame && frame.contentDocument; } catch (e) { return null; } }

  function onLoad() {
    const d = doc(); if (!d || !d.head) return;
    d.documentElement.dataset.theme = "dark";
    const st = d.createElement("style");
    st.textContent = `
      html, body { background: #15110e !important; }
      .device { min-width: 0 !important; }
      .lm-top, main > header, .help, p.turn, details.speak { display: none !important; }
      body { margin: 0 !important; padding: 6px 8px !important; }
      main { margin: 0 auto !important; padding: 0 !important; max-width: none !important; }
      .bar { flex-wrap: wrap; gap: 6px; font-size: 13px; }
      .hit.g-hl { outline: 3px solid #ff4fa3 !important; outline-offset: 2px; box-shadow: 0 0 0 6px #ff4fa355, 0 0 18px #ff4fa3aa;
        animation: g-hl 1.1s ease-in-out infinite; z-index: 5; }
      @keyframes g-hl { 50% { box-shadow: 0 0 0 10px #ff4fa322, 0 0 26px #ff4fa3; } }
      @media (prefers-reduced-motion: reduce) { .hit.g-hl { animation: none; } }
      .hit { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
      .hit.knob::before { content: ""; position: absolute; inset: -30%; border-radius: 50%; }
      .hit.g-turn { outline: 3px solid #f2b33d !important; outline-offset: 2px; border-radius: 50%; }`;
    d.head.appendChild(st);
    /* belt and braces for phones: a finger that went down on a control never scrolls the page, even where the
       browser ignores touch-action inside a frame */
    let held = 0;
    d.addEventListener("touchstart", (e) => { if (e.target.closest && e.target.closest(".hit")) held = e.touches.length; }, { passive: true, capture: true });
    d.addEventListener("touchmove", (e) => { if (held && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
    const up = (e) => { if (!e.touches.length) held = 0; };
    d.addEventListener("touchend", up, true); d.addEventListener("touchcancel", up, true);
    hooked = !!hookSaid();
    if (hooked && saidTimer) { clearInterval(saidTimer); saidTimer = null; }
    light();
  }

  /* the emulator page's own panel objects (its script's globals): knobs, buttons by label, keys, and the key maps */
  function parts() {
    try {
      const w = frame.contentWindow;
      return w.eval("typeof knobs === 'undefined' ? null : { knobs, buttons, keys, WHITE_K, BLACK_K }");
    } catch (e) { return null; }
  }
  function hitFor(P, id) {
    if (ENC[id]) return P.knobs[ENC[id]] && P.knobs[ENC[id]].hit;
    let m = /^w(\d+)$/.exec(id);
    if (m) { const k = P.keys[P.WHITE_K[+m[1] - 1]]; return k && k.hit; }
    m = /^b(\d+)$/.exec(id);
    if (m) { const k = P.keys[P.BLACK_K[+m[1] - 1]]; return k && k.hit; }
    const b = P.buttons[{ octdown: "OCT-", octup: "OCT+" }[id] || id.toUpperCase()];
    return b && b.hit;
  }
  function current() {
    const where = Object.keys(guides).find((k) => location.hash.startsWith(k));
    return where ? guides[where] : null;
  }
  function light() {
    const d = doc(); if (!d) return;
    const cur = current();
    d.querySelectorAll(".hit.g-hl").forEach((h) => h.classList.remove("g-hl"));
    if (!cur || !cur.step) return;
    const P = parts(); if (!P) return;
    (cur.step.hl || []).forEach((id) => { const h = hitFor(P, id); if (h) h.classList.add("g-hl"); });
    const enc = (cur.step.hl || []).find((id) => ENC[id]), sel = dock && $("#emu-pad-knob", dock);
    if (enc && sel) sel.value = ENC[enc];
  }

  function readSaid() {
    const d = doc(); if (!d) return;
    const s = d.getElementById("said"), live = d.getElementById("status");
    let t = s && s.textContent.trim();
    if (!t && live) t = live.textContent.trim();
    if (t) showSaid(t);
  }

  const label = (id) => NAMES[id] || (/^w\d+$/.test(id) ? "white key " + id.slice(1) : /^b\d+$/.test(id) ? "black key " + id.slice(1) : id.toUpperCase());
  function renderGuide() {
    if (!dock) return;
    const g = $("#emu-guide", dock);
    const cur = current();
    if (!cur) {
      g.innerHTML = `<p class="small">Press <b>Switch on</b>, then pick a goal in <a href="#coach-sec">I want to…</a> or follow <a href="#quickstart">First jam</a> or the <a href="#idm-jam">Advanced jam</a>: each step lights the control to touch, right here on the real FM-1.
        <span class="emu-keys">Its keys: white keys <kbd>Q</kbd>–<kbd>I</kbd> and <kbd>A</kbd>–<kbd>K</kbd>, black keys <kbd>1</kbd>–<kbd>-</kbd>, <kbd>Esc</kbd> HOME, <kbd>Space</kbd> PLAY (click the FM-1 first).</span></p>`;
      light();
      return;
    }
    const { goal, step, n } = cur, total = goal.steps.length;
    if (cur.noNav) {
      g.innerHTML = `<div class="emu-step"><span class="kicker">${esc(goal.title)}</span><p>${esc(step.do)}</p>
        ${(step.hl || []).length ? `<p class="small muted">Lit on the FM-1 below: ${esc(step.hl.map(label).join(", "))}</p>` : ""}</div>`;
      light();
      return;
    }
    const touch = (step.hl || []).map(label);
    g.innerHTML = `<div class="emu-step"><span class="kicker">${esc(goal.title)} · step ${n + 1} of ${total}</span>
      <p>${esc(step.do)}</p>
      ${touch.length ? `<p class="small muted">Lit on the FM-1 below: ${esc(touch.join(", "))}</p>` : ""}
      <div class="emu-step-btns"><button class="small-btn" data-emu-step="-1"${cur.first ? " disabled" : ""}>◀ Back</button>
      <button class="small-btn primary" data-emu-step="1">${cur.last ? "Done ✓" : "Next ▶"}</button></div></div>`;
    g.querySelectorAll("[data-emu-step]").forEach((b) => b.addEventListener("click", () => {
      const btn = document.getElementById(b.dataset.emuStep === "1" ? cur.next || "coach-next" : cur.prev || "coach-prev");
      if (btn && !btn.disabled) btn.click();
    }));
    light();
  }

  LOOM.emuOpen = open;
  LOOM._emuHit = hitFor;
  /* one guide per chapter: the coach (#coach-sec), the First jam (#quickstart) and the Advanced jam (#idm-jam) */
  LOOM.emuGuide = function (state, where) {
    where = where || "#coach-sec";
    if (state) {
      state.first = state.first != null ? state.first : state.n === 0;
      state.last = state.last != null ? state.last : state.n === state.goal.steps.length - 1;
      guides[where] = state;
    } else delete guides[where];
    if (dock && !dock.hidden) renderGuide();
  };
  LOOM.initEmu = function () {
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-emu-open], [data-emu-toggle]");
      if (!t) return;
      e.preventDefault();
      if (t.hasAttribute("data-emu-toggle") && dock && !dock.hidden) close(); else open();
    });
    window.addEventListener("hashchange", () => { if (dock && !dock.hidden) renderGuide(); });
    let again = false;
    try { again = sessionStorage.getItem("loom8-emu") === "1"; } catch (e) { /* private window */ }
    if (again && matchMedia("(min-width: 1100px)").matches) open();
  };
})();
