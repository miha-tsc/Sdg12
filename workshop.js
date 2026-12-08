/* Delavnica — an endless repair workshop for SDG 12 (mobile-game style).
   Two job types, generated forever from random parameters:
   - sewing jobs (clothing): pick the matching fabric, then thread the tear by
     dragging (or tapping) through the numbered holes in order;
   - fixing jobs (devices/bike): read the problem, pick the right part.
   All text comes from translations (workshop.* keys); job content lives in
   "workshop.sew" (2 garment names) and "workshop.fix" (3 items x 2 problems,
   each problem {q, o:[3 options], c:correct index}) — index-aligned per language. */
(() => {
  const T = k => (window.I18N ? window.I18N.t(k) : k);
  const G = k => (window.I18N && window.I18N.get(k)) || [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = s => document.querySelector(s);

  /* ---- dimensional art: every object gets a light→base gradient + ground shadow ---- */
  const SEW_IDS = ["pants", "shirt"];
  const SEW_ART = {
    pants: "M62 40 H178 L188 202 H140 L120 122 L100 202 H52 Z M62 58 H178",
    shirt: "M88 46 L54 66 L38 108 L66 120 L74 100 V198 H166 V100 L174 120 L202 108 L186 66 L152 46 C140 64 100 64 88 46 Z"
  };
  const SEW_FILL = { pants: ["#a3b9d6", "#6e88ab"], shirt: ["#fdf8ec", "#e9e0cd"] };
  /* where a tear may appear, safely inside each garment silhouette */
  const ZONE = {
    pants: { x: 66, y: 78, w: 38, h: 104 },
    shirt: { x: 94, y: 112, w: 52, h: 66 }
  };
  const FIX_IDS = ["phone", "laptop", "bike"];
  const FIX_FILL = { phone: ["#93a0b4", "#5b6472"], laptop: ["#b3a184", "#7a6a55"], bike: ["#d2937a", "#b06a4e"] };
  const FIX_ART = {
    phone: '<path d="M92 26 H148 Q162 26 162 40 V200 Q162 214 148 214 H92 Q78 214 78 200 V40 Q78 26 92 26 Z" style="fill:url(#gi)"/>' +
      '<path d="M92 52 H148 V188 H92 Z" fill="#1d232b" stroke="none"/><path d="M92 52 H148 V74 L92 96 Z" fill="#fff" opacity=".10" stroke="none"/>' +
      '<path d="M106 38 H134" stroke="#39404a"/><circle cx="120" cy="200" r="5" fill="#39404a" stroke="none"/>',
    laptop: '<path d="M62 58 H178 V150 H62 Z" style="fill:url(#gi)"/><path d="M70 66 H170 V142 H70 Z" fill="#1d232b" stroke="none"/>' +
      '<path d="M70 66 H170 V84 L70 104 Z" fill="#fff" opacity=".10" stroke="none"/><path d="M46 150 H194 L202 170 H38 Z" style="fill:url(#gl)"/><path d="M104 159 H136"/>',
    bike: '<circle cx="66" cy="158" r="34" fill="none" stroke="url(#gi)" stroke-width="9"/><circle cx="174" cy="158" r="34" fill="none" stroke="url(#gi)" stroke-width="9"/>' +
      '<path d="M66 158 L100 92 H156 L174 158 M100 92 L120 158 L66 158 M120 158 L156 92 M92 84 H112 M148 82 H168"/>' +
      '<circle cx="66" cy="158" r="5" fill="#241c12" stroke="none"/><circle cx="174" cy="158" r="5" fill="#241c12" stroke="none"/><circle cx="120" cy="158" r="5" fill="#241c12" stroke="none"/>'
  };
  /* dark "thickness" layer behind each object — the rendered edge that reads as 3D */
  const FIX_EXTRA = {
    phone: '<path d="M92 26 H148 Q162 26 162 40 V200 Q162 214 148 214 H92 Q78 214 78 200 V40 Q78 26 92 26 Z" transform="translate(0 6)" fill="#00000066" stroke="none"/>',
    laptop: '<path d="M62 58 H178 V150 H62 Z M46 150 H194 L202 170 H38 Z" transform="translate(0 6)" fill="#00000050" stroke="none"/>',
    bike: '<g transform="translate(0 6)" stroke="#00000045" stroke-width="9" fill="none"><circle cx="66" cy="158" r="34"/><circle cx="174" cy="158" r="34"/></g>'
  };
  const SEW_EXTRA = {
    pants: '<path d="M62 40 H178 L188 202 H140 L120 122 L100 202 H52 Z" transform="translate(0 6)" fill="#00000055" stroke="none"/>',
    shirt: '<path d="M88 46 L54 66 L38 108 L66 120 L74 100 V198 H166 V100 L174 120 L202 108 L186 66 L152 46 C140 64 100 64 88 46 Z" transform="translate(0 6)" fill="#00000040" stroke="none"/>'
  };
  const DECOYS = ["#a5b18c", "#7d6e9c", "#c98d5a", "#5b6472"];

  /* ---- desk props: little rendered tools around the object, workbench-scene style ---- */
  const propScrewdriver = '<g><rect x="12" y="84" width="16" height="48" rx="8" fill="url(#gb)"/><rect x="14" y="86" width="5" height="44" rx="2.5" fill="#fff" opacity=".28"/><rect x="17" y="132" width="6" height="42" rx="3" fill="url(#gm)"/><path d="M17 174 h6 l-3 9 z" fill="#8d939c"/></g>';
  const propScrews = '<g>' + [0, 1, 2].map(i => {
    const cx = 16 + i * 15, cy = 202 + (i % 2) * 10;
    return `<circle cx="${cx}" cy="${cy}" r="5.5" fill="url(#gs)" stroke="#565b63" stroke-width="1"/><path d="M${cx - 3} ${cy} h6 M${cx} ${cy - 3} v6" stroke="#6b7078" stroke-width="1.3"/>`;
  }).join("") + '</g>';
  const propMultimeter = '<g><rect x="284" y="86" width="30" height="50" rx="6" fill="url(#gy)" stroke="#8a6a1f" stroke-width="2"/><rect x="289" y="92" width="20" height="13" rx="2" fill="#20262b"/><circle cx="299" cy="118" r="7" fill="#f8f4e6" stroke="#8a6a1f" stroke-width="1.5"/><path d="M299 118 l4 -4" stroke="#241c12" stroke-width="1.5"/><path d="M292 136 q-7 18 5 27" stroke="#c0392b" stroke-width="3" fill="none"/><path d="M306 136 q8 18 -2 27" stroke="#241c12" stroke-width="3" fill="none"/></g>';
  const propWrench = '<g transform="rotate(16 23 122)"><rect x="18" y="98" width="10" height="48" rx="5" fill="url(#gm)"/><circle cx="23" cy="92" r="10" fill="url(#gm)"/><circle cx="23" cy="92" r="4.5" fill="#f8f1e0"/><circle cx="23" cy="150" r="8" fill="url(#gm)"/><circle cx="23" cy="150" r="3.5" fill="#f8f1e0"/></g>';
  const propPump = '<g><rect x="288" y="90" width="16" height="54" rx="8" fill="url(#gm)"/><rect x="292" y="74" width="8" height="18" rx="3" fill="#241c12"/><circle cx="296" cy="152" r="9" fill="url(#gs)" stroke="#565b63" stroke-width="1.5"/><path d="M296 161 q0 15 -11 19" stroke="#241c12" stroke-width="3" fill="none"/></g>';
  const propSpool = c => '<g><rect x="6" y="94" width="30" height="7" rx="3.5" fill="#8a5a36"/><rect x="6" y="146" width="30" height="7" rx="3.5" fill="#8a5a36"/><rect x="11" y="101" width="20" height="45" rx="5" fill="' + c + '"/><g stroke="#00000030" stroke-width="1.6">' + [0, 1, 2, 3, 4].map(i => `<path d="M11 ${106 + i * 8} h20"/>`).join("") + '</g></g>';
  const propNeedle = '<g transform="rotate(16 300 116)"><path d="M300 80 V150" stroke="url(#gm)" stroke-width="3"/><ellipse cx="300" cy="84" rx="1.7" ry="3.4" fill="none" stroke="#565b63" stroke-width="1.2"/><path d="M298.6 150 h2.8 L300 158 z" fill="#8d939c"/></g>';
  const propButton = c => '<g><circle cx="300" cy="200" r="10" fill="' + c + '" stroke="#241c12" stroke-width="2"/><g fill="#241c12" opacity=".7">' + [[-3.4, 0], [3.4, 0], [0, -3.4], [0, 3.4]].map(p => `<circle cx="${300 + p[0]}" cy="${200 + p[1]}" r="1.5"/>`).join("") + '</g></g>';
  const PROPS_SEW = c => propSpool(c) + propNeedle + propButton(c);
  const PROPS_FIX = { phone: () => propScrewdriver + propScrews + propMultimeter, laptop: () => propScrewdriver + propScrews, bike: () => propWrench + propPump };

  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const c = v => Math.max(0, Math.min(255, Math.round(v * f)));
    return "#" + [c((n >> 16) & 255), c((n >> 8) & 255), c(n & 255)].map(v => v.toString(16).padStart(2, "0")).join("");
  };
  const defs = (lite, base, dark) =>
    `<defs>` +
    `<linearGradient id="gi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lite}"/><stop offset=".45" stop-color="${base}"/><stop offset="1" stop-color="${shade(base, dark)}"/></linearGradient>` +
    `<linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${lite}"/><stop offset="1" stop-color="${shade(base, .8)}"/></linearGradient>` +
    `<linearGradient id="gm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2f4f7"/><stop offset=".4" stop-color="#c9ccd2"/><stop offset=".6" stop-color="#8d939c"/><stop offset=".8" stop-color="#dfe2e7"/><stop offset="1" stop-color="#767c86"/></linearGradient>` +
    `<linearGradient id="gb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8fb9ec"/><stop offset=".5" stop-color="#3f74c0"/><stop offset="1" stop-color="#2a4f8a"/></linearGradient>` +
    `<linearGradient id="gy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#f4c04a"/><stop offset="1" stop-color="#c98f1e"/></linearGradient>` +
    `<radialGradient id="gs" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#c9ccd2"/><stop offset="1" stop-color="#767c86"/></radialGradient>` +
    `<radialGradient id="gd" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#e8c069"/><stop offset="1" stop-color="#a97a1f"/></radialGradient>` +
    `</defs>`;

  /* ---- tiny synth for game feedback (no audio files needed) ---- */
  let actx = null;
  let muted = false;
  try { muted = localStorage.getItem("sdg12-shop-muted") === "1"; } catch (e) {}
  function tone(f, dur, type, vol, delay) {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const t0 = actx.currentTime + (delay || 0);
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(vol || .12, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + dur + .05);
    } catch (e) {}
  }
  const sfx = {
    stitch: i => tone(520 + i * 55, .07, "triangle", .09),
    good: () => { tone(523, .1, "square", .05); tone(784, .14, "square", .05, .09); },
    win: () => { tone(523, .12, "triangle", .09); tone(659, .12, "triangle", .09, .1); tone(784, .22, "triangle", .09, .2); },
    bad: () => tone(150, .2, "sawtooth", .05)
  };

  /* ---- confetti burst ---- */
  const COLS = ["#BF8B2E", "#df8756", "#a5b18c", "#6e88ab", "#e9e0cd", "#7d6e9c"];
  function burst(x, y, n) {
    for (let i = 0; i < (n || 14); i++) {
      const s = document.createElement("i");
      s.className = "confetti";
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 90;
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", (Math.sin(a) * d - 60) + "px");
      s.style.setProperty("--rot", Math.round(Math.random() * 720 - 360) + "deg");
      s.style.setProperty("--c", COLS[i % COLS.length]);
      s.style.left = x + "px"; s.style.top = y + "px";
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }

  /* ---- persistent stats + repair log ---- */
  const read = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k) || "null") || d); } catch (e) { return d; } };
  const stats = read("sdg12-workshop", { total: 0, streak: 0, best: 0 });
  let log = [];
  try { log = JSON.parse(localStorage.getItem("sdg12-workshop-log") || "[]"); } catch (e) { log = []; }
  const saveStats = () => { try { localStorage.setItem("sdg12-workshop", JSON.stringify(stats)); } catch (e) {} };
  const saveLog = () => { try { localStorage.setItem("sdg12-workshop-log", JSON.stringify(log.slice(0, 10))); } catch (e) {} };

  /* ---- current job state (kept so language switches re-render, not reset) ---- */
  let job = null;      // {kind:"sew", gi, pts, thread, placed, wrongDots, done} | {kind:"fix", fi, pi, order, wrong, done}
  let lastKey = "";
  let dragOn = false;

  const rnd = n => Math.floor(Math.random() * n);
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* jagged tear polyline inside a zone: points spread along the zone's long
     axis with alternating cross-axis jitter, so they never collapse together */
  function makeTear(z) {
    const n = Math.min(8, Math.max(4, Math.round(Math.max(z.w, z.h) / 16)));
    const vert = z.h >= z.w;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const along = 0.08 + 0.84 * (i / (n - 1));
      const jag = (i % 2 === 0 ? 1 : -1) * (0.1 + Math.random() * 0.25);
      let x, y;
      if (vert) { y = z.y + z.h * along; x = z.x + z.w * (0.5 + jag * 0.5); }
      else { x = z.x + z.w * along; y = z.y + z.h * (0.5 + jag * 0.5); }
      pts.push([Math.round(x), Math.round(y)]);
    }
    return pts;
  }

  function newJob() {
    for (let tries = 0; tries < 8; tries++) {
      const kind = Math.random() < 0.5 ? "sew" : "fix";
      let key;
      if (kind === "sew") {
        const gi = rnd(SEW_IDS.length);
        key = "sew" + gi;
        if (key === lastKey) continue;
        lastKey = key;
        job = { kind: "sew", gi, pts: makeTear(ZONE[SEW_IDS[gi]]), thread: null, placed: 0, wrongDots: {}, done: false };
      } else {
        const fix = G("workshop.fix");
        if (!fix.length) continue;
        const fi = rnd(fix.length);
        const probs = fix[fi].p || [];
        if (!probs.length) continue;
        const pi = rnd(probs.length);
        key = "fix" + fi + "-" + pi;
        if (key === lastKey) continue;
        lastKey = key;
        job = { kind: "fix", fi, pi, order: shuffle([0, 1, 2]), wrong: {}, done: false };
      }
      render();
      return;
    }
  }

  /* ---- rendering ---- */
  function render() {
    const root = $("#shop-root");
    if (!root || !job) return;
    document.title = T("workshop.metaTitle");
    if (job.kind === "sew") renderSew(root); else renderFix(root);
    renderStats();
    renderLog();
    bindTilt();
  }

  function jobTitle() {
    if (job.kind === "sew") { const names = G("workshop.sew"); return names[job.gi] || ""; }
    const fix = G("workshop.fix"); return (fix[job.fi] && fix[job.fi].n) || "";
  }

  function renderSew(root) {
    const id = SEW_IDS[job.gi];
    const [lite, base] = SEW_FILL[id];
    const tearD = "M" + job.pts.map(p => p[0] + " " + p[1]).join(" L");
    const dots = job.pts.map((p, i) => {
      const cls = i < job.placed ? "done" : (job.wrongDots[i] ? "wrong" : "");
      return `<g class="dot ${cls}" data-i="${i}" role="button" tabindex="0" aria-label="${esc(jobTitle())} ${i + 1}">` +
        `<circle cx="${p[0]}" cy="${p[1]}" r="9"></circle><text x="${p[0]}" y="${p[1] + 3.5}">${i + 1}</text></g>`;
    }).join("");
    const stitches = job.pts.slice(0, job.placed).map((p, i) => {
      const prev = job.pts[Math.max(0, i - 1)], next = job.pts[Math.min(job.pts.length - 1, i + 1)];
      let dx = next[0] - prev[0], dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const px = -dy * 7, py = dx * 7;
      return `<line class="stitch" x1="${p[0] - px}" y1="${p[1] - py}" x2="${p[0] + px}" y2="${p[1] + py}" stroke="${job.thread}" />`;
    }).join("");
    const swatches = shuffle([...SEW_IDS.map(s => SEW_FILL[s][1]), ...DECOYS]).map((c, i) =>
      `<button class="swatch ${job.thread === c && c === base ? "chosen" : ""}" data-color="${c}" data-correct="${c === base ? 1 : 0}" ` +
      `style="--sw:${c}" aria-label="${esc(jobTitle())} ${i + 1}" ${job.done ? "disabled" : ""}></button>`).join("");
    root.innerHTML = `
      <div class="shop-card">
        <p class="shop-eyebrow">${esc(jobTitle())}</p>
        <div class="shop-stage">
          <svg class="shop-art ${job.done ? "fixed" : ""}" viewBox="0 0 320 240" aria-hidden="true">
            ${defs(lite, base, .88)}
            ${PROPS_SEW(job.thread || SEW_FILL[id][1])}
            <g transform="translate(40 0)">
              <ellipse class="ground" cx="120" cy="214" rx="74" ry="10"></ellipse>
              ${SEW_EXTRA[id]}
              <path class="garment" d="${SEW_ART[id]}" style="fill:url(#gi)"></path>
              <path class="tear ${job.done ? "healed" : ""}" d="${tearD}" ${job.thread ? `style="stroke:${job.thread}"` : ""}></path>
              ${stitches}${dots}
            </g>
          </svg>
          ${job.done ? `<div class="stamp">${esc(T("workshop.done"))}</div>` : ""}
        </div>
        <p class="shop-hint" aria-live="polite">${esc(job.done ? T("workshop.done") : (job.thread ? T("workshop.stitchHint") : T("workshop.patchHint")))}</p>
        <div class="shop-swatches">${swatches}</div>
        <button class="button shop-next" ${job.done ? "" : "hidden"}>${esc(T("workshop.next"))}</button>
      </div>`;
    bindSew(root);
  }

  function renderFix(root) {
    const fix = G("workshop.fix");
    const item = fix[job.fi];
    const prob = item.p[job.pi];
    const id = FIX_IDS[job.fi];
    const [lite, base] = FIX_FILL[id];
    const opts = job.order.map((origIdx, shown) => {
      const text = prob.o[origIdx];
      const cls = job.done && origIdx === prob.c ? "correct" : (job.wrong[origIdx] ? "wrong" : "");
      return `<button class="shop-opt ${cls}" data-orig="${origIdx}" ${job.wrong[origIdx] || job.done ? "disabled" : ""}>${esc(text)}</button>`;
    }).join("");
    root.innerHTML = `
      <div class="shop-card">
        <p class="shop-eyebrow">${esc(item.n || "")}</p>
        <div class="shop-stage">
          <svg class="shop-art ${job.done ? "fixed" : ""}" viewBox="0 0 320 240" aria-hidden="true">
            ${defs(lite, base, .72)}
            ${PROPS_FIX[id]()}
            <g transform="translate(40 0)">
              <ellipse class="ground" cx="120" cy="214" rx="74" ry="10"></ellipse>
              ${FIX_EXTRA[id]}
              ${FIX_ART[id]}
            </g>
          </svg>
          ${job.done ? `<div class="stamp">${esc(T("workshop.done"))}</div>` : ""}
        </div>
        <h3 class="shop-problem">${esc(prob.q)}</h3>
        <p class="shop-hint" aria-live="polite">${esc(job.done ? T("workshop.done") : T("workshop.pickPart"))}</p>
        <div class="shop-options">${opts}</div>
        <button class="button shop-next" ${job.done ? "" : "hidden"}>${esc(T("workshop.next"))}</button>
      </div>`;
    bindFix(root);
  }

  function renderStats() {
    const el = $("#shop-stats");
    if (!el) return;
    el.innerHTML = `
      <div class="shop-stat"><strong id="shop-total">${stats.total}</strong><span>${esc(T("workshop.statTotal"))}</span></div>
      <div class="shop-stat"><strong id="shop-streak">${stats.streak}</strong><span>${esc(T("workshop.statStreak"))}</span></div>
      <div class="shop-stat"><strong id="shop-best">${stats.best}</strong><span>${esc(T("workshop.statBest"))}</span></div>`;
  }

  function renderLog() {
    const el = $("#shop-log");
    if (!el) return;
    const names = G("workshop.sew").concat((G("workshop.fix") || []).map(f => f.n));
    el.innerHTML = log.length
      ? log.slice(0, 10).map(k => `<span class="log-chip">${esc(names[k] || "")}</span>`).join("")
      : `<span class="log-empty">${esc(T("workshop.logEmpty"))}</span>`;
  }

  /* ---- interactions ---- */
  function completeRepair(logKey, x, y) {
    if (job.done) return;
    job.done = true;
    stats.total++; stats.streak++;
    if (stats.streak > stats.best) stats.best = stats.streak;
    saveStats();
    log.unshift(logKey); log = log.slice(0, 10); saveLog();
    sfx.win();
    burst(x || innerWidth / 2, y || innerHeight / 2, 22);
    render();
  }

  function miss() { stats.streak = 0; saveStats(); renderStats(); sfx.bad(); }

  function shake(el) {
    if (!el) return;
    el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
  }

  function placeDot(i) {
    if (!job || job.kind !== "sew" || job.done) return;
    if (i === job.placed) {
      job.placed++;
      sfx.stitch(job.placed);
      if (job.placed >= job.pts.length) completeRepair("sew" + job.gi, null, null);
      else render();
    } else if (!job.wrongDots[i]) {
      job.wrongDots[i] = 1;
      miss();
      const gg = document.querySelector(`.dot[data-i="${i}"]`);
      if (gg) gg.classList.add("wrong");
      const hint = document.querySelector(".shop-hint");
      if (hint) hint.textContent = T("workshop.wrongOrder");
      setTimeout(() => { delete job.wrongDots[i]; const g2 = document.querySelector(`.dot[data-i="${i}"]`); if (g2) g2.classList.remove("wrong"); }, 500);
    }
  }

  function onDragMove(e) {
    if (!dragOn || !job || job.kind !== "sew" || job.done) return;
    const svg = document.querySelector(".shop-art");
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const x = (e.clientX - r.left) * 320 / r.width, y = (e.clientY - r.top) * 240 / r.height;
    for (let i = 0; i < job.pts.length; i++) {
      if (i === job.placed && Math.hypot(job.pts[i][0] - x, job.pts[i][1] - y) < 18) { placeDot(i); return; }
    }
  }
  function endDrag() { dragOn = false; window.removeEventListener("pointermove", onDragMove); }

  function bindSew(root) {
    root.querySelectorAll(".swatch").forEach(b => b.addEventListener("click", () => {
      if (job.done || job.thread) return;
      if (b.dataset.correct === "1") { job.thread = b.dataset.color; sfx.good(); render(); }
      else {
        miss(); shake(root.querySelector(".shop-card"));
        const hint = root.querySelector(".shop-hint");
        if (hint) hint.textContent = T("workshop.wrong");
      }
    }));
    root.querySelectorAll(".dot").forEach(g => {
      const down = e => {
        if (job.done) return;
        e.preventDefault();
        const i = Number(g.dataset.i);
        if (i < job.placed) return;               // already sewn — ignore taps on old holes
        if (!job.thread) {
          const hint = root.querySelector(".shop-hint");
          if (hint) hint.textContent = T("workshop.needPatch");
          shake(root.querySelector(".shop-swatches"));
          sfx.bad();
          return;
        }
        placeDot(i);
        if (i === job.placed - 1 && !job.done) { // start dragging the thread through the holes
          dragOn = true;
          window.addEventListener("pointermove", onDragMove);
          window.addEventListener("pointerup", endDrag, { once: true });
        }
      };
      g.addEventListener("pointerdown", down);
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); placeDot(Number(g.dataset.i)); } });
    });
    const next = root.querySelector(".shop-next");
    if (next) next.addEventListener("click", newJob);
  }

  function bindFix(root) {
    root.querySelectorAll(".shop-opt").forEach(b => b.addEventListener("click", e => {
      if (job.done) return;
      const fix = G("workshop.fix");
      const prob = fix[job.fi].p[job.pi];
      const orig = Number(b.dataset.orig);
      if (orig === prob.c) {
        sfx.good();
        completeRepair("fix" + job.fi + "-" + job.pi, e.clientX, e.clientY);
      } else {
        job.wrong[orig] = 1;
        miss();
        b.classList.add("wrong"); b.disabled = true;
        shake(root.querySelector(".shop-card"));
        const hint = root.querySelector(".shop-hint");
        if (hint) hint.textContent = T("workshop.wrong");
      }
    }));
    const next = root.querySelector(".shop-next");
    if (next) next.addEventListener("click", newJob);
  }

  /* subtle 3D tilt of the card under the mouse (fine pointers only) */
  function bindTilt() {
    const card = document.querySelector(".shop-card");
    if (!card || card.dataset.tilt) return;
    card.dataset.tilt = "1";
    card.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateX(${(-py * 3.5).toFixed(2)}deg) rotateY(${(px * 4.5).toFixed(2)}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  }

  /* sound toggle */
  const sb = $("#shop-sound");
  if (sb) {
    sb.textContent = muted ? "🔇" : "🔊";
    sb.addEventListener("click", () => {
      muted = !muted;
      try { localStorage.setItem("sdg12-shop-muted", muted ? "1" : "0"); } catch (e) {}
      sb.textContent = muted ? "🔇" : "🔊";
      if (!muted) sfx.good();
    });
  }

  document.addEventListener("langchange", () => { if (job) render(); else document.title = T("workshop.metaTitle"); });
  newJob();
})();