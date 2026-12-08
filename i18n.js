/* i18n runtime: language switching for sl, en, fr, it, de, es, ru. */
(() => {
  /* Real flag artwork served from assets/flags/*.svg (emoji flags render as letters on Windows). */
  const FLAG_PATH = {
    sl: "assets/flags/sl.svg",
    en: "assets/flags/en.svg",
    fr: "assets/flags/fr.svg",
    it: "assets/flags/it.svg",
    de: "assets/flags/de.svg",
    es: "assets/flags/es.svg",
    ru: "assets/flags/ru.svg"
  };
  const flagImg = c => FLAG_PATH[c] ? '<img src="' + FLAG_PATH[c] + '" alt="" width="20" height="14">' : "🌐";
  const LANGS = [
    { code: "sl", name: "Slovenščina" },
    { code: "en", name: "English" },
    { code: "fr", name: "Français" },
    { code: "it", name: "Italiano" },
    { code: "de", name: "Deutsch" },
    { code: "es", name: "Español" },
    { code: "ru", name: "Русский" }
  ];
  const T = window.TRANSLATIONS || {};
  let current = localStorage.getItem("sdg12-lang");
  if (!T[current]) {
    const nav = (navigator.language || "sl").slice(0, 2).toLowerCase();
    current = T[nav] ? nav : "sl";
  }

  function get(key) {
    const dict = T[current] || {};
    if (dict[key] !== undefined) return dict[key];
    if (T.sl && T.sl[key] !== undefined) return T.sl[key];
    const m = /^([\w.]+)\.(\d+)$/.exec(key);
    if (m) {
      const arr = get(m[1]);
      if (Array.isArray(arr) && arr[Number(m[2])] !== undefined) return arr[Number(m[2])];
    }
    return undefined;
  }

  function t(key, vars) {
    let v = get(key);
    if (typeof v !== "string") return "";
    if (vars) for (const k in vars) v = v.split("{" + k + "}").join(vars[k]);
    return v;
  }

  function apply() {
    document.documentElement.lang = current;
    document.title = t("meta.title") || document.title;
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", t("meta.description"));
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const v = get(el.getAttribute("data-i18n"));
      if (typeof v === "string") el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(el => {
      const v = get(el.getAttribute("data-i18n-alt"));
      if (typeof v === "string") el.setAttribute("alt", v);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(el => {
      const v = get(el.getAttribute("data-i18n-aria"));
      if (typeof v === "string") el.setAttribute("aria-label", v);
    });
    const cur = document.querySelector(".lang-current");
    if (cur) {
      const entry = LANGS.find(l => l.code === current);
      cur.textContent = entry ? entry.name : current.toUpperCase();
    }
    const gEl = document.querySelector(".lang-globe");
    if (gEl) gEl.innerHTML = flagImg(current);
    document.querySelectorAll(".lang-menu button").forEach(b => {
      b.setAttribute("aria-current", b.dataset.lang === current ? "true" : "false");
    });
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: current } }));
  }

  function setLang(code) {
    if (!T[code] || code === current) return;
    current = code;
    localStorage.setItem("sdg12-lang", code);
    apply();
  }

  function buildSwitcher() {
    const host = document.getElementById("lang-switcher");
    if (!host) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-btn";
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    const globe = document.createElement("span");
    globe.className = "lang-globe";
    globe.setAttribute("aria-hidden", "true");
    globe.innerHTML = flagImg(current);
    const label = document.createElement("span");
    label.className = "lang-current";
    const caret = document.createElement("span");
    caret.className = "lang-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.textContent = "▾";
    btn.append(globe, label, caret);
    const menu = document.createElement("ul");
    menu.className = "lang-menu";
    menu.hidden = true;
    LANGS.forEach(({ code, name }) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.lang = code;
      const flag = document.createElement("span");
      flag.className = "lang-flag";
      flag.setAttribute("aria-hidden", "true");
      flag.innerHTML = flagImg(code);
      b.appendChild(flag);
      b.appendChild(document.createTextNode(name));
      b.addEventListener("click", () => { setLang(code); closeMenu(); btn.focus(); });
      li.appendChild(b);
      menu.appendChild(li);
    });
    function openMenu() { menu.hidden = false; btn.setAttribute("aria-expanded", "true"); document.addEventListener("click", outside); document.addEventListener("keydown", onKey); }
    function closeMenu() { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); document.removeEventListener("click", outside); document.removeEventListener("keydown", onKey); }
    function outside(e) { if (!host.contains(e.target)) closeMenu(); }
    function onKey(e) { if (e.key === "Escape") { closeMenu(); btn.focus(); } }
    btn.addEventListener("click", e => { e.stopPropagation(); menu.hidden ? openMenu() : closeMenu(); });
    host.append(btn, menu);
  }

  window.I18N = { t, get, setLang, lang: () => current };
  buildSwitcher();
  apply();
})();