import { BOUNTY_STATUSES, type Bounty, type BountyStatus } from "@/lib/types";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return `₹${inrFormatter.format(amount)}`;
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatRelative(iso: string | null): string {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return "—";
  const mins = Math.round(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDateTime(iso);
}

export interface StatusMeta {
  label: string;
  shortLabel: string;
  description: string;
  pillClass: string;
  dotClass: string;
  barClass: string;
  stepLabel: string;
}

export const STATUS_META: Record<BountyStatus, StatusMeta> = {
  OPEN: {
    label: "Open",
    shortLabel: "Open",
    description: "Posted by the studio, waiting for escrow funding.",
    pillClass:
      "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:border-zinc-700",
    dotClass: "bg-zinc-400 dark:bg-zinc-500",
    barClass: "bg-zinc-400 dark:bg-zinc-500",
    stepLabel: "Open",
  },
  FUNDED: {
    label: "Funded",
    shortLabel: "Funded",
    description: "Escrow funded (simulated). Ready for a specialist to claim.",
    pillClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25",
    dotClass: "bg-amber-500",
    barClass: "bg-amber-500",
    stepLabel: "Funded",
  },
  IN_PROGRESS: {
    label: "In Progress",
    shortLabel: "In Progress",
    description: "Claimed by a specialist and being worked on.",
    pillClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/25",
    dotClass: "bg-sky-500",
    barClass: "bg-sky-500",
    stepLabel: "In Progress",
  },
  COMPLETED: {
    label: "Completed",
    shortLabel: "Completed",
    description: "Deliverable submitted. Awaiting studio approval.",
    pillClass:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/25",
    dotClass: "bg-violet-500",
    barClass: "bg-violet-500",
    stepLabel: "Completed",
  },
  PAID: {
    label: "Paid",
    shortLabel: "Paid",
    description: "Approved and payout released from escrow (simulated).",
    pillClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25",
    dotClass: "bg-emerald-500",
    barClass: "bg-emerald-500",
    stepLabel: "Paid",
  },
};

export const STATUS_ORDER = BOUNTY_STATUSES;

export function statusIndex(status: BountyStatus): number {
  return BOUNTY_STATUSES.indexOf(status);
}

export function computeStats(bounties: Bounty[]) {
  let inEscrow = 0;
  let paidOut = 0;
  for (const bounty of bounties) {
    if (bounty.status === "PAID") paidOut += bounty.payout_inr;
    else if (bounty.status !== "OPEN") inEscrow += bounty.payout_inr;
  }
  return {
    inEscrow,
    paidOut,
    total: bounties.length,
    active: bounties.filter(
      (b) => b.status === "FUNDED" || b.status === "IN_PROGRESS",
    ).length,
  };
}
