# Requirements baseline

Project: personal website of Bagdat Amantay (KBTU, Information Systems).
Machine-readable list of every requirement, story and acceptance criterion: [requirements.csv](requirements.csv).

## Target audience

| Audience | What they need from the site |
| --- | --- |
| Course teacher / assessor | Check required content, three languages, engineering evidence |
| Recruiters and internship coordinators (Kazakhstan, international) | Quickly see education, skills, achievements and a way to contact me |
| Hackathon teammates, classmates | Find my projects, GitHub and interests |
| Kazakh-, Russian- and English-speaking visitors | Read the whole site in their own language, on phone or laptop |

## User goals

1. Understand in under 10 seconds who I am (name, university, major, focus).
2. Switch language in one click from any page and stay at the same place.
3. Find education, completed subjects, achievements and projects without searching.
4. Contact me without me exposing a phone number or address.
5. Use the site comfortably on a 375 px phone, with keyboard only, or with reduced motion.

## Scope

In scope:
- One-page website with sections: intro, education, subjects, activities, projects, plans, contact, privacy, plus a 404 page.
- Kazakh (kk), Russian (ru) and English (en) for all text, buttons, validation messages and page metadata.
- Animated WebGL gradient background, scroll reveal animations, glass-style cards.
- Contact form with client-side validation that prepares an e-mail in the visitor's mail app (mailto).
- Deployment to an InfinityFree free subdomain over HTTPS.

## Constraints

- Free tools only: InfinityFree hosting and subdomain, GitHub public repository, no paid AI or vibe-coding subscription.
- InfinityFree free plan: static files + PHP, upload through File Manager / FTP, an anti-bot JavaScript check in front of every site (non-browser clients such as `curl` get a challenge page).
- No build step: files in `src/` are uploaded to `htdocs` as they are.
- Deadline: 6 December 2026, 23:59 (UTC+5). Individual work.
- Public repository: no secrets, phone number, address, grades, documents or private photos.

## Risks

| ID | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| RK-01 | Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) render wrongly | Medium | High | UTF-8 everywhere, fonts with Cyrillic Extended subset, check on deployed site |
| RK-02 | AI-generated text contains false or exaggerated claims | High | High | Every claim checked against my own records; facts only from my certificates and transcript list |
| RK-03 | Heavy animation makes the site slow on phones | Medium | Medium | WebGL pauses when tab hidden, low resolution canvas, CSS fallback, reduced-motion support |
| RK-04 | Oversharing personal data | Medium | High | Public / private / omitted classification in docs/02_content_privacy.md |
| RK-05 | InfinityFree downtime or slow activation of the subdomain | Medium | Medium | Deploy early, keep full source on GitHub as backup |
| RK-06 | Machine translation is wrong or unnatural | Medium | Medium | I review kk and ru myself; translations kept in separate files for easy fixing |

## Exclusions

- No login / authentication area (`has_auth: false`), so no private photos are published at all.
- No server-side database, blog, comments or analytics.
- No certificate images, credential IDs, grades or GPA.
- No custom paid domain.

## Requirements summary

Functional: FR-01 … FR-12. Non-functional: NFR-01 … NFR-08. User stories: US-01 … US-09. Acceptance criteria: AC-01 … AC-12.
Full text, priority and iteration of each item is in [requirements.csv](requirements.csv).

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | Language buttons KK / RU / EN on every main page | high |
| FR-02 | Switching language updates all text, `<html lang>`, title and meta description and remembers the choice | high |
| FR-03 | Intro section: name, role, short introduction | high |
| FR-04 | Education section: KBTU, major, year, previous school | high |
| FR-05 | Subjects section: completed courses with short accurate descriptions | high |
| FR-06 | Activities section: hobbies, achievements, extracurricular activities | high |
| FR-07 | Projects section with links only where safe to publish | high |
| FR-08 | Plans section: future study and career plans | medium |
| FR-09 | Contact section: e-mail, GitHub and validated contact form | high |
| FR-10 | Privacy statement section | high |
| FR-11 | Sticky navigation with anchors to every main section and a mobile menu; privacy statement linked from the footer (amended after review R-03) | high |
| FR-12 | Custom 404 page in three languages with a link home | low |
| NFR-01 | Responsive 375–1440 px, no horizontal scroll | high |
| NFR-02 | Accessibility: WCAG 2.1 AA contrast, keyboard, alt text, visible focus, reduced motion | high |
| NFR-03 | Usability: language change in one click, current language highlighted | medium |
| NFR-04 | Privacy: no phone, address, grades, documents, ID numbers | high |
| NFR-05 | Security: HTTPS-only assets, no secrets, input validation, security meta / headers | high |
| NFR-06 | Performance: Lighthouse mobile performance ≥ 80, page (without fonts) < 500 KB | medium |
| NFR-07 | Maintainability: content separated from markup in language files, no build step | medium |
| NFR-08 | Compatibility: latest Chrome, Safari, Firefox; mobile Safari / Chrome | medium |

## User stories (summary)

| ID | Story | Acceptance criteria |
| --- | --- | --- |
| US-01 | As a Kazakh-speaking visitor I want to read the whole site in Kazakh | AC-01, AC-02 |
| US-02 | As a returning visitor I want the site to remember my language | AC-03 |
| US-03 | As a recruiter I want to jump straight to education and achievements | AC-04, AC-05 |
| US-04 | As a mobile visitor I want a usable menu without sideways scrolling | AC-06 |
| US-05 | As a teacher I want to see completed subjects with real descriptions | AC-07 |
| US-06 | As a visitor I want to contact Bagdat without guessing his e-mail | AC-08, AC-09 |
| US-07 | As a keyboard user I want to reach every control | AC-10 |
| US-08 | As a visitor sensitive to motion I want animations turned off | AC-11 |
| US-09 | As a visitor with a wrong link I want a way back home | AC-12 |

## Backlog and iterations

Priority: MoSCoW (M = must, S = should, C = could).

| # | Backlog item | Covers | MoSCoW | Iteration | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Requirements, privacy classification, design and UML | T1–T3 | M | 1 | done |
| 2 | Semantic page skeleton with all 8 `data-section` blocks | FR-03…FR-10 | M | 1 | done |
| 3 | Language engine (kk/ru/en dictionaries, `html lang`, localStorage, `?lang=`) | FR-01, FR-02 | M | 1 | done |
| 4 | Responsive layout + mobile menu | FR-11, NFR-01 | M | 1 | done |
| 5 | WebGL gradient background + scroll reveal + reduced motion | NFR-02, NFR-06 | S | 2 | done |
| 6 | Contact form validation in three languages | FR-09 | M | 2 | done |
| 7 | 404 page | FR-12 | C | 2 | done |
| 8 | Deploy to InfinityFree, HTTPS check | T8 | M | 2 | done (2026-12-02) |
| 9 | Tests (≥ 12), manual test with another person, agentic review fixes | T6, T7 | M | 3 | done (2026-12-04) |
| 10 | Photo (added later by me), final evidence, tag v1.0 | T8 | S | 3 | done (2026-12-04) |

Iteration 1 (1–2 Dec 2026): items 1–4 — the site works in three languages on desktop and mobile.
Iteration 2 (2–4 Dec 2026): items 5–8 — visual polish, form, deployment.
Iteration 3 (4–6 Dec 2026): items 9–10 — quality, review, release.

Changes after each supervision checkpoint are recorded in [08_checkpoints.md](08_checkpoints.md).
