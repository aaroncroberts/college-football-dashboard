# Developer Guide

This guide helps maintainers and contributors quickly navigate and extend the project.

## Core Tech Stack

| Area | Tech |
|------|------|
| Framework | Next.js (App Router) |
| Styling | TailwindCSS (v4 syntax) + custom fonts |
| Deployment Targets | Cloudflare Pages (OpenNext) & Workers |
| Language | TypeScript (strict) |
| Tests | Node test runner (`node:test`) via `tsx` |

## Directory Overview

```text
src/
  app/                # Next.js app router: root layout + page entry
  components/         # UI components (selectors, summary card, modal, etc.)
  lib/                # API layer + tests
    api.ts            # All external API calls + normalization
    __tests__/        # Unit/model + integration tests
  types.ts            # Shared interfaces
public/               # Static assets
tailwind.config.ts    # Tailwind configuration
wrangler*.toml        # Deployment configs (Pages + Worker)
```

## Data Flow (Selections → Data)

1. User supplies API key (stored in `localStorage` under `cfb-api-key`).
2. `Selectors` loads: Year → Week → Game.
3. Once game selected:

    - `DrivesAndPlaysList` fetches drives (home + away) + plays (filtered/deduped).
    - `GameSummaryCard` fetches teams + advanced box score (nullable).

4. Play selection updates the PlayImage visualization.

## API Wrapper (`src/lib/api.ts`)

Functions return normalized, typed data (minimal shape). Key behaviors:

- Graceful 400 handling for advanced box score & plays (returns null / empty array).
- Authorization header required (bearer token).
- Content-type guarded JSON parsing.
- Normalizes alternate property names for games & embeds `game_id` when available.

Adding a new endpoint:

1. Create a function in `api.ts` using `fetcher`.
2. Normalize shape & update `types.ts` if needed.
3. Add unit test with mocked fetch in `__tests__/api.test.ts` (or a new file).
4. (Optional) Add integration coverage if it’s stable & publicly accessible.

## Testing Strategy

| Suite | Location | Command | Notes |
|-------|----------|---------|-------|
| Unit / Model | `src/lib/__tests__/api.test.ts` | `npm run test:all` | Mocks fetch |
| Model alt names | `api.model.test.js` | `npm run test:all` | JS variant ensures TS boundary parity |
| Live Integration | `api.integration.test.ts` | `npm test` | Requires `CFB_API_KEY` |

Soft-pass logic prevents brittle integration failures when upstream data is temporarily missing.

## UI / Styling Guidelines

- Favor utility classes over custom CSS, except for global theming in `globals.css`.
- Comic style reinforced via fonts (`Bangers`, `Architects Daughter`).
- Avoid over-nesting; keep components focused.

## State & Persistence

- Selections persisted in `localStorage` (`cfb-selections`).
- Changing year clears downstream selections; changing week clears game.
- Do not auto-select values—user intent is explicit.

## Error Handling Patterns

| Context | Pattern |
|---------|---------|
| API 401 | Clear stored key, prompt re-entry |
| API 400 (adv box / plays) | Return null/[] without throwing |
| Non-JSON | Throw with captured text payload |

## Adding a Component

1. Place under `src/components/`.
2. Keep props typed; export default function.
3. If it fetches data, consider delegating to a hook or the parent component.

## Performance Notes

- Data volume is low; simple client-side fetch is adequate for now.
- If expanding to many concurrent fetches, introduce request dedupe or caching (React Query, SWR) as a future enhancement.

## Deployment Paths

| Target | Command | Output |
|--------|---------|--------|
| Pages (prod) | `npm run build:cf && npm run deploy` | Assets + worker (OpenNext) |
| Pages (preview) | `npm run deploy:preview` | Preview branch deploy |
| Worker (prod) | `npm run deploy:worker` | Worker script via `wrangler.worker.toml` |
| Worker (preview) | `npm run deploy:worker:preview` | Preview Worker env |

## Common Tasks

| Task | Steps |
|------|-------|
| Add API function | Implement in `api.ts` → update types → write unit test |
| Extend GameSummary metrics | Expand advanced box score parsing → adjust `GameSummaryCard` |
| Introduce reset selections | Add button in `Selectors` → clear state + persist store |
| Highlight selected play | Track selected play ID → apply conditional class in list |

## Future Enhancements (Tech)

- Introduce ESLint rule set expansion (import/order, tailwind class sorting).
- Swap manual fetch to a lightweight data layer (SWR) with revalidation.
- Add CI (GitHub Actions) for lint + unit tests + conditional integration tests when key present.
- Visual regression snapshots for comic layout.

## Troubleshooting Quick Reference

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| Drives empty | Game not supplying game_id / mismatch | Verify filtering; inspect network tab |
| Always prompted for API key | localStorage blocked | Allow storage / disable private mode |
| 401 loops | Stale/invalid key | Acquire new key |
| Advanced stats missing | Upstream 400 | Inform user (already handled) |

---
Return to [README](./README.md) for high-level usage.
