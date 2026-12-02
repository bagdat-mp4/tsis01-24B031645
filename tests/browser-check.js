/*
 * In-browser functional tests (T6). Open the site (local or deployed), open DevTools → Console,
 * paste this whole file and press Enter. It prints a table and returns the results.
 * Run it at several widths (375, 768, 870, 910, 1024, 1280 px) — the mobile-menu checks run automatically
 * whenever the menu button is visible (review finding R-20). The tester's language and the form are restored at the end.
 * Covers AC-01…AC-08, AC-10 (Esc focus part) and extra checks. Reload persistence (AC-03), keyboard Tab order (AC-10),
 * reduced motion (AC-11) and 404 (AC-12) are tested separately — see docs/04_testing.md.
 */
(async function siteTests() {
  "use strict";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const D = window.I18N;
  const out = [];
  const add = (test, ac, ok, detail) => out.push({ test, ac, result: ok ? "PASS" : "FAIL", detail: detail || "" });
  const ALLOWED_SAME = ["con.email", "con.github", "con.linkedin", "con.mailPh"];
  const MENU_WAIT = 700;                                   // fade-in of the mobile menu in a slow tab
  const menuBtn = $('[data-testid="menu"]');
  const isNarrow = () => getComputedStyle(menuBtn).display !== "none";   // breakpoint read from CSS, not hard-coded
  const openMenu = async () => { if (isNarrow() && menuBtn.getAttribute("aria-expanded") !== "true") { menuBtn.click(); await sleep(MENU_WAIT); } };
  const closeMenu = async () => { if (menuBtn.getAttribute("aria-expanded") === "true") { menuBtn.click(); await sleep(300); } };
  let savedLang = null; try { savedLang = localStorage.getItem("ba-lang"); } catch (e) { /* ignore */ }
  const startLang = document.documentElement.lang;

  async function switchTo(lang) { await openMenu(); $(`[data-testid="lang-${lang}"]`).click(); await sleep(300); await closeMenu(); }

  // AC-01 / AC-02 / AC-03 / AC-07 / AC-08 for every language
  for (const lang of ["kk", "ru", "en"]) {
    await switchTo(lang);
    const d = D[lang];
    const wrong = $$("[data-i18n]").filter((el) => {
      const key = el.getAttribute("data-i18n");
      if (key === "intro.name") return el.getAttribute("aria-label") !== d[key]; // split into letters for animation
      return el.textContent.trim() !== String(d[key]).trim();
    }).map((el) => el.getAttribute("data-i18n"));
    add(`all data-i18n texts in ${lang}`, "AC-01", wrong.length === 0, wrong.join(","));
    if (lang !== "en") {
      const leftEnglish = $$("[data-i18n]").filter((el) => {
        const k = el.getAttribute("data-i18n");
        return !ALLOWED_SAME.includes(k) && k !== "intro.name" && el.textContent.trim() === String(D.en[k]).trim();
      }).map((el) => el.getAttribute("data-i18n"));
      add(`no English left in ${lang}`, "AC-01", leftEnglish.length === 0, leftEnglish.join(","));
    }
    add(`<html lang> = ${lang}`, "AC-02", document.documentElement.lang === lang, document.documentElement.lang);
    add(`<title> in ${lang}`, "AC-02", document.title === d["meta.title"], document.title);
    add(`meta description in ${lang}`, "AC-02", $('meta[name="description"]').content === d["meta.description"]);
    add(`active button marked (${lang})`, "NFR-03", $(`[data-testid="lang-${lang}"]`).getAttribute("aria-pressed") === "true");
    let stored = null; try { stored = localStorage.getItem("ba-lang"); } catch (e) { /* ignore */ }
    add(`choice saved in localStorage (${lang})`, "AC-03", stored === lang, String(stored));
    add(`URL has ?lang=${lang}`, "AC-03", new URLSearchParams(location.search).get("lang") === lang, location.search);

    $('.chip[data-filter="all"]').click(); await sleep(100);
    const cards = $$("#subject-grid .subject");
    const names = cards.map((c) => c.querySelector("h3").textContent);
    const expected = d["sub.items"].map((s) => s.name);
    add(`16 subjects with code, name, description in ${lang}`, "AC-07",
      cards.length === 16 && JSON.stringify(names) === JSON.stringify(expected) &&
      cards.every((c) => /^[A-Z]{3,4}\d{4,5}$/.test(c.querySelector(".code span").textContent) && c.querySelector("p:last-child").textContent.length > 20),
      `${cards.length} cards`);

    $("#f-name").value = ""; $("#f-mail").value = "not-an-email"; $("#f-msg").value = "";
    $('#contact-form button[type="submit"]').click(); await sleep(100);
    const mailErr = $("#f-mail-err");
    add(`invalid e-mail error in ${lang}, next to field`, "AC-08",
      mailErr.textContent === d["con.errMail"] && $("#f-mail").getAttribute("aria-invalid") === "true" && mailErr.closest(".field") === $("#f-mail").closest(".field"),
      mailErr.textContent);
    add(`empty name / message errors + summary in ${lang}`, "AC-08",
      $("#f-name-err").textContent === d["con.errName"] && $("#f-msg-err").textContent === d["con.errMsg"] && $("#form-status").textContent === d["con.errSummary"]);
  }

  // Error clears while typing once it was shown (R-10)
  const mail = $("#f-mail");
  mail.value = "name@example.com"; mail.dispatchEvent(new Event("input", { bubbles: true })); await sleep(50);
  add("fixed field clears its error while typing", "AC-08", !mail.hasAttribute("aria-invalid") && $("#f-mail-err").textContent === "");

  // Subjects filter + announcement (R-07)
  $('.chip[data-filter="current"]').click(); await sleep(100);
  add("filter 'Now studying' shows 4 current subjects and announces the count", "FR-05",
    $$("#subject-grid .subject").length === 4 && $('.chip[data-filter="current"]').getAttribute("aria-pressed") === "true" && /4/.test($("#sub-status").textContent) && /16/.test($("#sub-status").textContent),
    $("#sub-status").textContent);
  $('.chip[data-filter="all"]').click(); await sleep(100);

  // AC-04 navigation to education (wait for any running smooth scroll first, then test the link target)
  document.documentElement.style.scrollBehavior = "auto";
  for (let i = 0, last = -1, stable = 0; i < 50 && stable < 3; i++) { await sleep(200); stable = Math.abs(window.scrollY - last) < 1 ? stable + 1 : 0; last = window.scrollY; }
  await openMenu();
  $('.nav-list a[href="#education"]').click();
  const edu = $('[data-section="education"]');
  let top = NaN;
  for (let i = 0; i < 40; i++) { await sleep(200); top = edu.getBoundingClientRect().top; if (top >= 0 && top < 140) break; }
  document.documentElement.style.scrollBehavior = "";
  add("nav 'Education' scrolls to the section", "AC-04", top >= 0 && top < 140, `section top = ${Math.round(top)} px`);
  add("education shows KBTU, Information Systems, School No. 15", "AC-04", /KBTU/.test(edu.textContent) && /Information Systems/.test(edu.textContent) && /School No\. 15/.test(edu.textContent));

  // AC-05 achievements
  const act = $('[data-section="activities"]');
  const ach = $$("#ach-list .ach");
  add("4 achievements, Decentrathon first, with dates", "AC-05", ach.length === 4 && /Decentrathon 6\.0/.test(ach[0].textContent) && ach.every((a) => a.querySelector(".ach-date").textContent.length > 3));
  // AC-05: no certificate images or IDs; the only pictures in this section are my hobby photos
  add("no certificate images / IDs in activities (only hobby photos)", "AC-05",
    $("#ach-list").querySelectorAll("img").length === 0 && [...act.querySelectorAll("img")].every((i) => i.closest(".hobby-gallery")) && !/9D5CD791FF0F|584a8e75/i.test(act.textContent));

  // AC-06 layout at this width
  const vw = window.innerWidth;
  add(`no horizontal scroll at ${vw}px`, "AC-06", document.documentElement.scrollWidth <= vw, `scrollWidth ${document.documentElement.scrollWidth}`);
  // R-02: header items fit (logo not squeezed, language buttons inside the viewport, no wrapped nav links) in every language
  for (const lang of ["kk", "ru", "en"]) {
    await switchTo(lang);
    await openMenu();
    const logoW = $(".logo").getBoundingClientRect().width;
    const enRight = $('[data-testid="lang-en"]').getBoundingClientRect().right;
    const wrapped = isNarrow() ? [] : $$(".nav-list a").filter((a) => a.getBoundingClientRect().height > 50).map((a) => a.textContent);
    add(`header fits at ${vw}px in ${lang}`, "AC-06", logoW >= 44 && enRight <= vw && wrapped.length === 0, `logo ${Math.round(logoW)}px, EN right ${Math.round(enRight)}px, wrapped: ${wrapped.join("|")}`);
    await closeMenu();
  }
  if (isNarrow()) {
    await openMenu();
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el.closest(".nav-panel")).visibility === "visible"; };
    const links = $$(".nav-list a");
    add(`menu opens: all ${links.length} links + KK/RU/EN visible`, "AC-06", links.filter(visible).length === links.length && ["kk", "ru", "en"].every((l) => visible($(`[data-testid="lang-${l}"]`))));
    add("menu button has aria-expanded=true", "AC-06", menuBtn.getAttribute("aria-expanded") === "true");
    // R-06: Esc with focus inside the menu closes it and returns focus to the menu button
    links[2].focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await sleep(300);
    add("Esc closes the menu and returns focus to the menu button", "AC-10", menuBtn.getAttribute("aria-expanded") === "false" && document.activeElement === menuBtn, document.activeElement.tagName);
  }

  // Extra checks
  add("all 8 data-section blocks present", "", ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"].every((s) => $(`[data-section="${s}"]`)));
  add("privacy section reachable from the footer", "FR-11", !!$('.site-footer a[href="#privacy"]'));
  add("every <img> has alt", "NFR-02", $$("img").every((i) => i.alt && i.alt.trim()));
  const targets = $$(".lang-btn, .chip, .btn, .menu-btn, .contact-card, .logo, .site-footer a, .link-arrow" + (isNarrow() ? "" : ", .nav-list a"))
    .filter((e) => e.getBoundingClientRect().height > 0);
  const small = targets.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.className || e.textContent.trim());
  add("all buttons/links ≥ 44 px high (touch targets)", "NFR-02", small.length === 0, small.join(","));
  add("no insecure http:// resources loaded", "NFR-05", performance.getEntriesByType("resource").every((r) => !r.name.startsWith("http://") || location.protocol === "http:" && r.name.startsWith(location.origin)));
  add("e-mail link assembled (mailto:)", "FR-09", /^mailto:[^@]+@[^@]+\.\w+$/.test($("#email-link").getAttribute("href")));
  add("contact form visible only with JS (not hidden now)", "FR-09", !$("#contact-form").hidden);

  // Restore the tester's state (R-20)
  $("#contact-form").reset();
  await sleep(50);
  await switchTo(["kk", "ru", "en"].includes(savedLang) ? savedLang : startLang);
  add("form.reset() clears errors and status", "AC-08", !$$("#contact-form [aria-invalid]").length && !$("#form-status").textContent && !$("#f-mail-err").textContent);
  try { if (savedLang === null) localStorage.removeItem("ba-lang"); } catch (e) { /* ignore */ }

  console.table(out);
  const failed = out.filter((r) => r.result === "FAIL").length;
  console.log(`${out.length - failed}/${out.length} passed`);
  return { width: vw, passed: out.length - failed, total: out.length, failed: out.filter((r) => r.result === "FAIL"), results: out };
})();
