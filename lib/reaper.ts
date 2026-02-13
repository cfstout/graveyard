import { formatDateGroup, getCachedScreenshot, saveDeadTab } from "./db";
import { DEFAULT_SETTINGS, PROTECTED_SCHEMES } from "./constants";
import { createPlaceholderBlob } from "./screenshots";
import { getSettings } from "./settings";
import type { DeadTab } from "@/types";

/**
 * Find and close stale tabs, preserving them in the graveyard.
 * Returns the number of tabs reaped.
 */
export async function reapStaleTabs(): Promise<number> {
  const settings = await getSettings();
  if (!settings.enabled) return 0;

  const thresholdMs = settings.inactivityThresholdHours * 60 * 60 * 1000;
  const cutoff = Date.now() - thresholdMs;

  const allTabs = await chrome.tabs.query({});
  const staleTabs = allTabs.filter((tab) => {
    if (!tab.id || !tab.url) return false;
    if (tab.pinned) return false;
    if (tab.active) return false;
    if (tab.audible) return false;
    if (PROTECTED_SCHEMES.some((scheme) => tab.url!.startsWith(scheme))) return false;
    if (!tab.lastAccessed || tab.lastAccessed > cutoff) return false;
    return true;
  });

  if (staleTabs.length === 0) return 0;

  const now = Date.now();
  const dateGroup = formatDateGroup(new Date(now));

  for (const tab of staleTabs) {
    const cached = await getCachedScreenshot(tab.id!);
    const thumbnailBlob = cached?.blob ?? (await createPlaceholderBlob());

    const deadTab: DeadTab = {
      id: crypto.randomUUID(),
      url: tab.url!,
      title: tab.title || tab.url!,
      faviconUrl: tab.favIconUrl || "",
      thumbnailBlob,
      closedAt: now,
      dateGroup,
    };

    await saveDeadTab(deadTab);
    await chrome.tabs.remove(tab.id!);
  }

  return staleTabs.length;
}
