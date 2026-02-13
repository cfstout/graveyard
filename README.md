# Tab Graveyard

Chrome extension that auto-closes stale tabs and preserves them in a visual graveyard dashboard with screenshots, organized by date.

## Install

```bash
npm install
npm run build
```

Then load the extension in Chrome:

1. Navigate to `chrome://extensions`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `.output/chrome-mv3` directory

## Development

```bash
npm run dev
```

This starts a dev server with HMR. The extension will be built to `.output/chrome-mv3` and can be loaded the same way as above — it will hot-reload as you make changes.

## How It Works

**Reaping** — Every 5 minutes, the extension scans your open tabs. Any tab that has been inactive for longer than the configured threshold (default 12 hours) gets closed and preserved in the graveyard. Pinned, audible, and active tabs are never touched.

**Screenshots** — When you switch tabs, the extension captures a screenshot of the newly active tab and caches it in IndexedDB. If a tab gets reaped, its cached screenshot is saved alongside the tab metadata.

**Graveyard Dashboard** — Click the extension icon → "Open Graveyard" to see all your buried tabs organized by date with screenshot thumbnails. Click any card to restore the tab. Hover for bookmark and delete actions.

**Cleanup** — Dead tabs are automatically purged after the retention period (default 30 days). If storage usage exceeds 80%, the oldest 25% of records are pruned.

## Settings

Access via the extension popup → Settings, or right-click the extension icon → Options.

| Setting | Options | Default |
|---------|---------|---------|
| Enable/Disable | Toggle | Enabled |
| Inactivity Threshold | 6, 12, 24, 48, 72 hours | 12 hours |
| Retention Period | 30, 60, 90 days | 30 days |

## Permissions

| Permission | Reason |
|------------|--------|
| `tabs` | Query tab state, detect staleness, close tabs |
| `activeTab` | Capture screenshots of the active tab |
| `storage` | Persist user settings via `chrome.storage.sync` |
| `unlimitedStorage` | Store screenshot blobs in IndexedDB without quota limits |
| `alarms` | Schedule periodic reaper and cleanup tasks |
| `bookmarks` | Save tabs as bookmarks from the graveyard |

## Tech Stack

- [WXT](https://wxt.dev) — Vite-powered extension framework
- React 18 + TypeScript (strict)
- Tailwind CSS v4
- Dexie.js (IndexedDB)
- TanStack Query + TanStack Virtual
- lucide-react icons
