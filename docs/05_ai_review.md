# AI workflow and agentic review

## AI workflow overview

| # | Stage | File | Tool / model |
| --- | --- | --- | --- |
| 1 | planning | [ai/exchange-01.md](../ai/exchange-01.md) | Claude Code, Claude Opus 5.5 |
| 2 | implementation | [ai/exchange-02.md](../ai/exchange-02.md) | Claude Code + UI UX Pro Max skill |
| 3 | testing | [ai/exchange-03.md](../ai/exchange-03.md) | Claude Code + built-in Chromium |
| 4 | debugging | [ai/exchange-04.md](../ai/exchange-04.md) | Claude Code + Terminal |
| 5 | refactoring | [ai/exchange-05.md](../ai/exchange-05.md) | Claude Code |
| 6 | review | [ai/exchange-06.md](../ai/exchange-06.md) | separate review agent (Claude Opus 5.5) |
| 7 | deployment | [ai/exchange-07.md](../ai/exchange-07.md) | Claude Code + Claude in Chrome |

## Context given to the agent

Context engineering instead of a vague "review my code" prompt. The full prompt is in [evidence/review/review-prompt.md](evidence/review/review-prompt.md); it gave the reviewer:

- the **authoritative requirements** (`docs/requirements.csv`: FR, NFR, US, AC) and design decisions (`docs/03_design.md`), the privacy rules (`docs/02_content_privacy.md`) and `AGENTS.md`;
- a **repository map** of `src/` and `tests/` with the role of every file;
- **constraints** it must not break: static hosting, no build/frameworks, CSP without inline code, the required `data-testid` / `data-section` markers, the public repository;
- five **review areas** (requirements, security, accessibility WCAG 2.1 AA, maintainability, performance/robustness) and a fixed **output format** (ID, category, severity, `file:line`, quoted evidence, concrete fix);
- the instruction to be **read-only** and not to invent problems.

The reviewer was a separate agent session that did not see my conversation with the main agent — only the repository. It returned 26 findings plus a "checked and OK" list ([evidence/review/review-response.md](evidence/review/review-response.md), verbatim).

## How I verified the findings

Every finding was checked before deciding (evidence: [after-fixes-browser-check.txt](evidence/review/after-fixes-browser-check.txt)):

- **in the code** — `grep` for every quoted line (e.g. `.no-js` used only in CSS, 7 nav links, `role="alert"` ×3, no `method` on the form, `10 completed` vs 12 in the data);
- **in the browser on the live site** — R-02 measured at 870 px (RU logo 0 px, EN button at 880 px > 870 px; screenshot [r02-header-870-ru-before.png](evidence/review/r02-header-870-ru-before.png)), R-04 cookie `__test` and request to `fonts.googleapis.com`, R-06 real Escape key → focus on `BODY`;
- **by calculation** — R-05 contrast on the real translucent card ([contrast-violet-after-R05.txt](evidence/review/contrast-violet-after-R05.txt)). This showed that the reviewer's own colour was still too dark.

## Review findings

Summary: **21 accepted, 4 corrected (R-01, R-05, R-08, R-19), 1 rejected (R-23)** — 26 findings. Code fixes: commit `53b9f5c` (site) and `6d4fba0` (tests). Re-test after the fixes: static checks 46/46; browser check 53/53 at 375, 768, 870, 910 px and 50/50 at 1024, 1280 px; live site after redeploy: 53/53 at 375 and 870 px, 50/50 at 1280 px, CSP header served (T-40, T-41).

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | Content hidden unless main.js runs; `.no-js` never applied; docs falsely say "readable without JS". Add `boot.js` → `html.js`, hide `.reveal` only under `.js`, add a CSS fallback animation after 2.5 s | corrected | Verified: `.no-js` exists only in CSS. `boot.js` + `.js .reveal` accepted. The fallback as proposed (`animation … 2.5s` on every `.reveal`) would show **all** off-screen blocks after 2.5 s and kill the scroll animation. Changed: fallback runs only when `<html>` lacks `reveal-ready`, which main.js sets after the observer is set up. Docs corrected | `53b9f5c` src/js/boot.js, src/css/style.css (`.js:not(.reveal-ready) .reveal`), src/js/main.js `ready()`; test: no `js` class → opacity 1; no `reveal-ready` → opacity 1 after 2.9 s; static check S-08 |
| R-02 | Header overflows at 861–945 px in RU/KK (logo 0 px, EN clipped, KK link wraps); add `flex:none`, `nowrap`, breakpoint ~1000 px, test 870/910/1024 | accepted | Reproduced on the live site at 870 px | `53b9f5c` style.css (`.logo/.lang-switch/.menu-btn { flex:none }`, `white-space:nowrap`, `@media (max-width:1000px)`); browser check "header fits" 53/53 at 870 and 910 px |
| R-03 | FR-11 says nav links to *every* section, but `#privacy` has no link; add an 8th nav link (or footer link + amend FR-11) | accepted | Took the reviewer's alternative: an 8th link would crowd the header again (R-02); privacy is linked from the footer and FR-11 amended | `53b9f5c` index.html `.foot-links`; requirements.csv FR-11; browser check "privacy section reachable from the footer" |
| R-04 | Privacy text says "no cookies… sends nothing", but Google Fonts gets the IP and InfinityFree sets an anti-bot cookie `__test` | accepted | Verified on the live site (`document.cookie` → `__test`; resource host `fonts.googleapis.com`). Chose the "disclose" option in all three languages; self-hosting fonts left as a future improvement | `53b9f5c` src/js/lang/{kk,ru,en}.js `priv.text2`; docs/02_content_privacy.md |
| R-05 | Small violet text `#8b6cff` is below 4.5:1 on the real translucent card; use `--violet-text: #a993ff` | corrected | Re-measured on the card over three shader backdrops: `#a993ff` still fails over violet-heavy areas (4.44:1). Used `#b6a4ff` instead (5.21–7.57:1) | `53b9f5c` style.css `--violet-text`; [contrast-violet-after-R05.txt](evidence/review/contrast-violet-after-R05.txt) |
| R-06 | Esc closes the mobile menu but focus falls to `BODY`; tabbing out leaves the overlay open | accepted | Reproduced with a real Escape key at 375 px | `53b9f5c` main.js keydown + `focusout`; browser check "Esc closes the menu and returns focus to the menu button" |
| R-07 | `aria-live` on the whole subject grid makes screen readers read 16 cards on every change; announce only the count | accepted | Correct: the grid is rebuilt on every filter and language change | `53b9f5c` index.html `#sub-status`, `.visually-hidden`, keys `sub.status`; browser check "announces the count" |
| R-08 | Shader at full frame rate + `backdrop-filter` on every glass element + `border-radius` morph are expensive; cap fps, replace blur on mobile with an opaque background, drop morph | corrected | 30 fps cap accepted. Removing the blur on phones would remove the "liquid glass" look that is a design goal (D-02); instead touch devices get a lighter `blur(10px)` without `saturate` and a more opaque background, and the avatar keeps the cheap `transform` float but stops the `border-radius` morph. Lighthouse still to be run | `53b9f5c` background.js `FRAME_MS`, style.css `@media (pointer: coarse)` |
| R-09 | AC-09, AC-11, Lighthouse, test by another person and D-04 are not verified | accepted | True. D-04 re-tested now (`/#subjects` → top 92 px). The rest needs a real phone, a mail client and another person — planned with the M-01…M-07 checklist. Lighthouse was run on 2026-12-04: mobile performance 92 (T-52, T-53); the same day another person ran M-01…M-07 on an iPhone, all OK (T-54…T-59) | docs/04_testing.md, tests.csv T-33 |
| R-10 | Three `role="alert"` errors are read twice; errors re-announced on language switch; `:empty {display:none}` hides the live region; status not re-translated; errors stay after fixing | accepted | All five points checked in the code | `53b9f5c` index.html (no `role="alert"`), main.js `setStatus`/`statusKey`, re-check on `input`, `reset` handler; browser check "fixed field clears its error", "form.reset() clears errors" |
| R-11 | Without the JS handler, Enter submits the form natively as GET → name/e-mail/message in the URL, history and server logs | accepted | `<form>` had no `method`; risk is real when a script fails | `53b9f5c` `method="post" … hidden`, `form.hidden = false` after the listener; static check S-07 |
| R-12 | mailto body needs CRLF (RFC 6068); long Cyrillic messages can exceed ~2000 URL chars | accepted | 1000 Cyrillic letters ≈ 6000 encoded chars; checked | `53b9f5c` main.js `\r\n`, `MAILTO_MAX_LENGTH`, key `con.tooLong` |
| R-13 | Success text says "address on the left", but on phones the address is above | accepted | Checked the 1-column layout ≤ 960 px | `53b9f5c` `con.ok` in kk/ru/en |
| R-14 | Logo 36 px, footer link 23 px, nav links 43.5 px < project rule 44 px; test selector too narrow | accepted | Measured | `53b9f5c` style.css; `6d4fba0` touch-target selector extended; browser check PASS |
| R-15 | Metric numbers repeated in the labels; decimal point vs comma in RU/KK | accepted | Checked: "1.6×" next to "в 1,6× быстрее" | `53b9f5c` labels without numbers, `toLocaleString(I18n.lang…)`, big numbers `aria-hidden` + screen-reader text |
| R-16 | Dead code (`.count data-to`, `@keyframes shine`, `counter-reset`, `.no-js`, `sub.done`) and magic numbers | accepted | Each item confirmed by grep | `53b9f5c` removed; named constants at the top of main.js |
| R-17 | CSP only in meta tags and different on the two pages; send one CSP from `.htaccess` with `frame-ancestors` | accepted | 404.html lacked `form-action`/`connect-src` | `53b9f5c` .htaccess `Content-Security-Policy`, identical meta tags; static check "CSP identical on all pages"; verified on the live site (T-40) |
| R-18 | 404 logo goes home but is labelled "back to top" | accepted | Correct | `53b9f5c` key `logo.home` |
| R-19 | "E-mail assembled in JS" is overstated; address also in two Markdown evidence files; S-06 scans only HTML | corrected | Accepted the honest rewording and the wider check (HTML + language files). Rejected the optional redaction of the evidence files: they must contain the **exact** prompt (T4/T7), and the address is public by my own decision | docs/02_content_privacy.md; `6d4fba0` static-check S-06 |
| R-20 | Test gaps: 404 keys not checked, multi-pair `data-i18n-attr`, `noopener` only on index, state not restored, hard-coded 860 px / 7 links, no widths between 375 and 1280 | accepted | All confirmed; the improved test immediately found a new defect D-08 (horizontal scroll at 1024 px caused by the rotating orbit), fixed with `overflow-x: clip` | `6d4fba0` tests/*; [after-fixes-browser-check.txt](evidence/review/after-fixes-browser-check.txt) |
| R-21 | No `webglcontextlost` handler — a blank canvas may cover the CSS fallback | accepted | Correct | `53b9f5c` background.js |
| R-22 | `pointermove` writes then reads layout every event; scroll safety net never removed | accepted | Correct | `53b9f5c` main.js rAF batching, `removeEventListener` when all revealed |
| R-23 | Do not save the auto-detected language; save only an explicit button click | rejected | Saving the language shown on the first visit keeps the 404 page and later visits consistent and matches AC-03; a visitor can change it with one click at any time; the case "browser language changed later" is rare and the change adds code without a user benefit | i18n.js unchanged; tests T-04 (AC-03) still PASS |
| R-24 | Inventory says "10 completed + 4 current", data has 12 + 4 | accepted | Counted with Node: 12 + 4 | docs/02_content_privacy.md |
| R-25 | No caching headers although assets are versioned | accepted | Assets always get a new `?v=` (now v=5) | `53b9f5c` .htaccess `mod_expires` |
| R-26 | `PLAIN_FTP=1` allows plaintext FTP fallback for the hosting password | accepted | The option was not needed (File Manager was used) | `53b9f5c` scripts/deploy-ftp.sh — TLS is mandatory |

## What the reviewer confirmed as correct

No `innerHTML`; safe `mailto:` construction; CSP-compliant (no inline code); `https://` + `rel="noopener noreferrer"`; `.htaccess` redirect/404/headers; identical key sets in kk/ru/en; semantic landmarks and heading order; skip link and focus outline; reduced-motion handling; WebGL fallback; no private data. I agree with this list after checking it.

## Lessons

- My own verification can be wrong too: after the redeploy a header check showed no headers at all, because the request hit InfinityFree's anti-bot page. I first blamed the new CSP line, then re-tested properly and put it back (TD-03 in tests.csv T-40).

- The review was most valuable for things my own tests could not see: widths between 375 and 1280 px (R-02), keyboard focus after Esc (R-06), and privacy statements that were not true (R-04).
- Two of the reviewer's concrete fixes were themselves wrong (R-01 fallback, R-05 colour) — they were only caught because I measured instead of copying the suggestion.
