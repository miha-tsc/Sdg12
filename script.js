(() => {
  const photos = window.galleryPhotos || [];
  const grid = document.querySelector("#photo-grid");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const T = k => (window.I18N ? window.I18N.t(k) : k);
  const galleryTr = () => (window.I18N && window.I18N.get("gallery")) || [];

  // Merge static photo data (src, tag, author) with per-language captions.
  function captionFor(i) {
    const tr = galleryTr()[i] || {};
    return { title: tr.title || "", place: tr.place || "", text: tr.text || "" };
  }

  let visiblePhotos = [];
  let currentFilter = "all";
  function render(filter = "all") {
    currentFilter = filter;
    visiblePhotos = photos.map((p, i) => i).filter(i => filter === "all" || photos[i].tag === filter);
    grid.innerHTML = visiblePhotos.map(i => {
      const p = photos[i], c = captionFor(i);
      return `
      <article class="photo-card"><button type="button" class="photo-open" data-index="${i}" aria-label="${esc(T("gal.open"))}: ${esc(c.title)}"><img src="${esc(p.src)}" alt="${esc(c.title)}" loading="lazy"></button><div class="photo-copy"><span>${esc(c.place)}</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><small>${esc(p.author)}</small></div></article>`;
    }).join("");
    grid.querySelectorAll(".photo-open").forEach(b => b.addEventListener("click", () => openLightbox(Number(b.dataset.index))));
  }

  // --- Photo lightbox ---
  const lightbox = document.querySelector("#lightbox");
  const lbImage = lightbox.querySelector(".lightbox-image");
  const lbPlace = lightbox.querySelector(".lightbox-place");
  const lbTitle = lightbox.querySelector(".lightbox-title");
  const lbText = lightbox.querySelector(".lightbox-text");
  const lbCounter = lightbox.querySelector(".lightbox-counter");
  const lbAuthor = lightbox.querySelector(".lightbox-author");
  const lbPrev = lightbox.querySelector(".lightbox-prev");
  const lbNext = lightbox.querySelector(".lightbox-next");
  let currentIndex = 0;
  let lastFocused = null;

  function showPhoto(index) {
    if (!visiblePhotos.length) return;
    const pos = visiblePhotos.indexOf(index);
    currentIndex = visiblePhotos[(pos + visiblePhotos.length) % visiblePhotos.length];
    const p = photos[currentIndex], c = captionFor(currentIndex);
    lbImage.src = p.src;
    lbImage.alt = c.title;
    lbPlace.textContent = c.place;
    lbTitle.textContent = c.title;
    lbText.textContent = c.text;
    lbCounter.textContent = (visiblePhotos.indexOf(currentIndex) + 1) + " / " + visiblePhotos.length;
    lbAuthor.textContent = p.author;
    const single = visiblePhotos.length < 2;
    lbPrev.hidden = single;
    lbNext.hidden = single;
  }
  function openLightbox(index) {
    lastFocused = document.activeElement;
    showPhoto(index);
    lightbox.hidden = false;
    document.body.classList.add("viewer-open");
    lightbox.querySelector(".lightbox-close").focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImage.removeAttribute("src");
    document.body.classList.remove("viewer-open");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  function step(dir) {
    const pos = visiblePhotos.indexOf(currentIndex);
    showPhoto(visiblePhotos[(pos + dir + visiblePhotos.length) % visiblePhotos.length]);
  }
  lightbox.addEventListener("click", e => {
    if (e.target.closest(".lightbox-close") || e.target.classList.contains("lightbox-backdrop")) closeLightbox();
    else if (e.target.closest(".lightbox-prev")) step(-1);
    else if (e.target.closest(".lightbox-next")) step(1);
  });
  document.addEventListener("keydown", e => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "Tab") {
      const focusables = [...lightbox.querySelectorAll("button")].filter(b => !b.hidden && b.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // --- Pledges ---
  const checks = [...document.querySelectorAll(".pledge-list input")];
  checks.forEach((c, i) => {
    c.checked = localStorage.getItem("sdg12-pledge-" + i) === "1";
    c.addEventListener("change", () => { localStorage.setItem("sdg12-pledge-" + i, c.checked ? "1" : "0"); updateProgress(); });
  });
  function updateProgress() {
    const done = checks.filter(c => c.checked).length;
    const pct = Math.round(done / checks.length * 100);
    document.querySelector("#progress-text").textContent = T("act.progress").replace("{done}", done).replace("{t}", checks.length);
    document.querySelector("#progress-percent").textContent = pct + "%";
    document.querySelector("#progress-bar").style.width = pct + "%";
  }

  // --- Mobile menu ---
  const menu = document.querySelector(".menu-toggle"), nav = document.querySelector("#main-nav");
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
  }));

  // --- Language changes re-render dynamic content ---
  document.addEventListener("langchange", () => {
    render(currentFilter);
    updateProgress();
    if (!lightbox.hidden) showPhoto(currentIndex);
  });

  render();
  updateProgress();
})();