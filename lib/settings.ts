import { DEFAULT_SETTINGS } from "./constants";
import type { Settings } from "@/types";

const STORAGE_KEY = "settings";

export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.sync.get(STORAGE_KEY);
  return { ...DEFAULT_SETTINGS, ...result[STORAGE_KEY] };
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  const current = await getSettings();
  await chrome.storage.sync.set({
    [STORAGE_KEY]: { ...current, ...settings },
  });
}
