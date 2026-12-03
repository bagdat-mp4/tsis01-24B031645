#!/usr/bin/env python3
"""
Builds submission/01_Report.pdf and submission/03_AI_Evidence.pdf from the Markdown and CSV working sources
(the Submission Guide requires the PDFs to say the same thing as docs/*.md, docs/*.csv and ai/*.md).

Usage (from the repository root):   python3 scripts/build-submission.py
Needs: python-markdown, Google Chrome (headless, used only to print HTML to PDF).
Relative links are rewritten to the public GitHub repository so they work inside the PDF.
"""
import csv, html, json, os, re, subprocess, sys, tempfile, datetime
import markdown

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO_URL = "https://github.com/bagdat-mp4/tsis01-24B031645/blob/main/"
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
MD_EXT = ["tables", "fenced_code", "sane_lists", "attr_list"]

CSS = """
@page { size: A4; margin: 16mm 14mm 18mm; }
body { font-family: "Helvetica Neue", Arial, "Apple Color Emoji", sans-serif; font-size: 10pt; line-height: 1.45; color: #111; }
h1 { font-size: 20pt; margin: 0 0 8pt; color: #1b1464; }
h2 { font-size: 14pt; margin: 18pt 0 6pt; color: #1b1464; border-bottom: 1px solid #ccd; padding-bottom: 3pt; }
h3 { font-size: 11.5pt; margin: 12pt 0 4pt; }
h4 { font-size: 10.5pt; margin: 10pt 0 4pt; }
.part { page-break-before: always; }
.part:first-of-type { page-break-before: auto; }
.src { color: #667; font-size: 8.5pt; margin: -4pt 0 8pt; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0 10pt; font-size: 8.3pt; page-break-inside: auto; }
tr { page-break-inside: avoid; }
th, td { border: 1px solid #c8c8d8; padding: 3pt 4pt; vertical-align: top; text-align: left; word-break: break-word; }
th { background: #eef0fa; }
code { font-family: Menlo, monospace; font-size: 8.5pt; background: #f3f3f7; padding: 0 2pt; border-radius: 2pt; }
pre { background: #f6f6fa; border: 1px solid #e0e0ea; padding: 6pt; white-space: pre-wrap; word-break: break-word; font-size: 8pt; }
pre code { background: none; padding: 0; }
blockquote { margin: 6pt 0; padding: 2pt 10pt; border-left: 3px solid #b6a4ff; background: #faf9ff; }
blockquote h1, blockquote h2 { font-size: 11.5pt; border: 0; color: #333; }
img { max-width: 100%; }
.shots { display: flex; flex-wrap: wrap; gap: 8pt; }
.shots figure { margin: 0; width: 48%; page-break-inside: avoid; }
.shots figure.narrow { width: 23%; }
.shots figcaption { font-size: 8pt; color: #555; }
.cover { text-align: left; margin-top: 60pt; }
.cover h1 { font-size: 26pt; }
.cover table { width: auto; font-size: 10pt; }
.cover td { border: 0; padding: 2pt 12pt 2pt 0; }
a { color: #2a3bd1; text-decoration: none; }
@page wide { size: A4 landscape; margin: 12mm 12mm 14mm; }
.wide { page: wide; }
.wide table { font-size: 7.6pt; }
td.nw, th.nw { white-space: nowrap; word-break: normal; }
"""


def rewrite_links(text_html, md_path):
    """Relative href/src → GitHub URL (href) or absolute file URL (img src, so Chrome can embed it)."""
    base = os.path.dirname(md_path)

    def fix(m):
        attr, url = m.group(1), m.group(2)
        if re.match(r"^(https?:|mailto:|#|data:|file:)", url):
            return m.group(0)
        path, _, frag = url.partition("#")
        abs_path = os.path.normpath(os.path.join(base, path))
        if attr == "src":
            return f'{attr}="file://{abs_path}"'
        rel = os.path.relpath(abs_path, ROOT)
        return f'{attr}="{REPO_URL}{rel}{"#" + frag if frag else ""}"'

    return re.sub(r'(href|src)="([^"]+)"', fix, text_html)


def md_part(rel_path, title=None):
    path = os.path.join(ROOT, rel_path)
    text = open(path, encoding="utf-8").read()
    text = re.sub(r"^---\n(.*?)\n---\n", lambda m: "```yaml\n" + m.group(1) + "\n```\n", text, flags=re.S)  # front matter visible
    body = markdown.markdown(text, extensions=MD_EXT)
    body = rewrite_links(body, path)
    src = f'<p class="src">Source: <a href="{REPO_URL}{rel_path}">{rel_path}</a></p>'
    if title:
        return f'<section class="part"><h1>{html.escape(title)}</h1>{src}{body}</section>'
    # put the source line right after the first heading of the file
    return '<section class="part">' + re.sub(r"(</h1>)", r"\1" + src, body, count=1) + "</section>"


def csv_part(rel_path, title, cols=None):
    rows = list(csv.reader(open(os.path.join(ROOT, rel_path), encoding="utf-8")))
    head, data = rows[0], rows[1:]
    idx = [head.index(c) for c in cols] if cols else list(range(len(head)))
    short = {"id", "type", "parent", "priority", "iteration", "test_id", "ac_id", "result", "date"}
    cls = lambda i: ' class="nw"' if head[i] in short else ""
    th = "".join(f"<th{cls(i)}>{html.escape(head[i])}</th>" for i in idx)
    trs = "".join("<tr>" + "".join(f"<td{cls(i)}>{html.escape(r[i])}</td>" for i in idx) + "</tr>" for r in data)
    return (f'<section class="part wide"><h1>{html.escape(title)}</h1>'
            f'<p class="src">Source: <a href="{REPO_URL}{rel_path}">{rel_path}</a> — {len(data)} rows</p>'
            f"<table><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table></section>")


def shots_part(title, items):
    figs = ""
    for rel, cap, narrow in items:
        p = os.path.join(ROOT, rel)
        if os.path.exists(p):
            figs += f'<figure class="{"narrow" if narrow else ""}"><img src="file://{p}"><figcaption>{html.escape(cap)} — <code>{rel}</code></figcaption></figure>'
    return f'<section class="part"><h1>{html.escape(title)}</h1><div class="shots">{figs}</div></section>'


def cover(title, subtitle):
    d = json.load(open(os.path.join(ROOT, "submission.json"), encoding="utf-8"))
    sha = subprocess.run(["git", "-C", ROOT, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    tag = subprocess.run(["git", "-C", ROOT, "rev-parse", "-q", "--verify", "v1.0^{commit}"], capture_output=True, text=True).stdout.strip()
    rows = [("Student", f'{d["full_name"]} ({d["student_id"]})'), ("Group", d["group"]),
            ("Course", "CSCI2208 Software Engineering — TSIS #01"),
            ("Website", d["site_url"]), ("Repository", d["repo_url"]),
            ("Release", f'{d["release_tag"]} → {tag}' if tag else f'{d["release_tag"]} (this PDF is part of the tagged commit; its full SHA is in submission/04_Demo.txt; built on top of {sha[:12]})'),
            ("AI tool", d["vibe_platform"]),
            ("Built", datetime.datetime.now().strftime("%Y-%m-%d %H:%M") + " from the Markdown/CSV sources in the repository")]
    trs = "".join(f"<tr><td style=\"white-space:nowrap\"><b>{k}</b></td><td>{html.escape(v)}</td></tr>" for k, v in rows)
    return f'<section class="cover"><h1>{html.escape(title)}</h1><p>{html.escape(subtitle)}</p><table>{trs}</table></section>'


def to_pdf(parts, out_rel):
    doc = f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{out_rel}</title><style>{CSS}</style></head><body>{"".join(parts)}</body></html>'
    keep = os.environ.get("KEEP_HTML_DIR")          # optional: keep the HTML for visual checks
    if keep:
        os.makedirs(keep, exist_ok=True)
        open(os.path.join(keep, os.path.basename(out_rel).replace(".pdf", ".html")), "w", encoding="utf-8").write(doc)
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, "doc.html")
        open(src, "w", encoding="utf-8").write(doc)
        out = os.path.join(ROOT, out_rel)
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}/profile",
                        "--allow-file-access-from-files", "--no-pdf-header-footer", f"--print-to-pdf={out}", f"file://{src}"],
                       check=True, capture_output=True, timeout=180)
    print(f"{out_rel}: {os.path.getsize(os.path.join(ROOT, out_rel)) // 1024} KB")


def main():
    report = [
        cover("TSIS #01 — Report", "Vibe-coded trilingual personal website: requirements, privacy and ethics, design, testing, AI review, deployment and reflection."),
        md_part("README.md"),
        md_part("docs/01_requirements.md"),
        csv_part("docs/requirements.csv", "Requirements, user stories and acceptance criteria (requirements.csv)"),
        md_part("docs/02_content_privacy.md"),
        md_part("docs/03_design.md"),
        shots_part("Wireframes", [("docs/diagrams/wireframe-desktop.svg", "Desktop wireframe", False), ("docs/diagrams/wireframe-mobile.svg", "Mobile wireframe (375 px)", True)]),
        md_part("docs/diagrams/sitemap.mmd", "Sitemap — Mermaid source"),
        md_part("docs/diagrams/sequence-language-switch.mmd", "Sequence diagram: language switching — Mermaid source"),
        md_part("docs/diagrams/component.puml", "Component diagram — PlantUML source"),
        md_part("docs/diagrams/usecase.puml", "Use-case diagram — PlantUML source"),
        md_part("docs/04_testing.md"),
        csv_part("docs/tests.csv", "Executed tests and traceability (tests.csv)", ["test_id", "ac_id", "category", "expected", "actual", "result", "date", "evidence", "fix"]),
        md_part("docs/05_ai_review.md"),
        md_part("docs/06_deployment.md"),
        shots_part("Launch and test evidence (screenshots)", [
            ("docs/evidence/deploy/live-desktop-ru-with-photo.jpg", "Live site, desktop, Russian", False),
            ("docs/evidence/deploy/live-desktop-kk.jpg", "Live site, desktop, Kazakh", False),
            ("docs/evidence/deploy/live-mobile-375-ru.jpg", "Live site, 375 px, Russian", True),
            ("docs/evidence/deploy/live-mobile-hobby-photos-ru.jpg", "Live site, 375 px, hobby photos", True),
            ("docs/evidence/deploy/live-404-mobile-ru.jpg", "Live 404 page", True),
            ("docs/evidence/tests/t10-keyboard-skip-link-focus.jpg", "Keyboard: skip link focus (T-10)", False),
            ("docs/evidence/review/r02-header-870-ru-before.png", "Review R-02 before the fix: header at 870 px", False),
            ("docs/evidence/deploy/filemanager-htdocs-after-upload.jpg", "InfinityFree File Manager: htdocs after upload", False),
        ]),
        md_part("docs/07_reflection.md"),
        md_part("docs/08_checkpoints.md"),
        md_part("LICENSES.md"),
    ]
    # Diagram sources are not Markdown: show them as code blocks
    for i, p in enumerate(report):
        if "— Mermaid source" in p or "— PlantUML source" in p:
            m = re.search(r'Source: <a href="[^"]+">([^<]+)</a>', p)
            code = html.escape(open(os.path.join(ROOT, m.group(1)), encoding="utf-8").read())
            title = re.search(r"<h1>(.*?)</h1>", p).group(1)
            report[i] = f'<section class="part"><h1>{title}</h1><p class="src">Source: <a href="{REPO_URL}{m.group(1)}">{m.group(1)}</a> (editable)</p><pre><code>{code}</code></pre></section>'
    to_pdf(report, "submission/01_Report.pdf")

    exchanges = sorted(f for f in os.listdir(os.path.join(ROOT, "ai")) if re.fullmatch(r"exchange-\d\d\.md", f))
    evidence = [cover("TSIS #01 — AI Evidence", f"Exact prompts and complete responses of {len(exchanges)} AI exchanges, with my evaluation (output used, problems found, changes made, verification).")]
    evidence += [md_part(f"ai/{f}", f"AI exchange {f[9:11]}") for f in exchanges]
    evidence += [md_part("docs/05_ai_review.md"), md_part("docs/evidence/initial-prompt.md")]
    to_pdf(evidence, "submission/03_AI_Evidence.pdf")


if __name__ == "__main__":
    sys.exit(main())
