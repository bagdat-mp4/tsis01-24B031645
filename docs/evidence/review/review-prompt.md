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
