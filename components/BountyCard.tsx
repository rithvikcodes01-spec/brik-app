"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Box,
  Clock3,
  MapPin,
  Wallet,
} from "lucide-react";
import { StatusPill } from "@/components/StatusPill";
import { useBounties } from "@/components/BountyProvider";
import { formatINR, formatRelative } from "@/lib/format";
import type { Bounty, Role } from "@/lib/types";

function quickCta(bounty: Bounty, role: Role): string {
  if (role === "studio") {
    if (bounty.status === "OPEN") return "Fund escrow";
    if (bounty.status === "COMPLETED") return "Approve & release";
  } else {
    if (bounty.status === "FUNDED") return "Claim bounty";
    if (bounty.status === "IN_PROGRESS") return "Submit deliverable";
  }
  return "View details";
}

export function BountyCard({ bounty }: { bounty: Bounty }) {
  const { role } = useBounties();

  return (
    <Link
      href={`/bounties/${bounty.id}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-brick-300 hover:shadow-[0_10px_30px_-12px_rgba(194,65,12,0.18)] dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-brick-700/70"
    >
      {/* Architectural corner accent */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-16 w-16 arch-grid opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />

      <div className="relative space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            <Box className="h-3 w-3 text-brick-600 dark:text-brick-400" />
            {bounty.category}
          </span>
          <StatusPill status={bounty.status} />
        </div>

        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-zinc-900 transition-colors group-hover:text-brick-700 dark:text-zinc-100 dark:group-hover:text-brick-400">
          {bounty.title}
        </h3>

        <p className="line-clamp-2 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          {bounty.description}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
            {bounty.software_tag}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            <MapPin className="h-3 w-3" />
            {bounty.location}
          </span>
        </div>
      </div>

      <div className="relative mt-5 flex items-end justify-between border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            <Wallet className="h-3 w-3" />
            Flat payout
          </div>
          <div className="mt-0.5 font-mono text-xl font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
            {formatINR(bounty.payout_inr)}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-brick-700 dark:text-brick-400">
            {quickCta(bounty, role)}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400 dark:text-zinc-500">
            <Clock3 className="h-2.5 w-2.5" />
            {formatRelative(bounty.created_at)}
          </span>
        </div>
      </div>
    </Link>
  );
}
