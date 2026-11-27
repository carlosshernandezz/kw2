# KW2 Handoff

> Snapshot prepared on 2026-08-14. This document is for the next developer or
> agent. It describes the repository and known state, but never contains
> passwords, tokens, database URLs, or service-account keys.

## 1. Purpose and safety boundaries

KW2 is the internal operating system for a currency exchange desk. It imports
the operational Google Sheet, helps reconcile movements against external
statements, presents reports, and is intended to receive structured operation
reports through WhatsApp.

The Google Sheet remains the operational source of record during this phase.
The app must not modify it. It may generate suggestions and correction
instructions, but Carlos applies changes manually in the Sheet and then runs a
reimport.

Keep these concepts separate in code and in product language:

1. Economic operation.
2. Customer debt or obligation.
3. Actual fund movement.
4. Payment application to an obligation.
5. Reconciliation against an external statement.
6. Daily close.
7. Manual correction proposed for the Sheet.

Do not reconstruct historical `operations` or `obligations` from legacy rows.
Historical `fund_movements` are imported 1:1. Opening obligations should later
be created from reviewed balances.

## 2. Confirmed business rules

- In a pair such as `cash x usdt`, the first medium is what KW2 receives and
  the second is what KW2 delivers.
- Supported exchange media include Cash, Zelle, USDT, and Bs in the permitted
  combinations. A customer can pay one debt in partial payments through mixed
  media.
- A debt closes only when its USD balance reaches zero; the final payment
  medium is not important to that rule.
- An economic operation can have multiple accounting rows.
- Operation IDs for future operations must be numeric, unique, and stable.
  Every imported `MOVIMIENTOS` row has an opaque, stable `kw2_id`.
- The legacy `Type` column in `MOVIMIENTOS` has no business value and should
  not become a dependency for new rules.
- The Bs operation number in column O is used only where Bs is involved.
  Statement links are formula references to that number so they survive row
  insertion in the Sheet.
- The local AI agent is Level 1: read-only. It must call deterministic tools,
  not invent numbers, and not include example movements in balance answers
  unless explicitly asked.
- Binance suggestions at confidence `0.99` may be handled as a bulk-confirm
  candidate. Lower confidence suggestions require manual review.

### Bs reconciliation rules already learned

- VENISUM and SOLUCIONES statements include text like
  `PAGO A PROVEEDORES BDV V028326817 LOTE ...`. The cedula can be matched to
  historic client identity, then reinforced by exact amount, bank, date, and
  current pending movement.
- NENEKA is transcribed manually and normally contains the client name. It
  should match that client, subject to date/bank/amount checks.
- Cedula `10335114` must be treated as Karen (Jochiwi) from now on; older
  records may call it Cesar Garcia.
- Cedula `27187469` is a bridge account. Do not immediately suggest a match.
  The narrow exception is a pending CJHP movement with matching cedula and
  exact Bs amount.

## 3. Architecture

```mermaid
flowchart LR
  Sheet["Google Sheet: 2026 KW2"] -->|"read-only import"| Importer
  Importer["importer/src TypeScript"] --> DB[("PostgreSQL")]
  DB --> Web["web: Next.js internal app"]
  Web --> Reports["reports, reconciliation, agent tools"]
  WhatsApp["WhatsApp Business / Meta webhook"] -. "staged intake" .-> Web
  DB --> Supabase["Supabase PostgreSQL in production"]
  Web --> Vercel["Vercel deployment"]
```

### Runtime locations

- Local repository: `/Users/pc/Documents/Kw2`
- Local PostgreSQL: Docker Compose service `postgres`, container
  `kw2-postgres`.
- Production database: Supabase PostgreSQL project named `kw2-production`.
- Production web hosting: Vercel project `kw2`, under the BAZ 842 team. Verify
  the current production domain in Vercel before sharing it.
- Local model runtime: Ollama at `http://127.0.0.1:11434`, with `qwen3:8b`
  used as the main local model.

Vercel cannot reach Ollama running on the Mac. The hosted app must degrade
cleanly when local-only services are unavailable.

## 4. Repository map

| Path | Responsibility |
| --- | --- |
| `web/` | Next.js app, pages, API routes, auth, reports, reconciliation UI, agent UI. |
| `web/lib/agent.ts` | Read-only agent orchestration. |
| `web/lib/agent-tools.ts` | Deterministic tools exposed to the agent. |
| `web/lib/reconciliation.ts` | Reconciliation queries and helpers. |
| `web/lib/reports.ts` | Client, account, KPI, and utility report queries. |
| `web/AGENTS.md` | Local rules for contributors working in the web app. |
| `web/README.md` | Web-specific setup notes. |
| `importer/src/` | Google Sheets import, safe reimport, source statements, Bs links, matching, and verification. |
| `infra/postgres/init/` | Ordered PostgreSQL schema and migration SQL. |
| `infra/postgres/tests/` | Database-level tests/checks. |
| `infra/apps-script/` | Google Apps Script support. |
| `scripts/kw2-sync.sh` | Full read-only Google Sheet synchronization pipeline. |
| `scripts/kw2-save.sh` | Local backup/hand-off helper. |
| `scripts/kw2-load.sh` | Restore/load helper for another machine. |
| `compose.yaml` | Local PostgreSQL service and volumes. |
| `KW2/` | Project documentation; begin with `KW2/README.md` and `KW2/05-implementacion/estado-proyecto.md`. |

## 5. What is implemented

### Import and data model

- Safe reimport keyed by stable `kw2_id`.
- Client and account import from `DATA`.
- Snapshot/reimport flow for `MOVIMIENTOS`.
- Import of external sources: `EDO CTA BS`, `EDO CTA CASH`, and the Binance
  statement sheet.
- Reconstruction of Bs statement links from Sheet formulas.
- Bs identity-based suggestion engine and a review workflow for ambiguous
  identities.
- Reconciliation state and manual correction surfaces. The app does not write
  those corrections to Google Sheets.

### Web application

- Dashboard/home, agent, operations received, Binance reconciliation, Bs
  reconciliation, manual reconciliation, reconciliation status, proposed Sheet
  changes, client balances, account balances, and dashboard/report views.
- Basic HTTP authentication driven by `KW2_BASIC_AUTH_USERS`. Browsers cache
  basic-auth credentials for the browser session/profile; this is expected and
  is not a full per-user login system.
- Production deployment to Vercel and a Supabase-backed production database.
- Latest committed work is a visual redesign toward a simpler, modern internal
  dashboard. It requires final visual QA on desktop and mobile before being
  considered complete.

### WhatsApp intake (not production-complete)

- SQL for intake tables exists in
  `infra/postgres/init/008_whatsapp_intake.sql` and was applied locally.
- A Meta application called `Epsilon WA` and a test webhook path were set up.
- It is still staged/testing work. Production phone migration, durable public
  endpoint, media retrieval, review UI, audit controls, and operational rollout
  remain pending.

## 6. Synchronization pipeline

The full local pipeline is `scripts/kw2-sync.sh`:

1. `import-data.ts`
2. `import-movimientos.ts`
3. `reimport-movimientos.ts`
4. `import-sources.ts`
5. `reconstruct-bs-links.ts`
6. `match-bs.ts`
7. `verify-model.ts`

It is intentionally read-only against Google Sheets.

The last observed successful run (2026-08-13) reported:

- 16,297 Bs statement rows imported.
- 5,646 cash statement rows imported.
- 2,909 Binance statement rows imported.
- 16,251 Bs links reconstructed.
- 7,142 movements reconciled from those links.
- Bs state: 7,141 reconciled, 0 pending, 496 not applicable.
- 1,256 unique identities and 71 ambiguous identities.
- 0 pending Bs rows evaluated and 0 new Bs suggestions.

Treat those numbers as a snapshot of that run, not a permanent health check.
Always retain and inspect the complete sync output.

## 7. Current known problems and risks

### High priority

1. **Cloud synchronization packaging and reliability.**
   The Vercel action originally failed because Vercel deployed `web/` without
   the root `scripts/` and `importer/` directories. Later deployments used
   project settings that included files outside the root directory. Confirm on
   every production change that the web server can locate both directories and
   that a full sync finishes within Vercel execution limits. Do not hide failed
   or partial sync output behind a generic success toast.

2. **Statement location provenance.**
   A Bs detail showed `Fila MOVIMIENTOS 16569` and `KW2-ZTE7BJU`, but the user
   could not find that row/ID in the current Sheet after sync. Likely causes
   include historical snapshot row numbers, an imported source row rather than
   live Sheet row, or stale mapping. Audit this before trusting the UI. Every
   detail should clearly label whether a row number is `live sheet row`,
   `snapshot row`, or `database record`, and link/display the stable `kw2_id`.

3. **Binance dashboard definition.**
   A recent card said `1357 de 1983 ... con sugerencia (68%)` while also showing
   `Confirmadas: 1430`. Confirmed being greater than the suggested count means
   the numerator/denominator or status query needs a definition audit.

4. **Data quality exceptions in the Sheet.**
   Recent sync output reported zero-amount rows 17669, 17670, and 17894, plus
   rows 18218 and 18219 without `kw2_id`. The app deliberately did not annul
   anything. Review and correct these manually in the Sheet, then reimport.

### Important product/engineering gaps

- The importer package has no real automated test runner (`npm test` is a
  placeholder). Expand database/importer tests before changing reconciliation
  logic.
- The UI needs an error/status model that distinguishes: running, succeeded,
  partial success, failed, and completed-with-data-quality-warnings.
- Current basic auth is shared credentials, not individual user accounts,
  roles, audit trails, or forced logout. Implement proper user authentication
  before granting broad access or allowing financial writes.
- The agent is intentionally local/read-only. There is no production-safe
  hosted agent pipeline yet.
- WhatsApp intake must be completed only with a stable hosted webhook, verified
  Meta credentials, idempotency, media retention policy, and human review.

## 8. How to run locally

### Prerequisites

- Docker Desktop running.
- Node.js and npm installed.
- Local secrets configured but never committed. Start from `.env.example` and
  any app-specific local examples, then obtain production values from the
  authorized owner or secret manager.

### Start PostgreSQL and the web app

```bash
cd /Users/pc/Documents/Kw2
docker compose up -d postgres

cd /Users/pc/Documents/Kw2/web
npm install
npm run dev
```

Open the URL printed by Next.js. It is normally `http://localhost:3000`; if
that port is busy it may use `http://localhost:3001` instead. `ERR_CONNECTION_REFUSED`
means the development server is not running on that port.

### Run a full local Sheet sync

```bash
cd /Users/pc/Documents/Kw2
bash scripts/kw2-sync.sh
```

Run this only after confirming the required local Google credentials and
database environment variables are present. It reads the Sheet but does not
write to it.

### Useful checks

```bash
cd /Users/pc/Documents/Kw2
git status --short --branch
docker compose ps

cd /Users/pc/Documents/Kw2/web
npm run build
```

For a direct local model test:

```bash
ollama run qwen3:8b
```

## 9. Production operations

- GitHub repository: `https://github.com/carlosshernandezz/kw2.git`
- Vercel deploys the Next.js app from the `web/` directory.
- Supabase is the production database. Vercel must use the Supabase connection
  string, not `127.0.0.1` or another local host. Ensure SSL configuration is
  appropriate for Supabase.
- Required secrets belong in Vercel/Supabase/local environment storage, never
  in Git: database URL, authentication users, Google service-account material,
  WhatsApp/Meta tokens, and webhook verification token.
- Any change to Vercel environment variables requires a redeploy.
- Do not expose credentials in screenshots, terminal paste, commit messages,
  issue comments, or this document.

## 10. Git state at handoff creation

Before adding this file, the working tree was clean on branch `main` and the
current HEAD was:

```text
f87ed28 Redesena interfaz principal de KW2
```

Remote:

```text
origin https://github.com/carlosshernandezz/kw2.git
```

This `HANDOFF.md` is a new uncommitted file until a developer explicitly
reviews, stages, commits, and pushes it.

## 11. Recommended next sequence

1. Run the app locally and perform visual QA of the latest redesign on desktop
   and mobile. Keep the information density needed for a trading desk; this is
   an operational tool, not a marketing dashboard.
2. Add a sync-run record with a status, timestamps, imports, warnings, and
   actionable error details. Make the Vercel sync path deterministic and test
   it against production-like packaging.
3. Fix provenance for `MOVIMIENTOS` row references and audit the Binance card
   queries before relying on either metric operationally.
4. Resolve the five Sheet data-quality exceptions, reimport, and confirm no
   unintended movements were annulled.
5. Add focused importer and reconciliation tests for the cases above,
   including row insertion/reordering, exact Bs amount matching, historic
   identity rules, bridge account `27187469`, and formula-based links.
6. Define proper users, roles, audit events, and approval controls before the
   app gains write capabilities.
7. Finish WhatsApp intake behind a stable public endpoint and a human review
   queue. Do not make automatic ledger writes from WhatsApp messages.
8. Only after data and reconciliation trust are solid, design the native
   operation/obligation/payment model for future business, without rewriting
   historical records.

## 12. First instructions for the next agent

1. Read this file, `KW2/README.md`, and
   `KW2/05-implementacion/estado-proyecto.md`.
2. Inspect `git status`, `compose.yaml`, `scripts/`, `web/AGENTS.md`, and the
   relevant importer source before editing.
3. Never alter Google Sheets automatically or invent financial rules.
4. Validate data using stable IDs and explicit provenance, not visual row
   positions alone.
5. Treat every reconciliation suggestion as evidence-backed and reversible.
