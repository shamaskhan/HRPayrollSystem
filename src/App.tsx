import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/auth/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Layout } from './components/Layout';
import { LoginPage } from './features/auth/LoginPage';
import { EmployeesListPage } from './features/employees/EmployeesListPage';
import { AttendancePage } from './features/attendance/AttendancePage';
import { LeaveRequestPage } from './features/leave/LeaveRequestPage';
import { LeaveApprovalsPage } from './features/leave/LeaveApprovalsPage';
import { PayrollRunPage } from './features/payroll/PayrollRunPage';
import { MyPayslipsPage } from './features/payslips/MyPayslipsPage';
import { PolicyChatbotPage } from './features/policy-chatbot/PolicyChatbotPage';
import { RecruitmentPage } from './features/recruitment/RecruitmentPage';
import { PerformancePage } from './features/performance/PerformancePage';
import { TrainingPage } from './features/training/TrainingPage';
import { ExpensesPage } from './features/expenses/ExpensesPage';
import { HelpdeskPage } from './features/helpdesk/HelpdeskPage';
import { TeamPage } from './features/manager-self-service/TeamPage';
import { ReportsPage } from './features/reports/ReportsPage';
import { AttritionRiskPage } from './features/reports/AttritionRiskPage';
import { CompliancePage } from './features/reports/CompliancePage';
import { AssetsPage } from './features/assets/AssetsPage';
import { ExitManagementPage } from './features/exit/ExitManagementPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/employees" element={<EmployeesListPage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/leave" element={<LeaveRequestPage />} />
              <Route path="/leave/approvals" element={<LeaveApprovalsPage />} />
              <Route path="/payroll" element={<PayrollRunPage />} />
              <Route path="/payslips" element={<MyPayslipsPage />} />
              <Route path="/policy-chatbot" element={<PolicyChatbotPage />} />

              <Route path="/recruitment" element={<RecruitmentPage />} />
              <Route path="/performance" element={<PerformancePage />} />
              <Route path="/training" element={<TrainingPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/helpdesk" element={<HelpdeskPage />} />
              <Route path="/my-team" element={<TeamPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/attrition-risk" element={<AttritionRiskPage />} />
              <Route path="/compliance" element={<CompliancePage />} />
              <Route path="/assets" element={<AssetsPage />} />
              <Route path="/exit-management" element={<ExitManagementPage />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/employees" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
