import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { CompanySwitcher } from '../features/companies/CompanySwitcher';

interface NavLeaf {
  label: string;
  path: string;
}

interface NavGroup {
  label: string;
  children: NavLeaf[];
}

type NavEntry = NavLeaf | NavGroup;

function isGroup(entry: NavEntry): entry is NavGroup {
  return 'children' in entry;
}

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isSuperAdmin = user?.role === 'SuperAdmin';
  const isHrOrPayroll = user?.role === 'HRAdmin' || user?.role === 'PayrollAdmin' || isSuperAdmin;
  const canApproveLeave = user?.role === 'HRAdmin' || user?.role === 'Manager' || isSuperAdmin;
  const isManager = user?.role === 'Manager';
  const isHr = user?.role === 'HRAdmin' || isSuperAdmin;

  const leaveChildren: NavLeaf[] = [
    { label: 'Request Leave', path: '/leave' },
    ...(canApproveLeave ? [{ label: 'Approvals', path: '/leave/approvals' }] : []),
  ];

  const payChildren: NavLeaf[] = [
    ...(isHrOrPayroll ? [{ label: 'Payroll Runs', path: '/payroll' }] : []),
    { label: 'My Payslips', path: '/payslips' },
  ];

  const talentChildren: NavLeaf[] = [
    ...(isHr ? [{ label: 'Recruitment', path: '/recruitment' }] : []),
    { label: 'Performance', path: '/performance' },
    { label: 'Training', path: '/training' },
  ];

  const workplaceChildren: NavLeaf[] = [
    { label: 'Expenses', path: '/expenses' },
    { label: 'Helpdesk', path: '/helpdesk' },
    { label: 'Ask HR', path: '/policy-chatbot' },
  ];

  const insightsChildren: NavLeaf[] = [
    ...(isHrOrPayroll ? [{ label: 'Reports', path: '/reports' }] : []),
    ...(canApproveLeave ? [{ label: 'Attrition Risk', path: '/attrition-risk' }] : []),
    ...(isHrOrPayroll ? [{ label: 'Compliance Check', path: '/compliance' }] : []),
  ];

  const adminChildren: NavLeaf[] = [
    ...(isHr ? [{ label: 'Assets', path: '/assets' }] : []),
    ...(isHr ? [{ label: 'Exit Management', path: '/exit-management' }] : []),
  ];

  const entries: NavEntry[] = [
    { label: 'Employees', path: '/employees' },
    { label: 'Attendance', path: '/attendance' },
    ...(leaveChildren.length ? [{ label: 'Leave', children: leaveChildren }] : []),
    ...(payChildren.length ? [{ label: 'Payroll', children: payChildren }] : []),
    ...(talentChildren.length ? [{ label: 'Talent', children: talentChildren }] : []),
    { label: 'Workplace', children: workplaceChildren },
    ...(isManager ? [{ label: 'My Team', path: '/my-team' }] : []),
    ...(insightsChildren.length ? [{ label: 'Insights', children: insightsChildren }] : []),
    ...(adminChildren.length ? [{ label: 'Admin', children: adminChildren }] : []),
  ];

  const userInitial = user?.role ? user.role.charAt(0) : '?';

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-lockup">
            <span className="brand-mark">HR</span>
            <div className="brand-copy">
              <strong>HR &amp; Payroll</strong>
              <span>Workforce · Payroll · Talent</span>
            </div>
          </div>

          <nav className="header-menu">
            <ul className="menu-list">
              {entries.map((entry) =>
                isGroup(entry) ? (
                  <li key={entry.label} className="menu-item dropdown">
                    <button
                      type="button"
                      className={`menu-link${
                        entry.children.some((child) => child.path === location.pathname) ? ' active' : ''
                      }`}
                    >
                      <span>{entry.label}</span>
                      <span className="menu-caret">▾</span>
                    </button>
                    <ul className="dropdown-menu">
                      {entry.children.map((child) => (
                        <li key={child.path}>
                          <NavLink
                            to={child.path}
                            end
                            className={({ isActive }) => `submenu-link${isActive ? ' active' : ''}`}
                          >
                            {child.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={entry.path} className="menu-item">
                    <NavLink
                      to={entry.path}
                      end
                      className={({ isActive }) => `menu-link${isActive ? ' active' : ''}`}
                    >
                      {entry.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="header-right">
            {isSuperAdmin && <CompanySwitcher />}
            <div className="profile-menu">
              <button type="button" className="profile-btn">
                <span className="avatar">{userInitial}</span>
                <span>{user?.role}</span>
              </button>
              <div className="profile-dropdown">
                <button type="button" className="logout-btn" onClick={logout}>
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>© 2026 HR &amp; Payroll Suite. Internal use only.</p>
      </footer>
    </div>
  );
}
