import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { mssApi, type TeamMemberDto, type TeamPendingLeaveDto, type TeamAttendanceTodayDto } from './mss.api';
import { leaveApi } from '../leave/leave.api';

export function TeamPage() {
  const { user } = useAuth();
  const [team, setTeam] = useState<TeamMemberDto[]>([]);
  const [pendingLeave, setPendingLeave] = useState<TeamPendingLeaveDto[]>([]);
  const [attendanceToday, setAttendanceToday] = useState<TeamAttendanceTodayDto[]>([]);

  async function refresh() {
    if (!user) return;
    const managerId = user.employeeId;
    setTeam(await mssApi.team(managerId));
    setPendingLeave(await mssApi.pendingLeave(managerId));
    setAttendanceToday(await mssApi.attendanceToday(managerId));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLeaveAction(id: number, approve: boolean) {
    // Reuses the same leave-approval endpoint as the company-wide
    // LeaveApprovalsPage — this view is just a team-filtered lens on
    // the same underlying data, not a separate approval mechanism.
    await leaveApi.action(id, approve);
    await refresh();
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>My Team</h1>
          <p>An overview of your direct reports — status, pending leave, and today's attendance.</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>Team Members</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Name</th><th>Code</th><th>Status</th></tr></thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.employeeId}>
                  <td>{m.fullName}</td>
                  <td>{m.employeeCode}</td>
                  <td><span className="status-badge neutral">{m.status}</span></td>
                </tr>
              ))}
              {team.length === 0 && (
                <tr><td colSpan={3} className="empty-state">No team members found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>Pending Leave Requests</h2></div></div>
        {pendingLeave.length === 0 ? <p className="empty-state">None pending.</p> : (
          <div className="table-scroll">
            <table className="erp-table">
              <thead><tr><th>Employee</th><th>Dates</th><th>Days</th><th>Actions</th></tr></thead>
              <tbody>
                {pendingLeave.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.employeeId}</td>
                    <td>{r.startDate} → {r.endDate}</td>
                    <td>{r.totalDays}</td>
                    <td>
                      <button type="button" className="table-btn approve" onClick={() => handleLeaveAction(r.id, true)}>Approve</button>
                      <button type="button" className="table-btn reject" onClick={() => handleLeaveAction(r.id, false)}>Reject</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header"><div><h2>Today's Attendance</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Name</th><th>Status</th><th>Clocked In</th></tr></thead>
            <tbody>
              {attendanceToday.map((a) => (
                <tr key={a.employeeId}>
                  <td>{a.fullName}</td>
                  <td><span className="status-badge neutral">{a.status ?? 'No record'}</span></td>
                  <td>{a.clockIn ? new Date(a.clockIn).toLocaleTimeString() : '—'}</td>
                </tr>
              ))}
              {attendanceToday.length === 0 && (
                <tr><td colSpan={3} className="empty-state">No attendance recorded today.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
