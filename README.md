# Ethical Alternatives

**Use it online:** https://joshspsuedonym.github.io/ethical-alternatives/

[![Screenshot of ethical-alternatives](.github/screenshot.png)](https://joshspsuedonym.github.io/ethical-alternatives/)

> [!WARNING]
> **This project is vibe-coded.** The code, the company list and the scores were written with an AI model (Claude) and haven't been reviewed by an expert. Mistakes are likely, and companies change owners and policies. Check the linked sources before relying on anything here, and please [report mistakes or missing companies](https://github.com/joshspsuedonym/ethical-alternatives/issues).

Type what you're buying, or a brand you want to replace, and get companies owned by their workers, farmers, members or a mission instead. Each one has a transparent score and a source for every claim.

## What gets a company listed

Only something structural that can be checked:

- **Ownership:** worker co-ops, farmer co-ops, employee ownership (ESOPs), customer co-ops, steward or nonprofit ownership, or a large union stake.
- **Audited certifications:** B Corp, Fair Trade, living wage.
- **Written policies:** a pay cap, a mission lock, profit-sharing with small businesses.

- **Privacy:** end-to-end encryption, open source code, published independent audits, no personal details needed, or no tracking ads.

Slogans and impact reports don't count. Problems are listed too, under "Worth knowing", and a serious unresolved one (like a fight with a union) takes a point off the score.

## Privacy first

A separate section covers 43 privacy-first swaps in 17 categories: AI assistants (including AI you can run on your own computer), messaging, email, email aliases, search, browsers, ad and tracker blocking, VPNs, DNS, passwords, cloud storage and photos, notes and documents, video calls, phone software, maps, smart home and website analytics. Each card shows the most private picks first and what makes them private. Privacy features each add a point: end-to-end encryption, open source, independent audits, no personal details needed, no tracking ads, tracker blocking, no logs, data that stays on your device, stand-in addresses, and AI that doesn't train on your chats. The site itself has no accounts, cookies, ads or analytics, saves nothing and makes no outside requests.

## How the score works

Points add up to a maximum of 10. Ownership counts most: worker co-op +5; farmer co-op, 100% employee-owned or mission-owned +4; majority employee-owned or customer co-op +3; union stake +2; each certification, policy or privacy feature +1. The full table is on the page.

## Running it

Open `index.html` in a browser. There's no build step and it makes no outside requests.

- `node tests/validate.mjs` checks `data.js` (every company needs at least one reason to be listed and two sources).
- `node tests/e2e.mjs` drives the page in a browser (needs Playwright).

## Adding a company

Add an entry to `companies` in `data.js` with at least one tag from `tags`, a sentence explaining each, any catches, and at least two sources, ideally one independent of the company. Then run the validator.

## Licence

Code: MIT. The bundled Archivo font is under the SIL Open Font License (`fonts/OFL.txt`).
