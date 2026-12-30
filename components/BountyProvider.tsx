"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DEMO_BOUNTIES } from "@/lib/demo-data";
import { computeStats } from "@/lib/format";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type {
  ActionResult,
  Bounty,
  BountyAction,
  BountyStatus,
  NewBountyInput,
  Role,
} from "@/lib/types";

const DEMO_STORAGE_KEY = "brik.demo.bounties.v1";
const ROLE_STORAGE_KEY = "brik.role.v1";
const THEME_STORAGE_KEY = "brik.theme.v1";
const ROLES = ["studio", "specialist"] as const;
const THEMES = ["light", "dark"] as const;

type Theme = (typeof THEMES)[number];
type DataSource = "supabase" | "demo";

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function readStoredChoice<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw && (allowed as readonly string[]).includes(raw)
      ? (raw as T)
      : fallback;
  } catch {
    return fallback;
  }
}

function useStoredChoice<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T,
): [T, (next: T) => void] {
  const getSnapshot = useCallback(
    () => readStoredChoice(key, allowed, fallback),
    [key, allowed, fallback],
  );
  const getServerSnapshot = useCallback(() => fallback, [fallback]);
  const value = useSyncExternalStore(
    subscribeToStorage,
    getSnapshot,
    getServerSnapshot,
  );

  const setValue = useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // Storage may be unavailable in private browsing.
      }
      window.dispatchEvent(new StorageEvent("storage", { key }));
    },
    [key],
  );

  return [value, setValue];
}

interface BountyContextValue {
  bounties: Bounty[];
  loading: boolean;
  loadError: string | null;
  configured: boolean;
  dataSource: DataSource;
  role: Role;
  setRole: (role: Role) => void;
  theme: Theme;
  toggleTheme: () => void;
  stats: ReturnType<typeof computeStats>;
  postModalOpen: boolean;
  openPostModal: () => void;
  closePostModal: () => void;
  refresh: () => Promise<void>;
  createBounty: (input: NewBountyInput) => Promise<ActionResult>;
  advanceStatus: (
    id: string,
    action: BountyAction,
    payload?: { deliverable_note?: string },
  ) => Promise<ActionResult>;
}

const BountyContext = createContext<BountyContextValue | null>(null);

const TRANSITIONS: Record<
  BountyAction,
  { from: BountyStatus; to: BountyStatus; timestamp: keyof Bounty }
> = {
  fund: { from: "OPEN", to: "FUNDED", timestamp: "funded_at" },
  claim: { from: "FUNDED", to: "IN_PROGRESS", timestamp: "claimed_at" },
  complete: {
    from: "IN_PROGRESS",
    to: "COMPLETED",
    timestamp: "completed_at",
  },
  pay: { from: "COMPLETED", to: "PAID", timestamp: "paid_at" },
};

function readDemoBounties(): Bounty[] {
  if (typeof window === "undefined") return DEMO_BOUNTIES;
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return DEMO_BOUNTIES;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as Bounty[];
  } catch {
    // Ignore malformed local storage and reseed.
  }
  return DEMO_BOUNTIES;
}

type SupabaseLikeError = {
  message?: string;
  details?: string | null;
  hint?: string | null;
  code?: string | null;
  status?: number;
  statusCode?: number;
  name?: string;
};

function formatSupabaseError(
  context: string,
  error: unknown,
  status?: number,
): string {
  const e = (error ?? {}) as SupabaseLikeError;
  const parts = [
    context,
    typeof status === "number" ? `HTTP ${status}` : null,
    e.code ? `code=${e.code}` : null,
    e.message || (error instanceof Error ? error.message : null) || "Unknown error",
    e.details ? `details=${e.details}` : null,
    e.hint ? `hint=${e.hint}` : null,
  ].filter(Boolean);
  return parts.join(" | ");
}

function logSupabaseFailure(
  context: string,
  error: unknown,
  status?: number,
  extra?: Record<string, unknown>,
) {
  const payload = {
    context,
    status: status ?? (error as SupabaseLikeError | null)?.status ?? null,
    code: (error as SupabaseLikeError | null)?.code ?? null,
    message:
      (error as SupabaseLikeError | null)?.message ??
      (error instanceof Error ? error.message : String(error)),
    details: (error as SupabaseLikeError | null)?.details ?? null,
    hint: (error as SupabaseLikeError | null)?.hint ?? null,
    ...(extra ?? {}),
  };
  console.error("[Brik/Supabase]", payload, error);
  return payload;
}

export function BountyProvider({ children }: { children: ReactNode }) {
  const [bounties, setBounties] = useState<Bounty[]>(DEMO_BOUNTIES);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [role, setRole] = useStoredChoice<Role>(
    ROLE_STORAGE_KEY,
    ROLES,
    "studio",
  );
  const [theme, setTheme] = useStoredChoice<Theme>(
    THEME_STORAGE_KEY,
    THEMES,
    "light",
  );
  const [postModalOpen, setPostModalOpen] = useState(false);

  const refresh = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      // No env vars: explicit local demo mode (no Supabase writes possible).
      setBounties(readDemoBounties());
      setLoadError(null);
      setLoading(false);
      return;
    }

    // When Supabase is configured, ALWAYS read from Supabase. Never silently fall back.
    const { data, error, status } = await supabase
      .from("bounties")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      const message = formatSupabaseError(
        "Failed to load bounties from Supabase (GET /rest/v1/bounties)",
        error,
        status,
      );
      logSupabaseFailure("load bounties", error, status);
      setLoadError(
        `${message}. Check NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local, run supabase/schema.sql, and verify RLS policies.`,
      );
      // Keep existing in-memory list (do not replace with local demo seed) so the
      // UI doesn't look "successful" with fake local data when the DB is the source.
      setBounties((current) => (current.length > 0 ? current : []));
    } else {
      setBounties((data ?? []) as Bounty[]);
      setLoadError(null);
      console.info("[Brik/Supabase] Loaded bounties from Supabase", {
        count: (data ?? []).length,
        status,
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(async () => {
      if (!cancelled) await refresh();
    });
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  // When Supabase is configured, treat it as the source of truth even if a read failed.
  // This prevents writes from silently going to local demo.
  const dataSource: DataSource = isSupabaseConfigured ? "supabase" : "demo";

  const createBounty = useCallback(
    async (input: NewBountyInput): Promise<ActionResult> => {
      const supabase = getSupabase();
      if (supabase) {
        const payload = {
          title: input.title.trim(),
          description: input.description.trim(),
          category: input.category,
          software_tag: input.software_tag,
          location: input.location.trim() || "Remote",
          payout_inr: Math.round(Number(input.payout_inr)),
          status: "OPEN" as const,
          poster_name: "Demo Studio",
        };

        const { data, error, status } = await supabase
          .from("bounties")
          .insert(payload)
          .select()
          .single();

        if (error) {
          const message = formatSupabaseError(
            "Supabase INSERT into public.bounties failed",
            error,
            status,
          );
          logSupabaseFailure("create bounty insert", error, status, { payload });
          return { ok: false, error: message };
        }

        const created = data as Bounty | null;
        if (!created?.id) {
          const message =
            "Supabase INSERT returned no row. Ensure the insert policy allows returning rows and .select().single() is permitted.";
          console.error("[Brik/Supabase]", message, { status, data });
          return { ok: false, error: message };
        }

        console.info("[Brik/Supabase] Created bounty in Supabase", {
          id: created.id,
          status,
          http: "POST /rest/v1/bounties (via supabase-js)",
        });

        // Refresh from Supabase so the list reflects the real DB state.
        await refresh();
        return { ok: true, id: created.id };
      }

      // No silent fallback on writes: if Supabase is not configured, fail loudly.
      const message =
        "Cannot create bounty: Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local, restart the dev server, and reload.";
      console.error("[Brik/Supabase]", message, {
        configured: isSupabaseConfigured,
        hasUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
        hasPublishableKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
      });
      return { ok: false, error: message };
    },
    [refresh],
  );

  const advanceStatus = useCallback(
    async (
      id: string,
      action: BountyAction,
      payload?: { deliverable_note?: string },
    ): Promise<ActionResult> => {
      const transition = TRANSITIONS[action];
      const currentBounty = bounties.find((b) => b.id === id);
      if (!currentBounty) return { ok: false, error: "Bounty not found in current view. Refresh and try again." };
      if (currentBounty.status !== transition.from) {
        return {
          ok: false,
          error: `Cannot ${action}: bounty is ${currentBounty.status} (expected ${transition.from}). Refresh to see the latest status.`,
        };
      }

      const patch: Record<string, string | null> = {
        status: transition.to,
      };
      // Timestamps are also set by the DB trigger, but we send them for the demo/local path
      // and for immediate UI correctness; DB trigger remains the source of truth.
      const now = new Date().toISOString();
      patch[transition.timestamp as string] = now;
      if (action === "claim") patch.worker_name = "Demo Specialist";
      if (action === "complete") {
        patch.deliverable_note = payload?.deliverable_note?.trim() || null;
      }

      const supabase = getSupabase();
      if (supabase) {
        const { data, error, status } = await supabase
          .from("bounties")
          .update(patch)
          .eq("id", id)
          .eq("status", transition.from) // optimistic concurrency guard
          .select()
          .single();

        if (error) {
          const message = formatSupabaseError(
            `Supabase UPDATE public.bounties failed (${transition.from} -> ${transition.to})`,
            error,
            status,
          );
          logSupabaseFailure("advance status update", error, status, {
            id,
            action,
            from: transition.from,
            to: transition.to,
            patch,
          });
          return { ok: false, error: message };
        }

        const updated = data as Bounty | null;
        if (!updated) {
          // No row returned usually means the status guard didn't match (stale UI) or RLS blocked returning.
          const message = `Supabase UPDATE matched no row for id=${id} (expected status ${transition.from}). Refresh and try again (possible stale state or RLS/trigger issue).`;
          console.error("[Brik/Supabase]", message, { status, id, action });
          return { ok: false, error: message };
        }

        console.info("[Brik/Supabase] Updated bounty status in Supabase", {
          id,
          from: transition.from,
          to: transition.to,
          status,
          http: "PATCH /rest/v1/bounties (via supabase-js)",
        });

        // Refresh from Supabase so timestamps/trigger values are authoritative.
        await refresh();
        return { ok: true };
      }

      // No silent fallback on writes: if Supabase is not configured, fail loudly.
      const message =
        "Cannot update bounty: Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local, restart the dev server, and reload.";
      console.error("[Brik/Supabase]", message, {
        id,
        action,
        configured: isSupabaseConfigured,
        hasUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
        hasPublishableKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
      });
      return { ok: false, error: message };
    },
    [bounties, refresh],
  );

  const stats = useMemo(() => computeStats(bounties), [bounties]);

  const value = useMemo<BountyContextValue>(
    () => ({
      bounties,
      loading,
      loadError,
      configured: isSupabaseConfigured,
      dataSource,
      role,
      setRole,
      theme,
      toggleTheme,
      stats,
      postModalOpen,
      openPostModal: () => setPostModalOpen(true),
      closePostModal: () => setPostModalOpen(false),
      refresh,
      createBounty,
      advanceStatus,
    }),
    [
      bounties,
      loading,
      loadError,
      dataSource,
      role,
      setRole,
      theme,
      toggleTheme,
      stats,
      postModalOpen,
      refresh,
      createBounty,
      advanceStatus,
    ],
  );

  return (
    <BountyContext.Provider value={value}>{children}</BountyContext.Provider>
  );
}

export function useBounties(): BountyContextValue {
  const context = useContext(BountyContext);
  if (!context) {
    throw new Error("useBounties must be used inside BountyProvider");
  }
  return context;
}
