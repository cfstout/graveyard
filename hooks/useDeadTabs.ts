import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllDeadTabsGrouped,
  deleteDeadTab,
  deleteDeadTabs,
  getTotalDeadTabCount,
  getTodayDeadTabCount,
} from "@/lib/db";
import { DEAD_TABS_STALE_TIME } from "@/lib/constants";
import type { DateGroup } from "@/types";

const DEAD_TABS_KEY = ["deadTabs"] as const;
const DEAD_TABS_COUNT_KEY = ["deadTabsCount"] as const;
const TODAY_COUNT_KEY = ["todayCount"] as const;

export function useDeadTabs() {
  return useQuery<DateGroup[]>({
    queryKey: DEAD_TABS_KEY,
    queryFn: getAllDeadTabsGrouped,
    staleTime: DEAD_TABS_STALE_TIME,
  });
}

export function useDeadTabCount() {
  return useQuery<number>({
    queryKey: DEAD_TABS_COUNT_KEY,
    queryFn: getTotalDeadTabCount,
    staleTime: DEAD_TABS_STALE_TIME,
  });
}

export function useTodayCount() {
  return useQuery<number>({
    queryKey: TODAY_COUNT_KEY,
    queryFn: getTodayDeadTabCount,
    staleTime: DEAD_TABS_STALE_TIME,
  });
}

function useInvalidateDeadTabs() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: DEAD_TABS_KEY }),
      qc.invalidateQueries({ queryKey: DEAD_TABS_COUNT_KEY }),
      qc.invalidateQueries({ queryKey: TODAY_COUNT_KEY }),
    ]);
}

export function useRestoreTab() {
  const invalidate = useInvalidateDeadTabs();
  return useMutation({
    mutationFn: async ({ id, url }: { id: string; url: string }) => {
      await chrome.tabs.create({ url });
      await deleteDeadTab(id);
    },
    onSuccess: invalidate,
  });
}

export function useRestoreDay() {
  const invalidate = useInvalidateDeadTabs();
  return useMutation({
    mutationFn: async (tabs: { id: string; url: string }[]) => {
      await Promise.all(tabs.map((t) => chrome.tabs.create({ url: t.url })));
      await deleteDeadTabs(tabs.map((t) => t.id));
    },
    onSuccess: invalidate,
  });
}

export function useBookmarkTab() {
  return useMutation({
    mutationFn: async ({ url, title }: { url: string; title: string }) => {
      await chrome.bookmarks.create({ url, title });
    },
  });
}

export function useDeleteTab() {
  const invalidate = useInvalidateDeadTabs();
  return useMutation({
    mutationFn: async (id: string) => {
      await deleteDeadTab(id);
    },
    onSuccess: invalidate,
  });
}
