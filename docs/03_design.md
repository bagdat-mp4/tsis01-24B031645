# Design

## Sitemap and wireframes

- Sitemap: [diagrams/sitemap.mmd](diagrams/sitemap.mmd)
- Desktop wireframe: [diagrams/wireframe-desktop.svg](diagrams/wireframe-desktop.svg)
- Mobile wireframe (375 px): [diagrams/wireframe-mobile.svg](diagrams/wireframe-mobile.svg)

```mermaid
flowchart TD
    ROOT["/ (index.html)?lang=kk|ru|en"] --> INTRO[#intro] & EDU[#education] & SUB[#subjects] & ACT[#activities]
    ROOT --> PRJ[#projects] & PLN[#plans] & CON[#contact] & PRV[#privacy]
    E404[404.html] -.-> ROOT
```

The site is one page with eight anchored sections plus a 404 page. Every section carries the `data-section` marker required by the automated checker.

## UML diagrams

| Diagram | Type | Editable source |
| --- | --- | --- |
| Language switching | Sequence (Mermaid) | [diagrams/sequence-language-switch.mmd](diagrams/sequence-language-switch.mmd) |
| Website components and hosting | Component (PlantUML) | [diagrams/component.puml](diagrams/component.puml) |
| Visitor and owner goals | Use-case (PlantUML) | [diagrams/usecase.puml](diagrams/usecase.puml) |

## Architecture and page structure

Static front-end, no build step, no server code. Files in `src/` are copied 1:1 into InfinityFree `htdocs/`.

```
src/
  index.html          semantic markup: header/nav, main > 8 sections, footer
  404.html            error page, uses the same language engine
  .htaccess           ErrorDocument 404, HTTPS redirect, security headers, UTF-8
  css/style.css       design tokens (CSS custom properties), layout, components, motion
  js/lang/kk.js       Kazakh dictionary   ┐
  js/lang/ru.js       Russian dictionary  ├ content, separated from presentation
  js/lang/en.js       English dictionary  ┘
  js/i18n.js          language engine
  js/background.js    WebGL animated gradient (with CSS fallback)
  js/main.js          mobile menu, scroll reveal, active nav link, subject filter, contact form, e-mail
  img/                photo (added later), favicon.svg
```

Markup structure (all landmarks are semantic):

`header > nav` (logo, section links, language buttons, menu button) → `main` → `section[data-section=intro|education|subjects|activities|projects|plans|contact|privacy]` → `footer`.

## Navigation

- Sticky glass header with anchor links to every section; the link of the section in view is highlighted (IntersectionObserver).
- Up to 1000 px wide (raised from 860 px after review R-02, so the Russian and Kazakh labels always fit) the links and language buttons move into a drop-down opened by the menu button (`data-testid="menu"`, `aria-expanded`, closes on Esc and on link click).
- First focusable element is a "Skip to content" link.
- Deep links work: `/#subjects`, `/?lang=en#projects`.

## Language switching

1. Every translatable element has `data-i18n="key"` (text) or `data-i18n-attr="attr:key"` (alt, aria-label, placeholder, content).
2. The HTML already contains English text. Without JavaScript the headings, texts and links are readable in English; the subject list, the achievement list, the e-mail address, the contact form and the language switch need JavaScript (corrected after review R-01 — the first version of this document claimed the whole page works without JS).
3. On load `i18n.js` chooses the language in this order: `?lang=` in URL → `localStorage` → browser language (`kk`, `ru`, else `en`).
4. `setLanguage(code)` fills all keys from `window.I18N[code]`, sets `<html lang>`, `<title>`, meta description and Open Graph tags, marks the active button with `aria-pressed="true"`, saves the choice in `localStorage` and updates the URL with `history.replaceState` (no reload, scroll position kept).
5. Buttons `data-testid="lang-kk|lang-ru|lang-en"` are in the header on every page, including 404.

Sequence: see [diagrams/sequence-language-switch.mmd](diagrams/sequence-language-switch.mmd).

## Storage

- No database and no server-side storage. Content is static in the three language files.
- Browser `localStorage` keeps only one value: the chosen language (`ba-lang`). Access is wrapped in try/catch, so private mode still works.
- The contact form stores nothing: it builds a `mailto:` link.
- Source of truth and backup: the public GitHub repository; the release is tag `v1.0`.

## Design decisions and trade-offs

### D-01. Translations in JavaScript dictionaries on one page (instead of three separate HTML copies)
- **Chosen:** one `index.html` + `lang/kk.js`, `ru.js`, `en.js`.
- **Pros:** one markup to maintain; switching is instant and keeps scroll position; works when opened from disk (no `fetch`), every key can be checked for presence in all three files.
- **Cons:** search engines mostly index the default (English) text; needs JavaScript for kk/ru and for the lists rendered from the dictionaries (without JS the static English text stays readable).
- **Rejected alternative:** `/kk/`, `/ru/`, `/en/` folders — better SEO, but three copies of markup to keep in sync and higher risk of untranslated or outdated text.

### D-02. Hand-written WebGL shader background (instead of Three.js / react-three-fiber / shadergradient)
- **Chosen:** ~120 lines of plain WebGL in `background.js`.
- **Pros:** about 4 KB instead of hundreds of KB; no React or build step; original visual (not a copied template); full control over pausing (hidden tab, off-screen, reduced motion).
- **Cons:** low-level code is harder to extend; no 3D models. If WebGL is unavailable, a static CSS gradient is shown instead.

### D-03. Contact form via `mailto:` (instead of PHP `mail()` or a third-party form service)
- **Chosen:** client-side validation, then the visitor's mail app opens with a pre-filled letter.
- **Pros:** no server code to secure (a PHP `mail()` form would need spam protection, rate limiting and server-side validation); no visitor data stored on my server; no third-party service, no API keys in the public repository.
- **Correction (2026-12-02):** the first version of this document said InfinityFree's free plan cannot send mail from PHP. The plan page seen during deployment lists "PHP mail() support", so that claim was wrong and was removed; the decision stays the same for the reasons above.
- **Cons:** the visitor needs a configured mail app; I cannot see messages that were not actually sent.

### D-04. Fonts with Kazakh Cyrillic support (corrected AI suggestion)
- The UI UX Pro Max skill suggested Exo / Roboto Mono and Space Grotesk / DM Sans. Space Grotesk and DM Sans have no Cyrillic glyphs, so Kazakh and Russian text would fall back to a system font.
- **Chosen:** Unbounded (headings), Manrope (body), JetBrains Mono (labels) — all include the Cyrillic Extended subset with ә, ғ, қ, ң, ө, ұ, ү, һ, і.
- **Trade-off:** one more font request; mitigated with `display=swap` and `preconnect`.

## Visual design

- Dark theme: background `#07070d`, text `#f4f4f8`, muted `#a3a3b8`, accent lime `#c6ff3d`, accent violet `#8b6cff`. Body text contrast ≥ 12:1, muted text ≥ 7:1, accent on dark ≥ 15:1.
- Glass cards (`backdrop-filter: blur`) over the animated gradient; hover lift 200 ms; scroll reveal 600 ms; everything disabled with `prefers-reduced-motion`.
- Touch targets ≥ 44 × 44 px; base font 16 px, line height 1.6.

## Reused components

No third-party code is included. External resources:

| Component | Source | License |
| --- | --- | --- |
| Unbounded, Manrope, JetBrains Mono | Google Fonts (HTTPS) | SIL OFL 1.1 |
| UI UX Pro Max skill (design guidance only, not shipped) | github.com/nextlevelbuilder/ui-ux-pro-max-skill | MIT |

See [LICENSES.md](../LICENSES.md).
