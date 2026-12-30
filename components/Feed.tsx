"use client";

import { useMemo, useState } from "react";
import { Building2, HardHat, Search, SlidersHorizontal, X } from "lucide-react";
import { BountyCard } from "@/components/BountyCard";
import { useBounties } from "@/components/BountyProvider";
import { STATUS_META, STATUS_ORDER } from "@/lib/format";
import type { Bounty, BountyStatus } from "@/lib/types";

type Filter = "ALL" | BountyStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "ALL", label: "All" },
  ...STATUS_ORDER.map((status) => ({
    value: status,
    label: STATUS_META[status].label,
  })),
];

function matchesSearch(bounty: Bounty, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [bounty.title, bounty.category, bounty.software_tag, bounty.location]
    .join(" ")
    .toLowerCase()
    .includes(q);
}

export function Feed() {
  const { bounties, loading, role, openPostModal } = useBounties();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map: Record<Filter, number> = {
      ALL: bounties.length,
      OPEN: 0,
      FUNDED: 0,
      IN_PROGRESS: 0,
      COMPLETED: 0,
      PAID: 0,
    };
    for (const bounty of bounties) map[bounty.status] += 1;
    return map;
  }, [bounties]);

  const visible = useMemo(
    () =>
      bounties.filter(
        (bounty) =>
          (filter === "ALL" || bounty.status === filter) &&
          matchesSearch(bounty, query),
      ),
    [bounties, filter, query],
  );

  return (
    <div className="pt-10 sm:pt-14">
      {/* Minimal hero */}
      <section className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-brick-200/80 bg-brick-50/70 px-3 py-1 text-[11px] font-medium text-brick-800 dark:border-brick-700/40 dark:bg-brick-500/10 dark:text-brick-300">
          <span className="h-1.5 w-1.5 rounded-full bg-brick-600 dark:bg-brick-400" />
          Flat-price AEC work · Simulated escrow
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl lg:text-[42px] lg:leading-[1.14] dark:text-zinc-50">
          Fixed-fee micro-bounties for{" "}
          <span className="text-brick-700 dark:text-brick-400">
            Architecture &amp; MEP.
          </span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-500 sm:text-base dark:text-zinc-400">
          Post a scoped task at a flat ₹ price. Fund escrow, let a specialist
          claim it instantly, and release payment on approval. No bids, no
          back-and-forth.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
          {STATUS_ORDER.map((status, index) => (
            <span key={status} className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dotClass}`}
                />
                {STATUS_META[status].stepLabel}
              </span>
              {index < STATUS_ORDER.length - 1 && <span>→</span>}
            </span>
          ))}
        </div>
      </section>

      {/* Role context strip */}
      <div className="mt-8 flex flex-col gap-3 rounded-xl border border-zinc-200/80 bg-white/70 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
          {role === "studio" ? (
            <>
              <Building2 className="h-4 w-4 text-brick-600 dark:text-brick-400" />
              <span>
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Studio View (Poster)
                </strong>{" "}
                — post bounties, fund escrow, approve &amp; release payouts.
              </span>
            </>
          ) : (
            <>
              <HardHat className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span>
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Specialist View (Worker)
                </strong>{" "}
                — claim funded bounties and submit deliverables.
              </span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={openPostModal}
          className="self-start text-xs font-medium text-brick-700 hover:underline sm:self-auto dark:text-brick-400"
        >
          + Post a bounty
        </button>
      </div>

      {/* Filters + search */}
      <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter bounties by status"
          className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-1"
        >
          {FILTERS.map(({ value, label }) => {
            const active = filter === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(value)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
                    : "border border-transparent text-zinc-500 hover:border-zinc-200 hover:bg-white hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                {label}
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    active
                      ? "text-zinc-300 dark:text-zinc-600"
                      : "text-zinc-400 dark:text-zinc-500"
                  }`}
                >
                  {counts[value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, category, software, location..."
            aria-label="Search bounties"
            className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-9 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-brick-500 focus:outline-none focus:ring-2 focus:ring-brick-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mt-5 flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="h-3 w-3" />
          {loading ? "Loading bounties..." : `${visible.length} bounty${visible.length === 1 ? "" : "ies"}`}
        </span>
        <span className="font-mono">Flat ₹ · Instant claim</span>
      </div>

      {loading ? (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-xl border border-zinc-200/80 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/50"
            />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white/50 px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No bounties match your filters
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Try another status or search term, or post a new bounty.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("ALL");
              setQuery("");
            }}
            className="mt-4 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((bounty) => (
            <BountyCard key={bounty.id} bounty={bounty} />
          ))}
        </div>
      )}
    </div>
  );
}
