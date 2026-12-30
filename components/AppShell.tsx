"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { PostBountyModal } from "@/components/PostBountyModal";
import { SetupBanner } from "@/components/SetupBanner";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] arch-grid arch-grid-fade opacity-70"
      />
      <Navbar />
      <SetupBanner />
      <main className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {children}
      </main>
      <footer className="relative border-t border-zinc-200/80 py-6 dark:border-zinc-800/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-[11px] text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-zinc-400">
          <span>
            <strong className="font-semibold text-zinc-700 dark:text-zinc-200">
              Brik
            </strong>{" "}
            · Fixed-fee micro-bounties for Architecture &amp; MEP
          </span>
          <span className="flex items-center gap-3">
            <span>Simulated escrow — no real money moves</span>
            <Link
              href="/api/health"
              className="font-mono text-zinc-400 underline-offset-2 hover:text-brick-600 hover:underline dark:text-zinc-500"
            >
              /api/health
            </Link>
          </span>
        </div>
      </footer>
      <PostBountyModal />
    </div>
  );
}
