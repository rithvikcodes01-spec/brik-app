<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


## Supabase (Brik demo)
- Project ref: zmmuwykebobkptswokqf (rithvikcodes01-spec's Project, rithvikcodes01-spec's Org, Free)
- URL: https://zmmuwykebobkptswokqf.supabase.co
- Region: ap-northeast-1 (Tokyo)
- Public env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_..., safe for browser with RLS).
- Server-only env var: SUPABASE_SECRET_KEY (sb_secret_...); never put in NEXT_PUBLIC_*, never use in client/browser code, never commit.
- RLS is enabled on new tables (see supabase/schema.sql); demo policies are permissive on purpose � tighten with Supabase Auth (uth.uid()) before real production use.
- Do not commit secrets or real passwords. Keep .env.example blank; only .env.example may be tracked among .env* files.
