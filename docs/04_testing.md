# Testing, security and quality

All executed tests with results: [tests.csv](tests.csv) (59 tests: 55 PASS, 4 FAIL — every FAIL was fixed and re-tested: T-14→T-15, T-29→T-30, T-31→T-32, T-35→T-36; T-23…T-28 on the deployed site; T-29…T-39 after the agentic review; T-49…T-50 after my correction of the intro and plans texts and T-51 after the logo change on 2026-12-03; T-52…T-53 Lighthouse on the live site and T-54…T-59 manual test by another person on 2026-12-04).
Raw outputs: [evidence/tests/](evidence/tests/).

## Requirements traceability

| AC | Requirement / story | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | FR-01 / US-01 all text in Kazakh | T-01, T-02 | PASS |
| AC-02 | FR-01 / US-01 html lang + title | T-03 | PASS |
| AC-03 | FR-02 / US-02 language remembered | T-04 | PASS |
| AC-04 | FR-04 / US-03 nav to Education | T-05 | PASS |
| AC-05 | FR-06 / US-03 achievements, no documents | T-06 | PASS |
| AC-06 | FR-11 / US-04 menu, header fits, no h-scroll (375–1280 px) | T-07, T-23, T-29 (FAIL) → T-30, T-35 (FAIL) → T-36 | PASS |
| AC-07 | FR-05 / US-05 subjects in 3 languages | T-08 | PASS |
| AC-08 | FR-09 / US-06 validation messages | T-09 | PASS |
| AC-09 | FR-09 / US-06 mail app opens pre-filled | T-54 (M-01, another person, iPhone Safari) | PASS |
| AC-10 | NFR-02 / US-07 keyboard, focus ring | T-10, T-31 (FAIL) → T-32 | PASS |
| AC-11 | NFR-02 / US-08 reduced motion | T-47 (local), T-48 (hosted) — headless Chrome with `--force-prefers-reduced-motion`; T-55 on a real iPhone | PASS |
| AC-12 | FR-12 / US-09 404 page | T-11 (local), T-27 (hosted) | PASS |

Non-functional checks without an AC: links T-12, security T-13, privacy T-14/T-15, HTML/CSS validity T-16/T-17, contrast T-18, touch targets T-19, translations T-20, size T-21, browsers T-22.

## Automated checks

| Tool | What it checks | How to run | Result 2026-12-01 |
| --- | --- | --- | --- |
| `tests/static-check.mjs` (Node, no dependencies) | page basics (charset, viewport, title, lang, alt), 8 `data-section`, test IDs, no `http://`, local links exist, translation key parity, privacy patterns, CSP / inline code, secrets in **whole git history**, `.htaccess`, reduced-motion code, size budget | `node tests/static-check.mjs` | 42/42 PASS ([output](evidence/tests/static-check-output.txt)) |
| `tests/browser-check.js` (runs in the page) | language switching in kk/ru/en incl. html lang, title, meta, storage, URL; subjects; validation messages; nav scroll; achievements; 375 px menu; touch targets; loaded resources | open the site → DevTools Console → paste file | 43/43 at 1280 px, 46/46 at 375 px ([desktop](evidence/tests/browser-check-desktop-1280.txt), [mobile](evidence/tests/browser-check-mobile-375.txt)) |
| W3C Nu HTML validator | HTML validity of both pages | upload file at https://validator.w3.org/nu/ | 0 errors ([output](evidence/tests/w3c-and-links.txt)) |
| W3C CSS validator | CSS validity | https://jigsaw.w3.org/css-validator/ | 0 errors |
| `tests/reduced-motion-check.sh` (headless Chrome) | AC-11: with `--force-prefers-reduced-motion` all blocks visible at once and no letter animation | `./tests/reduced-motion-check.sh [URL]` | 28/28 visible vs 6/28 normally, local and live ([output](evidence/tests/ac11-reduced-motion.txt)) |
| WCAG contrast script | contrast of all text colour pairs | see [contrast.txt](evidence/tests/contrast.txt) | all ≥ 4.5:1 |
| Lighthouse 13.6 | performance, accessibility, best practices, SEO on the **deployed** site | PageSpeed Insights (https://pagespeed.web.dev), mobile and desktop | mobile 92 / 100 / 100 / 100, desktop 100 / 100 / 100 / 100 — NFR-06 (≥ 80) met (T-52, T-53, [output](evidence/tests/lighthouse-2026-12-04.txt), [mobile](evidence/tests/lighthouse-mobile-2026-12-04.png), [desktop](evidence/tests/lighthouse-desktop-2026-12-04.png)) |

Environment: macOS, built-in Chromium 156 of the Claude desktop app (desktop 1280×800 and Android mobile emulation 375×812), local server `python3 -m http.server`.

Manual checks done by me in the same session:
- **T-04 persistence:** pressed RU, opened `/` without `?lang` → `html lang = ru`, heading "Образование".
- **T-10 keyboard:** real Tab key presses; focus order skip link → logo → 7 links → KK → RU, all with a 3 px lime outline.
- **T-11 404:** `/404.html` in RU, then KK; link back to `/`.

## Manual user testing

Required: at least one **other person** tests the site. Status: **done on 2026-12-04** — a friend went through the checklist below on their own iPhone (Safari) on the live HTTPS site and answered that everything worked, with no remarks (T-54…T-59, [notes](evidence/tests/manual-test-2026-12-04.txt)). Limits: one tester and one device; the answer was short, so there are no timings or screenshots.

Checklist for the tester (~10 minutes; results are in tests.csv as T-54…T-59):

| ID | Task for the tester | AC |
| --- | --- | --- |
| M-01 | Fill the contact form correctly and press Send → does your mail app open with subject and text? | AC-09 |
| M-02 | Turn on "Reduce motion" (iPhone: Settings → Accessibility → Motion; Mac: System Settings → Accessibility → Display) and open the site → is the background still, is all text visible? | AC-11 |
| M-03 | On your phone: switch KK → RU → EN from the menu; did anything stay untranslated? | AC-01, AC-06 |
| M-04 | Find where Bagdat studies and which school he finished. How long did it take? | AC-04 |
| M-05 | Open a wrong address, e.g. `/abc` → do you see the 404 page and can you go home? | AC-12 |
| M-06 | Open the site in Safari (iPhone/Mac) and in Firefox or Chrome → anything broken? | NFR-08 |
| M-07 | What was confusing or ugly? (free answer) | NFR-03 |

## Defects and corrections

| ID | Found by | Defect | Correction | Re-test |
| --- | --- | --- | --- | --- |
| D-01 | visual check of first output | Form error text grey instead of red (`.card p` more specific than `.field-error`) | `.card .field-error`, `.card .form-status` | T-09 PASS |
| D-02 | visual check | After a fast jump to the bottom, sections stayed invisible (scroll reveal waited for IntersectionObserver) | scroll "sweep" fallback in `main.js` | browser check, all `.reveal` visible |
| D-03 | testing | Old JS/CSS served from browser cache after changes | `?v=` version in asset URLs (now v=2) | T-22 shows `style.css?v=2` |
| D-04 | testing | Opening `/#subjects` did not land on the section (lists rendered later) | re-scroll to hash after rendering | T-33 PASS (2026-12-02) |
| D-05 | code review | Inline `style` in 404.html would be blocked by CSP | class `.push-right` | T-13 PASS |
| D-06 | static check S-06 (T-14 FAIL) | Student ID inside the GitHub repository link | accepted: the course requires repo name `tsis01-<StudentID>`; ID is not shown as text; privacy table updated | T-15 PASS |
| D-07 | review of touch-target test | Desktop language buttons 40 px high (< 44 px, NFR-02) | `min-height: 44px` | T-19 PASS |
| D-08 | new 1024 px run of the improved browser check (review R-20) | Horizontal scroll at 1024 px: the rotating orbit's box is wider than the viewport | `.hero { overflow-x: clip }` | T-35 FAIL → T-36 PASS |
| R-xx | agentic review | 26 findings (header overflow 861–945 px, Esc focus, false privacy text, contrast, live regions, …) | see [05_ai_review.md](05_ai_review.md) | T-29…T-39 |
| TD-01 | test run (not a site defect) | AC-04 test clicked while a previous smooth scroll was still running | test waits until scrolling stops | T-05 PASS |
| TD-02 | test run (not a site defect) | Menu visibility checked 350 ms after click in a slow tab | wait 700 ms | T-07 PASS |

## HTTPS, input validation, secrets, authentication, failure handling, backup

| Area | Status | Evidence |
| --- | --- | --- |
| HTTPS | `.htaccess` redirects every HTTP request to HTTPS; all external resources (Google Fonts, GitHub) are `https://`; 0 `http://` URLs in `src/` | T-13; on the live site T-25 |
| Security headers | CSP meta in both pages (`default-src 'self'`, no inline scripts, no `eval`, `object-src 'none'`); `.htaccess`: `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`; directory listing off; hidden/backup files denied | T-13 |
| Input validation | name 2–60, e-mail pattern + ≤ 120, message 10–1000 chars; `maxlength` on fields; values are only URL-encoded into a `mailto:` link, never inserted as HTML (`textContent` only, no `innerHTML`) | T-09 |
| Secrets | no credentials anywhere; `git log -p --all` scanned for tokens/keys/passwords → none; GitHub token stored only in macOS Keychain; hosting password not in repo | T-13 |
| Authentication | not used (`has_auth: false`) → no login surface, no private content on the server | — |
| Graceful failure | no WebGL → CSS gradient; no JavaScript → static English text readable, lists/form/language switch need JS (claim corrected after review R-01, T-34); main.js fails → CSS safety net shows content after 2.5 s; `localStorage` blocked → language still works (try/catch); unknown URL → 404 page; reduced motion → static background | T-11, code review |
| Privacy | no phone, address, grades, documents, certificate IDs; e-mail assembled in JS; no cookies, analytics or trackers | T-15 |
| Backup | full source in public GitHub repo (pushed 2026-12-01) + local copy; release will be tagged `v1.0` | GitHub |
