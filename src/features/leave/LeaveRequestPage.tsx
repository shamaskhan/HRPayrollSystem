import { useEffect, useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { useAuth } from '../auth/AuthContext';
import { leaveApi, type LeaveBalanceDto, type LeaveTypeDto } from './leave.api';

export function LeaveRequestPage() {
  const { user } = useAuth();
  const [types, setTypes] = useState<LeaveTypeDto[]>([]);
  const [balances, setBalances] = useState<LeaveBalanceDto[]>([]);
  const [leaveTypeId, setLeaveTypeId] = useState<number | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function loadBalances() {
    if (!user) return;
    const data = await leaveApi.getBalances(user.employeeId, new Date().getFullYear());
    setBalances(data);
  }

  useEffect(() => {
    leaveApi.listTypes().then(setTypes);
    loadBalances();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user || leaveTypeId === '') return;
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      await leaveApi.request({
        employeeId: user.employeeId,
        leaveTypeId,
        startDate,
        endDate,
        reason: reason || undefined,
      });
      setMessage('Leave request submitted.');
      setStartDate('');
      setEndDate('');
      setReason('');
      setDrawerOpen(false);
      await loadBalances();
    } catch (err: any) {
      // The backend returns { message } on 400 for business-rule failures
      // like insufficient balance — surface it directly rather than a
      // generic "something went wrong."
      setError(err.response?.data?.message ?? 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Leave</h1>
          <p>Track your leave balances and request time off.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={() => setDrawerOpen(true)}>
            + Request Leave
          </button>
        </div>
      </div>

      {message && <p className="message success">{message}</p>}

      <div className="card">
        <div className="card-header">
          <div>
            <h2>Balances ({new Date().getFullYear()})</h2>
          </div>
        </div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Type</th><th>Entitled</th><th>Carried Over</th><th>Used</th><th>Remaining</th></tr></thead>
            <tbody>
              {balances.map((b) => (
                <tr key={b.leaveTypeId}>
                  <td>{b.leaveTypeName}</td>
                  <td>{b.entitledDays}</td>
                  <td>{b.carriedOverDays}</td>
                  <td>{b.usedDays}</td>
                  <td>{b.remainingDays}</td>
                </tr>
              ))}
              {balances.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-state">No leave balances found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        title="Request Leave"
        subtitle="Submit a new leave request for approval."
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="leave-request-form" className="primary-btn" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit Request'}
            </button>
          </>
        }
      >
        <form id="leave-request-form" className="form-grid cols-1" onSubmit={handleSubmit}>
          {error && <div className="message error">{error}</div>}
          <div className="form-group">
            <label>Leave Type</label>
            <select value={leaveTypeId} onChange={(e) => setLeaveTypeId(Number(e.target.value))} required>
              <option value="" disabled>Select…</option>
              {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Reason</label>
            <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
