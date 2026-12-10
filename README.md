# Hippoca — Supabase backend

Static UI in `ui/`, Supabase backend in `supabase/`.

```
supabase/
  config.jsonc                                     project config (project_id: vyngkvcvltjyhkjrhghx)
  migrations/20261209000001_chat_messages.sql      messages table, RLS, anon read grants
  migrations/20261209000002_chat_messages_service_role.sql   service_role write grants
  functions/smooth-handler/index.ts                edge function: Gemini answer + save messages
ui/
  config.js                                        Supabase URL + anon key (public, safe to commit)
  app.js                                           Help chat view calls the edge function
```

How a message flows:

1. Browser `POST {SUPABASE_URL}/functions/v1/smooth-handler` with `{ message, sessionId, history }` and the publishable key.
2. The function asks Gemini (`GEMINI_MODEL`), grounded on the knowledge base embedded in the function, and returns `{ reply, source }`.
3. It writes both messages into `public.messages` with the service role key (bypasses RLS).
4. The browser reads its history back from `GET /rest/v1/messages?session_id=eq.<id>` with the publishable key (RLS allows `select` only).

## Current state (already deployed)

| Item | Value |
| --- | --- |
| Project | `vyngkvcvltjyhkjrhghx` |
| Edge function | `smooth-handler` (verify_jwt on, publishable key accepted) |
| Table | `public.messages` (anon: select, service_role: insert) |
| Secrets | `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite` |
| Browser config | `ui/config.js` |

Verified: question → grounded reply with `source` → both rows saved → readable from the browser.

## Commands

Requires Node 18+. Docker is **not** needed for these (remote only).

```powershell
npx supabase login --token <ACCESS_TOKEN>        # https://supabase.com/dashboard/account/tokens
npx supabase link --project-ref vyngkvcvltjyhkjrhghx

npx supabase db push --remote --yes              # apply migrations
npx supabase secrets set GEMINI_API_KEY=<KEY> GEMINI_MODEL=gemini-3.5-flash-lite --yes
npx supabase functions deploy smooth-handler --remote --yes
npx supabase secrets list                        # check what is set (values are hashed)
npx supabase functions list --remote             # check function status/version
```

Run the UI by serving the `ui/` folder (any static server, or open `ui/app.html`) and use **Help chat**.

> `FUNCTION` in `ui/config.js` must match the deployed function name.

## Notes

- Model names change: `gemini-2.0-flash` and `gemini-2.5-flash` are gone for new keys, and `gemini-flash-latest` was returning 503 — `gemini-3.5-flash-lite` was the one that worked. If chat starts erroring, re-check with `npx supabase secrets set GEMINI_MODEL=... --yes`.
- The key baked into `supabase/functions/smooth-handler/index.ts` is a placeholder fallback; the real key lives only in the `GEMINI_API_KEY` secret.
- The knowledge base lives in `KB` inside `supabase/functions/smooth-handler/index.ts` (mirrors `ui/app.js`). Edit both to keep them in sync.
- The function returns `detail` alongside `error` on model failures so the upstream Gemini status is visible.
- No auth on purpose: history is keyed by a random `session_id` in `localStorage`, and `messages` is read-only for anon.
