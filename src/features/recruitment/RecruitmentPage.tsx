import { useEffect, useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { recruitmentApi, type JobPostingDto, type JobApplicationDto, type ApplicationStage } from './recruitment.api';

const STAGES: ApplicationStage[] = ['Applied', 'Screening', 'Interviewing', 'OfferExtended', 'Hired', 'Rejected', 'Withdrawn'];

function PipelineBoard({ postingId }: { postingId: number }) {
  const [applications, setApplications] = useState<JobApplicationDto[]>([]);
  const [offerAmount, setOfferAmount] = useState<Record<number, string>>({});
  const [offerDate, setOfferDate] = useState<Record<number, string>>({});
  const [hireCode, setHireCode] = useState<Record<number, string>>({});
  const [hireDate, setHireDate] = useState<Record<number, string>>({});

  async function refresh() {
    setApplications(await recruitmentApi.pipeline(postingId));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postingId]);

  async function handleStageChange(id: number, stage: ApplicationStage) {
    if (stage === 'Hired') {
      alert('Use the Hire action once an offer has been created — a stage change alone can\'t move an application to Hired.');
      return;
    }
    await recruitmentApi.updateStage(id, stage);
    await refresh();
  }

  async function handleCreateOffer(applicationId: number) {
    const amount = Number(offerAmount[applicationId]);
    const date = offerDate[applicationId];
    if (!amount || !date) return alert('Enter a salary and join date first.');
    await recruitmentApi.createOffer(applicationId, amount, date);
    await refresh();
  }

  async function handleHire(applicationId: number) {
    const code = hireCode[applicationId];
    const date = hireDate[applicationId];
    if (!code || !date) return alert('Enter an employee code and join date first.');
    try {
      const { employeeId } = await recruitmentApi.hire(applicationId, code, date);
      alert(`Hired — new Employee #${employeeId} created.`);
      await refresh();
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Hire failed.');
    }
  }

  return (
    <div className="card">
      <div className="card-header">
        <div><h2>Pipeline</h2></div>
      </div>
      {applications.length === 0 ? (
        <p className="empty-state">No applications yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="erp-table">
            <thead>
              <tr><th>Candidate</th><th>Stage</th><th>Applied</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>{app.candidateName}</td>
                  <td>
                    <select value={app.stage} onChange={(e) => handleStageChange(app.id, e.target.value as ApplicationStage)}>
                      {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                  <td>
                    {app.stage === 'Interviewing' && (
                      <div className="inline-fields">
                        <input type="number" placeholder="Offer salary" style={{ width: 100 }}
                          onChange={(e) => setOfferAmount({ ...offerAmount, [app.id]: e.target.value })} />
                        <input type="date"
                          onChange={(e) => setOfferDate({ ...offerDate, [app.id]: e.target.value })} />
                        <button type="button" className="table-btn edit" onClick={() => handleCreateOffer(app.id)}>Create Offer</button>
                      </div>
                    )}
                    {app.stage === 'OfferExtended' && (
                      <div className="inline-fields">
                        <input type="text" placeholder="Employee code" style={{ width: 100 }}
                          onChange={(e) => setHireCode({ ...hireCode, [app.id]: e.target.value })} />
                        <input type="date"
                          onChange={(e) => setHireDate({ ...hireDate, [app.id]: e.target.value })} />
                        <button type="button" className="table-btn approve" onClick={() => handleHire(app.id)}>Hire</button>
                      </div>
                    )}
                    {app.stage === 'Hired' && <span className="status-badge positive">Employee #{app.hiredEmployeeId}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function postingStatusClass(status: string): string {
  return status === 'Open' ? 'positive' : 'neutral';
}

export function RecruitmentPage() {
  const [postings, setPostings] = useState<JobPostingDto[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPostingId, setSelectedPostingId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  async function refresh() {
    setPostings(await recruitmentApi.listPostings());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    await recruitmentApi.createPosting(title, description || undefined);
    setTitle('');
    setDescription('');
    setDrawerOpen(false);
    await refresh();
  }

  async function handleClose(id: number) {
    await recruitmentApi.closePosting(id);
    await refresh();
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Recruitment</h1>
          <p>Manage open job postings and track candidates through the pipeline.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={() => setDrawerOpen(true)}>
            + New Job Posting
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div><h2>Postings</h2></div>
        </div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Title</th><th>Status</th><th>Opened</th><th></th></tr></thead>
            <tbody>
              {postings.map((p) => (
                <tr key={p.id}>
                  <td>{p.title}</td>
                  <td><span className={`status-badge ${postingStatusClass(p.status)}`}>{p.status}</span></td>
                  <td>{p.openedDate}</td>
                  <td>
                    <button type="button" className="table-btn edit" onClick={() => setSelectedPostingId(p.id)}>View Pipeline</button>
                    {p.status === 'Open' && <button type="button" className="table-btn delete" onClick={() => handleClose(p.id)}>Close</button>}
                  </td>
                </tr>
              ))}
              {postings.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty-state">No job postings yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPostingId && (
        <div style={{ marginTop: 24 }}>
          <PipelineBoard postingId={selectedPostingId} />
        </div>
      )}

      <Drawer
        open={drawerOpen}
        title="New Job Posting"
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="submit" form="create-posting-form" className="primary-btn">Post</button>
          </>
        }
      >
        <form id="create-posting-form" className="form-grid cols-1" onSubmit={handleCreate}>
          <div className="form-group">
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
