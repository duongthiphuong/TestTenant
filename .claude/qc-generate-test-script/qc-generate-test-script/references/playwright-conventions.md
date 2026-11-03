# OTD Legal Playwright conventions

## Scope and authority

This is the fallback convention for Playwright TypeScript automation in OTD Legal. If an initialized `automation/` directory contains documented conventions or an existing coherent structure, follow that structure and keep this file only for gaps. The behavioural SSOT remains `specs/srs final/`, not this document.

## Layout

```text
automation/
  package.json
  playwright.config.ts
  tsconfig.json
  data-types/    type definitions only — no runtime code
  apis/          tRPC API wrappers used for seeding
  pages/         page objects
  fixtures/      role sessions, global setup, seeds, fixture wiring
  data/          non-secret reusable test data
  tests/
    NN-module-name/
      NN-module-name.spec.ts
```

Use `@playwright/test` with TypeScript strict mode. Keep page objects in `pages/`, API wrappers in `apis/`, test-fixture extension, seeds and role sessions in `fixtures/`, and non-secret reusable test data in `data/`. A spec belongs under the relevant module folder.

Declare types in `data-types/`, not beside the code that uses them: `api.types.ts` for API responses, `request.types.ts` for the option objects `apis/` takes, `seed.types.ts` for seed inputs and results. `apis/` and `fixtures/` import from there and hold runtime code only. Specs need no separate type import — `fixtures/otd.fixture.ts` re-exports them.

## Test and locator conventions

- A title starts with the exact CSV `Test Case ID`, followed by a short English description when helpful.
- Use `getByRole`, `getByLabel`, `getByText`, and stable `data-testid` attributes in that order of preference. Do not use XPath. Do not rely on positional CSS selectors or text that is known to be dynamic.
- A page object constructor receives `Page`; expose locators as `readonly` properties and actions as descriptive async methods. Page objects can assert UI states relevant to their component.
- Extend Playwright fixtures to provide page objects. Specs interact only with fixture-provided page objects and make business assertions through Playwright `expect`.
- Let Playwright locators and assertions wait naturally. Do not use `waitForTimeout`, arbitrary retry loops, or shared state between tests.

## Test data — always create it, never reuse what is already there

**Every test creates the data it needs.** Never build a test on a record that already exists in the environment — not a client, case, invoice, trust balance or deposit slip, and never one found by browsing the UI for a row that happens to suit. This holds even when a suitable record is sitting right there and creating one is slower. **Bank accounts are the one exception; see below.**

The reason is not tidiness. OTD tests move money and change state: a trust transfer spends the balance it moves and settles the invoice it pays; a deposit consumes a cheque number. A test built on found data therefore passes once and then destroys its own precondition — and the next run fails for a reason that has nothing to do with the code under test. A whole suite can quietly drain a shared environment this way, leaving no client with an outstanding billable and no obvious culprit.

### Bank accounts are reused, not seeded

Use the firm's existing bank accounts. Do **not** create one per test.

| Use for | Account | Why this one |
|---|---|---|
| Operating | `Operating - RBC` | The SRS demo Operating account (statement `BS-2026-03-OPS`). Fully configured: start date 2026-01-01, starting balance $25,000, cheque sequence live from 2000. |
| Trust | `Trust - TD` | The SRS demo Trust account (statement `BS-2026-02-TR`). Start date 2026-01-01, starting balance $40,000. Note it has **no cheque sequence**; a test that writes Trust cheques must set one or use `Trust — RBC 4471`. |

Resolve the account by NAME at run time through `bank.account.list`, never by hard-coding its id — ids do not survive an environment refresh.

Why the exception. The rule above exists because OTD tests consume what they touch: a trust transfer spends the balance it moves. A bank account is not consumed that way — it is the container the consumable lives in. Meanwhile account nicknames are unique firm-wide (BR-BK-V01) and an account can only be deactivated, never deleted (CBR-09-02), so a per-test account is permanent litter. One suite of nine tests had put **382 of the environment's 393 bank accounts** into the reconciliation wizard's account picker before this rule was written.

What still gets seeded: everything INSIDE the account — transactions, statements, cheques, deposit slips, reconciliations. Only the account itself is shared.

What this costs, and how to pay it. A shared account is never empty and its totals move between runs, so **scope every assertion to data the test itself created**:

- Find rows by a unique tag the test generates (`QA Page fee 662942 #07`), not by position, and never by `dataRows()` count over the whole account.
- Read the cheque sequence back before using it (`getAccount().currentChequeNumber`); do not assume it starts where the last run left it.
- Filter lists by the test's own tag before counting. `toHaveCount(10)` over a shared ledger is meaningless.

The genuine exceptions — tests whose SUBJECT is a whole-account state, such as an empty-register empty state or "this account has exactly two statements" — still seed their own account. Say so in a comment at the seed call, naming what about the account must be pristine.

**Never finalise a reconciliation on a shared account.** Finalising locks that account's period for good — it is consumed exactly the way the rule above warns about, and the next run cannot reconcile the same period. A test that must reach a FINALISED state (UC9 happy path, unlock, post-reconcile edit locks) seeds its own account and says so. The same holds for a test that only walks up to the Finalize gate and is refused there (a wrong OtherPass): nothing gets locked, but Confirm only enables once the WHOLE period ties to the cent, and opening the wizard leaves the statement in-progress — both whole-account states. Seed its own account with an empty period (no lines, no ledger entries, closing = opening); that is the one period guaranteed to tie.

### Seed through the API, not the UI

Preconditions go through the app's tRPC API; only the behaviour under test needs a browser. `automation/apis/` wraps the API documented at `/api-docs` (raw spec: `GET /api/openapi`), and `automation/fixtures/seed.fixture.ts` exposes ready-made seeds. Full guide: [docs/api-seeding.md](../../../docs/api-seeding.md).

```ts
import { test, expect, useRole, seedCaseWithTrustAndInvoice } from "../../fixtures/otd.fixture";

useRole("seniorParalegal");

test("TC-TR-UC04-001 ...", async ({ adminApi, clientTrustDetailPage }) => {
  const seeded = await seedCaseWithTrustAndInvoice(adminApi, {
    billableAmount: 300,
    trustAmount: 1000
  });
  await clientTrustDetailPage.goto(seeded.clientCode);
  expect(await clientTrustDetailPage.clearedBalanceCents()).toBe(seeded.clearedCents);
});
```

- `seedCase` — client + Active case (UC1: a case that exists, trust $0.00).
- `seedCaseWithInvoice` — adds ticket, billable and an **issued** invoice.
- `seedCaseWithTrustAndInvoice` — adds cleared trust (UC4 / UC14).
- `seedManyTrustCases(api, n)` — n independent clients for a bulk batch.

Use the existing helper rather than writing a parallel one; extend `automation/apis/` when a seed genuinely needs a procedure that is not wrapped yet. Prefer UI seeding only when the test asserts something about the creation screens themselves.

Concretely:

- Seed every precondition the test asserts on: if a test applies trust to an invoice, it creates the billable and issues the invoice too. An uninvoiced billable — or a Draft invoice — is not an outstanding one.
- Pick the tender that produces the state the test needs: Cash clears on receipt (BR-015) and is transferable, Cheque stays Pending (CBR-PEND-01).
- **Never hard-code a client code, case file number or invoice number** (`CL-0588`, `OT-2026-9973`, `INV-2026-0196`) as a fixture. Bank account NAMES are the exception noted above — they are stable firm records, and even then the id is resolved at run time. These are environment state, not fixtures; they are exactly what goes stale. Identifiers must come back from the creation step — `seeded.clientCode`, `seeded.caseFileNumber`, `seeded.invoice.invoiceNumber`.
- Look reference data up at run time (`apis/lookups.api.ts`): trust bank accounts, billable items, offices and courts are environment state too.
- Read balances and totals back after seeding rather than assuming the amount that was sent. The seeds already return `clearedCents` and `outstandingCents` as the app recorded them — the server adds tax and may apply the fee cap (BR-022-NET).
- Seed with `adminApi` when the role under test is not permitted to build its own precondition; use `api` when it is.

A test that cannot run twice in a row against the same environment is not finished. Before reporting a test as passing, satisfy yourself that a second run would also pass.

There is deliberately no cleanup yet: seeded records accumulate, which is an accepted trade-off for re-runnability. Do not add teardown unless asked.

## Signing in — use a stored role session, not the login form

`fixtures/global-setup.ts` signs every configured role in once per run and stores it in `.auth/<role>.json`. Tests start authenticated; they must not drive the login form in a `beforeEach`.

- `useRole("admin")` at the top of a describe block runs that file as one role. Roles: `admin`, `seniorParalegal`, `paralegal`, `billing`, `readOnly`, `trust`.
- `signedInAs(role)` opens a second signed-in browser inside one test, for concurrent-edit races and permission contrasts. It closes automatically.
- A role with no credentials skips the test with a reason naming the env var, rather than failing the run.
- Only a test that exercises the login screen itself should use `LoginPage`.

## Configuration and execution

- Put the base URL in `playwright.config.ts` or an environment variable; do not embed it in page objects or specs.
- Define `webServer` only after confirming the actual OTD application start command. The application belongs to the `project/` submodule; an uninitialized or unavailable submodule is a blocker, not a cue to add a guessed command.
- Use the project package manager lockfile if one exists. Otherwise initialize with `npm`, add `@playwright/test` as a development dependency, and run `npx playwright install` for the chosen browser.
- Keep screenshots, traces, and HTML reports as Playwright output rather than committing generated artifacts unless the repository convention explicitly requests them.