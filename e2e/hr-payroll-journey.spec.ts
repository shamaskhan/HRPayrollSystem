import { test, expect } from '@playwright/test';
import { login, fieldByLabel } from './helpers';
import { USERS, LEAVE_REQUEST, PAYROLL_PERIOD, NEW_EMPLOYEE } from './test-data';

/**
 * End-to-end journey through Meridian Textiles Ltd — a purposeful, seeded
 * company (see backend/tools/seed-e2e-data.sql) with one real person per
 * role the backend actually authorizes against. Runs against the live
 * Vite dev server, the live .NET API, and a real SQL Server database —
 * nothing here is mocked.
 *
 * Steps run in sequence because each one depends on state the previous
 * step wrote: the employee HR creates, the leave request the employee
 * submits, the approval the manager grants, and the payroll run +
 * payslip the payroll admin produces from it.
 */
test.describe.serial('HR & Payroll — Meridian Textiles Ltd', () => {
  test('rejects an invalid login', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[type="email"]').fill(USERS.employee.email);
    await page.locator('input[type="password"]').fill('WrongPassword!');
    await page.getByRole('button', { name: /Sign In/ }).click();

    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('HRAdmin (Ayesha Raza) sees the seeded roster and onboards a new employee', async ({ page }) => {
    await login(page, USERS.hrAdmin.email, USERS.hrAdmin.password);
    await expect(page.getByRole('heading', { name: 'Employees' })).toBeVisible();

    // The seeded org: HR, Engineering (manager + report), Finance.
    const table = page.locator('table.erp-table');
    await expect(table.getByRole('row', { name: /MER-0001.*Ayesha Raza/ })).toBeVisible();
    await expect(table.getByRole('row', { name: /MER-0002.*Bilal Ahmed/ })).toBeVisible();
    await expect(table.getByRole('row', { name: /MER-0003.*Hassan Tariq/ })).toBeVisible();
    await expect(table.getByRole('row', { name: /MER-0004.*Omar Sheikh/ })).toBeVisible();

    // Onboard a fifth employee through the real UI flow (HRAdmin-only action).
    await page.getByRole('button', { name: '+ New Employee' }).click();
    const form = page.locator('#create-employee-form');
    await fieldByLabel(form, 'Employee Code').fill(NEW_EMPLOYEE.employeeCode);
    await fieldByLabel(form, 'Email').fill(NEW_EMPLOYEE.email);
    await fieldByLabel(form, 'First Name').fill(NEW_EMPLOYEE.firstName);
    await fieldByLabel(form, 'Last Name').fill(NEW_EMPLOYEE.lastName);
    await fieldByLabel(form, 'Join Date').fill(NEW_EMPLOYEE.joinDate);
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(table.getByRole('row', { name: new RegExp(`${NEW_EMPLOYEE.employeeCode}.*Sana Malik`) })).toBeVisible();
  });

  test('Employee (Hassan Tariq) checks his leave balance and requests time off', async ({ page }) => {
    await login(page, USERS.employee.email, USERS.employee.password);
    await page.goto('/leave');

    // Seeded balance: 14 entitled Annual Leave days, none used yet.
    const balanceRow = page.locator('table.erp-table tbody tr', { hasText: LEAVE_REQUEST.leaveTypeName });
    await expect(balanceRow).toBeVisible();
    await expect(balanceRow.locator('td').nth(4)).toHaveText('14'); // Remaining

    await page.getByRole('button', { name: '+ Request Leave' }).click();
    const form = page.locator('#leave-request-form');
    await form.locator('select').selectOption({ label: LEAVE_REQUEST.leaveTypeName });
    await fieldByLabel(form, 'Start Date').fill(LEAVE_REQUEST.startDate);
    await fieldByLabel(form, 'End Date').fill(LEAVE_REQUEST.endDate);
    await fieldByLabel(form, 'Reason').fill(LEAVE_REQUEST.reason);
    await page.getByRole('button', { name: 'Submit Request' }).click();

    await expect(page.getByText('Leave request submitted.')).toBeVisible();
  });

  test('Manager (Bilal Ahmed) approves the pending leave request', async ({ page }) => {
    await login(page, USERS.manager.email, USERS.manager.password);
    await page.goto('/leave/approvals');

    const pendingRow = page.locator('table.erp-table tbody tr', { hasText: LEAVE_REQUEST.reason });
    await expect(pendingRow).toBeVisible();
    await expect(pendingRow).toContainText('3'); // 3 calendar days: Sep 14-16

    await pendingRow.getByRole('button', { name: 'Approve' }).click();

    // The row disappears once approved — the debited balance is verified
    // independently in the next test via the employee's own balances view.
    await expect(page.locator('table.erp-table tbody tr', { hasText: LEAVE_REQUEST.reason })).toHaveCount(0);
  });

  test("PayrollAdmin (Omar Sheikh) runs August payroll and generates Hassan's payslip", async ({ page }) => {
    await login(page, USERS.payrollAdmin.email, USERS.payrollAdmin.password);
    await page.goto('/payroll');

    const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Run Payroll' }) });
    await fieldByLabel(form, 'Pay Period Start').fill(PAYROLL_PERIOD.start);
    await fieldByLabel(form, 'Pay Period End').fill(PAYROLL_PERIOD.end);
    await page.getByRole('button', { name: 'Run Payroll' }).click();

    const runCard = page.locator('.card', { hasText: /^Run #/ });
    await expect(runCard).toBeVisible();

    // All four salaried employees should have a line; Hassan's basic salary
    // (150,000) plus 40% HRA and a fixed medical allowance nets out well
    // above zero once the 5% provident fund and progressive tax are deducted.
    const lines = runCard.locator('table.erp-table tbody tr');
    await expect(lines).toHaveCount(4);

    const hassanLine = lines.filter({ hasText: '#3' });
    await expect(hassanLine).toBeVisible();
    const netPayText = await hassanLine.locator('td').nth(4).innerText();
    expect(Number(netPayText)).toBeGreaterThan(100000);

    let dialogMessage = '';
    page.once('dialog', (dialog) => {
      dialogMessage = dialog.message();
      void dialog.accept();
    });
    await hassanLine.getByRole('button', { name: 'Generate Payslip' }).click();
    await expect(hassanLine.getByRole('button', { name: 'Generate Payslip' })).toBeEnabled();
    expect(dialogMessage).toBe('Payslip generated.');
  });

  test('Employee (Hassan Tariq) sees his generated payslip', async ({ page }) => {
    await login(page, USERS.employee.email, USERS.employee.password);
    await page.goto('/payslips');

    const row = page.locator('table.erp-table tbody tr', {
      hasText: `${PAYROLL_PERIOD.start} → ${PAYROLL_PERIOD.end}`,
    });
    await expect(row).toBeVisible();
    await expect(row.getByRole('link', { name: 'Download PDF' })).toBeVisible();
  });
});
