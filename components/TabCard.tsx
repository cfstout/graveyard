import { Bookmark, Trash2 } from "lucide-react";
import { useThumbnailUrl } from "@/hooks/useThumbnailUrl";
import { useRestoreTab, useBookmarkTab, useDeleteTab } from "@/hooks/useDeadTabs";
import type { DeadTab } from "@/types";

interface TabCardProps {
  tab: DeadTab;
}

export function TabCard({ tab }: TabCardProps) {
  const thumbnailUrl = useThumbnailUrl(tab.thumbnailBlob);
  const restore = useRestoreTab();
  const bookmark = useBookmarkTab();
  const remove = useDeleteTab();

  const time = new Date(tab.closedAt).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800 transition-colors hover:border-zinc-500 cursor-pointer"
      onClick={() => restore.mutate({ id: tab.id, url: tab.url })}
      title={`${tab.url}\nClosed at ${time}`}
    >
      {/* Thumbnail */}
      <div className="aspect-video w-full overflow-hidden bg-zinc-900">
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt=""
            className="h-full w-full object-cover object-top"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-600">
            No Preview
          </div>
        )}
      </div>

      {/* Meta */}
      <div className="flex items-center gap-2 px-3 py-2">
        {tab.faviconUrl && (
          <img
            src={tab.faviconUrl}
            alt=""
            className="h-4 w-4 shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        )}
        <span className="truncate text-sm text-zinc-200">{tab.title}</span>
        <span className="ml-auto shrink-0 text-xs text-zinc-500">{time}</span>
      </div>

      {/* Action buttons — visible on hover */}
      <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          className="rounded bg-zinc-900/80 p-1.5 text-zinc-400 hover:text-violet-400"
          title="Bookmark"
          onClick={(e) => {
            e.stopPropagation();
            bookmark.mutate({ url: tab.url, title: tab.title });
          }}
        >
          <Bookmark size={14} />
        </button>
        <button
          className="rounded bg-zinc-900/80 p-1.5 text-zinc-400 hover:text-red-400"
          title="Delete permanently"
          onClick={(e) => {
            e.stopPropagation();
            remove.mutate(tab.id);
          }}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
