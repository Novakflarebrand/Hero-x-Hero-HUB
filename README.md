# HERO x HERO HUB

An unofficial fan-made companion site for the Meta Quest game **HERO x HERO**.

## Website
- Live site: https://novakflarebrand.github.io/Hero-x-Hero-HUB/
- Main page: `index.html`
- Web Runner tab icon: `assets/favicon.png` and `assets/favicon.ico`

## Features
- Hero directory with source labels and a browser-local collection checklist.
- Soul Block information with official and community-reported details kept separate.
- Trade value calculator using values entered by the visitor.
- Local demo trading board with free listing details.
- Local guest profile with a generated HXH ID or an optional Meta username label.
- JSON backup and transfer for local profile labels, collection progress, and trade listings.
- Mechaman Scanner feed that displays developer-post updates detected by GitHub Actions.

## MongoDB shared-board backend (prepared, not live yet)

A Node.js API foundation now exists in `backend/` for shared guest profiles and trade listings. It is designed to use the existing MongoDB Atlas database `hxh_hub`:
- Anonymous guest profiles use a generated Hub ID and a private random token; no email or Meta password is collected.
- Only a token hash is stored in MongoDB.
- Trade listings can be read publicly; creating and deleting listings requires the guest token.
- The server enforces a 24-hour per-profile posting cooldown with an atomic database update.
- Request limits, input limits, security headers, and an origin allowlist are included.

**This backend is not deployed or connected to the public website yet.** GitHub Pages cannot run the Node.js API. A separate backend host and private environment variables for the Atlas connection string are still required. Until then, the website's trading board remains browser-local and is not shared between visitors.

See [backend/README.md](backend/README.md) for setup, routes, and security notes. Never commit a real MongoDB URI, database password, or guest token. No credits or paid unlocks are used.

## Mechaman Scanner
A GitHub Actions workflow checks the public Quest Store DB developer-post index daily:
- Workflow: `.github/workflows/mechaman-scanner.yml`
- Scanner: `scripts/mechaman_scan.py`
- Published feed: `scanner-feed.json`
- Seen-post state: `scanner-state.json`

The scanner detects new developer-post links. It does **not** automatically decide that an announced character is obtainable by opening a Soul Block, and it does not infer drop rates. A person must review new posts and confirm any Block-opening method or published odds. Unknown odds remain unknown. Hero rarity changes are not tracked.

The first successful scan creates a baseline from existing posts; it does not incorrectly label the old posts as new.

## Important limitations
This is a static GitHub Pages site:
- Guest IDs and Meta username labels are local profile identifiers, not verified sign-ins.
- The website does not collect Meta passwords or email passwords.
- Profiles, collection progress, and trade listings stay in the current browser.
- Export/import can move a copy of that local data between browsers, but it does not create shared live listings.
- The trading board is free to use; listing details are visible without an unlock system.
- The trading board is not multiplayer and cannot share listings between visitors.
- The 24-hour posting limit is stored in the visitor's browser and can be bypassed; it is a demo limit, not an abuse-proof restriction.
- Real accounts and shared data require an age-appropriate authentication and database service.

## Accuracy and attribution
The Meta store says HERO x HERO contains 30+ unique Hero Souls. The current directory is a **partial sourced list**, not a complete roster. Developer announcements and community references are labeled separately. No rarity is guessed; this project treats rarities as fixed.

Soul Blocks are opened/scanned in-game. This site uses “open” / “opening” terminology and does not describe the process as hatching.

## Disclaimer
HERO x HERO HUB is an unofficial fan-made project. It is not affiliated with or endorsed by SigmonVR or Meta. Game names and trademarks belong to their respective owners.
