# Design & Product Vision

---

This document captures the experiential and UI design goals for the College Football Dashboard.

## Overall Theme

The application should evoke a bold, kinetic comic-book aesthetic inspired by Genndy Tartakovsky and manga panel energy. Visual styling should feel:

- Bold, edged, high-contrast
- Modern yet referential to classic comic textures
- Energetic, with purposeful whitespace and panel-like containers

## Interaction Flow

1. User supplies an API key (CollegeFootballData API) before any data loads.
2. User explicitly selects a Year → Week → Game (no auto-selection; user controls progression).
3. Once all three are selected, game data, drives, plays, and summary appear.

## Layout & Composition

- Left side (roughly 20–30% width): Selection controls, drives list, and plays list.
- Right side (primary canvas): Game Summary Card (split-team theming + dynamic play image viewer).
- Content should try to fit within one viewport where possible; scrolling should be limited mainly to drives/plays lists if long.

## Drives & Plays Panel

- Shows drives (deduped and filtered to the selected game when game_id is available).
- Shows plays for the selected game/week/year.
- Selecting a play should update the image viewer in the summary card (future: highlight the currently selected play + transitions).

## Game Summary Card

Panel divided vertically (or via a gradient) into two team halves:

- Team logos, names, and score displayed prominently.
- Colors sourced from team metadata (fallback to dark neutral if missing).
- Lower section: dynamic "comic" play image (currently a placeholder SVG; future enhancements may generate stylized images based on play context).

## Summary Data Details

- Team identity: logo, school name
- Score: final or current points from advanced box score (if available)
- Graceful fallback: if advanced stats unavailable, communicate that instead of indefinite loading.

## Play Image Viewer

- Displays an image representation of the selected play/drive.
- Should refresh as the user clicks on different plays.
- Future potential: stylized generation (AI or procedural), team colors, yard-line context.

## Data Sources (CollegeFootballData API)

| Purpose | Endpoint | Required Params |
|---------|----------|-----------------|
| Weeks list (calendar) | `/calendar` | year |
| Games list | `/games` | year, week |
| Drives | `/drives` | year, week, team |
| Plays | `/plays` | year, week, gameId |
| Advanced Box Score | `/game/box/advanced` | gameId |
| Teams (metadata) | `/teams` | (none) |

## Selection Logic Rules

- Year list = current year and 10 years back.
- Changing Year clears Week & Game.
- Changing Week clears Game.
- Game list sorted alphabetically by Away Team (case-insensitive).

## Resilience & UX States

- Loading states for drives & plays (pulsing text).
- Error states show inline red text (non-blocking for other sections).
- Advanced stats unavailability (API 400) displayed as an informational message.

## Persisted State

- Last selected year/week/game (ID) persisted in `localStorage` as `cfb-selections` and restored if still valid.

## Future Enhancements (Backlog)

- Highlight selected play row.
- Keyboard navigation between plays.
- Condensed mobile layout (accordion for selectors).
- Animated panel transitions (slide-in after selection complete).
- Real comic ink-stroke border styles + halftone textures.
- AI-generated or procedural play art using drive/play metadata.
- Add a reset / clear selections button.

---
Return to the [README](./README.md) for build and test instructions.
