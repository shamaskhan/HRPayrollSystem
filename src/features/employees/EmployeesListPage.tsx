import { useEffect, useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { employeesApi, type CreateEmployeeDto, type EmployeeDto } from './employees.api';

const emptyForm: CreateEmployeeDto = {
  employeeCode: '',
  firstName: '',
  lastName: '',
  email: '',
  joinDate: '',
};

function statusBadgeClass(status: EmployeeDto['employmentStatus']): string {
  switch (status) {
    case 'Active':
      return 'positive';
    case 'OnLeave':
      return 'warning';
    case 'Suspended':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function EmployeesListPage() {
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<CreateEmployeeDto>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Runs once on mount — the React equivalent of Angular's ngOnInit,
  // covered in the interview-prep guide. Empty dependency array = "run
  // once." No AbortController needed for this simple GET, but that's
  // the pattern to reach for once a component can unmount mid-request.
  function refresh() {
    setLoading(true);
    employeesApi
      .list()
      .then(setEmployees)
      .catch(() => setError('Failed to load employees.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    refresh();
  }, []);

  function openCreate() {
    setForm(emptyForm);
    setFormError(null);
    setDrawerOpen(true);
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      await employeesApi.create(form);
      setDrawerOpen(false);
      refresh();
    } catch (err: any) {
      setFormError(err.response?.data?.message ?? 'Failed to create employee.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Employees</h1>
          <p>Company directory — employment status, department, and designation at a glance.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={openCreate}>
            + New Employee
          </button>
        </div>
      </div>

      <div className="card">
        {error && <p className="message error">{error}</p>}
        {loading ? (
          <p className="loading-state">Loading…</p>
        ) : (
          <div className="table-scroll">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Join Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.id}>
                    <td>{e.employeeCode}</td>
                    <td>{e.firstName} {e.lastName}</td>
                    <td>{e.email ?? '—'}</td>
                    <td>{e.joinDate}</td>
                    <td>
                      <span className={`status-badge ${statusBadgeClass(e.employmentStatus)}`}>
                        {e.employmentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
                {employees.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-state">No employees found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Drawer
        open={drawerOpen}
        title="New Employee"
        subtitle="Add a new employee to the directory."
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="create-employee-form" className="primary-btn" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save'}
            </button>
          </>
        }
      >
        <form id="create-employee-form" className="form-grid" onSubmit={handleCreate}>
          {formError && <div className="message error form-group full-width">{formError}</div>}
          <div className="form-group">
            <label>Employee Code</label>
            <input
              value={form.employeeCode}
              onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>First Name</label>
            <input
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Join Date</label>
            <input
              type="date"
              value={form.joinDate}
              onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
              required
            />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
