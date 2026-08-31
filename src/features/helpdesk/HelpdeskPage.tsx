import { useEffect, useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { useAuth } from '../auth/AuthContext';
import { helpdeskApi, type SupportTicketDto, type SupportTicketDetailDto, type TicketCategory, type TicketStatus } from './helpdesk.api';

const CATEGORIES: TicketCategory[] = ['Payroll', 'Leave', 'Benefits', 'ITAccess', 'General'];
const STATUSES: TicketStatus[] = ['Open', 'InProgress', 'Resolved', 'Closed'];

function ticketStatusClass(status: TicketStatus): string {
  switch (status) {
    case 'Resolved':
    case 'Closed':
      return 'positive';
    case 'InProgress':
      return 'info';
    default:
      return 'warning';
  }
}

function TicketThread({ ticketId, onChanged }: { ticketId: number; onChanged: () => void }) {
  const [detail, setDetail] = useState<SupportTicketDetailDto | null>(null);
  const [comment, setComment] = useState('');
  const { user } = useAuth();
  const isHr = user?.role === 'HRAdmin' || user?.role === 'PayrollAdmin' || user?.role === 'SuperAdmin';

  async function refresh() {
    setDetail(await helpdeskApi.detail(ticketId));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  async function handleComment() {
    if (!comment.trim()) return;
    await helpdeskApi.addComment(ticketId, comment);
    setComment('');
    await refresh();
  }

  async function handleStatus(status: TicketStatus) {
    await helpdeskApi.updateStatus(ticketId, status);
    await refresh();
    onChanged();
  }

  if (!detail) return <p className="loading-state">Loading…</p>;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3>{detail.ticket.subject}</h3>
          <p>{detail.ticket.description}</p>
        </div>
        <span className={`status-badge ${ticketStatusClass(detail.ticket.status)}`}>{detail.ticket.status}</span>
      </div>
      {isHr && (
        <div className="form-group" style={{ maxWidth: 220, marginBottom: 16 }}>
          <label>Status</label>
          <select value={detail.ticket.status} onChange={(e) => handleStatus(e.target.value as TicketStatus)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}
      <h4 style={{ color: 'var(--ink)' }}>Comments</h4>
      {detail.comments.map((c) => (
        <p key={c.id}><strong>User #{c.authorUserId}:</strong> {c.content}</p>
      ))}
      <div className="inline-fields" style={{ marginTop: 12 }}>
        <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment…" style={{ flex: 1 }} />
        <button type="button" className="primary-btn" onClick={handleComment}>Post</button>
      </div>
    </div>
  );
}

export function HelpdeskPage() {
  const { user } = useAuth();
  const [myTickets, setMyTickets] = useState<SupportTicketDto[]>([]);
  const [openQueue, setOpenQueue] = useState<SupportTicketDto[]>([]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>('General');
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isHr = user?.role === 'HRAdmin' || user?.role === 'PayrollAdmin' || user?.role === 'SuperAdmin';

  async function refresh() {
    if (!user) return;
    setMyTickets(await helpdeskApi.myTickets(user.employeeId));
    if (isHr) setOpenQueue(await helpdeskApi.open());
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    await helpdeskApi.create(user.employeeId, subject, description, category);
    setSubject('');
    setDescription('');
    setDrawerOpen(false);
    await refresh();
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>HR Helpdesk</h1>
          <p>Try the "Ask HR" chatbot first — raise a ticket here only if it can't answer your question.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={() => setDrawerOpen(true)}>+ Raise a Ticket</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>My Tickets</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Subject</th><th>Category</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {myTickets.map((t) => (
                <tr key={t.id}>
                  <td>{t.subject}</td>
                  <td>{t.category}</td>
                  <td><span className={`status-badge ${ticketStatusClass(t.status)}`}>{t.status}</span></td>
                  <td><button type="button" className="table-btn edit" onClick={() => setSelectedTicketId(t.id)}>Open</button></td>
                </tr>
              ))}
              {myTickets.length === 0 && (
                <tr><td colSpan={4} className="empty-state">No tickets raised yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isHr && (
        <div className="card">
          <div className="card-header"><div><h2>Open Queue</h2></div></div>
          <div className="table-scroll">
            <table className="erp-table">
              <thead><tr><th>Subject</th><th>Employee</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {openQueue.map((t) => (
                  <tr key={t.id}>
                    <td>{t.subject}</td>
                    <td>#{t.raisedByEmployeeId}</td>
                    <td><span className={`status-badge ${ticketStatusClass(t.status)}`}>{t.status}</span></td>
                    <td><button type="button" className="table-btn edit" onClick={() => setSelectedTicketId(t.id)}>Open</button></td>
                  </tr>
                ))}
                {openQueue.length === 0 && (
                  <tr><td colSpan={4} className="empty-state">Queue is empty.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTicketId && <TicketThread ticketId={selectedTicketId} onChanged={refresh} />}

      <Drawer
        open={drawerOpen}
        title="Raise a Ticket"
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="submit" form="raise-ticket-form" className="primary-btn">Submit</button>
          </>
        }
      >
        <form id="raise-ticket-form" className="form-grid cols-1" onSubmit={handleCreate}>
          <div className="form-group">
            <label>Subject</label>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
