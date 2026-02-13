import { SCREENSHOT_QUALITY, THUMBNAIL_WIDTH } from "./constants";
import { cacheScreenshot as dbCacheScreenshot } from "./db";

/**
 * Capture the currently visible tab in a given window.
 * Must be called from the background service worker.
 */
export async function captureActiveTab(
  windowId: number,
): Promise<string | null> {
  try {
    return await chrome.tabs.captureVisibleTab(windowId, {
      format: "jpeg",
      quality: Math.round(SCREENSHOT_QUALITY * 100),
    });
  } catch {
    // Tab may not be capturable (e.g. chrome:// pages)
    return null;
  }
}

/**
 * Convert a data URL screenshot to a resized JPEG blob.
 */
export async function processScreenshot(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  const originalBlob = await response.blob();
  const bitmap = await createImageBitmap(originalBlob);

  const scale = THUMBNAIL_WIDTH / bitmap.width;
  const width = THUMBNAIL_WIDTH;
  const height = Math.round(bitmap.height * scale);

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return canvas.convertToBlob({ type: "image/jpeg", quality: SCREENSHOT_QUALITY });
}

/**
 * Capture + process + cache a screenshot for a tab.
 */
export async function captureAndCacheTab(
  tabId: number,
  windowId: number,
): Promise<void> {
  const dataUrl = await captureActiveTab(windowId);
  if (!dataUrl) return;

  const blob = await processScreenshot(dataUrl);
  await dbCacheScreenshot(tabId, blob);
}

/**
 * Create a gray placeholder thumbnail blob for tabs without a screenshot.
 */
export async function createPlaceholderBlob(): Promise<Blob> {
  const width = THUMBNAIL_WIDTH;
  const height = Math.round(width * 0.625); // 16:10 aspect
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(0, 0, width, height);

  // Draw a small "no preview" text
  ctx.fillStyle = "#6b7280";
  ctx.font = "20px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("No Preview", width / 2, height / 2);

  return canvas.convertToBlob({ type: "image/jpeg", quality: SCREENSHOT_QUALITY });
}
