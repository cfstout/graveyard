import Dexie, { type EntityTable } from "dexie";
import type { DeadTab, CachedScreenshot, DateGroup } from "@/types";

const db = new Dexie("TabGraveyard") as Dexie & {
  dead_tabs: EntityTable<DeadTab, "id">;
  screenshot_cache: EntityTable<CachedScreenshot, "tabId">;
};

db.version(1).stores({
  dead_tabs: "id, closedAt, dateGroup",
  screenshot_cache: "tabId",
});

export { db };

export async function saveDeadTab(tab: DeadTab): Promise<void> {
  await db.dead_tabs.put(tab);
}

export async function getDeadTab(id: string): Promise<DeadTab | undefined> {
  return db.dead_tabs.get(id);
}

export async function deleteDeadTab(id: string): Promise<void> {
  await db.dead_tabs.delete(id);
}

export async function deleteDeadTabs(ids: string[]): Promise<void> {
  await db.dead_tabs.bulkDelete(ids);
}

export async function deleteTabsOlderThan(timestamp: number): Promise<number> {
  const old = await db.dead_tabs.where("closedAt").below(timestamp).toArray();
  await db.dead_tabs.bulkDelete(old.map((t) => t.id));
  return old.length;
}

export async function getAllDeadTabsGrouped(): Promise<DateGroup[]> {
  const tabs = await db.dead_tabs.orderBy("closedAt").reverse().toArray();
  const groups = new Map<string, DeadTab[]>();

  for (const tab of tabs) {
    const existing = groups.get(tab.dateGroup);
    if (existing) {
      existing.push(tab);
    } else {
      groups.set(tab.dateGroup, [tab]);
    }
  }

  const today = formatDateGroup(new Date());
  const yesterday = formatDateGroup(
    new Date(Date.now() - 24 * 60 * 60 * 1000),
  );

  return Array.from(groups.entries()).map(([dateGroup, tabs]) => ({
    dateGroup,
    label: dateGroupLabel(dateGroup, today, yesterday),
    tabs,
  }));
}

export async function getTotalDeadTabCount(): Promise<number> {
  return db.dead_tabs.count();
}

export async function getTodayDeadTabCount(): Promise<number> {
  const todayGroup = formatDateGroup(new Date());
  return db.dead_tabs.where("dateGroup").equals(todayGroup).count();
}

export async function getOldestDeadTabs(
  fraction: number,
): Promise<DeadTab[]> {
  const total = await db.dead_tabs.count();
  const limit = Math.ceil(total * fraction);
  return db.dead_tabs.orderBy("closedAt").limit(limit).toArray();
}

export function formatDateGroup(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dateGroupLabel(
  dateGroup: string,
  today: string,
  yesterday: string,
): string {
  if (dateGroup === today) return "Today";
  if (dateGroup === yesterday) return "Yesterday";
  const d = new Date(dateGroup + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

// Screenshot cache helpers

export async function cacheScreenshot(
  tabId: number,
  blob: Blob,
): Promise<void> {
  await db.screenshot_cache.put({ tabId, blob, capturedAt: Date.now() });
}

export async function getCachedScreenshot(
  tabId: number,
): Promise<CachedScreenshot | undefined> {
  return db.screenshot_cache.get(tabId);
}

export async function removeScreenshotCache(tabId: number): Promise<void> {
  await db.screenshot_cache.delete(tabId);
}

export async function clearScreenshotCacheForTabs(
  tabIds: number[],
): Promise<void> {
  await db.screenshot_cache.bulkDelete(tabIds);
}
