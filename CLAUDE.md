# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Tab Graveyard is a Chrome extension (Manifest V3) that automatically closes inactive tabs and preserves them in a visual graveyard dashboard. Built with WXT, React 19, TypeScript, Tailwind CSS v4, and IndexedDB via Dexie.js.

## Commands

```bash
npm run dev              # Dev server with HMR (Chrome)
npm run dev:firefox      # Dev server (Firefox)
npm run build            # Production build (Chrome)
npm run build:firefox    # Production build (Firefox)
npm run compile          # Type-check only (tsc --noEmit)
npm run zip              # Create distributable zip
```

No test framework is configured.

## Architecture

### Entry Points (`entrypoints/`)

WXT uses file-based routing for extension entry points:

- **`background.ts`** — Service worker. Registers two periodic alarms: reaper (5 min) and cleanup (24h). Captures screenshots on tab activation, cleans cache on tab close.
- **`popup/`** — Small widget showing today's reap count, total buried tabs, and quick actions (open graveyard, pause/resume, settings).
- **`graveyard/`** — Full-screen dashboard with virtualized grid (TanStack Virtual) of buried tabs organized by date groups.
- **`options/`** — Settings page for enable/disable, inactivity threshold, and retention period.

### Core Logic (`lib/`)

- **`db.ts`** — Dexie wrapper with `dead_tabs` and `screenshot_cache` tables. Handles date grouping and blob storage.
- **`reaper.ts`** — `reapStaleTabs()` finds inactive tabs (by `lastAccessed`), captures screenshots, saves to DB, and closes them. Skips pinned/active/audible/protected-scheme tabs.
- **`screenshots.ts`** — Captures visible tab via Chrome API, resizes to 600px JPEG at 70% quality, caches in IndexedDB.
- **`cleanup.ts`** — Deletes records past retention period, removes orphaned screenshot cache, prunes 25% of oldest records when storage exceeds 80%.
- **`settings.ts`** — Reads/writes `chrome.storage.sync` with defaults merging.
- **`constants.ts`** — All magic numbers and configuration values.

### UI Layer

- **Components** (`components/`): `GraveyardList` (virtualized grid), `TabCard` (individual tab with hover actions), `DateHeader` (sticky group headers with bulk restore).
- **Hooks** (`hooks/`): TanStack Query wrappers for dead tabs, settings, and thumbnail blob-to-URL conversion.
- **Types** (`types/index.ts`): `DeadTab`, `CachedScreenshot`, `Settings`, `DateGroup`, `GraveyardListItem`.

### Key Data Flow

1. **Screenshot capture**: Tab activated → 500ms delay → `captureVisibleTab` → resize via OffscreenCanvas → cache in `screenshot_cache`
2. **Reaping**: 5-min alarm → query all tabs → filter stale → save `DeadTab` with cached screenshot → close tab → badge notification
3. **Cleanup**: 24h alarm → delete expired records → clean orphaned cache → check storage quota

### Path Alias

`@/*` maps to the project root in tsconfig.
