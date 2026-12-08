/* Sorting game for SDG 12: place each item in the right step of the circular economy.
   Item data (game.items) comes from the active language's translations; the four category
   labels reuse the existing cyc.s1t..s4t keys. Phases: intro -> play -> end. */
(() => {
  const host = document.getElementById("game-root");
  if (!host) return;
  const T = k => (window.I18N ? window.I18N.t(k) : k);
  const items = () => (window.I18N && window.I18N.get("game.items")) || [];
  const CATS = ["cyc.s1t", "cyc.s2t", "cyc.s3t", "cyc.s4t"];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  let order = [], idx = 0, score = 0, phase = "intro", locked = false;

  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function start() {
    order = shuffle(items().map((_, i) => i));
    idx = 0; score = 0; phase = "play"; locked = false;
    render();
  }

  function choose(cat) {
    if (phase !== "play" || locked) return;
    locked = true;
    const item = items()[order[idx]];
    const correct = cat === item.c;
    if (correct) score++;
    host.querySelectorAll(".game-cat").forEach((b, i) => {
      b.disabled = true;
      if (i === item.c) b.classList.add("correct");
      else if (i === cat) b.classList.add("wrong");
    });
    host.querySelector("#game-fb").textContent = (correct ? T("game.correct") : T("game.wrong")) + item.w;
    const next = host.querySelector("#game-next");
    next.disabled = false;
    next.textContent = idx === order.length - 1 ? T("game.finish") : T("game.next");
    next.focus();
  }

  function advance() {
    if (idx < order.length - 1) { idx++; locked = false; }
    else phase = "end";
    render();
  }

  function endMessage() {
    const total = order.length;
    if (score === total) return T("game.endHigh");
    if (score >= Math.ceil(total * 0.7)) return T("game.endMid");
    return T("game.endLow");
  }

  function render() {
    const total = items().length;
    if (!total) { host.innerHTML = ""; return; }
    if (phase === "intro") {
      const rules = (window.I18N.get("game.rules") || []).map(r => `<li>${esc(r)}</li>`).join("");
      host.innerHTML = `
        <div class="game-card">
          <p class="eyebrow">${esc(T("game.rulesTitle"))}</p>
          <ol class="game-rules">${rules}</ol>
          <button type="button" class="button" id="game-start">${esc(T("game.start"))}</button>
        </div>`;
      host.querySelector("#game-start").addEventListener("click", start);
      host.querySelector("#game-start").focus({ preventScroll: true });
      return;
    }
    if (phase === "play") {
      const item = items()[order[idx]];
      host.innerHTML = `
        <div class="game-card">
          <div class="game-top">
            <span>${esc(T("game.count").replace("{n}", idx + 1).replace("{t}", total))}</span>
            <span>${esc(T("game.score").replace("{n}", score))}</span>
          </div>
          <div class="game-progress"><span style="width:${Math.round(idx / total * 100)}%"></span></div>
          <h3 class="game-item">${esc(item.n)}</h3>
          <div class="game-cats" role="group" aria-label="${esc(T("game.catsLabel"))}">
            ${CATS.map((k, i) => `<button type="button" class="game-cat" data-cat="${i}"><b>${i + 1}</b> ${esc(T(k))}</button>`).join("")}
          </div>
          <p class="game-fb" id="game-fb" aria-live="polite"></p>
          <button type="button" class="button" id="game-next" disabled>${esc(T("game.next"))}</button>
        </div>`;
      host.querySelectorAll(".game-cat").forEach(b => b.addEventListener("click", () => choose(Number(b.dataset.cat))));
      host.querySelector("#game-next").addEventListener("click", advance);
      host.querySelector(".game-cat").focus({ preventScroll: true });
    }
    if (phase === "end") {
      host.innerHTML = `
        <div class="game-card game-end">
          <p class="game-final">${esc(T("game.endScore").replace("{n}", score).replace("{t}", total))}</p>
          <p class="game-end-msg">${esc(endMessage())}</p>
          <button type="button" class="button" id="game-retry">${esc(T("game.retry"))}</button>
        </div>`;
      host.querySelector("#game-retry").addEventListener("click", start);
      host.querySelector("#game-retry").focus({ preventScroll: true });
    }
  }

  /* Keyboard: 1-4 pick a category while playing. */
  document.addEventListener("keydown", e => {
    if (phase !== "play" || locked) return;
    const n = Number(e.key);
    if (n >= 1 && n <= CATS.length) choose(n - 1);
  });

  document.addEventListener("langchange", render);
  render();
})();