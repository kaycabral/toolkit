---
'@cbrl/supabase': minor
---

Add `refreshSession(request, options)` to `@cbrl/supabase/proxy`: same refresh as `updateSession`, but returns `{ response, claims }` with the verified JWT claims (`null` when there is no valid session, or the refresh fails or times out), so apps decide "signed in" from claims instead of the auth cookie name. `updateSession` is now a wrapper and keeps its API.
