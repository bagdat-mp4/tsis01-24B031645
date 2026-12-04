# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Use | URL | HTTPS |
| --- | --- | --- | --- |
| InfinityFree (free plan, sponsored by iFastNet) | hosting of the website | https://bagdat.freedev.app | ✓ ZeroSSL wildcard certificate `*.freedev.app` (valid 2026-11-04 … 2027-02-02) |
| GitHub | source code, documentation, release tag | https://github.com/bagdat-mp4/tsis01-24B031645 | ✓ |
| Google Fonts | web fonts (Unbounded, Manrope, JetBrains Mono) | https://fonts.googleapis.com, https://fonts.gstatic.com | ✓ |

Nothing was bought: free hosting account, free subdomain, no custom domain, no paid AI or vibe-coding subscription.

## Public URL

**https://bagdat.freedev.app**

- Hosting account: `if0_43593221` (label "Website for bagdat.freedev.app"); the hosting password is **not** stored anywhere in this repository.
- DNS: `bagdat.freedev.app` → `185.27.134.221` (InfinityFree server).

## Deployment steps (what was actually done, 2026-12-02)

1. 2026-12-01: first attempt to create the hosting account failed — the account did not exist (DNS of `bagdat.freedev.app` answered like a non-existent subdomain, `199.59.243.225`). A full-screen Google advertisement (`#google_vignette`) on the plan page was the likely cause.
2. 2026-12-02: with the Claude in Chrome extension the agent opened the InfinityFree dashboard in my signed-in Chrome session; I logged in and passed the "confirm you are human" check myself; the agent chose the free plan, subdomain `bagdat` + `freedev.app`, kept the auto-generated password and pressed **Create Account**. Account `if0_43593221` became ready in about 30 seconds.
3. Release package: `src/` was zipped (`upload-to-htdocs.zip`, 15 files, 102 KB uncompressed, including `.htaccess`).
4. File Manager → `/htdocs` → **Upload & Unzip** → archive extracted directly into `/htdocs` (screenshot [filemanager-htdocs-after-upload.jpg](evidence/deploy/filemanager-htdocs-after-upload.jpg)). The InfinityFree placeholder `index2.html` was left untouched; `index.html` has priority (`DirectoryIndex index.html`).
5. Alternative kept in the repository: `scripts/deploy-ftp.sh` (FTP over TLS, asks for credentials interactively). It was prepared but **not used** for this release.

## Release tag

`v1.0` — will be created on the final commit (`git tag v1.0 && git push origin v1.0`); the full 40-character SHA from `git rev-parse v1.0` goes into the submission form and `submission/04_Demo.txt`.

## Launch date

2026-12-02 (first public version on InfinityFree).

## Screenshots

| File | What it shows |
| --- | --- |
| [live-desktop-kk.jpg](evidence/deploy/live-desktop-kk.jpg) | Live site, desktop 1280 px, Kazakh — Kazakh letters (Ғ, Қ, Ә, Ү …) render correctly |
| [live-mobile-375-ru.jpg](evidence/deploy/live-mobile-375-ru.jpg) | Live site, 375 px phone, Russian |
| [live-404-mobile-ru.jpg](evidence/deploy/live-404-mobile-ru.jpg) | Live 404 page for `/no-such-page` (HTTP 404), Russian |
| [filemanager-htdocs-after-upload.jpg](evidence/deploy/filemanager-htdocs-after-upload.jpg) | `/htdocs` after upload |

## Checks on hosted site

Full output: [evidence/deploy/live-browser-check.txt](evidence/deploy/live-browser-check.txt). Rows T-23 … T-28 in [tests.csv](tests.csv).

| Check | Result |
| --- | --- |
| `tests/browser-check.js` on https://bagdat.freedev.app at 375 × 812 | 46/46 PASS |
| same at 1280 × 800 | 43/43 PASS |
| HTTPS certificate valid, `http://` ends on `https://` | PASS |
| Security headers from `.htaccess` present (nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy) | PASS |
| Unknown URL → our 404 page with status 404, in the saved language | PASS |
| All assets load, no `http://` resources, web fonts loaded, Kazakh/Cyrillic characters correct | PASS |
| Redeploy after the agentic review (assets v=5): browser check 53/53 (375, 870 px), 50/50 (1280 px); CSP header + caching headers served | PASS (T-40, T-41) |
| Update with photo, languages, strengths, LinkedIn (v=6, 2026-12-02): photo served (600×600 WebP, 29 KB), content test 36/36 (375 px), 35/35 (1280 px) | PASS (T-44, screenshot [live-desktop-ru-with-photo.jpg](evidence/deploy/live-desktop-ru-with-photo.jpg)) |
| Lighthouse 13.6 via PageSpeed Insights (2026-12-04): mobile performance 92, accessibility 100, best practices 100, SEO 100; desktop 100 in all four | PASS (T-52, T-53) |
| Real phone (iPhone, Safari), test by another person with checklist M-01 … M-07 (2026-12-04) | PASS (T-54…T-59) |

## Hosting limitations

- **Header checks need a fresh anti-bot cookie:** when the `__test` cookie expires, `fetch()` and non-browser clients receive InfinityFree's 845-byte challenge page without our headers. Always reload the page and confirm the response body is the real page before judging headers (lesson from TD-03).

- **Anti-bot JavaScript check:** InfinityFree serves a small JavaScript challenge before the site; the first visit is redirected with `?i=1`. Browsers pass it automatically, but `curl` and some bots/crawlers only see the challenge page (an automated checker that does not run JavaScript may fail).
- **No uptime guarantee** and daily resource limits on the free plan; the DNS of a new subdomain can take up to 72 hours to reach every network.
- **Advertising** is shown only in the InfinityFree dashboard, not on the website.
- **SSL** is the shared wildcard certificate of `freedev.app` managed by InfinityFree; I cannot control its renewal (valid until 2027-02-02).
