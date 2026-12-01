---
id: 3
date: 2026-12-01
tool: Claude Code (Claude desktop app) + built-in Chromium browser, Node.js, W3C validators
model: Claude Opus 5.5 (claude-opus-5-5)
stage: testing
---
## Prompt summary

The agent offered two next steps (deployment or tests). I chose tests first. The agent wrote automated checks, ran them in a real browser on desktop and 375 px, validated HTML/CSS, measured contrast and filled tests.csv and 04_testing.md.

## Exact prompt

```
Сначала тесты
```

(Answer to the agent's question "Переходим к деплою на InfinityFree?" with options "Да, деплой" / "Сначала тесты". Context in the session: requirements.csv with AC-01…AC-12, the site in src/, the submission guide rules for automated checks.)

## Complete response

> Тесты готовы и прогнаны на ПК (1280 px) и телефоне (375 px).
>
> **Автотесты:** `tests/static-check.mjs` — 42/42 (разметка, data-section/test-id, http://, ссылки, ключи переводов, приватность, CSP, секреты во всей истории git, .htaccess, размер 99.9 KB). `tests/browser-check.js` в настоящем браузере — 43/43 на десктопе и 46/46 на 375 px (три языка, html lang, title, сохранение языка, предметы, ошибки формы, меню, прокрутка, touch-targets). W3C HTML — 0 ошибок, CSS — 0 ошибок, контраст — все пары ≥ 4.5:1. Клавиатура (Tab → skip link с рамкой), сохранение языка после перезагрузки и 404 — проверены вручную.
>
> **Найдено и исправлено:** Student ID попал на сайт через ссылку на репозиторий (T-14 FAIL → решение D-06, T-15 PASS); кнопки языка на десктопе были 40 px вместо 44 px (D-07). Два падения были ошибками самого теста (прокрутка и анимация меню) — тест исправлен, сайт не менялся; это честно записано в tests.csv.
>
> **tests.csv:** 22 теста (21 PASS, 1 FAIL с исправлением). Не хватает AC-09 (почтовое приложение) и AC-11 (reduced motion) — их нужно проверить вручную с другим человеком; чек-лист M-01…M-07 в 04_testing.md.

(The agent's intermediate tool calls and measurements are in docs/evidence/tests/.)

## Output used

- `tests/static-check.mjs`, `tests/browser-check.js`
- `docs/tests.csv` (T-01…T-22), `docs/04_testing.md` (traceability, defects, security review, manual test plan)
- Evidence files in `docs/evidence/tests/`
- CSS fix: language buttons `min-height: 44px`, asset version `?v=2`

## Problems found

1. The first browser run reported AC-04 FAIL (section top −9136 px). The agent first suspected the site, then logged `scrollY` and found that the previous test step had started a smooth scroll that was still running when the link was clicked — a test problem, not a site bug.
2. The menu-visibility check was flaky because it measured exactly when the fade animation ended in a slow embedded tab.
3. The privacy check found my Student ID in the GitHub link. Removing the link would hide my project; the repository name is required by the course, so we documented it as an accepted decision instead.
4. I was clicking inside the browser pane during the tests, which changed the language and spoiled one manual run; the agent asked me to stop and repeated it.

## Changes made

- Test scripts fixed (wait for scrolling to stop; 700 ms wait for menu).
- `src/css/style.css`: language buttons 44 px; `?v=2` in index.html and 404.html.
- `docs/02_content_privacy.md`: Student ID row clarified.

## Verification sources

- Real Chromium browser runs (outputs in `docs/evidence/tests/`), real Tab key presses, W3C Nu HTML validator, W3C CSS validator, WCAG 2.1 contrast formula, `git log -p --all` scan.
