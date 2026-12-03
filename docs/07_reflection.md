# Reflection (400-600 words)

_Drafted with AI assistance (Claude Code) from the project log; facts checked against the commits, tests and evidence files._

## From first prompt to launch

My first prompt was only "explain the assignment fully". The agent turned the two PDFs into a checklist, and that checklist became my requirements: 12 functional and 8 non-functional requirements, 9 user stories and 12 acceptance criteria. The first version of the site appeared after one short prompt, but it was built on that context, not on the prompt alone. I learned that the quality of the result depended much more on the context I gave — requirements, my real data, my course list and certificates — than on clever wording.

The site changed a lot after the first output. I asked for animation libraries like react-three-fiber; we replaced them with a small hand-written WebGL shader because the hosting has no build step. The design skill suggested fonts without Cyrillic, so Kazakh letters would have broken; we chose other fonts. Later I added my photo, language levels, LinkedIn, the KBTU logo and hobby photos. I decided not to publish a photo from a film set because other people are visible. I also had to correct the AI's text about me: it said I enjoy everything "from SQL queries to GPU kernels", which is not who I am. Now the site states my real goal — data analytics and business analytics, for example in a bank.

Deployment was the hardest practical part. My first hosting account was never actually created; the agent proved it by comparing DNS answers, and a full-screen advertisement was hiding the button. Logging in and the "I am human" check were my steps, the rest was automated through the browser.

## What I verified

I did not want to trust the AI blindly, so most claims have evidence. A static script runs 47 checks, including secrets in the whole git history and metadata in photos. A browser script checks all three languages, the form, the menu and the layout at six widths from 375 to 1280 px; the improved version found a real defect at 1024 px that earlier tests missed. W3C validators report 0 errors, and every text colour passes WCAG AA. Reduced motion was checked in headless Chrome. All checks were repeated on the live HTTPS site, and tests.csv now has 50 tests.

The independent review agent found 26 problems. Some were serious: the header broke between 861 and 945 px in Russian, keyboard focus was lost after Escape, and my privacy text claimed "no cookies" although the hosting sets one. Two of the reviewer's own fixes were wrong, which I only noticed because I measured them. I also made a verification mistake myself: I tested the hosting's anti-bot page instead of my site and wrongly blamed a security header. That taught me to check what I am actually measuring.

## Remaining limitations

The hosting's anti-bot check can block tools that do not run JavaScript. The contact form depends on the visitor's mail app. Kazakh and Russian need JavaScript. Fonts come from Google, which receives visitors' IP addresses. A test with another person and Lighthouse are still pending at the time of writing, and no supervision checkpoint has been recorded yet.

## Next improvement

I would self-host the fonts to remove the third-party request, add a videography section with my real work once I collect the rights and links, and turn the browser checks into a small automated test run on every commit, so problems like the 1024 px defect are caught immediately.
