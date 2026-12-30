"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Layers3, Loader2, X } from "lucide-react";
import { useBounties } from "@/components/BountyProvider";
import { CATEGORIES, LOCATIONS, SOFTWARE_TAGS } from "@/lib/types";

interface FormState {
  title: string;
  description: string;
  category: string;
  software_tag: string;
  location: string;
  payout_inr: string;
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  category: CATEGORIES[0],
  software_tag: "",
  location: "Remote",
  payout_inr: "2500",
};

export function PostBountyModal() {
  const { postModalOpen, closePostModal, createBounty, dataSource } =
    useBounties();
  const router = useRouter();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!postModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePostModal();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [postModalOpen, closePostModal]);

  if (!postModalOpen) return null;

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const payout = Number(form.payout_inr);
    if (!Number.isFinite(payout) || payout < 100 || payout > 500_000) {
      setError("Enter a flat payout between ₹100 and ₹5,00,000.");
      return;
    }

    setSubmitting(true);
    const result = await createBounty({
      title: form.title,
      description: form.description,
      category: form.category,
      software_tag: form.software_tag,
      location: form.location,
      payout_inr: payout,
    });
    setSubmitting(false);

    if (!result.ok) {
      const message = result.error ?? "Could not post bounty. Please try again.";
      console.error("[Brik/UI] Post bounty failed", { message });
      setError(message);
      return;
    }

    setForm(EMPTY_FORM);
    closePostModal();
    if (result.id) {
      // Navigate to the created row's DB id and refresh so the detail view reads from Supabase.
      router.push(`/bounties/${result.id}`);
      router.refresh();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-bounty-title"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={closePostModal}
        className="absolute inset-0 cursor-default bg-zinc-950/55 backdrop-blur-sm"
      />

      <div className="animate-fade-up relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-start justify-between border-b border-zinc-100 px-6 py-5 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brick-50 text-brick-700 dark:bg-brick-500/10 dark:text-brick-400">
              <Layers3 className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="post-bounty-title"
                className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Post a micro-bounty
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Flat fee · instant claim · no bidding wars
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closePostModal}
            aria-label="Close"
            className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="bounty-title"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Title <span className="text-brick-600">*</span>
            </label>
            <input
              id="bounty-title"
              required
              maxLength={120}
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              placeholder="e.g. Convert 2D PDF floorplan to SketchUp 3D massing"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brick-500 focus:outline-none focus:ring-2 focus:ring-brick-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="bounty-description"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Description <span className="text-brick-600">*</span>
            </label>
            <textarea
              id="bounty-description"
              required
              rows={4}
              maxLength={2000}
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="Scope, inputs provided, file formats, and what the deliverable should include..."
              className="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brick-500 focus:outline-none focus:ring-2 focus:ring-brick-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bounty-category"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Category <span className="text-brick-600">*</span>
              </label>
              <select
                id="bounty-category"
                required
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brick-500 focus:outline-none focus:ring-2 focus:ring-brick-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bounty-software"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Software tag <span className="text-brick-600">*</span>
              </label>
              <input
                id="bounty-software"
                required
                list="software-tag-options"
                maxLength={40}
                value={form.software_tag}
                onChange={(e) => setField("software_tag", e.target.value)}
                placeholder="Revit, SketchUp, Rhino 3D..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brick-500 focus:outline-none focus:ring-2 focus:ring-brick-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <datalist id="software-tag-options">
                {SOFTWARE_TAGS.map((tag) => (
                  <option key={tag} value={tag} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bounty-location"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Location / Remote
              </label>
              <input
                id="bounty-location"
                list="location-options"
                maxLength={60}
                value={form.location}
                onChange={(e) => setField("location", e.target.value)}
                placeholder="Remote, Chennai, Bangalore..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brick-500 focus:outline-none focus:ring-2 focus:ring-brick-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <datalist id="location-options">
                {LOCATIONS.map((location) => (
                  <option key={location} value={location} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="bounty-payout"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Flat payout (₹) <span className="text-brick-600">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-zinc-400">
                  ₹
                </span>
                <input
                  id="bounty-payout"
                  type="number"
                  required
                  min={100}
                  max={500000}
                  step={50}
                  value={form.payout_inr}
                  onChange={(e) => setField("payout_inr", e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-7 pr-3 font-mono text-sm text-zinc-900 focus:border-brick-500 focus:outline-none focus:ring-2 focus:ring-brick-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50/80 px-3.5 py-2.5 text-[11px] leading-relaxed text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800/40 dark:text-zinc-400">
            Bounties are listed as <strong className="font-medium">OPEN</strong>.
            Fund escrow (test pay) on the bounty page to make it claimable.{" "}
            {dataSource === "demo"
              ? "Currently saving to local demo storage."
              : "Saves directly to Supabase."}
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={closePostModal}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-brick-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brick-800 disabled:opacity-60 dark:bg-brick-600 dark:hover:bg-brick-500"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Post bounty
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
