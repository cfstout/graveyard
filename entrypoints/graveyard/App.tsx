import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Settings, Skull } from "lucide-react";
import { GraveyardList } from "@/components/GraveyardList";
import { useDeadTabs, useDeadTabCount } from "@/hooks/useDeadTabs";

const queryClient = new QueryClient();

function useColumns() {
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    function update() {
      const w = window.innerWidth;
      if (w < 640) setColumns(1);
      else if (w < 1024) setColumns(2);
      else if (w < 1440) setColumns(3);
      else setColumns(4);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return columns;
}

function GraveyardContent() {
  const { data: groups, isLoading } = useDeadTabs();
  const { data: totalCount } = useDeadTabCount();
  const columns = useColumns();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-zinc-500">
        Loading...
      </div>
    );
  }

  if (!groups || groups.length === 0) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-4 text-zinc-500">
        <Skull size={64} strokeWidth={1} />
        <p className="text-lg">The graveyard is empty</p>
        <p className="text-sm">Stale tabs will appear here when they're reaped</p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-80px)] flex-col">
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-3">
          <Skull size={24} className="text-violet-400" />
          <h1 className="text-xl font-bold">Tab Graveyard</h1>
          {totalCount != null && (
            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-sm text-zinc-400">
              {totalCount} {totalCount === 1 ? "tab" : "tabs"}
            </span>
          )}
        </div>
        <a
          href={browser.runtime.getURL("/options.html")}
          className="rounded-md p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
          title="Settings"
        >
          <Settings size={20} />
        </a>
      </div>
      <GraveyardList groups={groups} columns={columns} />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GraveyardContent />
    </QueryClientProvider>
  );
}
