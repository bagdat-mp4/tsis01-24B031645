/*
 * main.js — page behaviour:
 *   mobile menu (FR-11), active nav link, scroll reveal, hero letter animation,
 *   subjects and achievements lists from language files (FR-05, FR-06),
 *   pointer spotlight, counters, e-mail link, contact form validation (FR-09).
 * Review fixes from docs/05_ai_review.md are marked with their IDs (R-xx).
 */
(function () {
  "use strict";

  /* ---------- Named constants (R-16) ---------- */
  var REVEAL_THRESHOLD = 0.12;          // share of an element visible before it fades in
  var REVEAL_ROOT_MARGIN = "0px 0px -40px 0px";
  var SWEEP_DELAY_MS = 150;             // debounce for the scroll safety net
  var COUNTER_DURATION_MS = 1400;       // count-up animation length
  var COUNTER_THRESHOLD = 0.6;
  var LETTER_DELAY_S = 0.04;            // hero name: delay between letters
  var CARD_DELAY_S = 0.04;              // subjects: delay between cards
  var MAILTO_MAX_LENGTH = 1800;         // some mail clients cut longer mailto: links (R-12)

  var I18n = window.SiteI18n;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /** Creates an element with optional class and text (text is never parsed as HTML). */
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /** Replaces {name} placeholders in a translated string. */
  function format(str, values) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return values[k] != null ? values[k] : m; });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $(".menu-btn");
  var panel = $(".nav-panel");
  function isMenuOpen() { return menuBtn && menuBtn.getAttribute("aria-expanded") === "true"; }
  function setMenu(open) {
    if (!menuBtn || !panel) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    panel.classList.toggle("is-open", open);
  }
  if (menuBtn && panel) {
    menuBtn.addEventListener("click", function () { setMenu(!isMenuOpen()); });
    // R-06: Esc closes the menu and returns focus to the menu button instead of losing it
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !isMenuOpen()) return;
      var focusWasInside = panel.contains(document.activeElement);
      setMenu(false);
      if (focusWasInside) menuBtn.focus();
    });
    // R-06: tabbing out of the open menu closes it, so it never covers the page
    panel.addEventListener("focusout", function (e) {
      if (isMenuOpen() && e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== menuBtn) setMenu(false);
    });
    $$(".nav-list a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("click", function (e) {
      if (isMenuOpen() && !panel.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- Hero name: split into words/letters for the entrance animation ---------- */
  function splitName() {
    var h = $(".hero-name");
    if (!h) return;
    var text = I18n.t("intro.name");
    h.setAttribute("aria-label", text);
    h.textContent = "";
    var i = 0;
    text.split(" ").forEach(function (word, wi) {
      if (wi > 0) h.appendChild(document.createTextNode(" "));
      var w = el("span", "word");
      w.setAttribute("aria-hidden", "true");
      Array.prototype.forEach.call(word, function (ch) {
        var s = el("span", "ch", ch);
        s.style.animationDelay = (reduceMotion ? 0 : 0.15 + i * LETTER_DELAY_S) + "s";
        w.appendChild(s);
        i++;
      });
      h.appendChild(w);
    });
  }

  /* ---------- Subjects (rendered from the current language file) ---------- */
  var activeFilter = "all";
  function renderSubjects() {
    var grid = $("#subject-grid");
    if (!grid) return 0;
    var items = I18n.t("sub.items");
    if (!Array.isArray(items)) return 0;
    var shown = items.filter(function (s) { return activeFilter === "all" || s.cat === activeFilter; });
    grid.textContent = "";
    shown.forEach(function (s, idx) {
      var li = el("li", "subject card glass spot" + (s.cat === "current" ? " is-current" : ""));
      li.style.animationDelay = (reduceMotion ? 0 : idx * CARD_DELAY_S) + "s";
      var code = el("p", "code");
      code.appendChild(el("span", null, s.code));
      code.appendChild(el("span", "badge", s.cat === "current" ? I18n.t("sub.current") : s.term));
      li.appendChild(code);
      li.appendChild(el("h3", null, s.name));
      li.appendChild(el("p", null, s.desc));
      grid.appendChild(li);
    });
    return shown.length;
  }
  // R-07: announce only the number of shown subjects, not the whole grid
  function announceSubjects(count) {
    var status = $("#sub-status");
    var items = I18n.t("sub.items");
    if (status && Array.isArray(items)) status.textContent = format(I18n.t("sub.status"), { n: count, total: items.length });
  }
  $$(".chip[data-filter]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeFilter = chip.getAttribute("data-filter");
      $$(".chip[data-filter]").forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      announceSubjects(renderSubjects());
    });
  });

  /* ---------- Achievements ---------- */
  function renderAchievements() {
    var list = $("#ach-list");
    if (!list) return;
    var items = I18n.t("act.ach");
    if (!Array.isArray(items)) return;
    list.textContent = "";
    items.forEach(function (a) {
      var li = el("li", "ach card glass spot");
      li.appendChild(el("span", "ach-date", a.date));
      var body = el("div");
      body.appendChild(el("h4", null, a.name));
      body.appendChild(el("p", null, a.desc));
      li.appendChild(body);
      list.appendChild(li);
    });
  }

  /* ---------- E-mail link (address assembled here; only stops naive HTML scrapers, see R-19) ---------- */
  function setupEmail() {
    var address = ["amantabagdat9", "gmail.com"].join("@");
    var link = $("#email-link");
    var text = $("#email-text");
    if (link) link.setAttribute("href", "mailto:" + address);
    if (text) text.textContent = address;
    return address;
  }
  var ownerEmail = setupEmail();

  /* ---------- Contact form validation (messages in the current language) ---------- */
  var form = $("#contact-form");
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var FIELDS = {
    "f-name": function (v) { return v.length >= 2 && v.length <= 60 ? null : "con.errName"; },
    "f-mail": function (v) { return EMAIL_RE.test(v) && v.length <= 120 ? null : "con.errMail"; },
    "f-msg": function (v) { return v.length >= 10 && v.length <= 1000 ? null : "con.errMsg"; }
  };
  var lastErrors = {};      // field id → dictionary key of the visible error
  var statusKey = null;     // dictionary key of the visible form status (R-10: re-translated on language change)

  function showError(input, key) {
    var err = document.getElementById(input.id + "-err");
    lastErrors[input.id] = key;
    if (key) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    if (err) err.textContent = key ? I18n.t(key) : "";
  }

  function checkField(input) {
    var key = FIELDS[input.id](input.value.trim());
    showError(input, key);
    return !key;
  }

  function setStatus(key) {
    statusKey = key;
    var status = $("#form-status");
    if (status) status.textContent = key ? I18n.t(key) : "";
  }

  if (form) {
    var msgField = $("#f-msg");
    var counter = $("#msg-count");
    msgField.addEventListener("input", function () { counter.textContent = String(msgField.value.length); });
    // R-10: once a field has shown an error, re-check it while the visitor types
    Object.keys(FIELDS).forEach(function (id) {
      var input = document.getElementById(id);
      input.addEventListener("input", function () { if (lastErrors[id]) checkField(input); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = Object.keys(FIELDS).map(function (id) { return checkField(document.getElementById(id)); })
        .every(Boolean);
      if (!ok) {
        setStatus("con.errSummary");               // one polite summary instead of three alerts (R-10)
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }
      var name = $("#f-name").value.trim(), mail = $("#f-mail").value.trim(), msg = $("#f-msg").value.trim();
      // R-12: RFC 6068 wants CRLF line breaks in the body
      var body = (msg + "\n\n— " + name + " <" + mail + ">").replace(/\r?\n/g, "\r\n");
      var href = "mailto:" + ownerEmail +
        "?subject=" + encodeURIComponent(I18n.t("con.subject")) +
        "&body=" + encodeURIComponent(body);
      if (href.length > MAILTO_MAX_LENGTH) { setStatus("con.tooLong"); return; }   // R-12
      setStatus("con.ok");
      window.location.href = href;
    });
    // form.reset() clears values, errors and status (used after sending and by the automated test)
    form.addEventListener("reset", function () {
      Object.keys(FIELDS).forEach(function (id) { showError(document.getElementById(id), null); });
      setStatus(null);
      setTimeout(function () { counter.textContent = "0"; }, 0);
    });
    form.hidden = false;   // R-11: the form is shown only when this handler exists (no native GET submit)
  }

  /* ---------- Re-render everything that depends on the language ---------- */
  I18n.onChange(function () {
    splitName();
    renderSubjects();
    renderAchievements();
    Object.keys(lastErrors).forEach(function (id) {
      var input = document.getElementById(id);
      if (input && lastErrors[id]) showError(input, lastErrors[id]);
    });
    if (statusKey) setStatus(statusKey);
    $$(".metric-num[data-to]").forEach(function (n) { n.textContent = formatMetric(n, 1); });
  });

  /* ---------- Scroll reveal ---------- */
  function setupReveal() {
    var items = $$(".reveal");
    function showAll() { items.forEach(function (i) { i.classList.add("is-visible"); }); }
    // R-01 (corrected): "reveal-ready" tells the CSS safety net that the reveal works (set only after setup succeeded)
    function ready() { document.documentElement.classList.add("reveal-ready"); }
    if (reduceMotion || !("IntersectionObserver" in window)) { showAll(); ready(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: REVEAL_THRESHOLD, rootMargin: REVEAL_ROOT_MARGIN });
    items.forEach(function (i) { io.observe(i); });
    ready();

    // Safety net: after a fast jump (anchor link, End key) reveal everything already above the fold bottom.
    var pending = false;
    function sweep() {
      pending = false;
      var limit = window.innerHeight, left = 0;
      items.forEach(function (i) {
        if (i.classList.contains("is-visible")) return;
        if (i.getBoundingClientRect().top < limit) { i.classList.add("is-visible"); io.unobserve(i); } else left++;
      });
      if (!left) window.removeEventListener("scroll", onScroll);   // R-22: stop listening when done
    }
    function onScroll() { if (!pending) { pending = true; setTimeout(sweep, SWEEP_DELAY_MS); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    sweep();
  }

  /* Re-apply #hash scroll once lists are rendered (their height is unknown before). */
  function scrollToHash() {
    if (!window.location.hash) return;
    var target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
  }

  /* ---------- Highlight nav link of the section in view ---------- */
  function setupActiveNav() {
    if (!("IntersectionObserver" in window)) return;
    var links = $$(".nav-list a");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        links.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + id;
          a.classList.toggle("is-current", on);
          if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (s) { io.observe(s); });
  }

  /* ---------- Count-up numbers in the project metrics ---------- */
  // R-15: numbers use the decimal separator of the current language (1.6 / 1,6)
  function formatMetric(node, progress) {
    var to = parseFloat(node.getAttribute("data-to"));
    var decimals = to % 1 === 0 ? 0 : 1;
    var value = (to * progress).toLocaleString(I18n.lang, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return value + (node.getAttribute("data-suffix") || "");
  }
  function setupCounters() {
    var nums = $$(".metric-num[data-to]");
    nums.forEach(function (n) { n.textContent = formatMetric(n, 1); });
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var node = en.target;
        var t0 = performance.now();
        (function tick(now) {
          var p = Math.min(1, (now - t0) / COUNTER_DURATION_MS);
          node.textContent = formatMetric(node, 1 - Math.pow(1 - p, 3));
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: COUNTER_THRESHOLD });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Pointer spotlight on cards + soft cursor glow ---------- */
  // R-22: one requestAnimationFrame per frame; read layout first, then write styles
  function setupPointer() {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    document.body.classList.add("has-pointer");
    var glow = $(".cursor-glow");
    var lastEvent = null, scheduled = false;
    function update() {
      scheduled = false;
      var e = lastEvent;
      var card = e.target.closest && e.target.closest(".spot");
      var r = card ? card.getBoundingClientRect() : null;      // read
      if (glow) { glow.style.setProperty("--gx", e.clientX + "px"); glow.style.setProperty("--gy", e.clientY + "px"); }
      if (card) {                                               // write
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      }
    }
    window.addEventListener("pointermove", function (e) {
      lastEvent = e;
      if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
    }, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupReveal();
    setupActiveNav();
    setupCounters();
    setupPointer();
    scrollToHash();
  });
})();
