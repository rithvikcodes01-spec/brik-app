-- Brik — Supabase schema, permissive demo policies, and seed data
-- Run this file in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query -> Run).

-- ============================================================================
-- WARNING: The RLS policies below are intentionally permissive so the public
-- anon key can read, insert and update bounties for this zero-friction demo
-- artifact. DO NOT ship these policies to production. Before going live,
-- tighten RLS with Supabase Auth (auth.uid()) and enforce studio/specialist
-- ownership and role checks on every mutation, ideally via SECURITY DEFINER
-- RPC functions for escrow transitions.
-- ============================================================================

create table if not exists public.bounties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  software_tag text not null,
  location text not null default 'Remote',
  payout_inr integer not null check (payout_inr > 0),
  status text not null default 'OPEN' check (
    status in ('OPEN', 'FUNDED', 'IN_PROGRESS', 'COMPLETED', 'PAID')
  ),
  poster_name text not null default 'Demo Studio',
  worker_name text,
  deliverable_note text,
  created_at timestamptz not null default now(),
  funded_at timestamptz,
  claimed_at timestamptz,
  completed_at timestamptz,
  paid_at timestamptz
);

create index if not exists bounties_status_idx on public.bounties (status);
create index if not exists bounties_created_at_idx on public.bounties (created_at desc);

-- Enforce the 5-step escrow state machine at the database level:
-- OPEN -> FUNDED -> IN_PROGRESS -> COMPLETED -> PAID
create or replace function public.brik_enforce_status_transition()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    if not (
      (old.status = 'OPEN' and new.status = 'FUNDED') or
      (old.status = 'FUNDED' and new.status = 'IN_PROGRESS') or
      (old.status = 'IN_PROGRESS' and new.status = 'COMPLETED') or
      (old.status = 'COMPLETED' and new.status = 'PAID')
    ) then
      raise exception 'Invalid Brik escrow transition: % -> %', old.status, new.status;
    end if;
  end if;

  if new.status = 'FUNDED' and new.funded_at is null then new.funded_at := now(); end if;
  if new.status = 'IN_PROGRESS' and new.claimed_at is null then new.claimed_at := now(); end if;
  if new.status = 'COMPLETED' and new.completed_at is null then new.completed_at := now(); end if;
  if new.status = 'PAID' and new.paid_at is null then new.paid_at := now(); end if;

  return new;
end;
$$;

drop trigger if exists brik_status_transition on public.bounties;
create trigger brik_status_transition
  before update on public.bounties
  for each row
  execute function public.brik_enforce_status_transition();

-- Row Level Security (permissive demo access — see warning at top of file)
alter table public.bounties enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.bounties to anon, authenticated;

drop policy if exists "Demo public read bounties" on public.bounties;
create policy "Demo public read bounties"
  on public.bounties for select
  to anon, authenticated
  using (true);

drop policy if exists "Demo public insert bounties" on public.bounties;
create policy "Demo public insert bounties"
  on public.bounties for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Demo public update bounties" on public.bounties;
create policy "Demo public update bounties"
  on public.bounties for update
  to anon, authenticated
  using (true)
  with check (true);

-- ============================================================================
-- Seed 8 realistic AEC / architecture bounties across all 5 statuses.
-- Safe to re-run: ON CONFLICT (id) DO NOTHING.
-- ============================================================================
insert into public.bounties (
  id, title, description, category, software_tag, location, payout_inr,
  status, poster_name, worker_name, deliverable_note,
  created_at, funded_at, claimed_at, completed_at, paid_at
) values
(
  '11111111-1111-4111-8111-111111111101',
  'Convert 2D PDF floorplan to SketchUp 3D massing',
  'Need a quick, clean 3D massing model from a 12-page GFC PDF set for a 2,400 sq.ft residence. Walls, slabs, openings and roof slopes only — no interiors or materials. Return a .skp file plus a PDF plan check.',
  '3D Modeling', 'SketchUp', 'Remote', 3500,
  'OPEN', 'Demo Studio', null, null,
  now() - interval '2 hours', null, null, null, null
),
(
  '11111111-1111-4111-8111-111111111102',
  'Revit MEP clash check for 3BHK plumbing riser',
  'Run a clash check between the sanitary riser, drainage stack and the structural column zone on levels 1–3. Share a marked-up clash report with pipe invert levels and suggested offsets. Revit model will be provided.',
  'MEP / Plumbing', 'Revit', 'Bangalore', 4500,
  'FUNDED', 'Demo Studio', null, null,
  now() - interval '28 hours', now() - interval '18 hours', null, null, null
),
(
  '11111111-1111-4111-8111-111111111103',
  'Clean up AutoCAD layer standards for GFC drawings',
  'Standardise ~18 DWG sheets to our office layer convention (A-WALL, A-DOOR, M-PIPE, S-COLS). Purge unreferenced blocks, fix lineweights, restore proper CTB plot styles and save as GFC-ready files.',
  'CAD Drafting', 'AutoCAD', 'Chennai', 2000,
  'IN_PROGRESS', 'Demo Studio', 'Demo Specialist', null,
  now() - interval '3 days', now() - interval '50 hours', now() - interval '26 hours', null, null
),
(
  '11111111-1111-4111-8111-111111111104',
  'Exterior dusk rendering pass (Lumion/Enscape)',
  'Two exterior camera angles of a contemporary villa at blue hour. Use the provided SketchUp model, add warm interior glow, landscape silhouettes and subtle sky haze. Deliver 2x 1920x1080 PNGs.',
  'Rendering', 'Lumion', 'Remote', 5000,
  'COMPLETED', 'Demo Studio', 'Demo Specialist',
  'Delivered 2 dusk views + PSD overlays: https://drive.google.com/drive/folders/brik-dusk-render-demo',
  now() - interval '5 days', now() - interval '4 days', now() - interval '70 hours', now() - interval '20 hours', null
),
(
  '11111111-1111-4111-8111-111111111105',
  'Parametric facade louver study in Rhino 3D',
  'Generate 3 louver density options for a west-facing office facade to cut solar gain by ~30%. Deliver a Grasshopper definition, 3 elevation renders and a short note on spacing and shading percentage.',
  '3D Modeling', 'Rhino 3D', 'Mumbai', 6000,
  'PAID', 'Demo Studio', 'Demo Specialist',
  'Grasshopper .gh + 3 option sheets: https://dropbox.com/s/brik-louver-study-demo',
  now() - interval '9 days', now() - interval '8 days', now() - interval '7 days', now() - interval '5 days', now() - interval '4 days'
),
(
  '11111111-1111-4111-8111-111111111106',
  'Check HVAC duct routing against structural beams',
  'Verify main supply and return duct paths on the 2nd floor against dropped beam depths. Flag any clearance violations below 150 mm and suggest a revised route. Navisworks or Revit markup is fine.',
  'MEP / Plumbing', 'Navisworks', 'Hyderabad', 3800,
  'OPEN', 'Demo Studio', null, null,
  now() - interval '5 hours', null, null, null, null
),
(
  '11111111-1111-4111-8111-111111111107',
  'Draft sanitary & storm water drainage schedule (BOQ)',
  'Prepare a spreadsheet schedule of fixtures, pipe sizes, slopes and quantities for a small commercial floor plate. Include a summary BOQ tab with CPVC/HDPE pipe lengths and fittings.',
  'BOQ / Specs', 'Excel', 'Remote', 2500,
  'FUNDED', 'Demo Studio', null, null,
  now() - interval '46 hours', now() - interval '30 hours', null, null, null
),
(
  '11111111-1111-4111-8111-111111111108',
  'Model custom kitchen island joinery details in Revit',
  'Build a family for a 2.8 m kitchen island with fluted oak drawer fronts, quartz overhang and integrated sink cutout. Include 2D detail views and a material takeoff for the cabinet-maker.',
  'BIM / Revit', 'Revit', 'Pune', 2200,
  'IN_PROGRESS', 'Demo Studio', 'Demo Specialist', null,
  now() - interval '4 days', now() - interval '74 hours', now() - interval '2 days', null, null
)
on conflict (id) do nothing;
