import {
  deleteTabsOlderThan,
  getOldestDeadTabs,
  deleteDeadTabs,
  db,
} from "./db";
import { STORAGE_QUOTA_THRESHOLD, STORAGE_PRUNE_FRACTION } from "./constants";
import { getSettings } from "./settings";

/**
 * Delete dead tab records older than the configured retention period.
 */
export async function cleanupOldTabs(): Promise<number> {
  const settings = await getSettings();
  const cutoff = Date.now() - settings.retentionDays * 24 * 60 * 60 * 1000;
  return deleteTabsOlderThan(cutoff);
}

/**
 * Clean screenshot cache entries for tabs that no longer exist.
 */
export async function cleanScreenshotCache(): Promise<void> {
  const openTabs = await chrome.tabs.query({});
  const openTabIds = new Set(openTabs.map((t) => t.id));

  const allCached = await db.screenshot_cache.toArray();
  const staleIds = allCached
    .filter((c) => !openTabIds.has(c.tabId))
    .map((c) => c.tabId);

  if (staleIds.length > 0) {
    await db.screenshot_cache.bulkDelete(staleIds);
  }
}

/**
 * Check storage quota and prune oldest records if over threshold.
 */
export async function checkStorageQuota(): Promise<void> {
  if (!navigator.storage?.estimate) return;

  const estimate = await navigator.storage.estimate();
  if (!estimate.quota || !estimate.usage) return;

  const usageRatio = estimate.usage / estimate.quota;
  if (usageRatio < STORAGE_QUOTA_THRESHOLD) return;

  const oldest = await getOldestDeadTabs(STORAGE_PRUNE_FRACTION);
  if (oldest.length > 0) {
    await deleteDeadTabs(oldest.map((t) => t.id));
  }
}
