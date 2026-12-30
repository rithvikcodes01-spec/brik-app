"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Box,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  ExternalLink,
  FileText,
  HardHat,
  Loader2,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useBounties } from "@/components/BountyProvider";
import { StatusPill } from "@/components/StatusPill";
import {
  formatDateTime,
  formatINR,
  formatRelative,
  STATUS_META,
  STATUS_ORDER,
  statusIndex,
} from "@/lib/format";
import type { BountyAction } from "@/lib/types";

const TIMELINE_EVENTS: {
  status: (typeof STATUS_ORDER)[number];
  field:
    | "created_at"
    | "funded_at"
    | "claimed_at"
    | "completed_at"
    | "paid_at";
  label: string;
  detail: (poster: string, worker: string | null) => string;
}[] = [
  {
    status: "OPEN",
    field: "created_at",
    label: "Bounty posted",
    detail: (poster) => `Posted by ${poster}`,
  },
  {
    status: "FUNDED",
    field: "funded_at",
    label: "Escrow funded (test pay)",
    detail: () => "Flat payout locked in simulated escrow",
  },
  {
    status: "IN_PROGRESS",
    field: "claimed_at",
    label: "Bounty claimed",
    detail: (_poster, worker) => `Claimed by ${worker ?? "Demo Specialist"}`,
  },
  {
    status: "COMPLETED",
    field: "completed_at",
    label: "Work marked complete",
    detail: () => "Deliverable submitted for studio review",
  },
  {
    status: "PAID",
    field: "paid_at",
    label: "Payout released",
    detail: () => "Approved and released from simulated escrow",
  },
];

function EscrowProgress({ status }: { status: (typeof STATUS_ORDER)[number] }) {
  const current = statusIndex(status);

  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-brick-600 dark:text-brick-400" />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Escrow progress
          </h2>
        </div>
        <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
          Step {current + 1} of 5
        </span>
      </div>

      <ol className="relative grid grid-cols-5">
        {/* Connector line */}
        <div
          aria-hidden="true"
          className="absolute left-[10%] right-[10%] top-4 h-0.5 bg-zinc-200 dark:bg-zinc-800"
        />
        <div
          aria-hidden="true"
          className="absolute left-[10%] top-4 h-0.5 bg-brick-600 transition-all duration-500 dark:bg-brick-500"
          style={{ width: `${(current / 4) * 80}%` }}
        />

        {STATUS_ORDER.map((step, index) => {
          const reached = index <= current;
          const active = index === current;
          const meta = STATUS_META[step];
          return (
            <li
              key={step}
              className="relative z-10 flex flex-col items-center text-center"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-brick-600 bg-brick-600 text-white shadow-[0_0_0_4px_rgba(234,88,12,0.12)] dark:border-brick-500 dark:bg-brick-500"
                    : reached
                      ? "border-brick-600 bg-white text-brick-700 dark:border-brick-500 dark:bg-zinc-900 dark:text-brick-400"
                      : "border-zinc-200 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-600"
                }`}
              >
                {reached && !active ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={`mt-2 text-[10px] font-medium sm:text-xs ${
                  active
                    ? "text-zinc-900 dark:text-zinc-100"
                    : reached
                      ? "text-zinc-600 dark:text-zinc-300"
                      : "text-zinc-400 dark:text-zinc-600"
                }`}
              >
                {meta.stepLabel}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function BountyDetail({ id }: { id: string }) {
  const { bounties, loading, role, advanceStatus } = useBounties();
  const bounty = bounties.find((b) => b.id === id);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4 pt-10">
        <div className="h-6 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-12 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-64 rounded-xl bg-zinc-100 dark:bg-zinc-900" />
      </div>
    );
  }

  if (!bounty) {
    return (
      <div className="pt-14 text-center">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          Bounty not found
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          This bounty may not exist in your current data source.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-brick-700 px-4 py-2 text-xs font-semibold text-white hover:bg-brick-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to feed
        </Link>
      </div>
    );
  }

  const runAction = async (
    action: BountyAction,
    payload?: { deliverable_note?: string },
  ) => {
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    const result = await advanceStatus(id, action, payload);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? "Action failed. Please try again.");
      return;
    }
    const messages: Record<BountyAction, string> = {
      fund: "Escrow funded (simulated). Bounty is now claimable by a specialist.",
      claim: "Bounty claimed. Complete the deliverable to submit for approval.",
      complete: "Work marked complete. Awaiting studio approval.",
      pay: "Payout released from simulated escrow. Bounty paid!",
    };
    setSuccess(messages[action]);
    setNote("");
  };

  const handleComplete = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runAction("complete", { deliverable_note: note });
  };

  const isDeliverableLink =
    bounty.deliverable_note?.trim().startsWith("http://") ||
    bounty.deliverable_note?.trim().startsWith("https://");

  return (
    <div className="pt-8 sm:pt-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-brick-700 dark:text-zinc-400 dark:hover:text-brick-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All bounties
      </Link>

      {/* Header */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_300px]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              <Box className="h-3.5 w-3.5 text-brick-600 dark:text-brick-400" />
              {bounty.category}
            </span>
            <StatusPill status={bounty.status} size="md" />
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            {bounty.title}
          </h1>

          <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {bounty.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-900">
              {bounty.software_tag}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {bounty.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" />
              {bounty.poster_name}
            </span>
            {bounty.worker_name && (
              <span className="inline-flex items-center gap-1.5">
                <HardHat className="h-3.5 w-3.5" />
                {bounty.worker_name}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" />
              Posted {formatRelative(bounty.created_at)}
            </span>
          </div>
        </div>

        {/* Payout summary card */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              <Wallet className="h-3.5 w-3.5" />
              Flat payout
            </div>
            <div className="mt-1.5 font-mono text-3xl font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
              {formatINR(bounty.payout_inr)}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Fixed fee · no bids · simulated escrow
            </p>
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-3 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <LockKeyhole className="h-3.5 w-3.5 text-amber-500" />
            {bounty.status === "PAID"
              ? "Released to specialist"
              : bounty.status === "OPEN"
                ? "Not funded yet"
                : "Held in simulated escrow"}
          </div>
        </div>
      </div>

      {/* Escrow progress bar */}
      <div className="mt-6">
        <EscrowProgress status={bounty.status} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        {/* Left: Deliverable + Timeline */}
        <div className="space-y-6">
          {bounty.deliverable_note && (
            <section className="rounded-xl border border-zinc-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Submitted deliverable
                </h2>
              </div>
              <p className="mt-3 whitespace-pre-line break-words text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                {bounty.deliverable_note}
              </p>
              {isDeliverableLink && (
                <a
                  href={bounty.deliverable_note!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brick-700 hover:underline dark:text-brick-400"
                >
                  Open link <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </section>
          )}

          <section className="rounded-xl border border-zinc-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Transaction &amp; activity timeline
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Simulated
              </span>
            </div>

            <ol className="space-y-0">
              {TIMELINE_EVENTS.map((event, index) => {
                const timestamp = bounty[event.field];
                const reached = Boolean(timestamp);
                const isLast = index === TIMELINE_EVENTS.length - 1;
                return (
                  <li key={event.status} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[11px] top-6 h-[calc(100%-20px)] w-px ${
                          reached
                            ? "bg-brick-200 dark:bg-brick-700/60"
                            : "bg-zinc-200 dark:bg-zinc-800"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        reached
                          ? "border-brick-200 bg-brick-50 text-brick-700 dark:border-brick-700/50 dark:bg-brick-500/10 dark:text-brick-400"
                          : "border-zinc-200 bg-zinc-50 text-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-700"
                      }`}
                    >
                      {reached ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock3 className="h-3 w-3" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <p
                          className={`text-xs font-medium ${
                            reached
                              ? "text-zinc-900 dark:text-zinc-100"
                              : "text-zinc-400 dark:text-zinc-600"
                          }`}
                        >
                          {event.label}
                        </p>
                        <span
                          className={`font-mono text-[10px] tabular-nums ${
                            reached
                              ? "text-zinc-500 dark:text-zinc-400"
                              : "text-zinc-300 dark:text-zinc-700"
                          }`}
                        >
                          {timestamp ? formatDateTime(timestamp) : "Pending"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                        {event.detail(bounty.poster_name, bounty.worker_name)}
                        {timestamp && ` · ${formatRelative(timestamp)}`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* Right: Role-aware action panel */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
              {role === "studio" ? (
                <Building2 className="h-4 w-4 text-brick-600 dark:text-brick-400" />
              ) : (
                <HardHat className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              )}
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {role === "studio" ? "Studio actions" : "Specialist actions"}
              </h2>
            </div>

            <div className="pt-4">
              <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {STATUS_META[bounty.status].description}
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
                >
                  {error}
                </div>
              )}
              {success && (
                <div
                  role="status"
                  className="mt-3 flex items-start gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              {/* Studio: OPEN -> fund */}
              {role === "studio" && bounty.status === "OPEN" && (
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void runAction("fund")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brick-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brick-800 disabled:opacity-60 dark:bg-brick-600 dark:hover:bg-brick-500"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                    Fund Escrow (Test Pay)
                  </button>
                  <p className="mt-2 text-center text-[10px] text-zinc-400 dark:text-zinc-500">
                    Simulated payment · no card or real funds required
                  </p>
                </div>
              )}

              {/* Studio: COMPLETED -> approve & release */}
              {role === "studio" && bounty.status === "COMPLETED" && (
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void runAction("pay")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <BadgeCheck className="h-4 w-4" />
                    )}
                    Approve &amp; Release {formatINR(bounty.payout_inr)}
                  </button>
                  <p className="mt-2 text-center text-[10px] text-zinc-400 dark:text-zinc-500">
                    Releases simulated escrow and updates Paid Out counter
                  </p>
                </div>
              )}

              {/* Specialist: FUNDED -> claim */}
              {role === "specialist" && bounty.status === "FUNDED" && (
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void runAction("claim")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-sky-700 disabled:opacity-60 dark:bg-sky-500 dark:hover:bg-sky-400"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <HardHat className="h-4 w-4" />
                    )}
                    Claim Bounty
                  </button>
                  <p className="mt-2 text-center text-[10px] text-zinc-400 dark:text-zinc-500">
                    Instant claim · flat {formatINR(bounty.payout_inr)} locked in escrow
                  </p>
                </div>
              )}

              {/* Specialist: IN_PROGRESS -> deliverable + mark complete */}
              {role === "specialist" && bounty.status === "IN_PROGRESS" && (
                <form onSubmit={handleComplete} className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="deliverable-note"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Completion note / deliverable link{" "}
                      <span className="font-normal text-zinc-400">(optional)</span>
                    </label>
                    <textarea
                      id="deliverable-note"
                      rows={3}
                      maxLength={1000}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. Drive/Dropbox link, PDF, or a short handoff note..."
                      className="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-sky-700 disabled:opacity-60 dark:bg-sky-500 dark:hover:bg-sky-400"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    Mark Work Complete
                  </button>
                </form>
              )}

              {/* Status banners when no action for current role */}
              {!(
                (role === "studio" &&
                  (bounty.status === "OPEN" || bounty.status === "COMPLETED")) ||
                (role === "specialist" &&
                  (bounty.status === "FUNDED" || bounty.status === "IN_PROGRESS"))
              ) && (
                <div className="mt-4 rounded-lg border border-dashed border-zinc-200 bg-zinc-50/80 px-3.5 py-3 text-xs leading-relaxed text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800/40 dark:text-zinc-400">
                  {bounty.status === "PAID"
                    ? "This bounty is complete and paid. No further action needed."
                    : role === "studio"
                      ? "Switch to Specialist View in the navbar to claim or complete this bounty."
                      : "Switch to Studio View in the navbar to fund escrow or approve this bounty."}
                </div>
              )}
            </div>
          </div>

          <p className="mt-3 px-1 text-center text-[10px] text-zinc-400 dark:text-zinc-500">
            Use the navbar role switcher to play both sides of the escrow flow.
          </p>
        </aside>
      </div>
    </div>
  );
}
