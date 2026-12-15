HERO x HERO HUB — PROJECT NOTES

LIVE WEBSITE
https://novakflarebrand.github.io/Hero-x-Hero-HUB/

FEATURES
- Hero directory with source labels and a local collection checklist.
- Soul Block info; official facts and community estimates are clearly separated.
- Trade calculator using values entered by the visitor.
- Local demo trading board; revealing a listing costs one demo credit.
- Guest profile with a generated HXH ID or an optional Meta username label.
- Daily Mechaman Scanner workflow that detects newly posted developer announcements.

SCANNER FILES
- .github/workflows/mechaman-scanner.yml — scheduled GitHub Actions workflow.
- scripts/mechaman_scan.py — reads the public developer-post index.
- scanner-feed.json — data shown on the website.
- scanner-state.json — IDs already seen by the scanner.

SCANNER LIMITS
The scanner detects new announcements only. It does not automatically prove that a Hero can be obtained by opening a Soul Block and does not invent drop chances. New posts need review. Unknown odds stay unknown. Hero rarity changes are not tracked.

GUEST PROFILE LIMITS
A Meta username is only a Player ID label; it does not prove ownership or sign the player into Meta. The generated HXH ID is also a local label, not a secure login. No Meta password is collected. Profiles, collection progress, credits, and trades remain in the current browser.

REAL ACCOUNTS
Secure accounts, shared trades, and cheat-resistant daily credits require an age-appropriate authentication/database service. Do not add passwords to localStorage or expose private keys in website code.

DATA ACCURACY
The official Meta game page says there are 30+ unique Hero Souls. The current directory is a partial sourced list, not a complete roster. Rarities are not guessed or tracked as changing.

IMPORTANT
Soul Blocks are opened/scanned, not hatched.
HERO x HERO HUB is an unofficial fan project and is not affiliated with SigmonVR or Meta.
