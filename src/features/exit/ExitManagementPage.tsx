import { useEffect, useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { exitApi, type ExitRequestDto } from './exit.api';

function exitStatusClass(status: string): string {
  switch (status) {
    case 'Approved':
    case 'Settled':
      return 'positive';
    case 'Rejected':
      return 'danger';
    default:
      return 'warning';
  }
}

function ExitDetail({ requestId, onChanged }: { requestId: number; onChanged: () => void }) {
  const [request, setRequest] = useState<ExitRequestDto | null>(null);
  const [lastSalary, setLastSalary] = useState('');
  const [leaveEncashment, setLeaveEncashment] = useState('');
  const [gratuity, setGratuity] = useState('');
  const [deductions, setDeductions] = useState('');
  const [settlementResult, setSettlementResult] = useState<number | null>(null);

  async function refresh() {
    setRequest(await exitApi.getOne(requestId));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  async function handleApprove() {
    await exitApi.approve(requestId);
    await refresh();
    onChanged();
  }

  async function handleCompleteItem(itemId: number) {
    await exitApi.completeChecklistItem(requestId, itemId);
    await refresh();
  }

  async function handleSettle(e: FormEvent) {
    e.preventDefault();
    const result = await exitApi.settle(
      requestId,
      Number(lastSalary) || 0,
      Number(leaveEncashment) || 0,
      Number(gratuity) || 0,
      Number(deductions) || 0,
    );
    setSettlementResult(result.netSettlementAmount);
    await refresh();
    onChanged();
  }

  if (!request) return <p className="loading-state">Loading…</p>;

  const allChecklistDone = request.checklistItems.every((i) => i.isCompleted);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3>Exit Request #{request.id} — Employee #{request.employeeId}</h3>
          <p>Resignation: {request.resignationDate} · Last working day: {request.lastWorkingDate}</p>
        </div>
        <span className={`status-badge ${exitStatusClass(request.status)}`}>{request.status}</span>
      </div>
      {request.reason && <p><em>{request.reason}</em></p>}

      {request.status === 'Pending' && <button type="button" className="primary-btn" onClick={handleApprove}>Approve Exit</button>}

      <h4 style={{ color: 'var(--ink)', marginTop: 20 }}>Offboarding Checklist</h4>
      <ul style={{ paddingLeft: 20 }}>
        {request.checklistItems.map((item) => (
          <li key={item.id}>
            <label className="checkbox-wrap">
              <input type="checkbox" checked={item.isCompleted} disabled={item.isCompleted}
                onChange={() => handleCompleteItem(item.id)} />
              {item.taskName}
              {item.isCompleted && item.completedAt && <span style={{ color: 'var(--muted)' }}> — done {new Date(item.completedAt).toLocaleDateString()}</span>}
            </label>
          </li>
        ))}
      </ul>

      {request.status === 'Approved' && (
        <>
          <h4 style={{ color: 'var(--ink)' }}>Final Settlement</h4>
          {!allChecklistDone && <p className="message error">Complete the checklist before settling, if possible.</p>}
          <form onSubmit={handleSettle} className="form-grid">
            <div className="form-group">
              <label>Last Salary</label>
              <input type="number" value={lastSalary} onChange={(e) => setLastSalary(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Leave Encashment</label>
              <input type="number" value={leaveEncashment} onChange={(e) => setLeaveEncashment(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Gratuity</label>
              <input type="number" value={gratuity} onChange={(e) => setGratuity(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Deductions</label>
              <input type="number" value={deductions} onChange={(e) => setDeductions(e.target.value)} />
            </div>
            <div className="form-group full-width">
              <button type="submit" className="primary-btn" style={{ alignSelf: 'flex-start' }}>Settle &amp; Terminate Record</button>
            </div>
          </form>
        </>
      )}

      {settlementResult !== null && <p><strong>Net settlement: {settlementResult.toFixed(2)}</strong></p>}
    </div>
  );
}

export function ExitManagementPage() {
  const [requests, setRequests] = useState<ExitRequestDto[]>([]);
  const [employeeId, setEmployeeId] = useState('');
  const [resignationDate, setResignationDate] = useState('');
  const [lastWorkingDate, setLastWorkingDate] = useState('');
  const [reason, setReason] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  async function refresh() {
    setRequests(await exitApi.getAll());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    await exitApi.create(Number(employeeId), resignationDate, lastWorkingDate, reason || undefined);
    setEmployeeId('');
    setResignationDate('');
    setLastWorkingDate('');
    setReason('');
    setDrawerOpen(false);
    await refresh();
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Exit Management</h1>
          <p>Track resignations, offboarding checklists, and final settlements.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={() => setDrawerOpen(true)}>+ New Exit Request</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>Exit Requests</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Employee</th><th>Last Working Day</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>#{r.employeeId}</td>
                  <td>{r.lastWorkingDate}</td>
                  <td><span className={`status-badge ${exitStatusClass(r.status)}`}>{r.status}</span></td>
                  <td><button type="button" className="table-btn edit" onClick={() => setSelectedId(r.id)}>View</button></td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr><td colSpan={4} className="empty-state">No exit requests.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedId && (
        <div style={{ marginTop: 24 }}>
          <ExitDetail requestId={selectedId} onChanged={refresh} />
        </div>
      )}

      <Drawer
        open={drawerOpen}
        title="New Exit Request"
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="submit" form="create-exit-form" className="primary-btn">Create</button>
          </>
        }
      >
        <form id="create-exit-form" className="form-grid cols-1" onSubmit={handleCreate}>
          <div className="form-group">
            <label>Employee ID</label>
            <input type="number" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Resignation Date</label>
            <input type="date" value={resignationDate} onChange={(e) => setResignationDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Last Working Date</label>
            <input type="date" value={lastWorkingDate} onChange={(e) => setLastWorkingDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Reason</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
