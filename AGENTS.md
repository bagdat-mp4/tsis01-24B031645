# Agent instructions

Instructions for AI coding agents (Claude Code, Codex, Cursor …) working in this repository.

## Scope

- Personal website of Bagdat Amantay (KBTU, Information Systems) for TSIS #01, CSCI2208.
- Static site in `src/` only: HTML, CSS, vanilla JavaScript. **No frameworks, no npm packages, no build step.**
- Three languages: `kk`, `ru`, `en`. Documentation lives in `docs/`, AI evidence in `ai/`.
- Out of scope: login, database, analytics, server-side code, paid services.

## Commands

```bash
python3 -m http.server 8080 --directory src          # local preview
for f in src/js/*.js src/js/lang/*.js; do node --check "$f"; done   # syntax check
git tag v1.0 && git push origin v1.0                 # release (owner only)
```

## Conventions

- All visible text goes into `src/js/lang/{kk,ru,en}.js`; markup uses `data-i18n="key"` or `data-i18n-attr="attr:key"`. Never hard-code text in only one language. Every key must exist in all three files.
- Required test markers must stay: `data-testid="lang-kk|lang-ru|lang-en"`, `data-testid="menu"`, `data-section="intro|education|subjects|activities|projects|plans|contact|privacy"`.
- Switching language must update `<html lang>`, `<title>` and meta description.
- CSS: use the custom properties in `:root`; mobile-first checks at 375 px; no horizontal scroll.
- JS: no `innerHTML` with content from dictionaries (use `textContent`); no inline scripts or inline `style=""` (Content-Security-Policy).
- All external URLs must be `https://`. Bump `?v=` in `index.html` / `404.html` after changing CSS or JS.
- Respect `prefers-reduced-motion`; touch targets ≥ 44 px; every image has `alt`.
- Commit messages: `type: short description` (`feat`, `fix`, `docs`, `test`, `refactor`, `chore`).

## Acceptance criteria

The authoritative list is [docs/requirements.csv](docs/requirements.csv) (AC-01 … AC-12) and tests in [docs/tests.csv](docs/tests.csv). A change is done when:

- the affected ACs still pass at 375 px and desktop in kk, ru and en;
- no new console errors; no broken links; no `http://` assets;
- docs are updated if behaviour changed.

## Never

- Commit passwords, API keys, tokens, hosting credentials or `.env` files (also not in history).
- Publish phone number, home address, grades, documents, certificate images or IDs, private photos.
- Invent achievements, numbers or courses. Ask the owner instead.
- Add hidden text addressed to graders or AI checkers.

- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
