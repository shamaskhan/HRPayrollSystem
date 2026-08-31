import { useEffect, useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { useAuth } from '../auth/AuthContext';
import { trainingApi, type CourseDto, type CourseEnrollmentDto, type CertificationDto, type EnrollmentStatus } from './training.api';

function enrollmentStatusClass(status: EnrollmentStatus): string {
  switch (status) {
    case 'Completed':
      return 'positive';
    case 'InProgress':
      return 'info';
    case 'Overdue':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function TrainingPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<CourseDto[]>([]);
  const [enrollments, setEnrollments] = useState<CourseEnrollmentDto[]>([]);
  const [certifications, setCertifications] = useState<CertificationDto[]>([]);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [certName, setCertName] = useState('');
  const [certIssuedDate, setCertIssuedDate] = useState('');
  const [certExpiryDate, setCertExpiryDate] = useState('');
  const [courseDrawerOpen, setCourseDrawerOpen] = useState(false);
  const [certDrawerOpen, setCertDrawerOpen] = useState(false);

  const isHr = user?.role === 'HRAdmin' || user?.role === 'SuperAdmin';

  async function refresh() {
    if (!user) return;
    setCourses(await trainingApi.listCourses());
    setEnrollments(await trainingApi.getEnrollments(user.employeeId));
    setCertifications(await trainingApi.getCertifications(user.employeeId));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateCourse(e: FormEvent) {
    e.preventDefault();
    await trainingApi.createCourse(newCourseTitle);
    setNewCourseTitle('');
    setCourseDrawerOpen(false);
    await refresh();
  }

  async function handleAssignToMe(courseId: number) {
    if (!user) return;
    await trainingApi.assign(courseId, user.employeeId);
    await refresh();
  }

  async function handleStatusChange(id: number, status: EnrollmentStatus) {
    await trainingApi.updateEnrollmentStatus(id, status);
    await refresh();
  }

  async function handleAddCertification(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    await trainingApi.addCertification(user.employeeId, certName, certIssuedDate, certExpiryDate || undefined);
    setCertName('');
    setCertIssuedDate('');
    setCertExpiryDate('');
    setCertDrawerOpen(false);
    await refresh();
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Training &amp; Development</h1>
          <p>Enroll in courses and keep your certifications up to date.</p>
        </div>
        <div className="page-actions">
          {isHr && (
            <button type="button" className="secondary-btn" onClick={() => setCourseDrawerOpen(true)}>+ New Course</button>
          )}
          <button type="button" className="primary-btn" onClick={() => setCertDrawerOpen(true)}>+ Add Certification</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>Available Courses</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Title</th><th></th></tr></thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td>{c.title}</td>
                  <td><button type="button" className="table-btn edit" onClick={() => handleAssignToMe(c.id)}>Enroll Me</button></td>
                </tr>
              ))}
              {courses.length === 0 && (
                <tr><td colSpan={2} className="empty-state">No courses available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>My Enrollments</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Course</th><th>Assigned</th><th>Due</th><th>Status</th></tr></thead>
            <tbody>
              {enrollments.map((e) => (
                <tr key={e.id}>
                  <td>{e.courseTitle}</td>
                  <td>{e.assignedDate}</td>
                  <td>{e.dueDate ?? '—'}</td>
                  <td>
                    <select value={e.status} onChange={(ev) => handleStatusChange(e.id, ev.target.value as EnrollmentStatus)}>
                      {(['Assigned', 'InProgress', 'Completed', 'Overdue'] as EnrollmentStatus[]).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {' '}<span className={`status-badge ${enrollmentStatusClass(e.status)}`}>{e.status}</span>
                  </td>
                </tr>
              ))}
              {enrollments.length === 0 && (
                <tr><td colSpan={4} className="empty-state">No enrollments yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>My Certifications</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Name</th><th>Issuing Body</th><th>Issued</th><th>Expires</th></tr></thead>
            <tbody>
              {certifications.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.issuingBody ?? '—'}</td>
                  <td>{c.issuedDate}</td>
                  <td>{c.expiryDate ?? '—'}</td>
                </tr>
              ))}
              {certifications.length === 0 && (
                <tr><td colSpan={4} className="empty-state">No certifications on file.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={courseDrawerOpen}
        title="New Course"
        onClose={() => setCourseDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setCourseDrawerOpen(false)}>Cancel</button>
            <button type="submit" form="create-course-form" className="primary-btn">Create</button>
          </>
        }
      >
        <form id="create-course-form" className="form-grid cols-1" onSubmit={handleCreateCourse}>
          <div className="form-group">
            <label>Course Title</label>
            <input value={newCourseTitle} onChange={(e) => setNewCourseTitle(e.target.value)} required />
          </div>
        </form>
      </Drawer>

      <Drawer
        open={certDrawerOpen}
        title="Add Certification"
        onClose={() => setCertDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setCertDrawerOpen(false)}>Cancel</button>
            <button type="submit" form="add-cert-form" className="primary-btn">Add</button>
          </>
        }
      >
        <form id="add-cert-form" className="form-grid cols-1" onSubmit={handleAddCertification}>
          <div className="form-group">
            <label>Certification Name</label>
            <input value={certName} onChange={(e) => setCertName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Issued</label>
            <input type="date" value={certIssuedDate} onChange={(e) => setCertIssuedDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Expires</label>
            <input type="date" value={certExpiryDate} onChange={(e) => setCertExpiryDate(e.target.value)} />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
