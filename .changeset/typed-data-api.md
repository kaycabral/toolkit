---
'@cbrl/supabase': minor
---

Typed Data API: `createSupabaseServerClient<Database>()` and `getSupabaseBrowserClient<Database>()` take the app's generated `Database` type, and `isUniqueViolation` / `isInsufficientPrivilege` (plus the `PG_*` SQLSTATE constants) tell constraint and RLS errors apart without parsing messages.
