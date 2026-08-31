import { useEffect, useState } from 'react';
import { leaveApi, type LeaveRequestDto } from './leave.api';

export function LeaveApprovalsPage() {
  const [pending, setPending] = useState<LeaveRequestDto[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      setPending(await leaveApi.getPending());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleAction(id: number, approve: boolean) {
    await leaveApi.action(id, approve);
    await refresh(); // re-fetch rather than optimistically mutate — the approve
                      // path also debits a leave balance server-side, so the
                      // list disappearing on refresh is the correct signal
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Pending Leave Approvals</h1>
          <p>Review and action leave requests awaiting your decision.</p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p className="loading-state">Loading…</p>
        ) : (
          <div className="table-scroll">
            <table className="erp-table">
              <thead>
                <tr><th>Employee</th><th>Dates</th><th>Days</th><th>Reason</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {pending.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.employeeId}</td>
                    <td>{r.startDate} → {r.endDate}</td>
                    <td>{r.totalDays}</td>
                    <td>{r.reason ?? '—'}</td>
                    <td>
                      <button type="button" className="table-btn approve" onClick={() => handleAction(r.id, true)}>Approve</button>
                      <button type="button" className="table-btn reject" onClick={() => handleAction(r.id, false)}>Reject</button>
                    </td>
                  </tr>
                ))}
                {pending.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-state">No pending requests.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
