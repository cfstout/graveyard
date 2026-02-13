export interface DeadTab {
  id: string;
  url: string;
  title: string;
  faviconUrl: string;
  thumbnailBlob: Blob;
  closedAt: number;
  dateGroup: string;
}

export interface CachedScreenshot {
  tabId: number;
  blob: Blob;
  capturedAt: number;
}

export interface Settings {
  enabled: boolean;
  retentionDays: 30 | 60 | 90;
  inactivityThresholdHours: number;
}

export interface DateGroup {
  dateGroup: string;
  label: string;
  tabs: DeadTab[];
}

export type GraveyardListItem =
  | { type: "header"; dateGroup: string; label: string; tabCount: number }
  | { type: "row"; tabs: DeadTab[] };
