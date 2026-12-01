/*
 * main.js — page behaviour:
 *   mobile menu (FR-11), active nav link, scroll reveal, hero letter animation,
 *   subjects and achievements lists from language files (FR-05, FR-06),
 *   pointer spotlight, counters, e-mail link (spam-safe), contact form validation (FR-09).
 */
(function () {
  "use strict";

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

  /* ---------- Mobile menu ---------- */
  var menuBtn = $(".menu-btn");
  var panel = $(".nav-panel");
  function setMenu(open) {
    if (!menuBtn || !panel) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    panel.classList.toggle("is-open", open);
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setMenu(false); } });
    $$(".nav-list a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("click", function (e) {
      if (panel.classList.contains("is-open") && !panel.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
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
        s.style.animationDelay = (reduceMotion ? 0 : 0.15 + i * 0.04) + "s";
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
    if (!grid) return;
    var items = I18n.t("sub.items");
    if (!Array.isArray(items)) return;
    grid.textContent = "";
    items.filter(function (s) { return activeFilter === "all" || s.cat === activeFilter; })
      .forEach(function (s, idx) {
        var li = el("li", "subject card glass spot" + (s.cat === "current" ? " is-current" : ""));
        li.style.animationDelay = (reduceMotion ? 0 : idx * 0.04) + "s";
        var code = el("p", "code");
        code.appendChild(el("span", null, s.code));
        code.appendChild(el("span", "badge", s.cat === "current" ? I18n.t("sub.current") : s.term));
        li.appendChild(code);
        li.appendChild(el("h3", null, s.name));
        li.appendChild(el("p", null, s.desc));
        grid.appendChild(li);
      });
  }
  $$(".chip[data-filter]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeFilter = chip.getAttribute("data-filter");
      $$(".chip[data-filter]").forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderSubjects();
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

  /* ---------- E-mail: assembled at runtime so the address is not plain text in HTML ---------- */
  function setupEmail() {
    var parts = ["amantabagdat9", "gmail.com"];
    var address = parts.join("@");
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
  var lastErrors = {};

  function showError(input, key) {
    var err = document.getElementById(input.id + "-err");
    lastErrors[input.id] = key;
    if (key) {
      input.setAttribute("aria-invalid", "true");
      if (err) err.textContent = I18n.t(key);
    } else {
      input.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
    }
  }

  function validate() {
    var name = $("#f-name"), mail = $("#f-mail"), msg = $("#f-msg");
    var n = name.value.trim(), m = mail.value.trim(), t = msg.value.trim();
    var ok = true;
    if (n.length < 2 || n.length > 60) { showError(name, "con.errName"); ok = false; } else showError(name, null);
    if (!EMAIL_RE.test(m) || m.length > 120) { showError(mail, "con.errMail"); ok = false; } else showError(mail, null);
    if (t.length < 10 || t.length > 1000) { showError(msg, "con.errMsg"); ok = false; } else showError(msg, null);
    return ok ? { name: n, email: m, message: t } : null;
  }

  if (form) {
    var msgField = $("#f-msg");
    var counter = $("#msg-count");
    msgField.addEventListener("input", function () { counter.textContent = String(msgField.value.length); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = $("#form-status");
      status.textContent = "";
      var data = validate();
      if (!data) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }
      var body = data.message + "\n\n— " + data.name + " <" + data.email + ">";
      var href = "mailto:" + ownerEmail +
        "?subject=" + encodeURIComponent(I18n.t("con.subject")) +
        "&body=" + encodeURIComponent(body);
      status.textContent = I18n.t("con.ok");
      window.location.href = href;
    });
  }

  /* ---------- Re-render everything that depends on the language ---------- */
  I18n.onChange(function () {
    splitName();
    renderSubjects();
    renderAchievements();
    // Re-translate visible form errors
    Object.keys(lastErrors).forEach(function (id) {
      var input = document.getElementById(id);
      if (input && lastErrors[id]) showError(input, lastErrors[id]);
    });
  });

  /* ---------- Scroll reveal ---------- */
  function setupReveal() {
    var items = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (i) { i.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (i) { io.observe(i); });

    // Safety net: after a fast jump (anchor link, End key) reveal everything already above the fold bottom.
    var pending = false;
    function sweep() {
      pending = false;
      var limit = window.innerHeight;
      items.forEach(function (i) {
        if (!i.classList.contains("is-visible") && i.getBoundingClientRect().top < limit) {
          i.classList.add("is-visible");
          io.unobserve(i);
        }
      });
    }
    window.addEventListener("scroll", function () {
      if (!pending) { pending = true; setTimeout(sweep, 150); }
    }, { passive: true });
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
  function setupCounters() {
    var nums = $$(".metric-num[data-to]");
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var node = en.target;
        var to = parseFloat(node.getAttribute("data-to"));
        var suffix = node.getAttribute("data-suffix") || "";
        var decimals = to % 1 === 0 ? 0 : 1;
        var t0 = performance.now();
        (function tick(now) {
          var p = Math.min(1, (now - t0) / 1400);
          var eased = 1 - Math.pow(1 - p, 3);
          node.textContent = (to * eased).toFixed(decimals) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Pointer spotlight on cards + soft cursor glow ---------- */
  function setupPointer() {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    document.body.classList.add("has-pointer");
    var glow = $(".cursor-glow");
    window.addEventListener("pointermove", function (e) {
      if (glow) { glow.style.setProperty("--gx", e.clientX + "px"); glow.style.setProperty("--gy", e.clientY + "px"); }
      var card = e.target.closest && e.target.closest(".spot");
      if (card) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      }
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
