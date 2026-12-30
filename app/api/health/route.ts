import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Free-tier keep-alive endpoint. Ping every ~3 days (e.g. via cron-job.org)
 * to prevent Supabase free projects from pausing due to inactivity.
 */
export async function GET() {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase env vars are not configured" },
      { status: 503 },
    );
  }

  const { count, error, status } = await supabase
    .from("bounties")
    .select("*", { count: "exact", head: true });

  if (error) {
    console.error("[Brik/Supabase] /api/health count failed", {
      status,
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    return NextResponse.json(
      {
        ok: false,
        status,
        error: error.message,
        details: error.details ?? null,
        hint: error.hint ?? null,
        code: error.code ?? null,
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, count: count ?? 0, status });
}
