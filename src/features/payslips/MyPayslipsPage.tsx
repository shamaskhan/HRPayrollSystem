import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { payslipsApi, type EssPayslipSummaryDto } from './payslips.api';

export function MyPayslipsPage() {
  const { user } = useAuth();
  const [payslips, setPayslips] = useState<EssPayslipSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    payslipsApi.myPayslips(user.employeeId).then((data) => {
      setPayslips(data);
      setLoading(false);
    });
  }, [user]);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>My Payslips</h1>
          <p>Download your generated payslips by pay period.</p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p className="loading-state">Loading…</p>
        ) : (
          <div className="table-scroll">
            <table className="erp-table">
              <thead><tr><th>Pay Period</th><th>Net Pay</th><th></th></tr></thead>
              <tbody>
                {payslips.map((p) => (
                  <tr key={p.payrollRunLineId}>
                    <td>{p.payPeriodStart} → {p.payPeriodEnd}</td>
                    <td>{p.netPay.toFixed(2)}</td>
                    <td>
                      {p.fileUrl ? (
                        // fileUrl is whatever IFileStorageService returned —
                        // a relative /uploads/... path in dev (LocalFileStorageService),
                        // or a full Blob Storage URL in production. Either
                        // way the frontend just needs to link to it as-is.
                        <a href={p.fileUrl} target="_blank" rel="noreferrer">Download PDF</a>
                      ) : (
                        <span className="status-badge neutral">Not generated</span>
                      )}
                    </td>
                  </tr>
                ))}
                {payslips.length === 0 && (
                  <tr>
                    <td colSpan={3} className="empty-state">No payslips yet.</td>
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
