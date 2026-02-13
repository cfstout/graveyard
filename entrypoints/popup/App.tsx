import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Skull, ExternalLink, Settings, Pause, Play } from "lucide-react";
import { useDeadTabCount, useTodayCount } from "@/hooks/useDeadTabs";
import { useSettings, useUpdateSettings } from "@/hooks/useSettings";

const queryClient = new QueryClient();

function PopupContent() {
  const { data: totalCount } = useDeadTabCount();
  const { data: todayCount } = useTodayCount();
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();

  const enabled = settings?.enabled ?? true;

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Skull size={20} className="text-violet-400" />
        <h1 className="text-base font-bold">Tab Graveyard</h1>
        <span
          className={`ml-auto rounded-full px-2 py-0.5 text-xs ${
            enabled
              ? "bg-emerald-900/50 text-emerald-400"
              : "bg-zinc-800 text-zinc-500"
          }`}
        >
          {enabled ? "Active" : "Paused"}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-zinc-800 p-3 text-center">
          <div className="text-2xl font-bold text-zinc-100">
            {todayCount ?? 0}
          </div>
          <div className="text-xs text-zinc-500">Reaped Today</div>
        </div>
        <div className="rounded-lg bg-zinc-800 p-3 text-center">
          <div className="text-2xl font-bold text-zinc-100">
            {totalCount ?? 0}
          </div>
          <div className="text-xs text-zinc-500">Total Buried</div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <a
          href={browser.runtime.getURL("/graveyard.html")}
          target="_blank"
          rel="noopener"
          className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500"
        >
          <ExternalLink size={14} />
          Open Graveyard
        </a>

        <div className="flex gap-2">
          <button
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-700"
            onClick={() => updateSettings.mutate({ enabled: !enabled })}
          >
            {enabled ? <Pause size={14} /> : <Play size={14} />}
            {enabled ? "Pause" : "Resume"}
          </button>
          <a
            href={browser.runtime.getURL("/options.html")}
            target="_blank"
            rel="noopener"
            className="flex items-center justify-center gap-2 rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-700"
          >
            <Settings size={14} />
            Settings
          </a>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PopupContent />
    </QueryClientProvider>
  );
}
