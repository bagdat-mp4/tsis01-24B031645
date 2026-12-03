# Content, privacy and ethics

## Content inventory (kk, ru, en)

All texts live in `src/js/lang/kk.js`, `src/js/lang/ru.js`, `src/js/lang/en.js`. Every key exists in all three files (checked by the test T-05 in [tests.csv](tests.csv)).

| Block (`data-section`) | Content | kk | ru | en | Source / owner |
| --- | --- | --- | --- | --- | --- |
| Navigation, buttons, form labels, validation messages, title, meta description | UI text | ✓ | ✓ | ✓ | written by me with AI help, reviewed by me |
| intro | Name, role, short introduction, profile photo (alt text in 3 languages) | ✓ | ✓ | ✓ | me |
| education | KBTU, Information Systems, 3rd year (2024 – now); School No. 15, Talgar district, Almaty region; languages: Kazakh native, Russian C1, English B1, Chinese beginner | ✓ | ✓ | ✓ | me (language levels are my own self-assessment) |
| subjects | 12 completed courses + 4 current courses (code, name, description) — count corrected after review R-24 | ✓ | ✓ | ✓ | course list from my KBTU study plan; descriptions written by me (no grades) |
| activities | Hobbies (running, football, films), strength (connecting with people), Decentrathon 6.0, HackerRank SQL (Basic), Cisco Data Analytics, IBM Data Fundamentals | ✓ | ✓ | ✓ | me; facts checked against my certificates (not published) |
| projects | KitAi (Decentrathon 6.0), this website | ✓ | ✓ | ✓ | me |
| plans | Study and career plans | ✓ | ✓ | ✓ | me |
| contact | E-mail, GitHub, LinkedIn, contact form | ✓ | ✓ | ✓ | me |
| privacy | Privacy statement | ✓ | ✓ | ✓ | me |
| 404 page | Error text and link home | ✓ | ✓ | ✓ | me |

### Visual and external items

| Item | Source | Owner | License |
| --- | --- | --- | --- |
| Animated gradient background (WebGL shader) | written for this project | me | project license (MIT) |
| "ba." logo (inline SVG; replaced the first "BA" monogram on 2026-12-03 at my request) | written for this project | me | project license (MIT) |
| Icons (GitHub, mail, arrow, menu) | hand-written inline SVG paths, simple geometric shapes | me | project license (MIT) |
| Fonts Unbounded, Manrope, JetBrains Mono | Google Fonts (fonts.googleapis.com, HTTPS) — Google receives the visitor's IP address; disclosed in the privacy statement (review R-04) | font authors | SIL Open Font License 1.1 |
| Profile photo `src/img/bagdat.webp` | my own selfie, cropped to 600×600 and re-encoded (EXIF/GPS metadata removed) | me | own photo |
| Hobby photos `src/img/hobby-running.webp`, `src/img/hobby-football.webp` | my own photos, cropped to 480×600, metadata removed; captions and alt text in kk/ru/en | me | own photos |
| KBTU logo `src/img/kbtu-logo.webp` | Youthall KBTU profile page (see LICENSES.md) | KBTU | trademark, nominative use |

Full list: [LICENSES.md](../LICENSES.md).

## Public / private / omitted

| Personal detail | Decision | Reason |
| --- | --- | --- |
| Full name (Bagdat Amantay / Бағдат Амантай) | public | needed to identify the site owner |
| University, major, year | public | required content |
| Previous school (No. 15, Talgar district) | public | required content; only school number and district, no address |
| Completed course names | public | required content |
| Grades, GPA, transcript | omitted | forbidden by assignment rules |
| Student ID | private (visible only inside the repository URL) | not shown as text on the site; the course requires the public repository name `tsis01-<StudentID>`, so it appears inside the GitHub link of the "This website" project (found by check S-06, defect D-06) |
| E-mail address | public | chosen contact method |
| Phone number | omitted | forbidden; not needed |
| Home address, date of birth | omitted | not needed, privacy risk |
| Certificates (images, credential IDs, QR codes) | omitted | documents are not published; achievements are described in text only |
| Hackathon team members' names | omitted | no permission from teammates; only the team name "KitAi" is mentioned |
| Hobbies | public | required content |
| Profile photo | public | my own photo, only me in the picture; metadata (EXIF/GPS) removed before publishing (checked: no EXIF/XMP in the file) |
| LinkedIn profile | public | professional link chosen by me |
| Language levels, strengths | public | self-described, no certificates claimed |
| Hosting / GitHub passwords | private | never committed, never submitted |

## Permissions

- No other person's name, photo or personal information is published.
- The team name "KitAi" and the shared hackathon result are mentioned. If a teammate objects, the result line will be removed.
- Organizer names (Decentrathon, HackerRank, Cisco, IBM) are mentioned as plain text only; their logos are **not** used.
- The KBTU logo is shown next to my university (added 2026-12-02 at my request). It is KBTU's trademark, used only to identify where I study; source and owner are recorded in LICENSES.md.
- Hobby photos show only my own hands, feet, watch and ball — no other people. A photo from a film set was **omitted** (my decision, 2026-12-02): other crew members are visible and the production's permission is not confirmed. It was never added to the repository.

## Risk assessment: oversharing, copyright, false claims, bias, account security

| Risk | What could go wrong | Control |
| --- | --- | --- |
| Oversharing | Publishing phone, address, ID or documents that enable identity theft or spam | Classification table above; NFR-04; test T-13 searches the built site for digits that look like a phone number and for the Student ID |
| Copyright | Using logos, photos or templates I have no right to | My own SVG/shader and photos, OFL fonts; the only third-party logo is KBTU's (nominative use, owner and source recorded); every reused item listed in LICENSES.md |
| False claims | AI writes "winner", "expert", inflated numbers | Every claim checked against my certificate or course list; hackathon described as "participant / team captain" with the exact numbers from our submission. **Owner correction, 2026-12-03:** the AI-written intro ("from SQL queries to GPU kernels", "AI engineering & data") and the AI-focused plans did not describe me; I asked to replace them in kk/ru/en with my real direction — data analytics and business analytics, for example in a bank; Triton, QLoRA and WebGL were removed from the skills ticker (T-49) |
| Bias in generated text | AI uses stereotypes or overly promotional tone, or a lower-quality Kazakh translation | I re-read all three languages; Kazakh text reviewed by me as a native speaker |
| Account security | Leaking hosting / GitHub credentials through the public repo | `.gitignore` for `.env`, no credentials in files or commits, 2FA on GitHub, unique InfinityFree password, `git log -p` checked before tagging |
| Spam to my e-mail | E-mail address scraped from the page | The address is public by my decision. It is assembled in JavaScript, which only stops naive HTML scrapers (wording corrected after review R-19); the contact form uses mailto and stores nothing |
| Third parties | Visitor data sent to others | Disclosed in the privacy statement (review R-04): Google Fonts receives the IP address; InfinityFree sets the technical anti-bot cookie `__test` and keeps standard server logs; no analytics, ads or trackers of my own |

## Contact method

- **E-mail** (assembled by JavaScript, link `mailto:`) and **GitHub profile** link.
- **Contact form**: validates name, e-mail and message in the browser, then opens the visitor's own mail application with a pre-filled letter. No data is sent to or stored on my server, so no personal data of visitors is collected.
- No phone number, no messenger number.
