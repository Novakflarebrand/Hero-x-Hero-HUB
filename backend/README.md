# HERO x HERO Hub API

This is the server-side foundation for a future shared trading board and guest profiles. It uses the existing MongoDB Atlas database; it does not create a new cluster.

## Current status

The API source is prepared, but it is **not deployed or connected to the public website yet**. GitHub Pages only hosts static files, so this Node.js service must be deployed to a separate server host before the board can become shared. Until the website is configured with that API URL, its existing browser-local demo remains in use.

## What it provides

- Anonymous guest profile creation; no email, password, Meta password, or personal details are requested.
- Random Hub player ID and a private random bearer token. Only a SHA-256 hash of the token is stored in MongoDB.
- Public read access to trade listings.
- Authenticated create/delete operations; a player can delete only their own listing.
- Server-enforced 24-hour post cooldown per guest profile, using an atomic MongoDB update.
- Input length limits, JSON body limit, CORS origin allowlist, security headers, and request rate limits.
- MongoDB indexes for player IDs, token hashes, listing IDs, and listing queries.

## Collections

The API uses the database `hxh_hub` by default.

### `players`

Stores a generated `playerId`, display name, token hash, creation date, and last-post date. The raw bearer token is returned only once at account creation and is never stored.

### `listings`

Stores listing ID, owner player ID, display name snapshot, offered item, wanted item, optional note, and creation date. No email address or Meta account information is stored.

## Local setup (parent/owner-assisted)

1. Install Node.js 20 or newer on a trusted computer.
2. From this folder, run `npm install`.
3. Copy `.env.example` to `.env`.
4. In the private `.env` file, set `MONGODB_URI` to the Atlas connection string and keep the database name as `hxh_hub`.
5. In Atlas Network Access, allow only the backend host's documented outbound network access where possible. Do not use a permanent open-to-everywhere rule as a shortcut.
6. Run `npm start`; then check `/api/health`.

Never put the Atlas URI, database password, or API token in `index.html`, JavaScript shipped to browsers, GitHub commits, screenshots, or chat messages. Use the backend host's private environment-variable settings. Have a parent/guardian help with account, hosting, and billing settings.

## Deploy with the included Render blueprint

The repository includes `render.yaml` at its root so the API service settings do not need to be typed in manually.

1. A parent/guardian or repository owner opens Render and connects this GitHub repository.
2. Choose **New → Blueprint** and select this repository. Render reads the root `render.yaml` and proposes the `hxh-hub-api` web service.
3. Before creating the service, add the private `MONGODB_URI` environment value in Render. Use the connection string for the existing Atlas cluster and the `hxh_hub` database. Never add it to GitHub.
4. Confirm the other settings: `MONGODB_DB=hxh_hub` and `ALLOWED_ORIGINS=https://novakflarebrand.github.io`.
5. Deploy, then check the service's `/api/health` endpoint. It should return JSON with `ok: true` and `database: "connected"`.
6. Copy the deployed service's public base URL for the later website integration. Do not paste secrets into chat.

The Render account/service creation and secret entry require the account owner. A free service may have availability or sleep limitations; check the current plan details before choosing it. The public site is not automatically wired to the API by this blueprint.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Service/database health |
| POST | `/api/players` | Create anonymous guest profile; returns token once |
| GET | `/api/profile` | Read authenticated profile |
| PATCH | `/api/profile` | Change display name |
| GET | `/api/listings` | Browse shared listings |
| POST | `/api/listings` | Create a listing (authenticated; 24-hour cooldown) |
| DELETE | `/api/listings/:listingId` | Delete own listing only |

Authenticated requests use `Authorization: Bearer <token>`.

## Important limitations and next steps

- This API is a guest-profile system, not verified Meta sign-in. Anyone can create another guest profile, although creation is rate-limited. A per-profile cooldown is not the same as a verified one-person identity.
- Guest tokens are like passwords: keep them private. If a token is lost, the API cannot recover it; a new guest profile must be created.
- The current website is not wired to these routes yet. The next coding step is to add an API client and a clear shared/local board status, then configure the deployed API base URL.
- Moderation/reporting and anti-abuse review tools should be added before opening a public multiplayer board widely.
- No credits or paid unlocks are part of this API.
