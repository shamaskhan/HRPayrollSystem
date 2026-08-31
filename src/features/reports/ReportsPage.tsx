import { useEffect, useState } from 'react';
import {
  reportsApi,
  type HeadcountByDepartmentDto,
  type TurnoverReportDto,
  type PayrollCostTrendPointDto,
  type LeaveUtilizationDto,
  type NlQueryResponseDto,
} from './reports.api';

function firstOfYear(): string {
  return `${new Date().getFullYear()}-01-01`;
}
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ReportsPage() {
  const [headcount, setHeadcount] = useState<HeadcountByDepartmentDto[]>([]);
  const [turnover, setTurnover] = useState<TurnoverReportDto | null>(null);
  const [costTrend, setCostTrend] = useState<PayrollCostTrendPointDto[]>([]);
  const [leaveUtil, setLeaveUtil] = useState<LeaveUtilizationDto[]>([]);
  const [turnoverStart, setTurnoverStart] = useState(firstOfYear());
  const [turnoverEnd, setTurnoverEnd] = useState(today());

  const [nlQuestion, setNlQuestion] = useState('');
  const [nlAnswer, setNlAnswer] = useState<NlQueryResponseDto | null>(null);
  const [nlLoading, setNlLoading] = useState(false);

  useEffect(() => {
    reportsApi.headcountByDepartment().then(setHeadcount);
    reportsApi.payrollCostTrend().then(setCostTrend);
    reportsApi.leaveUtilization(new Date().getFullYear()).then(setLeaveUtil);
    loadTurnover();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadTurnover() {
    setTurnover(await reportsApi.turnover(turnoverStart, turnoverEnd));
  }

  async function handleAsk() {
    if (!nlQuestion.trim()) return;
    setNlLoading(true);
    setNlAnswer(null);
    try {
      setNlAnswer(await reportsApi.ask(nlQuestion));
    } finally {
      setNlLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Reports</h1>
          <p>Workforce and payroll analytics across the company.</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2>Ask About Your Data</h2>
            <p>
              Try: "What's our headcount by department?", "What's our turnover this year?",
              "How has payroll cost trended?", "How much annual leave are people actually using?"
            </p>
          </div>
        </div>
        <div className="inline-fields">
          <input
            style={{ flex: 1, minWidth: 220 }}
            value={nlQuestion}
            onChange={(e) => setNlQuestion(e.target.value)}
            placeholder="Ask a question about your HR data…"
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          />
          <button type="button" className="primary-btn" onClick={handleAsk} disabled={nlLoading}>{nlLoading ? 'Thinking…' : 'Ask'}</button>
        </div>
        {nlAnswer && (
          <div style={{ marginTop: '0.75rem' }}>
            <p>{nlAnswer.answer}</p>
            {nlAnswer.reportUsed && (
              <details>
                <summary style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  Answered from: {nlAnswer.reportUsed} report
                </summary>
                <pre style={{ fontSize: '0.75rem', background: '#f5f5f5', padding: 8, overflowX: 'auto' }}>
                  {nlAnswer.rawDataJson}
                </pre>
              </details>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header"><div><h2>Headcount by Department</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Department</th><th>Count</th></tr></thead>
            <tbody>
              {headcount.map((h) => (
                <tr key={h.departmentId ?? 'unassigned'}><td>{h.departmentName}</td><td>{h.count}</td></tr>
              ))}
              {headcount.length === 0 && (
                <tr><td colSpan={2} className="empty-state">No data available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div><h2>Turnover</h2></div>
        </div>
        <div className="filter-panel" style={{ marginBottom: 16, boxShadow: 'none', padding: 0, border: 'none' }}>
          <input type="date" value={turnoverStart} onChange={(e) => setTurnoverStart(e.target.value)} />
          <input type="date" value={turnoverEnd} onChange={(e) => setTurnoverEnd(e.target.value)} />
          <button type="button" className="secondary-btn" onClick={loadTurnover}>Update</button>
        </div>
        {turnover && (
          <div className="table-scroll">
            <table className="erp-table">
              <thead><tr><th>Hires</th><th>Exits</th><th>Headcount Start</th><th>Headcount End</th><th>Turnover Rate</th></tr></thead>
              <tbody>
                <tr>
                  <td>{turnover.hires}</td>
                  <td>{turnover.exits}</td>
                  <td>{turnover.headcountAtStart}</td>
                  <td>{turnover.headcountAtEnd}</td>
                  <td>{turnover.turnoverRatePercent}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header"><div><h2>Payroll Cost Trend (last 12 runs)</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Period</th><th>Gross</th><th>Net</th><th>Employees</th></tr></thead>
            <tbody>
              {costTrend.map((p, i) => (
                <tr key={i}>
                  <td>{p.payPeriodStart} → {p.payPeriodEnd}</td>
                  <td>{p.totalGross.toFixed(2)}</td>
                  <td>{p.totalNet.toFixed(2)}</td>
                  <td>{p.employeeCount}</td>
                </tr>
              ))}
              {costTrend.length === 0 && (
                <tr><td colSpan={4} className="empty-state">No payroll runs yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h2>Leave Utilization ({new Date().getFullYear()})</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Leave Type</th><th>Avg Entitled</th><th>Avg Used</th><th>Utilization</th></tr></thead>
            <tbody>
              {leaveUtil.map((u) => (
                <tr key={u.leaveTypeId}>
                  <td>{u.leaveTypeName}</td>
                  <td>{u.avgEntitledDays}</td>
                  <td>{u.avgUsedDays}</td>
                  <td>{u.utilizationPercent}%</td>
                </tr>
              ))}
              {leaveUtil.length === 0 && (
                <tr><td colSpan={4} className="empty-state">No data available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
