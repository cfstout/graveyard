import { RotateCcw } from "lucide-react";
import { useRestoreDay } from "@/hooks/useDeadTabs";
import type { DeadTab } from "@/types";

interface DateHeaderProps {
  label: string;
  tabs: DeadTab[];
}

export function DateHeader({ label, tabs }: DateHeaderProps) {
  const restoreDay = useRestoreDay();

  return (
    <div className="sticky top-0 z-10 flex items-center justify-between bg-zinc-950/90 px-1 py-3 backdrop-blur-sm">
      <h2 className="text-lg font-semibold text-zinc-200">{label}</h2>
      <button
        className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-violet-400"
        onClick={() =>
          restoreDay.mutate(tabs.map((t) => ({ id: t.id, url: t.url })))
        }
        disabled={restoreDay.isPending}
      >
        <RotateCcw size={14} />
        Restore Day ({tabs.length})
      </button>
    </div>
  );
}
