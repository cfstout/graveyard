import type { Settings } from "@/types";

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  retentionDays: 30,
  inactivityThresholdHours: 12,
};

export const REAPER_ALARM_NAME = "reaper";
export const CLEANUP_ALARM_NAME = "cleanup";

/** Reaper runs every 5 minutes */
export const REAPER_INTERVAL_MINUTES = 5;

/** Cleanup runs every 24 hours */
export const CLEANUP_INTERVAL_MINUTES = 60 * 24;

/** Delay before capturing a screenshot after tab activation (ms) */
export const CAPTURE_DELAY_MS = 500;

/** Badge display duration after reaping (ms) */
export const BADGE_CLEAR_DELAY_MS = 5000;

/** Storage quota threshold — start pruning at 80% */
export const STORAGE_QUOTA_THRESHOLD = 0.8;

/** When pruning for quota, delete oldest 25% of records */
export const STORAGE_PRUNE_FRACTION = 0.25;

/** Screenshot JPEG quality (0–1) */
export const SCREENSHOT_QUALITY = 0.7;

/** Thumbnail max width in pixels */
export const THUMBNAIL_WIDTH = 600;

/** TanStack Query stale time for dead tabs (ms) */
export const DEAD_TABS_STALE_TIME = 30_000;

/** URL schemes to never reap */
export const PROTECTED_SCHEMES = ["chrome://", "chrome-extension://", "about:", "devtools://"];

/** Inactivity threshold options (hours) for settings UI */
export const THRESHOLD_OPTIONS = [6, 12, 24, 48, 72] as const;

/** Retention period options (days) for settings UI */
export const RETENTION_OPTIONS = [30, 60, 90] as const;
