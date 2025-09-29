# College Football Dashboard

Comic-inspired college football game exploration tool powered by the CollegeFootballData API.

> Full design & interaction details: **[DESIGN.md](./DESIGN.md)**

## Features

- Year → Week → Game explicit selection (no auto-pick)
- Drives & plays for the selected game (filtered/deduped)
- Advanced box score (graceful fallback if unavailable)
- Persisted last selections in `localStorage`
- Styled comic summary card with team theming

## Prerequisites

- Node.js 18+ (recommend LTS)
- Valid CollegeFootballData API key (<https://api.collegefootballdata.com/>)

## Installation

```bash
git clone <repo-url>
cd college-football-dashboard
npm install
```

## Supplying Your API Key

At runtime the app prompts for your API key if not found. It's stored in `localStorage` under `cfb-api-key`.

For integration tests you can export it:

```bash
export CFB_API_KEY=your_key_here   # zsh/bash
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start Next.js with Wrangler Pages proxy (local dev) |
| `npm run build` | Standard Next.js production build |
| `npm run build:cf` | Cloudflare Pages build via OpenNext |
| `npm start` | Start production server (after `npm run build`) |
| `npm test` | Live integration tests (requires `CFB_API_KEY`) |
| `npm run test:all` | All test files (unit/model + any integration; set API key as needed) |
| `npm run deploy` | Deploy built assets to Cloudflare Pages |

## Running the App (Dev)

```bash
npm run dev
```

Visit the printed local URL, enter your API key when prompted, then select Year → Week → Game.

## Building

Standard Next.js build:

```bash
npm run build
```

Cloudflare Pages (OpenNext) build:

```bash
npm run build:cf
```

Outputs go to `.open-next/` (assets + worker entrypoint).

## Deployment (Cloudflare Pages)

Authenticate with Wrangler, then:

```bash
npm run build:cf
npm run deploy
```

## Alternative Deployment: Cloudflare Workers

You can also deploy the OpenNext output as a Cloudflare Worker (bypasses Pages static hosting). This is useful for a quick test Worker environment.

### Preview (ephemeral)

```bash
npm run deploy:worker:preview
```

### Production Worker

```bash
npm run deploy:worker
```

Ensure you have authenticated via:

```bash
wrangler login
```

The worker entrypoint comes from the OpenNext build at `.open-next/worker.js` using `wrangler.worker.toml`.

## Testing

There are two categories of tests:

### 1. Unit / Model Tests

Mocked fetch responses validate:

- Mapping of raw API shapes (`games`, `teams`, `calendar`, `advanced box`)
- Header correctness (Authorization / Accept)
- Error handling for 400 / 401 cases

Run all (includes these):

```bash
npm run test:all
```

### 2. Live Integration Tests

Hit the real CollegeFootballData API. Requires environment variable `CFB_API_KEY`.

Export your key then run:

```bash
export CFB_API_KEY=your_key_here
npm test
```

Soft-fail handling:

- Advanced box score may return 400 (unavailable) → treated as non-fatal
- Plays may be empty → logged but not a hard failure

### Notes

- Do not commit your API key.
- If you receive 401 during browsing, the key is cleared from `localStorage` and you'll be prompted again.

## Project Structure (Excerpt)

```text
src/
    app/            # Next.js app router entry
    components/     # UI components (selectors, summary card, modal, etc.)
    lib/api.ts      # API abstraction & normalization
    lib/__tests__/  # Test suites (unit + integration)
    types.ts        # Shared TypeScript interfaces
```

## Environment Variables

| Variable | Used For | Required | Where |
|----------|----------|----------|-------|
| `CFB_API_KEY` | Integration tests | Yes (tests) | Shell export / CI |

Runtime app retrieves key from `localStorage` instead of `.env` for interactive entry.

## Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| 401 errors repeatedly | Expired/invalid API key | Re-enter key when modal appears |
| Advanced stats never load | Endpoint returns 400 for that game | Expected; message shown |
| Empty plays list | Some games lack play data | Select different game / week |

## Design Reference

All visual and interaction design intent lives in **[DESIGN.md](./DESIGN.md)**.

## Developer Guide

For deeper architectural notes, extension patterns, and testing conventions see **[DEVELOPING.md](./DEVELOPING.md)**.

## Ignored Build Artifacts

The following are generated and intentionally not committed:

| Path | Reason |
|------|--------|
| `.next/` | Next.js build output |
| `.open-next/` | OpenNext (Cloudflare) build artifacts |
| `.wrangler/` | Wrangler CLI local metadata/cache |
| `node_modules/` | Installed dependencies |

## License

See [LICENSE](./LICENSE).
