# Initial prompt and first usable output (T4)

- **Date:** 2026-12-01
- **Tool:** Claude Code (Claude desktop app, Code tab)
- **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
- **Workflow:** agentic — the assistant read the assignment PDFs and course template, then wrote files directly into this repository.

## Context given to the AI before the prompt (context engineering)

1. Assignment PDF "Lesson 14 - Software Engineering - TSIS 01" and "TSIS #01 Submission Guide" (requirements, automated-check markers, repository structure).
2. Course template `tsis01-template.zip` (folder structure, empty docs).
3. My personal data, written by me in chat:

```
24B031645
Amantay Bagdat
Thu, 14 - 17
bagdat-mp4
Information Systems 3 course
Школа номер 15 Алматы облысы талгар ауданы
менде хобби жугыру сосын кино корген унайды
мен футболды унатам
```

4. Screenshots I attached: my KBTU course list by semester (without grades), my LinkedIn description of the Decentrathon 6.0 hackathon project, my Decentrathon / HackerRank / Cisco / IBM certificates (used only to check facts — not published).
5. Design wishes (my answer to the AI's question about the stack): "мне нужно сайт был анимирование и красивый отличался осталных" (I want the site animated, beautiful and different from others).
6. Design system suggestions from the UI UX Pro Max skill (run locally).

## Exact initial prompt that generated the first version

```
amantabagdat9@gmail.com казырше осыларды жаса фотоны сосын косам
```

Translation: "amantabagdat9@gmail.com — for now make these (the requirements, design and site), I will add the photo later."

## First usable output

Generated in one agentic session on 2026-12-01 (commit "feat: first trilingual version of the site" in git history):

- `docs/01_requirements.md`, `docs/requirements.csv`, `docs/02_content_privacy.md`, `docs/03_design.md`, `docs/diagrams/*`
- `src/index.html`, `src/404.html`, `src/.htaccess`, `src/css/style.css`, `src/js/i18n.js`, `src/js/main.js`, `src/js/background.js`, `src/js/lang/{kk,ru,en}.js`, `src/img/favicon.svg`

Screenshots of the first usable output (local preview, http://localhost:8080):

| File | What it shows |
| --- | --- |
| [first-output-desktop-ru.jpg](first-output-desktop-ru.jpg) | Desktop hero in Russian |
| [first-output-mobile-375-kk.jpg](first-output-mobile-375-kk.jpg) | 375 px phone, Kazakh, Kazakh letters render correctly |
| [first-output-mobile-menu-kk.jpg](first-output-mobile-menu-kk.jpg) | Mobile menu open with KK / RU / EN buttons |
| [first-output-desktop-activities-en.jpg](first-output-desktop-activities-en.jpg) | Activities section in English |
| [defect-01-error-color-before.jpg](defect-01-error-color-before.jpg) | Defect found in first output: form error text was grey instead of red |

## Problems found in the first output and fixed during the same session

| # | Problem | Fix |
| --- | --- | --- |
| 1 | Validation errors were grey: `.card p` rule overrode `.field-error` colour | Raised specificity: `.card .field-error`, `.card .form-status` |
| 2 | After a fast jump to the bottom some sections stayed invisible (scroll reveal waited for IntersectionObserver) | Added a scroll "sweep" fallback that reveals everything above the fold |
| 3 | Old JS stayed in browser cache after edits | Added `?v=1` versions to CSS/JS links |
| 4 | Opening `/#subjects` did not land on the section because lists are rendered by JS | Re-scroll to the hash after lists are rendered |
| 5 | Inline `style="margin-left:auto"` in 404.html would be blocked by the Content-Security-Policy | Replaced by CSS class `.push-right` |
