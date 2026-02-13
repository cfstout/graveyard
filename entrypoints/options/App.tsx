import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Skull, Check } from "lucide-react";
import { useSettings, useUpdateSettings } from "@/hooks/useSettings";
import { THRESHOLD_OPTIONS, RETENTION_OPTIONS } from "@/lib/constants";
import type { Settings } from "@/types";

const queryClient = new QueryClient();

function OptionsContent() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const [local, setLocal] = useState<Settings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings && !local) {
      setLocal(settings);
    }
  }, [settings, local]);

  if (isLoading || !local) {
    return (
      <div className="flex h-32 items-center justify-center text-zinc-500">
        Loading...
      </div>
    );
  }

  function handleSave() {
    if (!local) return;
    updateSettings.mutate(local, {
      onSuccess: () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      },
    });
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-8">
      <div className="mb-8 flex items-center gap-3">
        <Skull size={24} className="text-violet-400" />
        <h1 className="text-xl font-bold">Tab Graveyard Settings</h1>
      </div>

      <div className="flex flex-col gap-6">
        {/* Enable/Disable */}
        <label className="flex items-center justify-between rounded-lg bg-zinc-800 p-4">
          <div>
            <div className="font-medium">Enable Reaper</div>
            <div className="text-sm text-zinc-500">
              Automatically close stale tabs
            </div>
          </div>
          <input
            type="checkbox"
            checked={local.enabled}
            onChange={(e) =>
              setLocal({ ...local, enabled: e.target.checked })
            }
            className="h-5 w-5 rounded accent-violet-500"
          />
        </label>

        {/* Inactivity Threshold */}
        <div className="rounded-lg bg-zinc-800 p-4">
          <div className="mb-2 font-medium">Inactivity Threshold</div>
          <div className="text-sm text-zinc-500 mb-3">
            Close tabs inactive for longer than this
          </div>
          <select
            value={local.inactivityThresholdHours}
            onChange={(e) =>
              setLocal({
                ...local,
                inactivityThresholdHours: Number(e.target.value),
              })
            }
            className="w-full rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-sm text-zinc-200"
          >
            {THRESHOLD_OPTIONS.map((h) => (
              <option key={h} value={h}>
                {h} hours
              </option>
            ))}
          </select>
        </div>

        {/* Retention Period */}
        <div className="rounded-lg bg-zinc-800 p-4">
          <div className="mb-2 font-medium">Retention Period</div>
          <div className="text-sm text-zinc-500 mb-3">
            How long to keep buried tabs before permanent deletion
          </div>
          <select
            value={local.retentionDays}
            onChange={(e) =>
              setLocal({
                ...local,
                retentionDays: Number(e.target.value) as 30 | 60 | 90,
              })
            }
            className="w-full rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-sm text-zinc-200"
          >
            {RETENTION_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={updateSettings.isPending}
          className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
        >
          {saved ? (
            <>
              <Check size={16} />
              Saved
            </>
          ) : (
            "Save Settings"
          )}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <OptionsContent />
    </QueryClientProvider>
  );
}
