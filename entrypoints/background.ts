import { reapStaleTabs } from "@/lib/reaper";
import { cleanupOldTabs, cleanScreenshotCache, checkStorageQuota } from "@/lib/cleanup";
import { captureAndCacheTab } from "@/lib/screenshots";
import { removeScreenshotCache } from "@/lib/db";
import {
  REAPER_ALARM_NAME,
  CLEANUP_ALARM_NAME,
  REAPER_INTERVAL_MINUTES,
  CLEANUP_INTERVAL_MINUTES,
  CAPTURE_DELAY_MS,
  BADGE_CLEAR_DELAY_MS,
} from "@/lib/constants";

export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener(() => {
    chrome.alarms.create(REAPER_ALARM_NAME, {
      periodInMinutes: REAPER_INTERVAL_MINUTES,
    });
    chrome.alarms.create(CLEANUP_ALARM_NAME, {
      periodInMinutes: CLEANUP_INTERVAL_MINUTES,
    });
  });

  chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === REAPER_ALARM_NAME) {
      const count = await reapStaleTabs();
      if (count > 0) {
        chrome.action.setBadgeText({ text: String(count) });
        chrome.action.setBadgeBackgroundColor({ color: "#7c3aed" });
        setTimeout(() => chrome.action.setBadgeText({ text: "" }), BADGE_CLEAR_DELAY_MS);
      }
    }

    if (alarm.name === CLEANUP_ALARM_NAME) {
      await cleanupOldTabs();
      await cleanScreenshotCache();
      await checkStorageQuota();
    }
  });

  // Capture screenshot when a tab becomes active
  chrome.tabs.onActivated.addListener(async (activeInfo) => {
    // Small delay to let the tab render
    setTimeout(async () => {
      try {
        const tab = await chrome.tabs.get(activeInfo.tabId);
        if (tab.windowId != null) {
          await captureAndCacheTab(activeInfo.tabId, tab.windowId);
        }
      } catch {
        // Tab may have been closed between activation and capture
      }
    }, CAPTURE_DELAY_MS);
  });

  // Clean up screenshot cache when a tab is closed
  chrome.tabs.onRemoved.addListener(async (tabId) => {
    await removeScreenshotCache(tabId);
  });
});
