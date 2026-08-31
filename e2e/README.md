# End-to-end tests

Playwright suite in `hr-payroll-journey.spec.ts` that drives the real app —
real Vite dev server, real .NET API, real SQL Server database. Nothing is
mocked. It follows one seeded company through the parts of the app that
actually have a frontend today (Phase 1: Employees, Attendance, Leave,
Payroll, Payslips):

1. An invalid login is rejected with the right error message.
2. **HRAdmin** (Ayesha Raza) sees the seeded roster and onboards a new employee.
3. **Employee** (Hassan Tariq) checks his leave balance and requests leave.
4. **Manager** (Bilal Ahmed) approves the request.
5. **PayrollAdmin** (Omar Sheikh) runs August payroll and generates Hassan's payslip.
6. **Employee** (Hassan Tariq) sees the generated payslip.

Each step depends on state the previous one wrote (`test.describe.serial`),
mirroring a real HR workflow rather than testing pages in isolation.

## The seeded company: Meridian Textiles Ltd

There is no signup flow in this app by design (see the backend README).
`backend/tools/seed-e2e-data.sql` provisions one person per role the
backend actually authorizes against, directly in the database:

| Name | Role | Email | Password |
|---|---|---|---|
| Ayesha Raza | HRAdmin | ayesha.raza@meridiantextiles.pk | `Passw0rd!123` |
| Bilal Ahmed | Manager | bilal.ahmed@meridiantextiles.pk | `Passw0rd!123` |
| Hassan Tariq | Employee | hassan.tariq@meridiantextiles.pk | `Passw0rd!123` |
| Omar Sheikh | PayrollAdmin | omar.sheikh@meridiantextiles.pk | `Passw0rd!123` |

Plus departments (Engineering/HR/Finance), designations, a shift, two leave
types with real entitlements, three salary components (HRA, Medical,
Provident Fund), illustrative Pakistan tax slabs, an active salary
structure per employee, Hassan's August attendance, and starting leave
balances. Password hashes were generated with the real `PasswordHasher.Hash`
(PBKDF2), not placeholders.

Run it once against a fresh database (from the repo root):

```bash
sqlcmd -S localhost -E -C -d HrPayroll -i backend/tools/seed-e2e-data.sql
```

It's guarded with `IF NOT EXISTS` throughout, so re-running it is harmless.

## Re-runnability

The suite itself writes real rows — a payroll run, a leave request, a new
employee — which would otherwise collide with unique constraints (a second
payroll run for the same period) or pile up duplicates on a second run.
`global-setup.ts` runs `backend/tools/reset-e2e-mutable-state.sql` before
every test run to wipe just that mutable slice; the static org data above
is left alone. The suite is safe to run back-to-back any number of times.

## Running

```bash
npm run test:e2e          # headless run
npm run test:e2e:ui       # interactive UI mode
npm run test:e2e:report   # open the last HTML report
```

Prerequisites: SQL Server reachable at `localhost` with a seeded `HrPayroll`
database, and the backend API running at the URL in `frontend/.env`
(`VITE_API_BASE_URL`). `playwright.config.ts`'s `webServer` block starts the
frontend dev server for you (or reuses one already running) — it does not
start the backend.

## Bugs this suite caught in the app itself

Building this suite against the real stack (not mocks) surfaced three real
bugs, fixed alongside the tests:

- **`api/client.ts`**: the global 401 interceptor fired on the login
  endpoint's own 401, force-reloading the page via `window.location.href`
  before React could render "Invalid email or password." — wrong
  credentials looked like a silent no-op instead of a clear error.
- **`PayrollRunService.ProcessRunAsync`**: computed `PayrollRunLine`s never
  had `PayrollRunId` set, so saving a run failed a foreign-key constraint
  the moment any employee had an active salary structure.
- **`PayrollRunRepository.FindPayslipsForEmployeeAsync`**: didn't
  `.Include(l => l.Payslip)`, so "My Payslips" showed every period as "Not
  generated" even right after a payslip was successfully created.
