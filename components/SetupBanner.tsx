"use client";

import { AlertTriangle, Database, RefreshCw } from "lucide-react";
import { useBounties } from "@/components/BountyProvider";

export function SetupBanner() {
  const { configured, loadError, refresh } = useBounties();

  if (configured && !loadError) return null;

  if (loadError) {
    return (
      <div className="border-b border-amber-200 bg-amber-50/80 dark:border-amber-500/20 dark:bg-amber-500/5">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2.5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-amber-300 bg-white/70 px-2.5 py-1 font-medium hover:bg-white dark:border-amber-500/30 dark:bg-amber-500/10"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-zinc-200 bg-zinc-100/70 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-2 text-[11px] text-zinc-600 sm:flex-row sm:items-center sm:gap-2 sm:px-6 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-800 dark:text-zinc-200">
          <Database className="h-3.5 w-3.5 text-brick-600 dark:text-brick-400" />
          Demo mode (local data)
        </span>
        <span className="text-zinc-400 dark:text-zinc-600">·</span>
        <span>
          Add{" "}
          <code className="rounded bg-white px-1 py-0.5 font-mono text-[10px] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          and{" "}
          <code className="rounded bg-white px-1 py-0.5 font-mono text-[10px] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
          </code>{" "}
          to <code className="font-mono">.env.local</code> and run{" "}
          <code className="font-mono">supabase/schema.sql</code> to enable live
          persistence. See README.
        </span>
      </div>
    </div>
  );
}
