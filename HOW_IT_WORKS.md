# How Hippoca Works

Hippoca is a customer support and ticket management product. Customers ask questions or open tickets, an AI assistant answers from a knowledge base, and agents resolve what is left. Static UI in `ui/`, Supabase backend in `supabase/`.

## Who uses it

- **Customer:** asks the assistant, submits tickets, follows their own conversations, rates resolved tickets.
- **Support agent:** works the inbox, replies from articles or templates, assigns and resolves tickets.
- **Support manager:** watches overdue tickets, analytics, and handoff rules.
- **Administrator:** manages the team, templates, rules, and reports.
- **System (edge function):** calls Gemini, answers from the knowledge base, and writes chat history to the database.

The role is switched with the **View** dropdown in the sidebar (or the account menu / command menu). Each role has its own navigation — `NAV` in `ui/app.js`.

## Step by step

1. **Open the site.** `ui/index.html` is the public landing page. `ui/app.html` is the app (sidebar, role picker, top bar, `#app` view container).
2. **Ask a question.** The customer opens **Help chat** and sends a message. The browser appends it to the local conversation and POSTs `{ message, sessionId, history }` to the edge function with the publishable key.
3. **The function answers.** `supabase/functions/smooth-handler/index.ts` builds a system prompt from its embedded knowledge base (`KB`), sends the last 10 turns to Gemini (`GEMINI_MODEL`) with a JSON schema of `{ answer, source }`, and retries up to 3 times on 429/5xx.
4. **The source is checked.** The returned `source` is only accepted if it exactly matches a real article title — otherwise it becomes `null` and the UI shows no source link.
5. **History is saved.** The function inserts both rows (user + assistant) into `public.messages` with the service role key, which bypasses RLS.
6. **History is loaded.** On first visit to Help chat the browser reads `GET /rest/v1/messages?session_id=eq.<id>` with the publishable key (RLS allows `select` only). The session id is a random UUID stored in `localStorage` under `hippoca_session` — there is no auth on purpose.
7. **Escalate to a ticket.** If the answer is not enough, **I still need help** turns the whole chat into an escalated ticket: `categorize()` picks a category and priority, `createTicket()` adds it, and it appears in the agent inbox.
8. **Agent resolves it.** The agent opens the ticket, gets a draft suggested from the knowledge base (`findKb`), sends a reply or a template, changes status/priority/assignee, and resolves. The customer can then rate it or reopen it.

A message fails? The question stays client-side only (nothing is stored twice), the error and `detail` are shown, and **Retry last message** resends it.

## Ticket rules

- **SLA by priority:** high 2h, medium 8h, low 24h from creation (`SLA_H`). Past due = overdue, surfaced in the bell, the sidebar badge, and the **Overdue tickets** view.
- **Statuses:** open, pending, escalated, assigned, resolved, reopened.
- **Categories:** Billing & Payments, Account & Profile, Technical Issues, Feature Request, Other — auto-suggested from the text by `categorize()`.
- **Priority:** auto-suggested too (urgent keywords → high, how/idea → low).
- **Handoff rules (manager/admin):** assistant answers above ~90% confidence, billing always creates a ticket, high-priority keywords escalate with a 2h SLA.
- **Undo:** replies, resolves, and assigns show a toast with an Undo button (6s).

## Knowledge base

8 articles, duplicated in two places that must stay in sync:

- `ui/app.js` (`KB`) — used for search, ticket suggestions, and chat source links.
- `supabase/functions/smooth-handler/index.ts` (`KB`) — the only thing the model may answer support questions from.

Rules baked into the prompt: 2–4 short sentences, never invent policies or prices, no article match → say so and offer a ticket, small talk allowed with `source: null`.

## Pages

- **index.html:** public landing page (features, how it works, pricing-style sections) + `landing.css`.
- **app.html:** the app shell. Loads `ui.js` (UI kit), `config.js` (Supabase settings), `app.js` (everything else).
- **Role views** (`app.js`): overview, chat, knowledge base, new ticket, my tickets *(customer)* · inbox, overdue, templates *(agent)* · analytics, rules *(manager)* · team *(admin)*.
- **⌘K / Ctrl+K:** command menu over pages, tickets, articles, and role switching (`HUI.palette`).

## Data storage

| Data | Where | Written by |
| --- | --- | --- |
| Tickets, threads, ratings | `localStorage` key `hippoca.v1` | the browser (seed data on first run) |
| Chat session id | `localStorage` key `hippoca_session` | the browser |
| Chat messages | Supabase table `public.messages` | edge function (service role) |
| Chat messages read | `GET /rest/v1/messages` | browser (anon key, RLS `select` only) |
| Gemini key, service role key | Supabase secrets | never shipped to the browser |

`ui/config.js` holds `SUPABASE_URL`, the publishable `ANON_KEY`, and `FUNCTION: 'smooth-handler'` — public by design. **Reset workspace data** in the account menu clears the tickets back to seed.

## Request flow (chat)

```
browser  POST /functions/v1/smooth-handler  {message, sessionId, history}   (publishable key)
   └─ edge function → Gemini generateContent (system prompt = KB, temperature 0.2, JSON schema)
   └─ edge function → INSERT 2 rows into public.messages                     (service role key)
   └─ returns { reply, source }
browser  GET  /rest/v1/messages?session_id=eq.<id>                            (anon key, RLS select)
```

## Deploy commands

Requires Node 18+ and a Supabase access token; Docker is not needed (remote only).

```powershell
npx supabase login --token <ACCESS_TOKEN>
npx supabase link --project-ref vyngkvcvltjyhkjrhghx

npx supabase db push --remote --yes
npx supabase secrets set GEMINI_API_KEY=<KEY> GEMINI_MODEL=gemini-3.5-flash-lite --yes
npx supabase functions deploy smooth-handler --remote --yes
```

Serve `ui/` with any static server and open **Help chat**.

## File map

```
supabase/
  migrations/20261209000001_chat_messages.sql     messages table, index, RLS, anon select grant
  migrations/20261209000002_chat_messages_service_role.sql   service_role insert grant
  functions/smooth-handler/index.ts               edge function: Gemini answer + save messages
ui/
  index.html, landing.css                         public landing page
  app.html, app.js, styles.css, ui.css            the application
  ui.js                                           UI kit (counters, palette, skeleton, confetti)
  config.js                                       Supabase URL + publishable key (public, safe)
  logo.png
```
