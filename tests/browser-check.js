/*
 * In-browser functional tests (T6). Open the site (local or deployed), open DevTools → Console,
 * paste this whole file and press Enter. It prints a table and returns the results.
 * Covers AC-01, AC-02, AC-03 (storage part), AC-04, AC-05, AC-06 (when the window is ≤ 860 px wide),
 * AC-07, AC-08 and extra checks. Reload persistence (AC-03), keyboard (AC-10), reduced motion (AC-11)
 * and 404 (AC-12) are tested separately — see docs/04_testing.md.
 */
(async function siteTests() {
  "use strict";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const D = window.I18N;
  const out = [];
  const add = (test, ac, ok, detail) => out.push({ test, ac, result: ok ? "PASS" : "FAIL", detail: detail || "" });
  const ALLOWED_SAME = ["con.email", "con.github", "con.mailPh"];

  async function switchTo(lang) {
    $(`[data-testid="lang-${lang}"]`).click();
    await sleep(300);
  }

  // AC-01 / AC-02 / AC-03 / AC-07 for every language
  for (const lang of ["kk", "ru", "en"]) {
    // On a phone the buttons live in the menu: open it first (data-testid="menu")
    const menu = $('[data-testid="menu"]');
    const btn = $(`[data-testid="lang-${lang}"]`);
    if (btn.getBoundingClientRect().width === 0 && menu) { menu.click(); await sleep(700); }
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
        return !ALLOWED_SAME.includes(k) && el.textContent.trim() === String(D.en[k]).trim() && k !== "intro.name";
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

    // AC-07 subjects
    $('.chip[data-filter="all"]').click(); await sleep(100);
    const cards = $$("#subject-grid .subject");
    const names = cards.map((c) => c.querySelector("h3").textContent);
    const expected = d["sub.items"].map((s) => s.name);
    add(`16 subjects with code, name, description in ${lang}`, "AC-07",
      cards.length === 16 && JSON.stringify(names) === JSON.stringify(expected) &&
      cards.every((c) => /^[A-Z]{3,4}\d{4,5}$/.test(c.querySelector(".code span").textContent) && c.querySelector("p:last-child").textContent.length > 20),
      `${cards.length} cards`);

    // AC-08 validation message in this language
    $("#f-name").value = ""; $("#f-mail").value = "not-an-email"; $("#f-msg").value = "";
    $('#contact-form button[type="submit"]').click(); await sleep(100);
    const mailErr = $("#f-mail-err");
    add(`invalid e-mail error in ${lang}, next to field`, "AC-08",
      mailErr.textContent === d["con.errMail"] && $("#f-mail").getAttribute("aria-invalid") === "true" && mailErr.closest(".field") === $("#f-mail").closest(".field"),
      mailErr.textContent);
    add(`empty name / message errors in ${lang}`, "AC-08", $("#f-name-err").textContent === d["con.errName"] && $("#f-msg-err").textContent === d["con.errMsg"]);
  }

  // Subjects filter
  $('.chip[data-filter="current"]').click(); await sleep(100);
  add("filter 'Now studying' shows 4 current subjects", "FR-05", $$("#subject-grid .subject").length === 4 && $('.chip[data-filter="current"]').getAttribute("aria-pressed") === "true");
  $('.chip[data-filter="all"]').click(); await sleep(100);

  // AC-04 navigation to education
  // Earlier steps (focus on an invalid field) start a smooth scroll; let it finish so it cannot override the link jump
  document.documentElement.style.scrollBehavior = "auto";
  for (let i = 0, last = -1, stable = 0; i < 50 && stable < 3; i++) {
    await sleep(200);
    stable = Math.abs(window.scrollY - last) < 1 ? stable + 1 : 0;
    last = window.scrollY;
  }
  const eduLink = $('.nav-list a[href="#education"]');
  const menuBtn = $('[data-testid="menu"]');
  if (eduLink.getBoundingClientRect().width === 0 && menuBtn) { menuBtn.click(); await sleep(700); }
  // Test the link target, not the smooth-scroll animation (its speed depends on the browser / tab state)
  document.documentElement.style.scrollBehavior = "auto";
  eduLink.click();
  const edu = $('[data-section="education"]');
  // Smooth scrolling can take several seconds in an embedded / background tab: wait up to 8 s for the section to arrive
  let top = NaN;
  for (let i = 0; i < 40; i++) {
    await sleep(200);
    top = edu.getBoundingClientRect().top;
    if (top >= 0 && top < 140) break;
  }
  document.documentElement.style.scrollBehavior = "";
  add("nav 'Education' scrolls to the section", "AC-04", top >= 0 && top < 140, `section top = ${Math.round(top)} px`);
  add("education shows KBTU, Information Systems, School No. 15", "AC-04", /KBTU/.test(edu.textContent) && /Information Systems/.test(edu.textContent) && /School No\. 15/.test(edu.textContent));

  // AC-05 achievements
  const act = $('[data-section="activities"]');
  const ach = $$("#ach-list .ach");
  add("4 achievements, Decentrathon first, with dates", "AC-05", ach.length === 4 && /Decentrathon 6\.0/.test(ach[0].textContent) && ach.every((a) => a.querySelector(".ach-date").textContent.length > 3));
  add("no images / certificate IDs in activities", "AC-05", act.querySelectorAll("img").length === 0 && !/9D5CD791FF0F|584a8e75/i.test(act.textContent));

  // AC-06 small screen (only meaningful when the window is narrow)
  const narrow = window.innerWidth <= 860;
  add(`no horizontal scroll at ${window.innerWidth}px`, "AC-06", document.documentElement.scrollWidth <= window.innerWidth, `scrollWidth ${document.documentElement.scrollWidth}`);
  if (narrow) {
    if (menuBtn.getAttribute("aria-expanded") !== "true") { menuBtn.click(); await sleep(700); }
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el.closest(".nav-panel")).visibility === "visible"; };
    add("menu opens: 7 links + KK/RU/EN visible", "AC-06", $$(".nav-list a").filter(visible).length === 7 && ["kk", "ru", "en"].every((l) => visible($(`[data-testid="lang-${l}"]`))));
    add("menu button has aria-expanded=true", "AC-06", menuBtn.getAttribute("aria-expanded") === "true");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); await sleep(300);
    add("Esc closes the menu", "AC-06", menuBtn.getAttribute("aria-expanded") === "false");
  }

  // Extra checks
  add("all 8 data-section blocks present", "", ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"].every((s) => $(`[data-section="${s}"]`)));
  add("every <img> has alt", "NFR-02", $$("img").every((i) => i.alt && i.alt.trim()));
  add("all buttons/links ≥ 44 px high (touch targets)", "NFR-02",
    $$(".lang-btn, .chip, .btn, .menu-btn, .contact-card").filter((e) => e.getBoundingClientRect().height > 0).every((e) => e.getBoundingClientRect().height >= 43.5));
  add("no insecure http:// resources loaded", "NFR-05", performance.getEntriesByType("resource").every((r) => !r.name.startsWith("http://") || location.protocol === "http:" && r.name.startsWith(location.origin)));
  add("e-mail link assembled (mailto:)", "FR-09", /^mailto:[^@]+@[^@]+\.\w+$/.test($("#email-link").getAttribute("href")));

  console.table(out);
  const failed = out.filter((r) => r.result === "FAIL").length;
  console.log(`${out.length - failed}/${out.length} passed`);
  return { width: window.innerWidth, passed: out.length - failed, total: out.length, failed: out.filter((r) => r.result === "FAIL"), results: out };
})();
