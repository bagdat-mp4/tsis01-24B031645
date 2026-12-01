# TSIS #01 personal website

## Student

- **Name:** Amantay Bagdat (Бағдат Амантай)
- **Student ID:** 24B031645
- **Group:** Thu, 14 - 17
- **Programme:** Information Systems, KBTU, 3rd year
- **Course:** CSCI2208 Software Engineering, Fall 2026

## Links

- **Website (HTTPS):** _will be added after deployment to InfinityFree_
- **Repository:** https://github.com/bagdat-mp4/tsis01-24B031645
- **Release:** tag `v1.0`
- **AI tool:** Claude Code (desktop app), model Claude Opus 5.5

## Scope

A one-page personal website in **Kazakh, Russian and English** with sections intro, education, subjects, activities, projects, plans, contact and privacy, plus a 404 page.
Animated WebGL gradient background, glass cards, scroll animations, contact form with validation (opens the visitor's mail app).
No login, no database, no analytics. Details: [docs/01_requirements.md](docs/01_requirements.md).

## How to run

No build step and no dependencies.

```bash
# from the repository root
python3 -m http.server 8080 --directory src
# open http://localhost:8080/?lang=kk
```

Deploy: upload the **contents** of `src/` (including `.htaccess`) into `htdocs/` of the InfinityFree account through File Manager or FTP. See [docs/06_deployment.md](docs/06_deployment.md).

Quick checks:

```bash
# every translation key exists in kk, ru and en + JS syntax
node -e 'global.window={};["kk","ru","en"].forEach(l=>require("./src/js/lang/"+l+".js"));const I=window.I18N,b=Object.keys(I.en);["kk","ru"].forEach(l=>console.log(l,b.filter(k=>!(k in I[l]))))'
for f in src/js/*.js src/js/lang/*.js; do node --check "$f"; done
```

## Repository map

```
README.md, AGENTS.md, LICENSES.md, submission.json
src/                    website = contents of htdocs/
  index.html, 404.html, .htaccess
  css/style.css
  js/i18n.js            language engine
  js/main.js            menu, animations, lists, contact form
  js/background.js      WebGL gradient
  js/lang/{kk,ru,en}.js all texts (content separated from markup)
  img/                  favicon (photo will be added)
tests/                  static-check.mjs (Node), browser-check.js (paste in DevTools console)
docs/                   T1–T8 documentation, requirements.csv, tests.csv
  diagrams/             Mermaid / PlantUML sources, wireframes (SVG)
  evidence/             screenshots, initial prompt, first output
ai/                     exchange-NN.md — AI conversations
submission/             PDFs, presentation, demo info
```

> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.
