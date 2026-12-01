/*
 * i18n.js — language engine (FR-01, FR-02, NFR-03).
 * Order of choice: ?lang= in URL → localStorage → browser language → "en".
 * Elements:
 *   data-i18n="key"                 → textContent
 *   data-i18n-attr="attr:key;attr2:key2" → attributes (alt, aria-label, placeholder, content)
 *   data-lang-btn="kk|ru|en"        → language buttons (also carry data-testid="lang-xx")
 */
(function () {
  "use strict";

  var SUPPORTED = ["kk", "ru", "en"];
  var STORAGE_KEY = "ba-lang";
  var listeners = [];
  var current = "en";

  function dict(lang) {
    return (window.I18N && window.I18N[lang]) || {};
  }

  /** Returns the translation for key in the current language (falls back to English). */
  function t(key) {
    var d = dict(current);
    if (Object.prototype.hasOwnProperty.call(d, key)) return d[key];
    var en = dict("en");
    return Object.prototype.hasOwnProperty.call(en, key) ? en[key] : key;
  }

  function readStored() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function store(lang) {
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* private mode: ignore */ }
  }

  function detect() {
    var fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (SUPPORTED.indexOf(fromUrl) !== -1) return fromUrl;
    var saved = readStored();
    if (SUPPORTED.indexOf(saved) !== -1) return saved;
    var nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return SUPPORTED.indexOf(nav) !== -1 ? nav : "en";
  }

  function render() {
    var root = document.documentElement;
    root.lang = current;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n"));
      if (typeof value === "string") el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split(":");
        if (parts.length === 2) el.setAttribute(parts[0].trim(), t(parts[1].trim()));
      });
    });

    // Page title and meta description (page decides which title key it uses)
    var titleKey = document.body.getAttribute("data-title-key") || "meta.title";
    document.title = t(titleKey);
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("meta.description"));
    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute("content", { kk: "kk_KZ", ru: "ru_RU", en: "en_US" }[current]);

    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      var active = btn.getAttribute("data-lang-btn") === current;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.classList.toggle("is-active", active);
    });

    listeners.forEach(function (fn) { fn(current); });
  }

  function setLanguage(lang, opts) {
    if (SUPPORTED.indexOf(lang) === -1) return;
    current = lang;
    store(lang);
    // Keep the URL shareable without reloading or losing the scroll position
    if (!opts || opts.updateUrl !== false) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState(null, "", url.toString());
      } catch (e) { /* file:// or old browser: ignore */ }
    }
    render();
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-lang-btn]");
    if (btn) setLanguage(btn.getAttribute("data-lang-btn"));
  });

  window.SiteI18n = {
    t: t,
    get lang() { return current; },
    setLanguage: setLanguage,
    /** Register a callback that runs after every render (used to rebuild lists). */
    onChange: function (fn) { listeners.push(fn); }
  };

  document.addEventListener("DOMContentLoaded", function () {
    setLanguage(detect(), { updateUrl: false });
  });
})();
