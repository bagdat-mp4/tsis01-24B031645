// Static automated checks for the website in src/ (T6).
// Run from the repository root:  node tests/static-check.mjs
// Exit code 1 if any check fails. No dependencies.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { execSync } from "node:child_process";
import vm from "node:vm";

const SRC = "src";
const results = [];
const check = (id, name, ok, detail = "") => results.push({ id, name, ok: !!ok, detail });

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk(SRC);
const textFiles = files.filter((f) => /\.(html|css|js|svg|htaccess)$/.test(f) || f.endsWith(".htaccess"));
const htmlFiles = files.filter((f) => f.endsWith(".html"));

// ---- S-01 page basics: charset, viewport, title, lang (NFR-05, checker rules)
for (const f of htmlFiles) {
  const h = readFileSync(f, "utf8");
  check("S-01", `${f}: meta charset utf-8`, /<meta charset="utf-8">/i.test(h));
  check("S-01", `${f}: viewport meta`, /<meta name="viewport" content="width=device-width, initial-scale=1">/.test(h));
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  check("S-01", `${f}: meaningful <title>`, title.trim().length >= 10, title);
  check("S-01", `${f}: <html lang>`, /<html lang="(kk|ru|en)">/.test(h));
  check("S-01", `${f}: language buttons lang-kk/ru/en`, ["lang-kk", "lang-ru", "lang-en"].every((t) => h.includes(`data-testid="${t}"`)));
  // every <img> has alt
  const imgs = h.match(/<img\b[^>]*>/g) || [];
  check("S-01", `${f}: every <img> has alt (${imgs.length} images)`, imgs.every((i) => /\balt="[^"]+"/.test(i)));
}

// ---- S-02 required markers on the main page
const index = readFileSync(join(SRC, "index.html"), "utf8");
const SECTIONS = ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"];
const missingSections = SECTIONS.filter((s) => !index.includes(`data-section="${s}"`));
check("S-02", "index.html: all 8 data-section blocks", missingSections.length === 0, missingSections.join(","));
check("S-02", 'index.html: mobile menu button data-testid="menu"', index.includes('data-testid="menu"'));

// ---- S-03 no insecure http:// URLs in shipped files (NFR-05)
const insecure = textFiles.flatMap((f) =>
  (readFileSync(f, "utf8").match(/http:\/\/[^\s"')]+/g) || [])
    .filter((u) => !u.startsWith("http://www.w3.org/")) // XML namespace identifiers, not requests
    .map((u) => `${f}: ${u}`));
check("S-03", "no http:// resources or links in src/", insecure.length === 0, insecure.join(" | "));

// ---- S-04 all local href/src targets exist
const broken = [];
for (const f of htmlFiles) {
  const h = readFileSync(f, "utf8");
  for (const [, url] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#|data:)/.test(url)) continue;
    const clean = url.split(/[?#]/)[0];
    if (!clean) continue;
    const target = clean.startsWith("/") ? join(SRC, clean) : resolve(dirname(f), clean);
    if (!existsSync(target)) broken.push(`${f} → ${url}`);
  }
}
check("S-04", "all local links and assets exist", broken.length === 0, broken.join(" | "));

// ---- S-05 translation dictionaries: same keys, no empty values, same subject codes (FR-02, NFR-07)
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const l of ["kk", "ru", "en"]) vm.runInContext(readFileSync(join(SRC, "js/lang", `${l}.js`), "utf8"), sandbox);
const I = sandbox.window.I18N;
const base = Object.keys(I.en);
for (const l of ["kk", "ru"]) {
  const keys = Object.keys(I[l]);
  const missing = base.filter((k) => !keys.includes(k));
  const extra = keys.filter((k) => !base.includes(k));
  check("S-05", `${l}.js has exactly the keys of en.js (${base.length})`, !missing.length && !extra.length, `missing: ${missing} extra: ${extra}`);
  const codes = (d) => d["sub.items"].map((s) => s.code).join();
  check("S-05", `${l}.js subjects have the same codes as en.js`, codes(I[l]) === codes(I.en));
}
const empty = ["kk", "ru", "en"].flatMap((l) => Object.entries(I[l]).filter(([, v]) => typeof v === "string" && !v.trim()).map(([k]) => `${l}:${k}`));
check("S-05", "no empty translation strings", empty.length === 0, empty.join(","));
// R-20: collect keys from every HTML page; data-i18n-attr may hold several "attr:key" pairs; data-title-key too
const usedKeys = htmlFiles.flatMap((f) => {
  const h = readFileSync(f, "utf8");
  return [
    ...[...h.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]),
    ...[...h.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap((m) => m[1].split(";").map((pair) => pair.split(":")[1].trim())),
    ...[...h.matchAll(/data-title-key="([^"]+)"/g)].map((m) => m[1]),
  ];
});
const jsKeys = [...readFileSync(join(SRC, "js/main.js"), "utf8").matchAll(/I18n\.t\("([a-z0-9.]+)"\)|(?:setStatus|showError)\([^,)]*?"([a-z0-9.]+)"/gi)].map((m) => m[1] || m[2]);
const unknown = [...new Set([...usedKeys, ...jsKeys])].filter((k) => !(k in I.en));
check("S-05", `every key used in HTML pages and main.js exists (${new Set([...usedKeys, ...jsKeys]).size} keys)`, unknown.length === 0, unknown.join(","));
// strings identical in all languages are allowed only for brand names / formats
const same = base.filter((k) => typeof I.en[k] === "string" && I.en[k] === I.kk[k] && I.en[k] === I.ru[k]);
check("S-05", "untranslated strings only from allow-list", same.every((k) => ["con.email", "con.github", "con.linkedin", "con.mailPh"].includes(k)), same.join(","));

// ---- S-06 privacy: no phone numbers, Student ID, credential IDs, grades words (NFR-04)
const allSrc = textFiles.map((f) => readFileSync(f, "utf8")).join("\n");
const phone = allSrc.match(/(\+7|8)[\s(-]*7\d{2}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}/g);
check("S-06", "no Kazakh phone numbers in src/", !phone, phone && phone.join(","));
// The course requires the repository name tsis01-<StudentID>, so the ID may appear only inside that URL (defect D-06).
const idOutsideRepoUrl = allSrc.replaceAll("github.com/bagdat-mp4/tsis01-24B031645", "").includes("24B031645");
check("S-06", "Student ID not shown on the site (only inside the required repository URL)", !idOutsideRepoUrl);
check("S-06", "certificate credential IDs not published", !/9D5CD791FF0F|584a8e75|XKBEE01T/i.test(allSrc));
// photos must not carry EXIF/XMP metadata (camera, GPS location)
const photos = files.filter((f) => /\.(jpe?g|webp|png)$/i.test(f));
const withMeta = photos.filter((f) => { const b = readFileSync(f); return b.includes("Exif") || b.includes("GPS") || b.includes("<x:xmpmeta"); });
check("S-06", `photos have no EXIF/GPS/XMP metadata (${photos.length} files)`, withMeta.length === 0, withMeta.join(","));
check("S-06", "no GPA / grade wording", !/\bGPA\b|\bgrade:|оценка:/i.test(allSrc));
// Note (R-19): this only stops naive HTML scrapers; the address is public by the owner's decision and is assembled in main.js.
check("S-06", "e-mail not written as plain text in HTML or language files", !/amantabagdat9@gmail\.com/.test(textFiles.filter((f) => !f.endsWith("main.js")).map((f) => readFileSync(f, "utf8")).join()));

// ---- S-07 security: CSP, no inline scripts/styles, no secrets in git history (NFR-05)
for (const f of htmlFiles) {
  const h = readFileSync(f, "utf8");
  check("S-07", `${f}: Content-Security-Policy meta`, /http-equiv="Content-Security-Policy"/.test(h));
  check("S-07", `${f}: no inline <script> code`, !/<script(?![^>]*\bsrc=)[^>]*>/.test(h));
  check("S-07", `${f}: no inline style attributes`, !/\sstyle="/.test(h));
}
check("S-07", "external links opened in new tab use rel=noopener (all pages)", htmlFiles.every((f) => !/target="_blank"(?![^>]*rel="noopener)/.test(readFileSync(f, "utf8"))));
const csps = htmlFiles.map((f) => (readFileSync(f, "utf8").match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1]);
check("S-07", "CSP meta is identical on all pages (R-17)", csps.every((c) => c && c === csps[0]));
let history = "";
try { history = execSync("git log -p --all", { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }); } catch { /* not a git repo */ }
const secretRe = /(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|password\s*[:=]\s*["'][^"']{4,})/i;
check("S-07", "no tokens, keys or passwords in the whole git history", history && !secretRe.test(history));
const ht = readFileSync(join(SRC, ".htaccess"), "utf8");
check("S-07", ".htaccess: HTTPS redirect, 404 page, nosniff, CSP header with frame-ancestors", /RewriteRule \^ https:/.test(ht) && /ErrorDocument 404/.test(ht) && /nosniff/.test(ht) && /Content-Security-Policy ".*frame-ancestors 'none'"/.test(ht));
check("S-07", "contact form cannot submit natively without JS (hidden, method=post) (R-11)", /<form[^>]*id="contact-form"[^>]*method="post"[^>]*hidden/.test(index));

// ---- S-08 accessibility basics in markup (NFR-02)
check("S-08", "skip link is the first focusable element", /<body[^>]*>\s*<a class="skip-link" href="#main"/.test(index));
check("S-08", "boot.js loads before deferred scripts on every page, CSS hides content only under .js (R-01)",
  htmlFiles.every((f) => /<script src="\/?js\/boot\.js[^"]*"><\/script>/.test(readFileSync(f, "utf8"))) &&
  !/^\.reveal\s*\{[^}]*opacity:\s*0/m.test(readFileSync(join(SRC, "css/style.css"), "utf8")));
check("S-08", "no role=alert on field errors; subject grid is not a live region (R-07, R-10)", !/role="alert"/.test(index) && !/id="subject-grid"[^>]*aria-live/.test(index));
const fields = ["f-name", "f-mail", "f-msg"];
check("S-08", "every form field has a <label for>", fields.every((id) => index.includes(`<label for="${id}"`)));
check("S-08", "CSS honours prefers-reduced-motion", /@media \(prefers-reduced-motion: reduce\)/.test(readFileSync(join(SRC, "css/style.css"), "utf8")));
check("S-08", "background.js honours prefers-reduced-motion", readFileSync(join(SRC, "js/background.js"), "utf8").includes("prefers-reduced-motion"));

// ---- S-09 performance budget: shipped files without web fonts < 500 KB (NFR-06)
const total = files.reduce((n, f) => n + statSync(f).size, 0);
check("S-09", `total size of src/ = ${(total / 1024).toFixed(1)} KB (< 500 KB)`, total < 500 * 1024);

// ---- report
let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.id}  ${r.name}${!r.ok && r.detail ? `  →  ${r.detail}` : ""}`);
}
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
