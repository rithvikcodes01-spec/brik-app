"use client";

import Link from "next/link";
import {
  Building2,
  HardHat,
  Moon,
  Plus,
  Sun,
} from "lucide-react";
import { useBounties } from "@/components/BountyProvider";
import { formatINR } from "@/lib/format";

function BrikMark() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brick-700 shadow-sm shadow-brick-700/25 dark:bg-brick-600">
      <svg
        viewBox="0 0 32 32"
        className="h-5 w-5 text-white"
        fill="none"
        aria-hidden="true"
      >
        <rect x="4" y="4" width="11" height="11" rx="1.5" fill="currentColor" />
        <rect
          x="17"
          y="4"
          width="11"
          height="11"
          rx="1.5"
          fill="currentColor"
          opacity="0.45"
        />
        <rect
          x="4"
          y="17"
          width="11"
          height="11"
          rx="1.5"
          fill="currentColor"
          opacity="0.45"
        />
        <rect x="17" y="17" width="11" height="11" rx="1.5" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Navbar() {
  const { role, setRole, stats, theme, toggleTheme, openPostModal } =
    useBounties();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <BrikMark />
            <div className="flex flex-col leading-none">
              <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                Brik
              </span>
              <span className="mt-0.5 hidden text-[9px] font-medium uppercase tracking-[0.18em] text-zinc-400 sm:block">
                Micro-bounties
              </span>
            </div>
          </Link>

          {/* Simulated escrow stats */}
          <div className="hidden items-center gap-2 lg:flex">
            <div
              title="Sum of flat payouts currently held in simulated escrow (Funded, In Progress, Completed)"
              className="flex items-center gap-2 rounded-lg border border-zinc-200/80 bg-zinc-50/80 px-3 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/80"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span className="text-zinc-500 dark:text-zinc-400">In Escrow</span>
              <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                {formatINR(stats.inEscrow)}
              </span>
            </div>
            <div
              title="Sum of flat payouts released from simulated escrow (Paid)"
              className="flex items-center gap-2 rounded-lg border border-zinc-200/80 bg-zinc-50/80 px-3 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/80"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-zinc-500 dark:text-zinc-400">Paid Out</span>
              <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                {formatINR(stats.paidOut)}
              </span>
              <span className="hidden text-[10px] text-zinc-400 xl:inline">
                (Simulated)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Demo role switcher */}
            <div
              role="group"
              aria-label="Demo mode role switcher"
              className="flex items-center rounded-lg border border-zinc-200 bg-zinc-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <button
                type="button"
                aria-pressed={role === "studio"}
                onClick={() => setRole("studio")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all sm:px-3 ${
                  role === "studio"
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Studio View</span>
                <span className="sm:hidden">Studio</span>
              </button>
              <button
                type="button"
                aria-pressed={role === "specialist"}
                onClick={() => setRole("specialist")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all sm:px-3 ${
                  role === "specialist"
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                <HardHat className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Specialist View</span>
                <span className="sm:hidden">Specialist</span>
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={openPostModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brick-700 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-brick-700/20 transition-colors hover:bg-brick-800 dark:bg-brick-600 dark:hover:bg-brick-500 sm:px-3.5"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Post a Bounty</span>
              <span className="sm:hidden">Post</span>
            </button>
          </div>
        </div>

        {/* Compact escrow stats on smaller screens */}
        <div className="flex items-center gap-4 border-t border-zinc-100 py-2 text-[11px] lg:hidden dark:border-zinc-900">
          <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            In Escrow:{" "}
            <strong className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {formatINR(stats.inEscrow)}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Paid Out:{" "}
            <strong className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {formatINR(stats.paidOut)}
            </strong>{" "}
            <span className="text-zinc-400">(Simulated)</span>
          </span>
        </div>
      </div>
    </header>
  );
}
