# AGENTS.md: Ethical Alternatives

Guide for AI coding agents (and people) changing or forking this repo. Read it before editing.

A search page that swaps big brands for companies owned by their workers, farmers, members or a mission, plus privacy-first tools, each with a transparent score and sources. Live at https://joshspsuedonym.github.io/ethical-alternatives/.

## Layout

| File | What it is |
|---|---|
| `data.js` | Everything listed: `checked` date, `tags` (with points), `categories`, `privacyCats`, `companies`, `local`, `checks`. |
| `app.js` | Search, filters, scoring and rendering. |
| `index.html`, `style.css` | Page and styles (light and dark). |
| `tests/validate.mjs` | Checks `data.js`. Must pass with no errors. |
| `tests/e2e.mjs` | Searches, filters, phone and dark mode in a browser; also fails on any outside request. |

## Tests

```sh
node tests/validate.mjs
node tests/e2e.mjs
```

## Rules specific to this repo

- **Only structural, checkable reasons get a company listed:** ownership, audited certifications, written policies, or verifiable privacy properties. Slogans and impact reports don't count.
- **Every claim needs a source.** A company needs at least two sources, ideally one independent of the company. Use `https` links to pages that actually support the claim. Don't invent URLs: if you cannot open a source and confirm it, don't add the claim.
- **List the catches too.** Known problems go under the company's catches ("Worth knowing"); a serious unresolved one costs a point.
- **Ownership changes:** companies get sold. When you touch an entry, check it's still true and update `checked` (YYYY-MM-DD) when you re-verify the data.
- Keep descriptions neutral: say what the structure is, not how good it feels.

## Rules for every change

- **No build step, no dependencies at runtime.** Plain HTML, CSS and JavaScript loaded with `<script>` tags. Don't add a framework, bundler, CDN, analytics or any request to another site. The page must work opened as a file or from any static host.
- **Privacy:** nothing leaves the browser. State lives in `localStorage` only.
- **Run the tests before you finish** (commands above). Browser tests need Playwright (`npm i -D playwright && npx playwright install chromium`), or set `CHROME_PATH` to a Chromium you have.
- **Be honest about what was checked.** This project is AI-written and says so in the README. If you add content you could not verify, say so in the commit message; don't remove the README warning.
- **Writing style for user-facing text:** plain, short sentences; sentence case; no marketing words.
- **Licence:** MIT. Forks are welcome; keep the `LICENSE` file.
