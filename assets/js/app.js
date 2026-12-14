/* LOOM-8 FM-1 Field Guide — page shell: chapters, navigation, depth, search. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const chapters = $$("section.chapter");
  const ids = chapters.map((c) => c.id);
  const inited = new Set();

  /* ---------- chapter switching ---------- */
  function show(id, anchor) {
    if (!ids.includes(id)) id = ids[0];
    chapters.forEach((c) => c.classList.toggle("on", c.id === id));
    $$("nav.side a").forEach((a) => {
      const on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const ch = document.getElementById(id);
    document.title = (ch.dataset.title || ch.querySelector("h1").textContent) + " · LOOM-8 FM-1 Field Guide";
    // prev / next
    const i = ids.indexOf(id);
    let nav = ch.querySelector(".chapter-nav");
    if (!nav) { nav = document.createElement("div"); nav.className = "chapter-nav"; ch.appendChild(nav); }
    const t = (k) => { const c = chapters[k]; return esc(c.dataset.title || c.querySelector("h1").textContent); };
    nav.innerHTML = (i > 0 ? `<a href="#${ids[i - 1]}">◀ ${t(i - 1)}</a>` : "<span></span>") + (i < ids.length - 1 ? `<a href="#${ids[i + 1]}">${t(i + 1)} ▶</a>` : "<span></span>");
    $("nav.side").classList.remove("open"); $(".menu-btn").setAttribute("aria-expanded", "false");
    if (anchor) { const a = document.getElementById(anchor); if (a) { a.scrollIntoView({ block: "start", behavior: "instant" }); flash(a); return; } }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const h1 = ch.querySelector("h1"); if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    void inited;
  }
  function flash(el) { el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); }
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return show(ids[0]);
    if (ids.includes(h)) return show(h);
    const el = document.getElementById(h);
    if (el) { const ch = el.closest("section.chapter"); if (ch) return show(ch.id, h); }
    show(ids[0]);
  }
  window.addEventListener("hashchange", route);

  /* ---------- mobile menu ---------- */
  const closeNav = () => { $("nav.side").classList.remove("open"); $(".menu-btn").setAttribute("aria-expanded", "false"); };
  $(".menu-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    const n = $("nav.side"); n.classList.toggle("open");
    $(".menu-btn").setAttribute("aria-expanded", n.classList.contains("open"));
  });
  // on a phone the chapter list floats over the page: a tap outside it or Escape closes it
  document.addEventListener("click", (e) => { if ($("nav.side").classList.contains("open") && !e.target.closest("nav.side")) closeNav(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNav(); });

  /* ---------- depth (how much detail to show) ---------- */
  const ORDER = { novice: 0, core: 1, advanced: 2 };
  function setDepth(d) {
    document.body.dataset.depth = d;
    $$("[data-level]").forEach((el) => el.classList.toggle("hide-level", ORDER[el.dataset.level] > ORDER[d]));
    $$(".only-novice").forEach((el) => el.classList.toggle("off", d !== "novice"));
    $$(".level-pick button").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.depth === d); b.classList.toggle("on", b.dataset.depth === d); });
    try { localStorage.setItem("loom8-depth", d); } catch (e) { /* private mode */ }
    $$(".level-note").forEach((n) => { const hidden = n.closest("section").querySelectorAll(".hide-level").length; n.classList.toggle("show", hidden > 0); n.querySelector("b").textContent = hidden; n.querySelector("span").textContent = hidden === 1 ? "deeper part is" : "deeper parts are"; });
  }
  $$(".level-pick button").forEach((b) => b.addEventListener("click", () => setDepth(b.dataset.depth)));
  // a note on each chapter that hides something
  chapters.forEach((c) => {
    if (!c.querySelector("[data-level]")) return;
    const n = document.createElement("p");
    n.className = "level-note";
    n.innerHTML = `<b>0</b> <span>deeper parts are</span> hidden at this level of detail. <button class="btn small-btn" type="button">Show everything</button>`;
    n.querySelector("button").addEventListener("click", () => setDepth("advanced"));
    c.querySelector("h1").after(n);
  });

  /* ---------- search ---------- */
  const idx = [];
  chapters.forEach((c) => {
    const title = c.dataset.title || c.querySelector("h1").textContent;
    idx.push({ id: c.id, title, sub: "", text: c.textContent.replace(/\s+/g, " ").toLowerCase() });
    $$("h2[id], h3[id]", c).forEach((h) => {
      let text = h.textContent, n = h.nextElementSibling, k = 0;
      while (n && !/^H[23]$/.test(n.tagName) && k < 6) { text += " " + n.textContent; n = n.nextElementSibling; k++; }
      idx.push({ id: h.id, title: h.textContent, sub: title, text: text.replace(/\s+/g, " ").toLowerCase() });
    });
  });
  // controls and how-to rows are searchable too
  (LOOM.COMBOS || []).forEach((c) => idx.push({ id: "combos", title: c.does + " (combo)", sub: "Key combos · " + c.place, text: (c.does + " " + c.when + " " + c.keys.map((k) => k[1]).join(" ")).toLowerCase() }));
  Object.keys(LOOM.CONTROLS).forEach((k) => { const c = LOOM.CONTROLS[k]; idx.push({ id: "panel", title: c.name + " (control)", sub: "Panel map", text: (c.name + " " + c.what + " " + (c.tips || []).join(" ") + " " + (c.pages || []).join(" ")).toLowerCase(), ctl: k }); });
  LOOM.HOWTO.forEach((h) => idx.push({ id: "reference", title: "How do I " + h[0].replace(/^…\s*/, ""), sub: "Quick reference", text: (h[0] + " " + h[1]).toLowerCase(), anchor: "howto-sec", q: h[0] }));
  (LOOM.GOALS || []).forEach((g) => idx.push({ id: "coach-sec", title: "I want to: " + g.title.charAt(0).toLowerCase() + g.title.slice(1), sub: "Step by step", text: (g.title + " " + g.steps.map((s) => s.do + " " + s.why).join(" ")).toLowerCase(), goal: g.id }));
  const sIn = $("#search"), sOut = $("#results");
  let sel = -1, found = [];
  function snippet(text, q) {
    const i = text.indexOf(q); if (i < 0) return "";
    const a = Math.max(0, i - 50), s = text.slice(a, i + q.length + 70);
    return (a ? "…" : "") + esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), (m) => `<mark>${m}</mark>`) + "…";
  }
  function search() {
    const q = sIn.value.trim().toLowerCase();
    if (q.length < 2) { sOut.classList.remove("open"); return; }
    const words = q.split(/\s+/);
    found = idx.map((e) => {
      if (!words.every((w) => e.text.includes(w) || e.title.toLowerCase().includes(w))) return null;
      let score = 0; words.forEach((w) => { if (e.title.toLowerCase().includes(w)) score += 10; score += Math.min(5, e.text.split(w).length - 1); });
      if (e.sub) score += 2;
      if (e.goal) score += 3;
      return { e, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
    sel = -1;
    sOut.innerHTML = found.length ? found.map((f, i) => `<a href="#${f.e.anchor || f.e.id}" data-i="${i}" role="option"><b>${esc(f.e.title)}</b>${f.e.sub ? ` <span class="muted small">· ${esc(f.e.sub)}</span>` : ""}<span class="small">${snippet(f.e.text, words[0])}</span></a>`).join("")
      : `<div class="small muted" style="padding:10px">Nothing found for “${esc(q)}”. Try a button name (SEL, GLO) or a word like “chance”.</div>`;
    sOut.classList.add("open");
    $$("a", sOut).forEach((a) => a.addEventListener("click", () => pick(+a.dataset.i)));
  }
  function pick(i) {
    const f = found[i]; if (!f) return;
    sOut.classList.remove("open");
    if (f.e.goal && LOOM.openGoal) { LOOM.openGoal(f.e.goal); return; }
    if (f.e.ctl) setTimeout(() => { const p = LOOM._explorerPanel; if (p) p.select(f.e.ctl, true); }, 50);
    if (f.e.q) setTimeout(() => { const inp = $("#howto-filter"); if (inp) { inp.value = f.e.q.replace(/^…\s*/, "").slice(0, 30); inp.dispatchEvent(new Event("input")); } }, 50);
  }
  sIn.addEventListener("input", search);
  sIn.addEventListener("keydown", (e) => {
    const links = $$("a", sOut);
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(links.length - 1, sel + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); }
    else if (e.key === "Enter") { const a = links[Math.max(0, sel)]; if (a) { location.hash = a.getAttribute("href"); pick(+a.dataset.i); sIn.blur(); } return; }
    else if (e.key === "Escape") { sOut.classList.remove("open"); return; }
    links.forEach((a, i) => a.classList.toggle("sel", i === sel));
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) sOut.classList.remove("open"); });
  document.addEventListener("keydown", (e) => { if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "SELECT") { e.preventDefault(); sIn.focus(); } });

  /* ---------- copy buttons on code ---------- */
  $$("pre").forEach((p) => {
    const b = document.createElement("button"); b.className = "copybtn"; b.type = "button"; b.textContent = "Copy";
    b.addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(p.innerText.replace(/Copy$/, "").trim()).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1200); }); });
    p.appendChild(b);
  });

  /* ---------- start ---------- */
  // style button names (SEL, GLO, KNOB 2 …) in the chapter text
  const RX = /\b(SEQ|EDIT|ENV|FX|LFO|ARP|GLO|HOME|SAVE|SEL|REC|PLAY|OCT−|OCT\+|SELECT|ALGORITHM|PRESETS|KNOB [1-4]|MASTER)(?![A-Za-z0-9])/;
  chapters.forEach((c) => {
    const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentElement.closest("pre,code,script,svg,button,select,option,textarea,.btn-name,.lab,th,h1,a.nobtn,.selrows td + td") ? NodeFilter.FILTER_REJECT : (RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach((n) => { const span = document.createElement("span"); span.innerHTML = LOOM.fmtButtons(esc(n.nodeValue)); n.replaceWith(...span.childNodes); });
  });
  LOOM.initGuide();
  if (LOOM.initIdm) LOOM.initIdm();
  LOOM.initLabs();
  LOOM.initAudioLabs();
  if (LOOM.initBasics) LOOM.initBasics();
  if (LOOM.initCoach) LOOM.initCoach();
  if (LOOM.initLearn) LOOM.initLearn();
  if (LOOM.initEmu) LOOM.initEmu();
  if (LOOM.initScreens) LOOM.initScreens();
  // first-time visitors start at Beginner; the switch remembers any other choice
  let d = "novice"; try { d = localStorage.getItem("loom8-depth") || "novice"; } catch (e) { /* private mode */ }
  setDepth(d);
  route();
})();
