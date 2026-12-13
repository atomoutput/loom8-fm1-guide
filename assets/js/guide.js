/* LOOM-8 FM-1 Field Guide — chapter widgets: panel explorer, guided tour, engine/kit/effect explorers, tables. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const h = (tag, attrs, html) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") e.className = attrs[k];
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (html != null) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // "FX I", "FX II" and "Master FX" name the send effects and a GLO page, not the FX button, so they stay plain text
  const BTN = (s) => s.replace(/\b(SEQ|EDIT|ENV|FX|LFO|ARP|GLO|HOME|SAVE|SEL|REC|PLAY|OCT−|OCT\+|OCT-|SELECT|ALGORITHM|PRESETS|KNOB [1-4]|MASTER)(?![A-Za-z0-9])/g,
    (m, name, at, str) => (name === "FX" && (/^ I{1,2}(?![A-Za-z])/.test(str.slice(at + 2)) || /Master $/i.test(str.slice(Math.max(0, at - 7), at))))
      ? m : '<span class="btn-name">' + name + "</span>");
  LOOM.fmtButtons = BTN;

  /* ---------------- panel explorer ---------------- */
  function initExplorer() {
    const host = $("#panel-explorer");
    if (!host) return;
    const info = $("#panel-info");
    const ctxbar = $("#panel-ctx");
    let panel;
    const show = (id, ctx) => {
      let html = "";
      const m = /^([wb])(\d+)$/.exec(id);
      if (m) {
        const ki = LOOM.keyInfo(ctx, m[1], +m[2]);
        html = `<h3>${esc(ki.title)}</h3><div class="where">${esc(LOOM.KEY_CONTEXTS[ctx].label)}</div><p>${esc(ki.body)}</p>
          <p class="small muted">${esc(LOOM.KEY_CONTEXTS[ctx].desc)}</p>`;
        panel.setScreen(LOOM.Panel.shot(LOOM.Panel.REAL_KEYS[ctx]));
      } else {
        const c = LOOM.CONTROLS[id];
        if (!c) return;
        html = `<h3>${esc(c.name)}</h3><div class="where">${esc(c.where)} · ${c.kind}</div><p>${BTN(esc(c.what))}</p>`;
        if (c.pages) html += `<h4>Pages (turn SELECT)</h4><div class="pagechips">${c.pages.map((p, i) => `<span class="chip">${i + 1}. ${esc(p)}</span>`).join("")}</div>`;
        if (c.tips && c.tips.length) html += `<h4>Good to know</h4><ul>${c.tips.map((t) => `<li>${BTN(esc(t))}</li>`).join("")}</ul>`;
        panel.setScreen(LOOM.Panel.shot(LOOM.Panel.REAL[id]));
      }
      info.innerHTML = html;
    };
    panel = LOOM.Panel(host, { onSelect: (id, ctx) => show(id, ctx) });
    LOOM._explorerPanel = panel;
    Object.keys(LOOM.KEY_CONTEXTS).forEach((k, i) => {
      const b = h("button", { class: "chip" + (i === 0 ? " on" : ""), "data-ctx": k }, esc(LOOM.KEY_CONTEXTS[k].label));
      b.addEventListener("click", () => {
        ctxbar.querySelectorAll(".chip").forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
        panel.setContext(k);
        $("#panel-ctx-desc").textContent = LOOM.KEY_CONTEXTS[k].desc;
      });
      ctxbar.appendChild(b);
    });
    $("#panel-ctx-desc").textContent = LOOM.KEY_CONTEXTS.notes.desc;
    // quick finder
    const finder = $("#panel-find");
    if (finder) finder.addEventListener("input", () => {
      const q = finder.value.trim().toLowerCase();
      if (!q) { panel.highlight([]); return; }
      const ids = Object.keys(LOOM.CONTROLS).filter((id) => {
        const c = LOOM.CONTROLS[id];
        return (c.name + " " + c.what + " " + (c.tips || []).join(" ") + " " + (c.pages || []).join(" ")).toLowerCase().includes(q);
      });
      panel.highlight(ids);
    });
  }

  /* ---------------- guided first-jam tour ---------------- */
  const TOUR = [
    { title: "A beat", goal: "Four-on-the-floor kick, backbeat snare, offbeat hats on T1.", items: [
      { t: "Turn ALGORITHM until the tag line reads T1 kit.", hl: ["algorithm"], ctx: "notes" },
      { t: "Press SEQ to open Steps.", hl: ["seq"], ctx: "steps" },
      { t: "Press black key 1 (kick), then white keys 1, 5, 9 and 13.", hl: ["b1", "w1", "w5", "w9", "w13"], ctx: "steps" },
      { t: "Press black key 2 (snare), then white keys 5 and 13.", hl: ["b2", "w5", "w13"], ctx: "steps" },
      { t: "Press black key 3 (hat), then every second white key starting at 3.", hl: ["b3", "w3", "w7", "w11", "w15"], ctx: "steps" },
      { t: "Press PLAY. The playing step glows bright.", hl: ["play"], ctx: "steps" }] },
    { title: "A bass line", goal: "Put a few low notes on T2.", items: [
      { t: "Turn ALGORITHM to T2 (the bass in a new project).", hl: ["algorithm"], ctx: "notes" },
      { t: "Hold SEQ and play a low note. While SEQ is held the keys play the track and LOOM-8 remembers the note.", hl: ["seq", "w2"], ctx: "notes" },
      { t: "Let go of SEQ, then tap white keys 1, 4, 7 and 11 to write that note there.", hl: ["w1", "w4", "w7", "w11"], ctx: "steps" },
      { t: "Hold SEQ, play another note, let go and tap white key 14.", hl: ["seq", "w14"], ctx: "steps" },
      { t: "Press EDIT and turn KNOB 1 while it plays to change the tone.", hl: ["edit", "k1"], ctx: "notes" }] },
    { title: "Tricks", goal: "Make steps do more than play once.", items: [
      { t: "Hold white key 7 and press ARP: the knob strip shows the step's two trick slots.", hl: ["w7", "arp"], ctx: "steps" },
      { t: "Turn KNOB 1 to ratchet and KNOB 2 to 3: step 7 now fires three quick hits.", hl: ["k1", "k2"], ctx: "steps" },
      { t: "Hold white key 14, press ARP, set KNOB 1 to jump and KNOB 2 to back: step 14 sends the pattern back. Try 'fwd or back' to make it wander.", hl: ["w14", "arp", "k1", "k2"], ctx: "steps" },
      { t: "Hold white key 1, press ARP, set KNOB 1 to cycle step: step 1 plays only every other time around.", hl: ["w1", "arp", "k1"], ctx: "steps" }] },
    { title: "Chords", goal: "Pad chords on T3, with a length bar.", items: [
      { t: "Turn ALGORITHM to T3, press EDIT and turn PRESETS until you like the pad.", hl: ["algorithm", "edit", "presets"], ctx: "notes" },
      { t: "Press SEQ, then hold SEQ and three keys together (a chord). Let go, tap white key 1.", hl: ["seq", "w1", "w3", "w5"], ctx: "notes" },
      { t: "Hold white key 1 and tap white key 8: the chord now lasts half the bar (a line under the cells shows it).", hl: ["w1", "w8"], ctx: "steps" },
      { t: "Hold SEQ, play a chord a bit higher, let go and tap white key 9. Cells show chord names.", hl: ["seq", "w9"], ctx: "steps" }] },
    { title: "The conductor", goal: "Make the whole band follow a chord progression.", items: [
      { t: "Turn ALGORITHM to COND and press EDIT. It starts in C major.", hl: ["algorithm", "edit"], ctx: "notes" },
      { t: "While it plays, play F, then G, then C: every following track moves with you. The lit key is the current root.", hl: ["w1", "w2", "w5"], ctx: "notes" },
      { t: "To write the progression: press SEQ, set KNOB 3 to 4 (one step = one beat), then hold SEQ + a chord, let go, tap a step.", hl: ["seq", "k3"], ctx: "steps" },
      { t: "Or let T3's chords lead: EDIT, turn SELECT to Follow, press black key 3.", hl: ["edit", "select", "b3"], ctx: "notes" }] },
    { title: "Throws", goal: "Perform momentary effects.", items: [
      { t: "Press FX and turn SELECT to the last page, Throws.", hl: ["fx", "select"], ctx: "throws" },
      { t: "Hold keys in the lower octave to throw on the drums: mute, stutter, repeat, echo, build, floor, jumble.", hl: ["w1", "w2", "w3", "w4", "w5", "w6", "w7"], ctx: "throws" },
      { t: "The upper octave does the same to the melodic tracks. Let go and the pattern returns in time.", hl: ["w8", "w9", "w10", "w11", "w12", "w13", "w14"], ctx: "throws" }] },
    { title: "Scenes", goal: "Make a second scene and switch between them.", items: [
      { t: "Press HOME (Arrange). White key 1 is the scene playing.", hl: ["home", "w1"], ctx: "arrange" },
      { t: "Tap white key 2: it becomes a copy of scene 1.", hl: ["w2"], ctx: "arrange" },
      { t: "Change something: mute the drums with black key 1, or switch T2 to pattern P2 on Steps with KNOB 1.", hl: ["b1", "k1"], ctx: "arrange" },
      { t: "Tap white keys 1 and 2 to switch: the new scene waits for the bar line; tap again to switch at once.", hl: ["w1", "w2"], ctx: "arrange" }] },
    { title: "Save", goal: "Keep it.", items: [
      { t: "Press SAVE. (LOOM-8 also autosaves a few seconds after you stop.)", hl: ["save"], ctx: "notes" },
      { t: "Next steps: hold a step to see its velocity, length, chance and pitch; hold a step and press EDIT to lock a knob on it.", hl: ["w5", "edit"], ctx: "steps" },
      { t: "Try GLO → turn SELECT to Master out → KNOB 4 to make the mix pump.", hl: ["glo", "select", "k4"], ctx: "notes" }] }
  ];
  function initTour() {
    const host = $("#tour-panel");
    if (!host) return;
    const panel = LOOM.Panel(host, { interactive: false });
    const stepsEl = $("#tour-steps"), card = $("#tour-card");
    let s = 0, i = 0;
    const done = new Set();
    TOUR.forEach((st, n) => {
      const b = h("button", { "aria-label": "Step " + (n + 1) + ": " + st.title }, String(n + 1));
      b.addEventListener("click", () => { s = n; i = 0; render(); });
      stepsEl.appendChild(b);
    });
    function render() {
      const st = TOUR[s];
      stepsEl.querySelectorAll("button").forEach((b, n) => { b.className = n === s ? "on" : done.has(n) ? "done" : ""; });
      card.innerHTML = `<div class="kicker">Step ${s + 1} of ${TOUR.length}</div><h3>${esc(st.title)}</h3><p class="muted">${esc(st.goal)}</p>
        <ol>${st.items.map((it, n) => `<li data-n="${n}" class="${n === i ? "cur" : ""}">${BTN(esc(it.t))}</li>`).join("")}</ol>
        <div class="tour-controls"><button class="btn" id="tour-prev">◀ Back</button><button class="btn primary" id="tour-next">Next ▶</button>
        <button class="btn small-btn" data-emu-open>Do it on the live FM-1 ▶</button></div>
        <p class="small muted">The little screen shows the real LOOM-8 0.34 screen after this step.</p>`;
      card.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => { i = +li.dataset.n; render(); }));
      $("#tour-prev").disabled = s === 0 && i === 0;
      $("#tour-prev").onclick = () => { if (i > 0) i--; else if (s > 0) { s--; i = TOUR[s].items.length - 1; } render(); };
      $("#tour-next").onclick = () => {
        if (i < st.items.length - 1) i++;
        else { done.add(s); if (s < TOUR.length - 1) { s++; i = 0; } }
        render();
      };
      const it = st.items[i];
      panel.setContext(it.ctx);
      panel.highlight(it.hl);
      panel.setScreen({ img: `assets/screens/tour${s + 1}-${i + 1}.png` });
      if (LOOM.emuGuide) LOOM.emuGuide({
        goal: { title: "First jam: " + st.title, steps: st.items }, step: { do: it.t, hl: it.hl }, n: i,
        first: s === 0 && i === 0, last: s === TOUR.length - 1 && i === st.items.length - 1,
        prev: "tour-prev", next: "tour-next" }, "#quickstart");
    }
    render();
  }

  /* ---------------- engine explorer ---------------- */
  function knobSvg(v) {
    const a = -135 + v * 270, r = 18, cx = 23, cy = 23;
    const rad = (d) => (d - 90) * Math.PI / 180;
    const x = cx + r * Math.cos(rad(a)), y = cy + r * Math.sin(rad(a));
    return `<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="19" fill="#15110e" stroke="#3d342c" stroke-width="2"/>
      <path d="M ${cx + r * Math.cos(rad(-135))} ${cy + r * Math.sin(rad(-135))} A ${r} ${r} 0 ${a + 135 > 180 ? 1 : 0} 1 ${x} ${y}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
      <line x1="23" y1="23" x2="${x}" y2="${y}" stroke="#f1e6d2" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  }
  function initEngines() {
    const tabs = $("#engine-tabs"), view = $("#engine-view");
    if (!tabs) return;
    const filt = $("#engine-filter");
    function renderTabs() {
      tabs.innerHTML = "";
      const fam = filt ? filt.dataset.fam || "all" : "all";
      LOOM.ENGINES.filter((e) => fam === "all" || e.family === fam).forEach((e) => {
        const b = h("button", { "data-id": e.id }, `${esc(e.id)}<small>${esc(e.tag)}</small>`);
        b.addEventListener("click", () => show(e.id));
        tabs.appendChild(b);
      });
    }
    function show(id) {
      const e = LOOM.ENGINES.find((x) => x.id === id);
      tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.id === id));
      view.innerHTML = `<div><div class="kicker"><span class="badge core">${esc(e.family)}</span> ${e.presets ? e.presets + " factory presets" : "no presets"}</div>
        <h3 style="margin-top:6px">${esc(e.id)} <span class="muted small">— ${esc(e.tag)}</span></h3>
        <p><b>Good for:</b> ${esc(e.good)}</p>
        <div class="knobrow">${e.knobs.map((k, i) => `<div class="knobcell" tabindex="0" data-i="${i}">${knobSvg(0.2 + i * 0.2)}<b>${esc(k[0])}</b><small>KNOB ${i + 1}</small></div>`).join("")}</div>
        <div class="knobdesc" id="knobdesc">Click a knob to see what it does.</div></div>
        <div><h4>Pages (EDIT, then SELECT)</h4><div class="pagechips">${e.pages.map((p, i) => `<span class="chip">${i + 1}. ${esc(p)}</span>`).join("")}</div>
        <h4>Notes</h4><ul>${e.notes.map((n) => `<li>${BTN(esc(n))}</li>`).join("")}</ul></div>`;
      view.querySelectorAll(".knobcell").forEach((c) => {
        const act = () => {
          view.querySelectorAll(".knobcell").forEach((x) => x.classList.remove("on"));
          c.classList.add("on");
          const k = e.knobs[+c.dataset.i];
          $("#knobdesc").innerHTML = `<b>${esc(k[0])}</b> — ${BTN(esc(k[1]))}`;
        };
        c.addEventListener("click", act);
        c.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); act(); } });
      });
      view.querySelector(".knobcell").click();
    }
    if (filt) filt.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
      filt.querySelectorAll(".chip").forEach((x) => x.classList.remove("on"));
      c.classList.add("on"); filt.dataset.fam = c.dataset.fam; renderTabs();
      const first = tabs.querySelector("button"); if (first) show(first.dataset.id);
    }));
    renderTabs();
    show("knit");
  }

  /* ---------------- tables ---------------- */
  function table(headers, rows, opts) {
    opts = opts || {};
    return `<div class="tablewrap"><table${opts.id ? ` id="${opts.id}"` : ""}><thead><tr>${headers.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td>${opts.raw && opts.raw.includes(i) ? c : BTN(esc(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function filterable(inputSel, tableSel) {
    const inp = $(inputSel), tb = $(tableSel);
    if (!inp || !tb) return;
    inp.addEventListener("input", () => {
      const q = inp.value.trim().toLowerCase();
      tb.querySelectorAll("tbody tr").forEach((tr) => { tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? "" : "none"; });
    });
  }
  function initTables() {
    const fill = (id, html) => { const n = document.getElementById(id); if (n) n.innerHTML = html; };
    fill("tricks-table", table(["#", "Trick", "What it does", "Values", "Starts at"], LOOM.TRICKS.map((t) => [t.n, t.name, t.what, t.values, t.def])));
    fill("kit-table", table(["Model", "Family", "Knobs (· = second Engine page)"], LOOM.KIT_MODELS, { id: "kit-models" }));
    fill("kits-cards", LOOM.KITS.map((k) => `<div class="card"><h3>${esc(k[0])}</h3><p>${esc(k[1])}</p></div>`).join(""));
    fill("cc-synth", table(["CC", "Synth track", "Kit track"], LOOM.CC_SYNTH));
    fill("cc-master", table(["CC", "FX I / FX II (ch 9 / 10)", "Master (ch 11)"], LOOM.CC_MASTER));
    fill("howto-table", table(["How do I…", "Do this"], LOOM.HOWTO, { id: "howto" }));
    fill("glossary-table", table(["Word", "Meaning"], LOOM.GLOSSARY, { id: "glossary" }));
    fill("reverb-list", LOOM.REVERBS.map((r) => `<span class="chip">${esc(r)}</span>`).join(" "));
    filterable("#howto-filter", "#howto");
    filterable("#kit-filter", "#kit-models");
    filterable("#glossary-filter", "#glossary");
    // versions
    const tl = document.getElementById("versions-timeline");
    if (tl) tl.innerHTML = LOOM.VERSIONS.map((v) => `<div class="ev${v[3] ? " major" : ""}"><b>${esc(v[0])}</b><time>${esc(v[1])}</time><p>${esc(v[2])}</p></div>`).join("");
    // effects explorer
    const fxHost = document.getElementById("fx-cards"), fxFilter = document.getElementById("fx-filter");
    if (fxHost) {
      const render = (g) => {
        fxHost.innerHTML = LOOM.EFFECTS.filter((e) => g === "all" || e.group === g).map((e) => `<div class="card"><div class="kicker">${esc(e.group)}${e.mem ? ' · <span style="color:var(--accent2)">uses memory' + (typeof e.mem === "string" ? " (" + esc(e.mem) + ")" : "") + "</span>" : ""}</div>
          <h3>${esc(e.name)}</h3><p>${esc(e.what)}</p><p class="small" style="color:var(--ink)">${e.knobs.map((k, i) => `<span class="key-name">${i < 3 && !k.startsWith("(") ? "K" + (i + 1) : "SEL"}</span> ${esc(k.replace(/[()+]/g, "").trim())}`).join("<br>")}<br><span class="key-name">K4</span> mix / return</p></div>`).join("");
      };
      fxFilter.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
        fxFilter.querySelectorAll(".chip").forEach((x) => x.classList.remove("on")); c.classList.add("on"); render(c.dataset.g);
      }));
      render("all");
    }
  }

  LOOM.initGuide = function () { initExplorer(); initTour(); initEngines(); initTables(); };
})();
