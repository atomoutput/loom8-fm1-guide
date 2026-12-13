/* LOOM-8 FM-1 Field Guide — the "Learn from scratch" course and tap-to-explain words. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };

  /* href: a place in the guide; goal: a goal in the "I want to…" coach (ticked automatically when finished there) */
  const STAGES = [
    { name: "Hear", note: "No FM-1 needed: just this guide and sound on." },
    { name: "Meet the FM-1", note: "Get LOOM-8 running, in the browser or on the keyboard." },
    { name: "Make a loop", note: "Drums, a sound, a bass line: your first loop." },
    { name: "Make it yours", note: "Shape sounds, record yourself, add space." },
    { name: "Make a song", note: "Parts, a song, and keeping your work." },
  ];
  const LESSONS = [
    { s: 0, id: "sound", title: "What sound is", learn: "Pitch, loudness and tone colour, with a tone you can bend.", min: 3, href: "#what-sound" },
    { s: 0, id: "notes", title: "Notes and the keyboard", learn: "Note names, semitones and octaves on the FM-1's 27 keys.", min: 3, href: "#notes" },
    { s: 0, id: "rhythm", title: "Beats, bars and steps", learn: "Tempo, bars, the 16 steps, and a drum machine to play with.", min: 5, href: "#rhythm" },
    { s: 1, id: "install", title: "Get LOOM-8 running", learn: "Open the emulator in your browser, or install LOOM-8 on your FM-1.", min: 10, href: "#install" },
    { s: 1, id: "screen", title: "Read the screen and the buttons", learn: "Where to look, and the rules that work on every page.", min: 5, href: "#screen" },
    { s: 1, id: "lost", title: "What to do when you're lost", learn: "Built-in help, the tag line, and undo.", min: 2, goal: "stuck" },
    { s: 2, id: "beat", title: "Make a drum beat", learn: "Kick, snare and hats on the 16 steps.", min: 5, goal: "beat" },
    { s: 2, id: "tempo", title: "Change the speed", learn: "Tempo on the home page.", min: 1, goal: "tempo" },
    { s: 2, id: "pick", title: "Pick a sound", learn: "Tracks, presets and playing the keys.", min: 3, goal: "sound" },
    { s: 2, id: "scales", title: "Scales and chords", learn: "Which notes sound good together.", min: 5, href: "#scales" },
    { s: 2, id: "bass", title: "Add a bass line", learn: "Write notes onto steps of a second track.", min: 5, goal: "bass" },
    { s: 3, id: "synth", title: "How a synth shapes sound", learn: "Filter, envelope and LFO, by ear.", min: 8, href: "#synth" },
    { s: 3, id: "bright", title: "Make a sound brighter or darker", learn: "The filter on your own track.", min: 3, goal: "brightness" },
    { s: 3, id: "record", title: "Record what you play", learn: "Count-in, recording live, and undo.", min: 5, goal: "record" },
    { s: 3, id: "space", title: "Add echo and reverb", learn: "Send a track to the shared effects.", min: 3, goal: "space" },
    { s: 4, id: "scene", title: "Make a second part", learn: "Scenes: switch between two versions of your loop.", min: 6, goal: "scene" },
    { s: 4, id: "song", title: "Chain parts into a song", learn: "The song page.", min: 4, goal: "song" },
    { s: 4, id: "save", title: "Save your work", learn: "Autosave, the three slots, and backups.", min: 2, goal: "save" },
  ];
  LOOM.LESSONS = LESSONS;

  let done = new Set(store.get("loom8-learn", []));
  function syncGoals() {
    const goals = new Set(store.get("loom8-goals", []));
    LESSONS.forEach((l) => { if (l.goal && goals.has(l.goal)) done.add(l.id); });
    store.set("loom8-learn", [...done]);
  }
  const current = () => LESSONS.find((l) => !done.has(l.id));

  function go(l) {
    store.set("loom8-lesson", l.id);
    try { sessionStorage.setItem("loom8-in-course", "1"); } catch (e) { /* ignore */ }
    if (l.goal && LOOM.openGoal) LOOM.openGoal(l.goal); else location.hash = l.href;
    bar();
  }

  function render() {
    const host = $("#learn-path"); if (!host) return;
    syncGoals();
    const n = LESSONS.filter((l) => done.has(l.id)).length, cur = current();
    host.innerHTML = `<div class="learn-top"><div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${LESSONS.length}" aria-valuenow="${n}"><i style="width:${(100 * n) / LESSONS.length}%"></i></div>
      <span class="small">${n} of ${LESSONS.length} done</span>
      ${cur ? `<button class="btn primary" data-go="${cur.id}">${n ? "Continue" : "Start"}: lesson ${LESSONS.indexOf(cur) + 1} ▶</button>` : `<span class="badge novice">Course finished 🎉</span>`}
      ${n ? `<button class="btn small-btn" id="learn-reset">Start over</button>` : ""}</div>` +
      STAGES.map((st, si) => `<div class="learn-stage"><h3><span class="stage-n">${si + 1}</span>${esc(st.name)}</h3><p class="small muted">${esc(st.note)}</p><ol class="learn-list" start="${LESSONS.findIndex((l) => l.s === si) + 1}">` +
        LESSONS.filter((l) => l.s === si).map((l) => `<li class="lesson${done.has(l.id) ? " done" : ""}${cur === l ? " cur" : ""}">
          <label class="tick" title="Mark as done"><input type="checkbox" data-tick="${l.id}"${done.has(l.id) ? " checked" : ""}><span class="sr">Done</span></label>
          <button class="lesson-open" data-go="${l.id}"><b>${LESSONS.indexOf(l) + 1}. ${esc(l.title)}</b><span class="small muted">${esc(l.learn)} · about ${l.min} min${l.goal ? " · step by step" : ""}</span></button></li>`).join("") + `</ol></div>`).join("");
    $$("[data-go]", host).forEach((b) => b.addEventListener("click", () => go(LESSONS.find((l) => l.id === b.dataset.go))));
    $$("[data-tick]", host).forEach((c) => c.addEventListener("change", () => { c.checked ? done.add(c.dataset.tick) : done.delete(c.dataset.tick); store.set("loom8-learn", [...done]); render(); bar(); }));
    const r = $("#learn-reset"); if (r) r.addEventListener("click", () => { done = new Set(); store.set("loom8-learn", []); store.set("loom8-goals", []); render(); bar(); });
    resume();
  }

  function resume() {
    const el = $("#cta-resume"), cta = $("#cta-learn"); if (!el || !cta) return;
    syncGoals();
    const n = LESSONS.filter((l) => done.has(l.id)).length, cur = current();
    if (!n) { el.hidden = true; return; }
    cta.textContent = cur ? `Continue the course: lesson ${LESSONS.indexOf(cur) + 1} ▶` : "Course finished: review it ▶";
    el.hidden = false; el.textContent = `${n} of ${LESSONS.length} lessons done${cur ? `. Next: ${cur.title}.` : "."}`;
  }

  /* the course bar: shows on any page you opened from the course */
  function bar() {
    let b = $("#course-bar");
    let inCourse = false; try { inCourse = sessionStorage.getItem("loom8-in-course") === "1"; } catch (e) { /* ignore */ }
    const l = LESSONS.find((x) => x.id === store.get("loom8-lesson", null));
    /* show it only on the lesson's own page, so it never talks about a lesson you aren't looking at */
    const chapterOf = (h) => { const el = h && h.length > 1 ? document.getElementById(h.slice(1)) : null; const c = el && (el.matches("section.chapter") ? el : el.closest("section.chapter")); return c ? c.id : ""; };
    const here = chapterOf(location.hash), lessonPage = l ? (l.goal ? "coach-sec" : chapterOf(l.href)) : "";
    if (!inCourse || !l || !here || here !== lessonPage) { if (b) b.hidden = true; return; }
    if (!b) { b = document.createElement("div"); b.id = "course-bar"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Course progress"); document.body.appendChild(b); }
    const i = LESSONS.indexOf(l), next = LESSONS[i + 1];
    b.hidden = false;
    b.innerHTML = `<span class="cb-where"><span class="small muted">Lesson ${i + 1} of ${LESSONS.length}</span><b>${esc(l.title)}</b></span>
      <span class="cb-do small">${l.goal ? "Follow the steps on the drawing, then press Done." : "Read and try the lab, then go on."}</span>
      <span class="cb-btns"><a class="btn" href="#learn">Course</a>${next ? `<button class="btn primary" id="cb-next">Done, next ▶</button>` : `<button class="btn primary" id="cb-next">Finish ✓</button>`}
      <button class="cb-x" id="cb-x" aria-label="Hide the course bar">×</button></span>`;
    $("#cb-next").onclick = () => { done.add(l.id); store.set("loom8-learn", [...done]); if (next) go(next); else { location.hash = "#learn"; } render(); };
    $("#cb-x").onclick = () => { try { sessionStorage.removeItem("loom8-in-course"); } catch (e) { /* ignore */ } b.hidden = true; };
  }

  /* ---------- tap-to-explain words ---------- */
  const EXTRA = [
    ["groovebox", "A box that has drums, synths and a sequencer in one, so you can make whole tracks without a computer."],
    ["firmware", "The software built into a device. LOOM-8 is firmware for the FM-1."],
    ["sequencer", "The part that plays your patterns over and over, in time. LOOM-8 is mostly an eight-track sequencer."],
    ["synthesizer", "An instrument that builds sound from simple waves, then shapes it with filters and envelopes."],
    ["synth", "Short for synthesizer: an instrument that builds sound from simple waves."],
    ["emulator", "A copy of LOOM-8 that runs in your web browser, so you can try it without an FM-1."],
    ["encoder", "A knob that turns forever with no start or end; the screen shows its value."],
    ["preset", "A saved sound: all of a track's knob positions, ready to use."],
    ["drum kit", "A set of drum sounds on one track, one per black key."],
    ["kit", "A set of drum sounds on one track, one per black key."],
    ["arpeggio", "A chord played one note at a time, up or down."],
    ["sample", "A recording played back as a sound."],
    ["quantize", "Pulling played notes onto the nearest step, so the timing is tight."],
    ["count-in", "A bar of clicks before recording starts, so you can get ready."],
    ["parameter", "Any setting a knob can change, like cutoff or volume."],
    ["insert effect", "An effect on one track only, changing all of its sound."],
    ["mixer", "Where each track's volume, left-right position and effect sends are set."],
  ];
  // everyday words that mean something else most of the time here ("white key 3", "send it")
  const NEVER = new Set(["key", "note", "song", "group", "insert", "send", "track scale"]);
  // LOOM-8's own meanings: not shown in the basics chapter, where the general meaning is taught
  const LOOMISH = new Set(["track", "pattern", "step", "trick", "lock", "lane", "scene", "engine", "player", "conductor", "throw", "weave", "groove", "pump", "wet only", "preset"]);
  // each word gets a pop-up only on its first use in a chapter, so pages don't fill with dots
  function terms() {
    const list = [];
    (LOOM.GLOSSARY || []).forEach(([w, d]) => {
      if (/FILL|A:B/.test(w)) return;
      w.split(/\s*\/\s*|\s*\(|\)/).map((x) => x.trim()).filter((x) => x.length > 2).forEach((x) => list.push([x, d, w]));
    });
    EXTRA.forEach(([w, d]) => list.push([w, d, w]));
    const seen = new Set();
    return list.filter(([w]) => { const k = w.toLowerCase(); if (seen.has(k) || NEVER.has(k)) return false; seen.add(k); return true; })
      .sort((a, b) => b[0].length - a[0].length);
  }
  function wrapTerms() {
    const T = terms(), map = new Map(T.map((t) => [t[0].toLowerCase(), t]));
    const words = T.map((t) => t[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const RX = new RegExp(`(?<![\\w-])(${words.join("|")})(?![\\w-])`, "i");
    const SKIPSEL = "pre,code,script,style,svg,button,select,option,textarea,a,h1,h2,h3,h4,.btn-name,.lab,.term,.kicker,.badge,.stat,table,.coach-card,.tour-card,.search,label,#glossary-table";
    $$("section.chapter").forEach((ch) => {
      if (ch.id === "reference") return;
      const used = new Set();
      const tw = document.createTreeWalker(ch, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest(SKIPSEL) || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
      nodes.forEach((node) => {
        let txt = node.nodeValue, frag = null, guard = 0;
        while (guard++ < 6) {
          const m = RX.exec(txt); if (!m) break;
          const key = m[1].toLowerCase(), t = map.get(key);
          if (used.has(t[2]) || (LOOMISH.has(key) && ch.id === "basics")) {
            // already explained in this chapter: leave it, keep looking after it
            frag = frag || document.createDocumentFragment();
            frag.appendChild(document.createTextNode(txt.slice(0, m.index + m[0].length)));
            txt = txt.slice(m.index + m[0].length); continue;
          }
          used.add(t[2]);
          frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(txt.slice(0, m.index)));
          const b = document.createElement("button");
          b.type = "button"; b.className = "term"; b.dataset.t = t[2]; b.dataset.d = t[1]; b.textContent = m[1];
          b.setAttribute("aria-label", m[1] + ": what does it mean?");
          txt = txt.slice(m.index + m[0].length);
          const pm = /^[,.;:!?)\]]+/.exec(txt);
          if (pm) {
            const nw = document.createElement("span"); nw.className = "term-nw";
            nw.appendChild(b); nw.appendChild(document.createTextNode(pm[0]));
            frag.appendChild(nw); txt = txt.slice(pm[0].length);
          } else frag.appendChild(b);
        }
        if (frag) { frag.appendChild(document.createTextNode(txt)); node.parentNode.replaceChild(frag, node); }
      });
    });
  }
  let pop = null, popFor = null;
  function closePop() { if (pop) pop.hidden = true; popFor = null; }
  function showPop(b) {
    if (popFor === b) return closePop();
    if (!pop) { pop = document.createElement("div"); pop.id = "term-pop"; pop.setAttribute("role", "tooltip"); document.body.appendChild(pop); }
    pop.innerHTML = `<b>${esc(b.dataset.t)}</b><p>${esc(b.dataset.d)}</p><a href="#glossary-sec" class="small">All words ▸</a>`;
    pop.hidden = false; popFor = b;
    const r = b.getBoundingClientRect(), pw = Math.min(320, window.innerWidth - 20);
    pop.style.width = pw + "px";
    let left = r.left + window.scrollX + r.width / 2 - pw / 2;
    left = Math.max(10 + window.scrollX, Math.min(left, window.scrollX + window.innerWidth - pw - 10));
    pop.style.left = left + "px";
    const below = r.bottom + window.scrollY + 8, h = pop.offsetHeight || 110;
    pop.style.top = (r.bottom + h + 16 > window.innerHeight && r.top > h + 16 ? r.top + window.scrollY - h - 8 : below) + "px";
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".term");
    if (b) { e.preventDefault(); showPop(b); return; }
    if (!e.target.closest("#term-pop")) closePop();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(); });
  window.addEventListener("hashchange", () => { closePop(); render(); bar(); });

  LOOM.initLearn = function () { wrapTerms(); render(); bar(); };
  LOOM.learnRefresh = function () { render(); bar(); };
})();
