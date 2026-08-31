import { useEffect, useState } from 'react';
import { Drawer } from '../../components/Drawer';
import { useAuth } from '../auth/AuthContext';
import { expensesApi, type ExpenseCategoryDto, type ExpenseClaimDto, type DraftLine } from './expenses.api';

const emptyLine: DraftLine = { expenseCategoryId: 0, expenseDate: '', amount: 0, description: '' };

function claimStatusClass(status: string): string {
  switch (status) {
    case 'Approved':
      return 'positive';
    case 'Rejected':
      return 'danger';
    default:
      return 'warning';
  }
}

export function ExpensesPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<ExpenseCategoryDto[]>([]);
  const [myClaims, setMyClaims] = useState<ExpenseClaimDto[]>([]);
  const [pending, setPending] = useState<ExpenseClaimDto[]>([]);
  const [lines, setLines] = useState<DraftLine[]>([{ ...emptyLine }]);
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const canApprove =
    user?.role === 'HRAdmin' || user?.role === 'Manager' || user?.role === 'PayrollAdmin' || user?.role === 'SuperAdmin';

  async function refresh() {
    if (!user) return;
    setCategories(await expensesApi.listCategories());
    setMyClaims(await expensesApi.myClaims(user.employeeId));
    if (canApprove) setPending(await expensesApi.pending());
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateLine(index: number, patch: Partial<DraftLine>) {
    setLines(lines.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function addLine() {
    setLines([...lines, { ...emptyLine }]);
  }

  function openDrawer() {
    setLines([{ ...emptyLine }]);
    setError(null);
    setDrawerOpen(true);
  }

  async function handleSubmit() {
    if (!user) return;
    setError(null);
    try {
      await expensesApi.submit(user.employeeId, lines);
      setLines([{ ...emptyLine }]);
      setDrawerOpen(false);
      await refresh();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Submission failed.');
    }
  }

  async function handleAction(id: number, approve: boolean) {
    await expensesApi.action(id, approve);
    await refresh();
  }

  const total = lines.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Expenses</h1>
          <p>Submit expense claims and track their approval status.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={openDrawer}>+ New Claim</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>My Claims</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Date</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {myClaims.map((c) => (
                <tr key={c.id}>
                  <td>{new Date(c.submittedAt).toLocaleDateString()}</td>
                  <td>{c.totalAmount.toFixed(2)}</td>
                  <td><span className={`status-badge ${claimStatusClass(c.status)}`}>{c.status}</span></td>
                </tr>
              ))}
              {myClaims.length === 0 && (
                <tr><td colSpan={3} className="empty-state">No claims submitted yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {canApprove && (
        <div className="card">
          <div className="card-header"><div><h2>Pending Approvals</h2></div></div>
          <div className="table-scroll">
            <table className="erp-table">
              <thead><tr><th>Employee</th><th>Total</th><th>Actions</th></tr></thead>
              <tbody>
                {pending.map((c) => (
                  <tr key={c.id}>
                    <td>#{c.employeeId}</td>
                    <td>{c.totalAmount.toFixed(2)}</td>
                    <td>
                      <button type="button" className="table-btn approve" onClick={() => handleAction(c.id, true)}>Approve</button>
                      <button type="button" className="table-btn reject" onClick={() => handleAction(c.id, false)}>Reject</button>
                    </td>
                  </tr>
                ))}
                {pending.length === 0 && (
                  <tr><td colSpan={3} className="empty-state">Nothing pending.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Drawer
        open={drawerOpen}
        title="New Expense Claim"
        subtitle="Add one or more expense lines and submit for approval."
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="button" className="primary-btn" onClick={handleSubmit}>Submit Claim</button>
          </>
        }
      >
        {error && <p className="message error">{error}</p>}
        {lines.map((line, i) => (
          <div key={i} className="form-grid cols-1" style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid var(--border-soft)' }}>
            <div className="form-group">
              <label>Category</label>
              <select value={line.expenseCategoryId} onChange={(e) => updateLine(i, { expenseCategoryId: Number(e.target.value) })}>
                <option value={0} disabled>Category…</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={line.expenseDate} onChange={(e) => updateLine(i, { expenseDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input type="number" placeholder="Amount" value={line.amount || ''} onChange={(e) => updateLine(i, { amount: Number(e.target.value) })} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <input type="text" placeholder="Description" value={line.description} onChange={(e) => updateLine(i, { description: e.target.value })} />
            </div>
          </div>
        ))}
        <button type="button" className="secondary-btn" onClick={addLine}>+ Add Line</button>
        <p style={{ marginTop: 16, fontWeight: 700, color: 'var(--ink)' }}>Total: {total.toFixed(2)}</p>
      </Drawer>
    </div>
  );
}
