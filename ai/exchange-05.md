---
id: 5
date: 2026-12-02
tool: Claude Code (Claude desktop app) + built-in Chromium browser
model: Claude Opus 5.5 (claude-opus-5-5)
stage: refactoring
---
## Prompt summary

After the review agent finished (exchange-06), I told the main agent to verify the findings and apply them. The work was mostly refactoring of existing code: separating "JS is running" from the content (`boot.js`), named constants, a single `FIELDS` table for form validation, batching pointer work in `requestAnimationFrame`, removing dead code, and rewriting the test script so it is not tied to one width.

## Exact prompt

```
Ревьюер заканчивает → я проверяю и применяю его замечания.  го
```

(I copied the agent's own plan line and added "го" = "go".)

## Complete response

> Ревьюер закончил: 26 замечаний… Сначала сохраняю его полный ответ как доказательство, потом проверяю важные замечания сам.
>
> *(grep of every quoted line; live-site measurements)* Все замечания по коду подтвердились… R-04 подтверждён: на живом сайте есть cookie `__test` от InfinityFree и запросы к Google Fonts… R-02 подтверждён: при 870 px на RU логотип сжимается до 0 px, а кнопка EN вылезает за экран (880 > 870)… R-06: после Esc фокус улетает на BODY.
>
> Пишу исправленный main.js: R-06, R-07, R-10, R-11, R-12, R-15, R-16, R-22… boot.js (R-01) и фон: 30 fps (R-08) и потеря WebGL-контекста (R-21)… тексты на трёх языках (R-04, R-13, R-15)… index.html… CSS.
>
> Здесь ревьюер ошибся. Его страховочная анимация показала бы все блоки ниже первого экрана ещё до прокрутки — исправляю: страховка срабатывает, только если main.js не успел запустить анимации.
>
> Нашёл в своём тесте проблему: если очищать форму снаружи, main.js всё равно помнит ошибки — добавляю честный сброс формы (событие reset).
>
> Новая находка: при 1024 px появляется горизонтальная прокрутка… виновник — вращающаяся пунктирная орбита… этот дефект нашёл только улучшенный тест на промежуточной ширине (R-20). Исправляю.
>
> Интересно: предложенный ревьюером #a993ff всё ещё не проходит (4.44:1) там, где фон шейдера сильно фиолетовый… беру #b6a4ff: 5.21:1.
>
> Все ширины пройдены: 375, 768, 870, 910 → 53/53; 1024, 1280 → 50/50… D-04 перепроверен (92 px). Без JS контент виден… Пересчитал итоги: 21 принято, 4 исправлено, 1 отклонено.

(Shortened only where marked with "…"; every intermediate step is reflected in the commits `53b9f5c`, `6d4fba0` and the evidence files listed below.)

## Output used

- `src/js/boot.js` (new), `src/js/main.js` (refactored), `src/js/background.js`, `src/css/style.css`, `src/index.html`, `src/404.html`, `src/.htaccess`, `src/js/lang/{kk,ru,en}.js`, `scripts/deploy-ftp.sh`
- `tests/static-check.mjs` (46 checks), `tests/browser-check.js` (width-independent, restores state)
- docs: 01, 02, 03, 04, 05, requirements.csv, tests.csv (T-29…T-39)

## Problems found

1. Reviewer's R-01 fallback would have broken the scroll animation → corrected (`reveal-ready`).
2. Reviewer's R-05 colour still failed on violet backgrounds → corrected (`#b6a4ff`).
3. My first test clean-up did not reset `main.js` state, so errors came back after a language switch → added a `reset` handler to the form.
4. New defect D-08 (horizontal scroll at 1024 px) found by the new 1024 px test run → `overflow-x: clip` on `.hero`.
5. The InfinityFree file already on the hosting is the old version until redeploy.

## Changes made

- Refactoring: named constants instead of magic numbers; `FIELDS` table replaces three copy-pasted `if` checks; `format()` helper for translated templates; `formatMetric()` shared by the counter and the language switch; pointer work batched with `requestAnimationFrame`; scroll listener removed when done; dead code removed (`shine`, `counter-reset`, `.no-js`, `.count data-to`, `sub.done`).
- Fixes: see the table in docs/05_ai_review.md.

## Verification sources

- `node tests/static-check.mjs` → 46/46; `tests/browser-check.js` → 53/53 at 375, 768, 870, 910 px and 50/50 at 1024, 1280 px (docs/evidence/review/after-fixes-browser-check.txt); contrast script (docs/evidence/review/contrast-violet-after-R05.txt).
