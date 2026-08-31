import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The suite writes real rows through the real API into the real SQL Server
// database — a payroll run, a leave request, a new employee. Re-running the
// suite would otherwise collide with a PayrollRuns unique constraint and
// pile up duplicate leave requests, so this wipes just that mutable slice
// before each run. The static org data (company, departments, the four
// role accounts) is provisioned separately — see backend/tools/seed-e2e-data.sql
// and e2e/README.md.
export default function globalSetup() {
  const resetScript = path.resolve(__dirname, '../../backend/tools/reset-e2e-mutable-state.sql');
  try {
    const output = execFileSync(
      'sqlcmd',
      ['-S', 'localhost', '-E', '-C', '-d', 'HrPayroll', '-i', resetScript],
      { encoding: 'utf-8' },
    );
    console.log('[global-setup] Reset mutable E2E state:\n' + output);
  } catch (err) {
    console.error(
      '[global-setup] Failed to reset E2E database state via sqlcmd. ' +
        'Is SQL Server running and is the HrPayroll database seeded? ' +
        'See e2e/README.md.',
      err,
    );
    throw err;
  }
}
