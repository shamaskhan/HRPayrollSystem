import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { attendanceApi, type AttendanceRecordDto } from './attendance.api';

function firstOfMonth(): string {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'Present':
      return 'positive';
    case 'HalfDay':
    case 'OnLeave':
      return 'warning';
    case 'Absent':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function AttendancePage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<AttendanceRecordDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  async function refresh() {
    if (!user) return;
    setLoading(true);
    try {
      const data = await attendanceApi.getRange(user.employeeId, firstOfMonth(), today());
      setRecords(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleClockIn() {
    if (!user) return;
    setActionError(null);
    try {
      await attendanceApi.clockIn(user.employeeId);
      await refresh();
    } catch {
      setActionError('Clock-in failed — you may have already clocked in today.');
    }
  }

  async function handleClockOut() {
    if (!user) return;
    setActionError(null);
    try {
      await attendanceApi.clockOut(user.employeeId);
      await refresh();
    } catch {
      setActionError('Clock-out failed — clock in first.');
    }
  }

  const todayRecord = records.find((r) => r.attendanceDate === today());

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Attendance</h1>
          <p>Clock in and out, and review this month's attendance history.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={handleClockIn} disabled={!!todayRecord?.clockIn}>
            Clock In
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleClockOut}
            disabled={!todayRecord?.clockIn || !!todayRecord?.clockOut}
          >
            Clock Out
          </button>
        </div>
      </div>

      {actionError && <p className="message error">{actionError}</p>}

      <div className="card">
        <div className="card-header">
          <div>
            <h2>This Month</h2>
          </div>
        </div>
        {loading ? (
          <p className="loading-state">Loading…</p>
        ) : (
          <div className="table-scroll">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Date</th><th>Clock In</th><th>Clock Out</th><th>Hours</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>{r.attendanceDate}</td>
                    <td>{r.clockIn ? new Date(r.clockIn).toLocaleTimeString() : '—'}</td>
                    <td>{r.clockOut ? new Date(r.clockOut).toLocaleTimeString() : '—'}</td>
                    <td>{r.hoursWorked?.toFixed(2) ?? '—'}</td>
                    <td><span className={`status-badge ${statusBadgeClass(r.status)}`}>{r.status}</span></td>
                  </tr>
                ))}
                {records.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-state">No attendance records this month.</td>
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
