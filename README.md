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
- Local demo trading board with free listing details (no credit-based reveals yet).
- Local guest profile with a generated HXH ID or an optional Meta username label.
- Mechaman Scanner feed that displays developer-post updates detected by GitHub Actions.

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
- Profiles, collection progress, credits, revealed listings, and trade listings stay in the current browser.
- The current trading board shows listing details for free; it does not implement credits or credit-based reveals.
- The trading board is not multiplayer and cannot share listings between visitors.
- The 24-hour posting limit is stored in the visitor's browser and can be bypassed; it is a demo limit, not an abuse-proof restriction.
- Real accounts, shared data, and secure daily credits need an age-appropriate authentication and database service.

## Accuracy and attribution
The Meta store says HERO x HERO contains 30+ unique Hero Souls. The current directory is a **partial sourced list**, not a complete roster. Developer announcements and community references are labeled separately. No rarity is guessed; this project treats rarities as fixed.

Soul Blocks are opened/scanned in-game. This site uses “open” / “opening” terminology and does not describe the process as hatching.

## Disclaimer
HERO x HERO HUB is an unofficial fan-made project. It is not affiliated with or endorsed by SigmonVR or Meta. Game names and trademarks belong to their respective owners.
