---
id: 6
date: 2026-12-02
tool: Claude Code (Claude desktop app) — separate review subagent (general-purpose agent, read-only instruction)
model: Claude Opus 5.5 (claude-opus-5-5)
stage: review
---
## Prompt summary

I asked for an agentic review (T7). The main agent wrote a context-engineered review prompt (requirements, repository map, constraints, review areas, output format) and gave it to a separate reviewer agent that saw only the repository, not our conversation.

My message that started this step: `Агентное ревью (T7)`.

## Exact prompt

The exact prompt sent to the reviewer agent (also saved as docs/evidence/review/review-prompt.md):

```markdown
You are an independent senior reviewer. Review the code of a student's personal website against its requirements, security, accessibility and maintainability. Do NOT edit any file — this is a read-only review. Report findings only.

## Context (read these first)

Repository root: /Users/mac/Desktop/SOFT-PROJECK/tsis01-24B031645

- AGENTS.md — scope, conventions, "never" rules
- docs/requirements.csv — FR-01…FR-12, NFR-01…NFR-08, US-01…US-09, AC-01…AC-12 (authoritative requirements)
- docs/03_design.md — architecture and design decisions D-01…D-04
- docs/02_content_privacy.md — what personal data may / may not be published

Repository map (website = contents of src/, uploaded as-is to InfinityFree htdocs, served at https://bagdat.freedev.app):

```
src/index.html        one page, 8 sections with data-section, CSP meta tag
src/404.html          error page (absolute paths)
src/.htaccess         Apache: HTTPS redirect, ErrorDocument 404, security headers
src/css/style.css     tokens, layout, components, motion, responsive
src/js/i18n.js        language engine (kk/ru/en), localStorage, ?lang=, html lang/title/meta
src/js/main.js        mobile menu, scroll reveal, subjects/achievements rendering, contact form validation (mailto), counters, pointer spotlight
src/js/background.js  WebGL animated gradient with CSS fallback
src/js/lang/{kk,ru,en}.js  all texts
tests/static-check.mjs, tests/browser-check.js  automated checks
```

## Constraints (do not suggest things that break them)

- Static hosting, no build step, no frameworks, no npm packages, vanilla JS only.
- Content-Security-Policy: no inline scripts, no inline style attributes, script-src 'self'.
- Three languages must stay complete; required markers `data-testid="lang-kk|lang-ru|lang-en"`, `data-testid="menu"`, `data-section=…` must stay.
- Public repository: no secrets; no phone/address/grades/documents.
- Free hosting (InfinityFree): Apache .htaccess is supported; there is a JavaScript anti-bot check in front of the site.

## What to review

1. **Requirements:** does the code really satisfy each FR/NFR/AC? Anything missing or only partly done?
2. **Security:** CSP, headers, input handling in the contact form, mailto construction, DOM injection (innerHTML), external links, data exposure, anything in .htaccess.
3. **Accessibility:** WCAG 2.1 AA — semantics, landmarks, headings order, labels, focus management (mobile menu, form errors), ARIA usage, live regions, reduced motion, contrast, language attributes, keyboard traps.
4. **Maintainability:** duplication, dead code, naming, comments, magic numbers, coupling between files, test scripts quality.
5. **Performance / robustness:** animation cost, event listeners, error handling, behaviour without JS / WebGL / localStorage.

## Output format

Return a numbered list of findings. For each finding give:

- ID (R-01, R-02, …)
- Category: requirements | security | accessibility | maintainability | performance
- Severity: high | medium | low
- Location: file:line (exact)
- Finding: what is wrong, with a short quote of the code as evidence
- Suggested fix: concrete change

Give at least 8 findings if they exist, ordered by severity. Do not invent problems: if something is already correct, you may list it under a short "Checked and OK" section at the end. Be precise; the student will verify every finding by hand.
```

(One extra sentence was appended when the agent was started: "Your final message must be the complete review itself (it will be saved verbatim as evidence), not a summary of it.")

## Complete response

The reviewer's complete answer, verbatim (also saved as docs/evidence/review/review-response.md):

> # Code review: tsis01-24B031645 (src/ personal website)
> 
> Reviewer: independent senior review. I edited nothing in the repository. I read every file in `src/`, both test scripts and the docs named in the brief. To confirm findings R-02 and R-06, I served `src/` from a temporary local `python3 -m http.server` and measured it in Chromium. `git status` afterwards shows no changes from me.
> 
> Contrast numbers marked "est." are my calculations: the card colour is white at 0.07/0.045/0.02 alpha over `rgba(20,20,34,.55)` over the shader colour, with the `saturate()` part of `backdrop-filter` ignored. Please re-measure them with pixel samples from the live page.
> 
> ---
> 
> ## Findings (ordered by severity)
> 
> ### R-01
> - **Category:** requirements / robustness
> - **Severity:** high
> - **Location:** src/css/style.css:283, src/css/style.css:285, src/index.html:2; also src/index.html:153, :166, :240-242; docs/03_design.md:59; docs/04_testing.md:82
> - **Finding:** Content is hidden unless main.js runs to completion. `.reveal { opacity: 0; transform: translateY(28px); … }` hides almost all content: the kicker, role, intro, CTA buttons, stats, every section head, every card, the contact form and the privacy card. The intended escape hatch, `.no-js .reveal { opacity: 1; transform: none; }`, never applies, because no element ever gets the `no-js` class (`<html lang="en">` has no class; a grep finds `no-js` only in style.css).
>   - Without JS, or if main.js throws or is served stale before `setupReveal()`, the page is almost blank.
>   - Focusable elements (CTA links, contact cards, form fields) stay in the tab order while invisible, which also fails focus visibility (2.4.7).
>   - The subject list (`<ul … id="subject-grid" …></ul>`), the achievements list (`<ul class="ach-list" id="ach-list"></ul>`) and the e-mail address (`<span class="contact-value" id="email-text">—</span>`) exist only after JS runs, so FR-05, FR-06 and the FR-09 e-mail are missing without it.
>   - At ≤ 860 px the menu button does nothing without JS, so there is no navigation.
>   - The docs say the opposite: "the page is readable even without JavaScript" (03_design.md:59) and "no JavaScript → page readable in English" (04_testing.md:82). That is a false claim in submitted test evidence.
>   - InfinityFree's anti-bot page already requires JS, so the realistic trigger is a script error or a blocked script, not a visitor with JS disabled.
> - **Suggested fix:**
>   - Make the hiding opt-in. Add `src/js/boot.js`, loaded without `defer` in `<head>` (allowed by CSP `script-src 'self'`), containing `document.documentElement.classList.add("js");`.
>   - Change the CSS to `.js .reveal { opacity:0; … }` and delete the `.no-js` rule.
>   - Optionally add a pure-CSS safety net so content appears even if main.js crashes: `.js .reveal { animation: reveal-fallback 0s 2.5s forwards; } @keyframes reveal-fallback { to { opacity:1; transform:none; } }`.
>   - Scope the mobile panel hiding to `.js .nav-panel`.
>   - Either put the English subject and achievement lists in the HTML, or correct 03_design.md:59 and 04_testing.md:82 to say these lists need JS.
> 
> ### R-02
> - **Category:** requirements (NFR-01) / accessibility
> - **Severity:** medium
> - **Location:** src/css/style.css:312 (`@media (max-width: 860px)`), :104 (`.logo { display: inline-flex; … }`), :45 (`img, svg, canvas { display: block; max-width: 100%; }`), :109-112 (`.nav-list a`)
> - **Finding:** The desktop header does not fit between 861 px and about 945 px in RU and KK. Measured in Chromium with fonts loaded:
>   - At 870 px in RU, `.logo` collapses to **0 px** wide: it is a shrinkable flex item and its SVG has `max-width:100%`, so its min-content width is 0. The `[data-testid="lang-en"]` button's right edge is at **880 px** in an 870 px viewport, so it is clipped.
>   - At 910 px in RU the logo is still 0 px.
>   - At 935 px in RU the logo is squeezed to 23 px.
>   - At 910 px in KK, the "Басты бет" link wraps to two lines (67 px tall) inside a 60 px header.
>   - EN is fine at every width tested. At 960 px all three languages are fine.
>   - `body { overflow-x: hidden }` hides the overflow, so `scrollWidth` reports no problem. The tests run only at 375 and 1280 px, so they cannot catch this.
>   - A required control (`lang-en`) being clipped also breaks AC-06/NFR-01 at widths between 375 and 1440 px.
> - **Suggested fix:**
>   - Add `.logo, .lang-switch, .menu-btn { flex: none; }` and `.nav-list a { white-space: nowrap; }`.
>   - Raise the collapse breakpoint to about 1000 px. Update style.css:312, the `innerWidth <= 860` check in tests/browser-check.js:113 and docs/03_design.md:52 to match.
>   - Add browser-check runs at 870, 910 and 1024 px in kk and ru.
> 
> ### R-03
> - **Category:** requirements (FR-11)
> - **Severity:** medium
> - **Location:** src/index.html:48-56; section at src/index.html:278
> - **Finding:** FR-11 says "Sticky navigation links to **every** section". The nav has 7 links (intro … contact) and none to `#privacy` (`data-section="privacy"`). The footer only has "Back to top". The test hard-codes the gap: browser-check.js:118 expects `=== 7` links.
> - **Suggested fix:** Add `<li><a href="#privacy" data-i18n="nav.privacy">Privacy</a></li>` and a `nav.privacy` key in kk.js, ru.js and en.js. Update browser-check.js:118 to 8 and the AC-06 wording. Do R-02 first: an 8th link makes the header overflow worse. If the nav really cannot hold 8 links, put Privacy in the footer and formally amend FR-11.
> 
> ### R-04
> - **Category:** requirements (FR-10, NFR-04) / security-privacy
> - **Severity:** medium
> - **Location:** src/js/lang/en.js:132 (and ru.js/kk.js:132), src/index.html:15-17, src/404.html:13-15
> - **Finding:** The privacy text says "The site does not use cookies, analytics or trackers … does not send anything". Two things make this inaccurate:
>   - Every page load requests `https://fonts.googleapis.com/css2?…` and `fonts.gstatic.com`, which sends the visitor's IP address and user-agent to Google, a third party.
>   - InfinityFree's JavaScript anti-bot check, mentioned in docs/evidence/deploy/live-browser-check.txt, works by setting a cookie in the visitor's browser. On InfinityFree it is named `__test`; check DevTools → Application → Cookies on https://bagdat.freedev.app. The host also keeps access logs.
>   - The statement the site makes about data collection is therefore not true as written.
> - **Suggested fix:** Either self-host the three OFL fonts (woff2 in `src/fonts/`, `@font-face` in style.css, CSP `style-src 'self'; font-src 'self'`, remove the preconnects, update LICENSES.md), or disclose Google Fonts. In all three languages, add one sentence that the hosting provider sets a technical anti-bot cookie and keeps standard server logs.
> 
> ### R-05
> - **Category:** accessibility (WCAG 1.4.3, NFR-02)
> - **Severity:** medium
> - **Location:** src/css/style.css:237 (`.tag { color: var(--violet); font-size: 0.8rem; … }`), :216-218 (`.subject .code { … font-size: 0.8rem … }`, `.subject.is-current .badge { color: var(--violet); … }`), evidence docs/evidence/tests/contrast.txt ("4.55:1 violet tag on card (#8b6cff on #1c1c2a)")
> - **Finding:** Small violet text (12.8 px, not "large text") only passed with 0.05 to spare, and that test used a flat `#1c1c2a`. The real card is translucent (`--glass: rgba(20,20,34,0.55)` plus a white 0.07→0.02 gradient) over a shader that mixes in `violet * 0.55` (background.js:36). The `.tag` sits in the top-left corner, which is the brightest part of the gradient. Estimated contrast of `#8b6cff`:
>   - **4.42:1** on the darkest possible backdrop (#07070d)
>   - **4.21:1** over a typical shader area
>   - **≈3.6:1** over violet-heavy areas
>   - All three are below 4.5:1. The muted text stays at 5.8:1 or higher, so it is fine.
> - **Suggested fix:** Add a text-only token, for example `--violet-text: #a993ff` (est. ≥ 5.2:1 on all the backgrounds above), and use it in `.tag` and `.subject.is-current .badge`. Re-measure on screenshots of the live page, not on `#1c1c2a`, and update contrast.txt.
> 
> ### R-06
> - **Category:** accessibility (WCAG 2.4.3 / 2.4.7)
> - **Severity:** medium
> - **Location:** src/js/main.js:33; src/css/style.css:318
> - **Finding:** `document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setMenu(false); } });` closes the panel (`visibility: hidden`) without moving focus.
>   - Verified at 375 px: focus on the "Subjects" link → Esc → `document.activeElement` becomes `BODY`, so the keyboard user loses their place.
>   - Tabbing past the last language button leaves the overlay open on top of the page content.
>   - browser-check.js:120 dispatches Esc while focus is outside the panel, so it cannot catch this.
> - **Suggested fix:**
> ```js
> document.addEventListener("keydown", function (e) {
>   if (e.key !== "Escape" || menuBtn.getAttribute("aria-expanded") !== "true") return;
>   var inside = panel.contains(document.activeElement);
>   setMenu(false);
>   if (inside) menuBtn.focus();
> });
> panel.addEventListener("focusout", function (e) {
>   if (e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== menuBtn) setMenu(false);
> });
> ```
> 
> ### R-07
> - **Category:** accessibility
> - **Severity:** medium
> - **Location:** src/index.html:153; src/js/main.js:64-82, :176-178
> - **Finding:** `<ul class="subject-grid" id="subject-grid" aria-live="polite">` is emptied and refilled on every filter click, every language switch and the initial render. A polite live region over 16 cards (code, term, name, description each) makes a screen reader read the whole grid out each time. The useful information, how many subjects are now shown, is never announced.
> - **Suggested fix:** Remove `aria-live` from the grid. Add `<p id="sub-status" class="visually-hidden" role="status"></p>` (and a `.visually-hidden` utility class). Update it only in the chip click handler with a translated string such as "Showing 4 of 16 subjects" (new key in all three dictionaries).
> 
> ### R-08
> - **Category:** performance (NFR-06)
> - **Severity:** medium
> - **Location:** src/js/background.js:96-99, :28; src/css/style.css:90-96 (.glass `backdrop-filter: blur(18px) saturate(140%)`), :154 (`.avatar … animation: morph 12s …, float 6s …`)
> - **Finding:** The shader redraws at full display rate forever (`raf = running ? requestAnimationFrame(loop) : 0`), even though it moves very slowly (`uTime * 0.045`).
>   - Because the canvas changes every frame, the browser must re-blur and re-saturate the backdrop of **every visible `.glass` element** every frame: the header, cards and subject tiles.
>   - `.avatar` is a glass element and also animates `border-radius` (`morph`), which forces a repaint every frame.
>   - This is the main cost on mid-range phones (battery, heat, jank).
>   - NFR-06 (Lighthouse ≥ 80) has not been measured (see R-09).
> - **Suggested fix:**
>   - Cap the shader at about 24–30 fps: in `loop`, return early when `now - last < 33`.
>   - Under `@media (max-width: 860px), (pointer: coarse)`, replace `backdrop-filter` with a more opaque `background: rgba(20,20,34,.85)`.
>   - Animate `.avatar` with `transform` only (drop `morph`, or move it to a non-blurred child).
>   - Then run Lighthouse and the Performance panel on the deployed site.
> 
> ### R-09
> - **Category:** requirements (verification)
> - **Severity:** medium
> - **Location:** docs/04_testing.md:18, :20, :34, :45, :66; docs/06_deployment.md:57
> - **Finding:** Several items count as delivered but have not been verified:
>   - AC-09 (mail app opens pre-filled) and AC-11 (reduced motion) are "not run yet".
>   - NFR-06 (Lighthouse mobile ≥ 80) is "not run yet".
>   - The required test by another person is "not done yet".
>   - Defect D-04 (`/#subjects` deep link) is "not re-tested separately yet".
>   - On reading the code, AC-09 and AC-11 look correctly implemented (`mailto:` built at main.js:166-171; reduced-motion handling at style.css:296-302 and background.js:91/102). They are still unverified.
> - **Suggested fix:** Run M-01…M-07 with another person on a real phone: Safari plus Chrome or Firefox, and a Windows/Outlook mail client for M-01 (see R-12). Run Lighthouse on the live URL and re-test D-04. Record the results in tests.csv with evidence files.
> 
> ### R-10
> - **Category:** accessibility
> - **Severity:** low
> - **Location:** src/index.html:258, :263, :269 (`role="alert"`), src/js/main.js:162-163, :170, :180-184; src/css/style.css:269
> - **Finding:**
>   - Each field error is its own `role="alert"`. On submit, up to three assertive alerts fire while focus also jumps to the first invalid field, which already reads the error through `aria-describedby`, so errors are read twice and compete with each other.
>   - On every language switch, `showError` rewrites the error text, so all visible errors are announced again.
>   - `.field-error:empty { display: none; }` takes the live region out of the accessibility tree while it is empty, which makes announcements less reliable in some browser and screen-reader combinations.
>   - `#form-status` (`I18n.t("con.ok")`) is not re-translated on a language switch, unlike the errors.
>   - Errors stay visible until the next submit, even after the visitor fixes the field.
> - **Suggested fix:**
>   - Remove `role="alert"` from the three `.field-error` elements; `aria-invalid`, `aria-describedby` and the focus move are enough.
>   - Put a one-line summary in the existing `#form-status` (`role="status"`).
>   - Keep the error elements rendered: replace `display:none` with an empty paragraph of 0 height.
>   - Store the status key and re-translate it in `onChange`.
>   - Re-validate a field on `input` once it has shown an error.
> 
> ### R-11
> - **Category:** security / privacy
> - **Severity:** low
> - **Location:** src/index.html:253; CSP src/index.html:6 (`form-action 'self'`)
> - **Finding:** `<form class="contact-form card glass reveal" id="contact-form" novalidate>` has no `method` or `action`. If main.js has not attached its submit handler (R-01 scenarios), pressing Enter performs a native GET to the same URL: `?name=…&email=…&message=…`. The visitor's name, e-mail and message then end up in the address bar, browser history and the host's access logs. That contradicts "does not send anything to my server".
> - **Suggested fix:** Ship the form with the `hidden` attribute and set `form.hidden = false` in main.js right after the submit listener is attached. Optionally add `method="post"` as a second barrier.
> 
> ### R-12
> - **Category:** robustness / requirements (AC-09)
> - **Severity:** low
> - **Location:** src/js/main.js:166-169
> - **Finding:** `var body = data.message + "\n\n— " + …` is encoded with `encodeURIComponent`. That is safe: no header injection is possible, since all user values are encoded and placed in `body` only. Two caveats remain:
>   - RFC 6068 requires line breaks in `body` to be `%0D%0A`, but this code produces `%0A`.
>   - A 1000-character Cyrillic message becomes about 6,000 URL characters (each letter is 6 characters like `%D0%B0`). Some desktop mail handlers, notably Windows/Outlook, are known to truncate or reject `mailto:` URLs longer than about 2,000 characters.
> - **Suggested fix:** Use `.replace(/\n/g, "\r\n")` before encoding. If `href.length > 1800`, show a translated message asking the visitor to shorten the text or write directly. Alternatively lower `maxlength` for kk/ru. Include a long Cyrillic message in M-01.
> 
> ### R-13
> - **Category:** requirements (content correctness)
> - **Severity:** low
> - **Location:** src/js/lang/en.js:127, ru.js:127, kk.js:127; layout src/css/style.css:308
> - **Finding:** The success text says "write to me directly at the address **on the left**" (ru "слева", kk "сол жақтағы"). At ≤ 960 px, `.contact-layout { grid-template-columns: 1fr; }` puts the address **above** the form, so the text is wrong on phones and tablets.
> - **Suggested fix:** Use position-neutral wording, for example "…at the e-mail address shown in this section", in all three files.
> 
> ### R-14
> - **Category:** accessibility (project rule "touch targets ≥ 44 px", AGENTS.md)
> - **Severity:** low
> - **Location:** src/index.html:35-40 and src/css/style.css:104 (logo); src/index.html:289 (footer link); src/css/style.css:109-111 (`.nav-list a`); tests/browser-check.js:127-128
> - **Finding:** Three targets are under the project's 44 px rule:
>   - The logo link is 36×36 px (its SVG is `width="36" height="36"`).
>   - The footer "Back to top" link is about 23 px tall.
>   - Desktop nav links measure 43.5 px tall.
>   - The touch-target test only checks `.lang-btn, .chip, .btn, .menu-btn, .contact-card`.
>   - WCAG 2.1 AA itself does not require 44 px (2.5.5 is AAA), but the project's own rule does.
> - **Suggested fix:** Add `.logo { flex:none; min-width:44px; min-height:44px; align-items:center; justify-content:center; }`, `.site-footer a { display:inline-flex; align-items:center; min-height:44px; }` and `.nav-list a { padding-block: 11px; }`. Add `.logo, .site-footer a, .nav-list a, .link-arrow` to the selector in browser-check.js:128.
> 
> ### R-15
> - **Category:** accessibility / maintainability (i18n)
> - **Severity:** low
> - **Location:** src/index.html:199-201; src/js/lang/en.js:93-94, ru.js:93-94; src/js/main.js:255-260
> - **Finding:**
>   - Each metric repeats its number: `<strong class="metric-num" …>1.6×</strong><span data-i18n="prj.kitai.r1">1.6× faster training</span>`. The number shows twice on screen, and a screen reader reads "1.6× 1.6× faster training". During the count-up it can also read intermediate values like "0.4×".
>   - In RU and KK the label uses a decimal comma ("в 1,6× быстрее") while the big number uses `toFixed` with a decimal point ("1.6×").
> - **Suggested fix:** Remove the number from `r1`/`r2`/`r3` in all three dictionaries, or mark the big number `aria-hidden="true"`. Format it with `(to * eased).toLocaleString(I18n.lang, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })`.
> 
> ### R-16
> - **Category:** maintainability (dead code)
> - **Severity:** low
> - **Location:** src/index.html:82-83; src/css/style.css:249, :285, :288; src/js/lang/{en,ru,kk}.js:51; src/js/main.js:246, :258, :264
> - **Finding:** Several things are unused:
>   - `<span class="count" data-to="1">` and `data-to="3"`: `setupCounters` only selects `.metric-num[data-to]` (main.js:246), so these attributes do nothing.
>   - `@keyframes shine` is never used.
>   - `counter-reset: step` has no matching `counter()`.
>   - The `.no-js` rule never matches (see R-01).
>   - The `sub.done` key is never read by main.js.
>   - Magic numbers with no named constant: 1400 ms (main.js:258), threshold 0.6 (:264), 0.12 and "-40px" (:198), 150 ms (:214).
> - **Suggested fix:** Delete the unused items, or wire them up (for example, animate `.count` too). Move the timing values into named constants at the top of main.js.
> 
> ### R-17
> - **Category:** security
> - **Severity:** low
> - **Location:** src/index.html:6, src/404.html:6, src/.htaccess:19-24
> - **Finding:** The CSP exists only as `<meta>` tags, and the two pages differ:
>   - index has `connect-src 'self'; … form-action 'self'`; 404.html has neither. `form-action` does not fall back to `default-src`.
>   - Meta CSP cannot express `frame-ancestors` (X-Frame-Options covers that today).
>   - Two hand-copied policies will drift apart.
> - **Suggested fix:** Send one policy from .htaccess, which already works for the other headers according to the live evidence: `Header always set Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; frame-ancestors 'none'"`. Keep identical meta tags in both pages, because the S-07 test requires them.
> 
> ### R-18
> - **Category:** accessibility (WCAG 2.4.4)
> - **Severity:** low
> - **Location:** src/404.html:29; src/js/lang/en.js:19
> - **Finding:** On the 404 page the logo is `href="/"` (home), but it reuses `logo.label` = "Bagdat Amantay — back to top". The accessible name does not describe what the link does on that page.
> - **Suggested fix:** Add a `logo.home` key ("Bagdat Amantay — home page" in all three languages) and use `data-i18n-attr="aria-label:logo.home"` on 404.html.
> 
> ### R-19
> - **Category:** security / privacy (documentation accuracy)
> - **Severity:** low
> - **Location:** src/js/main.js:115; docs/evidence/initial-prompt.md:32, :35; ai/exchange-02.md:15; docs/02_content_privacy.md:66, :70; tests/static-check.mjs:97
> - **Finding:** The spam control "Address assembled in JavaScript from parts, not written as plain text in HTML" is weak and partly undone:
>   - `var parts = ["amantabagdat9", "gmail.com"];` can be harvested from the public JS.
>   - The full address appears as plain text in two Markdown files in the public repository.
>   - S-06 only scans the HTML files.
>   - The address is public by your own decision, so this is about an over-stated control, not a leak.
> - **Suggested fix:** Reword the risk-table row honestly ("reduces naive HTML scraping only"). Optionally redact the address in the two evidence files; it stays in git history either way. Widen S-06 to scan `src/**/*.js` and say clearly what the check covers.
> 
> ### R-20
> - **Category:** maintainability (tests)
> - **Severity:** low
> - **Location:** tests/static-check.mjs:81-83, :106; tests/browser-check.js:66-72, :113, :118
> - **Finding:** Gaps in the test scripts:
>   - S-05 collects keys from `index` only, so the 404 keys (`e404.*`, `meta.title404` via `data-title-key`) are never checked.
>   - The regex `data-i18n-attr="[^"]*?:([^";]+)"` captures only the **last** pair of a multi-pair attribute.
>   - The `noopener` check also covers index only.
>   - browser-check leaves the form filled with invalid values, `aria-invalid` set and errors showing, and it overwrites the tester's stored language.
>   - It hard-codes 860 px and 7 links.
>   - No width between 375 and 1280 px is tested, which is why R-02 was missed.
> - **Suggested fix:** Loop S-05 and S-07 over `htmlFiles`. Parse `data-i18n-attr` by splitting on `;`. Also collect `data-title-key`. Save and restore the language and form state at the end of browser-check. Read the breakpoint from `getComputedStyle(menuBtn).display`. Add 768, 870, 910 and 1024 px runs.
> 
> ### R-21
> - **Category:** performance / robustness (NFR-08)
> - **Severity:** low
> - **Location:** src/js/background.js:12-13, :117
> - **Finding:** There is no `webglcontextlost` handler. When a mobile GPU drops the context (backgrounding, memory pressure), the loop keeps calling a dead context. Because `.webgl-ready` keeps the opaque canvas (`alpha:false`) at `opacity:1`, the CSS fallback gradient may stay covered by a blank canvas.
> - **Suggested fix:** `canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); running = false; cancelAnimationFrame(raf); canvas.parentElement.classList.remove("webgl-ready"); });`
> 
> ### R-22
> - **Category:** performance
> - **Severity:** low
> - **Location:** src/js/main.js:273-281, :213-215
> - **Finding:**
>   - The `pointermove` handler first writes `glow.style.setProperty("--gx", …)` and then reads `card.getBoundingClientRect()`. That forces a synchronous style and layout pass on every pointer event, which can be 120 or more per second.
>   - The reveal safety-net `scroll` listener is never removed, even after every `.reveal` is visible. It keeps scheduling `getBoundingClientRect()` over all items while scrolling.
> - **Suggested fix:** Store the last event and do the work in one `requestAnimationFrame`, reading the rect before any writes. In `sweep()`, call `window.removeEventListener` once no item lacks `is-visible` (this needs a named handler).
> 
> ### R-23
> - **Category:** requirements (FR-02) / maintainability
> - **Severity:** low
> - **Location:** src/js/i18n.js:108, :82
> - **Finding:** On first load, `setLanguage(detect(), { updateUrl: false })` calls `store(lang)`. The automatically detected language is saved as if the visitor had chosen it, so later changes to the browser language are ignored even though the visitor never pressed a button. FR-02 speaks of "the choice".
> - **Suggested fix:** Add `opts.persist`. Call `setLanguage(detect(), { updateUrl: false, persist: false })` on load and store only from the button click handler.
> 
> ### R-24
> - **Category:** maintainability (docs ↔ code consistency)
> - **Severity:** low
> - **Location:** docs/02_content_privacy.md:12; src/js/lang/en.js:53-68
> - **Finding:** The content inventory says "10 completed courses + 4 current courses". The dictionaries contain 12 completed and 4 current (16 in total; browser-check.js:60 expects 16).
> - **Suggested fix:** Correct the inventory to 12 + 4. Then re-check that every listed course really is completed, as AGENTS.md requires ("Invent … courses" is under Never).
> 
> ### R-25
> - **Category:** performance
> - **Severity:** low
> - **Location:** src/.htaccess (no caching section)
> - **Finding:** There are no `Cache-Control`/`Expires` rules. The assets are already cache-busted with `?v=2`, so they could be cached for a long time. Lighthouse will flag "efficient cache policy".
> - **Suggested fix:**
> ```
> <IfModule mod_expires.c>
>   ExpiresActive On
>   ExpiresByType text/css "access plus 1 year"
>   ExpiresByType application/javascript "access plus 1 year"
>   ExpiresByType text/javascript "access plus 1 year"
>   ExpiresByType image/svg+xml "access plus 1 month"
>   ExpiresByType text/html "access plus 0 seconds"
> </IfModule>
> ```
>   This relies on always bumping `?v=`, which AGENTS.md already requires.
> 
> ### R-26
> - **Category:** security (repository tooling)
> - **Severity:** low
> - **Location:** scripts/deploy-ftp.sh:6, :13
> - **Finding:** `[ "${PLAIN_FTP:-0}" = "1" ] && TLS_FLAG="--ssl"`: curl's `--ssl` means "try TLS, silently fall back to plaintext". With `PLAIN_FTP=1` the hosting password can travel unencrypted. The opt-in is documented, so the risk is low.
> - **Suggested fix:** Remove the option, or make it print a warning and require explicit confirmation. Prefer the InfinityFree file manager over plaintext FTP.
> 
> ---
> 
> ## Checked and OK
> 
> - **DOM injection:** there is no `innerHTML`, `outerHTML` or `insertAdjacentHTML` in `src/`. Dictionary and user text always goes through `textContent` (main.js:16-21, i18n.js:52), and attributes are set with `setAttribute`.
> - **mailto construction:** subject and body are `encodeURIComponent`-encoded, and user values go only into `body`, so no `cc`/`bcc` or header injection is possible. Validation trims and length-limits name (2–60), e-mail (regex, ≤ 120) and message (10–1000), and matches the `maxlength` attributes (NFR-05).
> - **CSP compliance:** no inline scripts, no inline `style=""`. The JS writes styles through CSSOM (`el.style.animationDelay`, `style.setProperty`), which `style-src` without `'unsafe-inline'` does not block. The `data:` grain image is allowed by `img-src 'self' data:`.
> - **External links:** all `https://`, and the `target="_blank"` links have `rel="noopener noreferrer"` (index.html:210, :246).
> - **.htaccess:**
>   - The HTTPS redirect guards against loops with `X-Forwarded-Proto`.
>   - Other directives: `ErrorDocument 404 /404.html`, `Options -Indexes`, dotfiles, backups and `.md` denied, UTF-8.
>   - Live evidence shows nosniff, X-Frame-Options DENY, Referrer-Policy and Permissions-Policy actually being served.
>   - A missing HSTS header is not a problem here: the `.app` TLD is on the browsers' HSTS preload list.
> - **404 page:** uses absolute paths (correct for ErrorDocument at any depth), `noindex`, language buttons with the required test IDs, title via `data-title-key`, and returns real HTTP 404 (live evidence).
> - **i18n:**
>   - kk, ru and en have identical key sets in identical order (checked with diff).
>   - `<html lang>`, `<title>`, meta description, `og:locale` and `aria-pressed` are all updated.
>   - `localStorage` and `history.replaceState` are wrapped in try/catch.
>   - Language buttons carry their own `lang` attribute.
> - **Deferred script order** (lang → i18n → background → main) guarantees `I18n.onChange` is registered before the first `setLanguage` on DOMContentLoaded.
> - **Semantics:**
>   - Landmarks: header/nav (labelled), main (`tabindex=-1` skip target), footer.
>   - Sections are labelled with `aria-labelledby`.
>   - Heading order h1 → h2 → h3 → h4 has no skipped levels.
>   - Form fields have `<label for>`, `autocomplete="name|email"`, `aria-invalid` and `aria-describedby`.
>   - Decorative SVGs are `aria-hidden` and `focusable="false"`; the monogram is `role="img"` with a translated label.
> - **Keyboard:** the skip link is the first tab stop and becomes visible on focus. There is a global 3 px lime `:focus-visible` outline, and inputs get a border plus box-shadow instead. No keyboard traps were found. The closed mobile panel uses `visibility:hidden`, so its links leave the tab order.
> - **Reduced motion:** the CSS kill-switch and forced visibility for `.reveal` and `.hero-name .ch` work. main.js skips reveal, counters and pointer effects, and the WebGL layer draws one static frame, so AC-11 holds by code inspection.
> - **WebGL:** falls back cleanly when no context is available (canvas stays at `opacity:0`, CSS gradient visible). It pauses on `visibilitychange` and renders at 35 % of CSS-pixel resolution, ignoring DPR.
> - **Privacy content:** no phone, address, grades, certificate images or IDs. The Student ID appears only inside the required repository URL. The deploy script reads credentials interactively, and `.gitignore` covers `.env`.
> - **Touch targets** of `.lang-btn`, `.chip`, `.btn`, `.menu-btn` and `.contact-card` are ≥ 44 px.

## Output used

- 26 findings → decisions in docs/05_ai_review.md: 21 accepted, 4 corrected (R-01, R-05, R-08, R-19), 1 rejected (R-23).
- Fixes in commits `53b9f5c` (site) and `6d4fba0` (tests); see ai/exchange-05.md.

## Problems found

- R-01: the proposed CSS fallback (`animation … 2.5s` on every `.reveal`) would have shown all off-screen sections after 2.5 s and disabled the scroll animation — corrected with a `reveal-ready` gate.
- R-05: the proposed colour `#a993ff` still failed (4.44:1) over violet-heavy parts of the shader — corrected to `#b6a4ff`.
- R-08: removing the glass blur on phones conflicts with the design goal — corrected to a lighter blur.
- R-23: rejected (keeping the detected language is consistent with AC-03 and harmless).

## Changes made

See docs/05_ai_review.md (table) and ai/exchange-05.md.

## Verification sources

- grep of every quoted code line; live-site measurements (R-02 at 870 px, R-04 cookies and third-party hosts, R-06 real Escape key); contrast calculation; browser-check at 375–1280 px after the fixes (docs/evidence/review/after-fixes-browser-check.txt).
