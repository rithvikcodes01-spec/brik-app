export const BOUNTY_STATUSES = [
  "OPEN",
  "FUNDED",
  "IN_PROGRESS",
  "COMPLETED",
  "PAID",
] as const;

export type BountyStatus = (typeof BOUNTY_STATUSES)[number];

export const CATEGORIES = [
  "3D Modeling",
  "CAD Drafting",
  "MEP / Plumbing",
  "BIM / Revit",
  "Rendering",
  "BOQ / Specs",
] as const;

export const SOFTWARE_TAGS = [
  "Revit",
  "SketchUp",
  "Rhino 3D",
  "AutoCAD",
  "Lumion",
  "Enscape",
  "ArchiCAD",
  "Navisworks",
  "Excel",
] as const;

export const LOCATIONS = [
  "Remote",
  "Bangalore",
  "Chennai",
  "Mumbai",
  "Hyderabad",
  "Pune",
  "Delhi NCR",
] as const;

export type Role = "studio" | "specialist";

export interface Bounty {
  id: string;
  title: string;
  description: string;
  category: string;
  software_tag: string;
  location: string;
  payout_inr: number;
  status: BountyStatus;
  poster_name: string;
  worker_name: string | null;
  deliverable_note: string | null;
  created_at: string;
  funded_at: string | null;
  claimed_at: string | null;
  completed_at: string | null;
  paid_at: string | null;
}

export interface NewBountyInput {
  title: string;
  description: string;
  category: string;
  software_tag: string;
  location: string;
  payout_inr: number;
}

export type BountyAction = "fund" | "claim" | "complete" | "pay";

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}
