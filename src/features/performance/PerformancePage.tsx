import { useEffect, useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { useAuth } from '../auth/AuthContext';
import { performanceApi, type GoalDto, type PerformanceReviewDto, type GoalStatus } from './performance.api';

function goalStatusClass(status: GoalStatus): string {
  switch (status) {
    case 'Completed':
      return 'positive';
    case 'InProgress':
      return 'info';
    case 'Missed':
      return 'danger';
    default:
      return 'neutral';
  }
}

function reviewStatusClass(status: string): string {
  switch (status) {
    case 'Finalized':
      return 'positive';
    case 'Draft':
      return 'neutral';
    default:
      return 'info';
  }
}

export function PerformancePage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<GoalDto[]>([]);
  const [reviews, setReviews] = useState<PerformanceReviewDto[]>([]);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTargetDate, setGoalTargetDate] = useState('');
  const [selfText, setSelfText] = useState<Record<number, string>>({});
  const [managerText, setManagerText] = useState<Record<number, string>>({});
  const [managerRating, setManagerRating] = useState<Record<number, string>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isManagerOrHr = user?.role === 'HRAdmin' || user?.role === 'Manager' || user?.role === 'SuperAdmin';

  async function refresh() {
    if (!user) return;
    setGoals(await performanceApi.getGoals(user.employeeId));
    setReviews(await performanceApi.getReviews(user.employeeId));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateGoal(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    await performanceApi.createGoal(user.employeeId, goalTitle, goalTargetDate);
    setGoalTitle('');
    setGoalTargetDate('');
    setDrawerOpen(false);
    await refresh();
  }

  async function handleProgress(goal: GoalDto, progressPercent: number, status: GoalStatus) {
    await performanceApi.updateGoalProgress(goal.id, progressPercent, status);
    await refresh();
  }

  async function handleSubmitSelf(reviewId: number) {
    const text = selfText[reviewId];
    if (!text) return;
    await performanceApi.submitSelf(reviewId, text);
    await refresh();
  }

  async function handleSubmitManager(reviewId: number) {
    const text = managerText[reviewId];
    const rating = Number(managerRating[reviewId]);
    if (!text || !rating) return alert('Enter both an assessment and a 1-5 rating.');
    await performanceApi.submitManager(reviewId, text, rating);
    await refresh();
  }

  async function handleFinalize(reviewId: number) {
    await performanceApi.finalize(reviewId);
    await refresh();
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Performance</h1>
          <p>Track your goals and complete performance review cycles.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={() => setDrawerOpen(true)}>+ Add Goal</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>My Goals</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Title</th><th>Target</th><th>Status</th><th>Progress</th></tr></thead>
            <tbody>
              {goals.map((g) => (
                <tr key={g.id}>
                  <td>{g.title}</td>
                  <td>{g.targetDate}</td>
                  <td>
                    <select value={g.status} onChange={(e) => handleProgress(g, g.progressPercent, e.target.value as GoalStatus)}>
                      {(['NotStarted', 'InProgress', 'Completed', 'Missed'] as GoalStatus[]).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {' '}<span className={`status-badge ${goalStatusClass(g.status)}`}>{g.status}</span>
                  </td>
                  <td>
                    <input type="range" min={0} max={100} value={g.progressPercent}
                      onChange={(e) => handleProgress(g, Number(e.target.value), g.status)} />
                    {' '}{g.progressPercent}%
                  </td>
                </tr>
              ))}
              {goals.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty-state">No goals yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <h2 className="section-title" style={{ marginTop: 24 }}>My Reviews</h2>
      {reviews.length === 0 ? <p className="empty-state">No reviews yet.</p> : reviews.map((r) => (
        <div key={r.id} className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <div>
              <h3>Review #{r.id}</h3>
            </div>
            <span className={`status-badge ${reviewStatusClass(r.status)}`}>{r.status}</span>
          </div>

          {r.status === 'Draft' && (
            <div className="form-grid cols-1">
              <textarea placeholder="Self-assessment" rows={3}
                onChange={(e) => setSelfText({ ...selfText, [r.id]: e.target.value })} />
              <button type="button" className="primary-btn" onClick={() => handleSubmitSelf(r.id)} style={{ alignSelf: 'flex-start' }}>Submit Self-Assessment</button>
            </div>
          )}

          {r.status === 'SubmittedByEmployee' && (
            <div>
              <p><em>Self-assessment:</em> {r.selfAssessment}</p>
              {isManagerOrHr && (
                <div className="form-grid cols-1">
                  <textarea placeholder="Manager assessment" rows={3}
                    onChange={(e) => setManagerText({ ...managerText, [r.id]: e.target.value })} />
                  <input type="number" min={1} max={5} placeholder="Rating 1-5" style={{ maxWidth: 140 }}
                    onChange={(e) => setManagerRating({ ...managerRating, [r.id]: e.target.value })} />
                  <button type="button" className="primary-btn" onClick={() => handleSubmitManager(r.id)} style={{ alignSelf: 'flex-start' }}>Submit Manager Assessment</button>
                </div>
              )}
            </div>
          )}

          {r.status === 'SubmittedByManager' && (
            <div>
              <p><em>Self-assessment:</em> {r.selfAssessment}</p>
              <p><em>Manager assessment:</em> {r.managerAssessment} (Rating: {r.overallRating})</p>
              {(user?.role === 'HRAdmin' || user?.role === 'SuperAdmin') && <button type="button" className="primary-btn" onClick={() => handleFinalize(r.id)}>Finalize</button>}
            </div>
          )}

          {r.status === 'Finalized' && (
            <div>
              <p><em>Self-assessment:</em> {r.selfAssessment}</p>
              <p><em>Manager assessment:</em> {r.managerAssessment} (Final Rating: {r.overallRating})</p>
            </div>
          )}
        </div>
      ))}

      <Drawer
        open={drawerOpen}
        title="Add Goal"
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="submit" form="create-goal-form" className="primary-btn">Add Goal</button>
          </>
        }
      >
        <form id="create-goal-form" className="form-grid cols-1" onSubmit={handleCreateGoal}>
          <div className="form-group">
            <label>Title</label>
            <input value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Target Date</label>
            <input type="date" value={goalTargetDate} onChange={(e) => setGoalTargetDate(e.target.value)} required />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
