import { useState, type FormEvent } from 'react';
import { payrollApi, type PayrollRunDto } from './payroll.api';
import { payslipsApi } from '../payslips/payslips.api';

export function PayrollRunPage() {
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [run, setRun] = useState<PayrollRunDto | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatingLineId, setGeneratingLineId] = useState<number | null>(null);

  async function handleProcess(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setProcessing(true);
    try {
      // This calls PayrollRunService.ProcessRunAsync on the backend —
      // the one that pulls attendance + leave + salary structure per
      // employee and writes every line in a single transaction. Expect
      // this to take longer than a typical API call once there are many
      // employees; a real production UI would poll a status endpoint
      // instead of waiting on one long synchronous request.
      const result = await payrollApi.process(periodStart, periodEnd);
      setRun(result);
    } catch {
      setError('Payroll run failed — check the backend logs for the specific employee/calculation that failed.');
    } finally {
      setProcessing(false);
    }
  }

  async function handleGeneratePayslip(lineId: number) {
    if (!run) return;
    setGeneratingLineId(lineId);
    try {
      await payslipsApi.generate(lineId, run.payPeriodStart, run.payPeriodEnd);
      alert('Payslip generated.');
    } catch {
      alert('Payslip generation failed.');
    } finally {
      setGeneratingLineId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Payroll Runs</h1>
          <p>Process payroll for a pay period and review the resulting lines and anomalies.</p>
        </div>
      </div>

      <div className="filter-panel">
        <form onSubmit={handleProcess} className="inline-fields">
          <div className="form-group">
            <label>Pay Period Start</label>
            <input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Pay Period End</label>
            <input type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} required />
          </div>
          <button type="submit" className="primary-btn" disabled={processing}>
            {processing ? 'Processing…' : 'Run Payroll'}
          </button>
        </form>
      </div>

      {error && <p className="message error">{error}</p>}

      {run && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <h2>Run #{run.id} — {run.status}</h2>
              </div>
            </div>

            {run.anomalies.length > 0 && (
              <div className="warning-banner" style={{ marginBottom: 16 }}>
                <strong>⚠ {run.anomalies.length} anomal{run.anomalies.length === 1 ? 'y' : 'ies'} flagged</strong> — review before distributing payslips
                <div className="table-scroll" style={{ marginTop: 12 }}>
                  <table className="erp-table">
                    <thead><tr><th>Employee</th><th>Type</th><th>Description</th><th>Value</th><th>Expected</th></tr></thead>
                    <tbody>
                      {run.anomalies.map((a, i) => (
                        <tr key={i}>
                          <td>#{a.employeeId}</td>
                          <td>{a.anomalyType}</td>
                          <td>{a.description}</td>
                          <td>{a.currentValue.toFixed(2)}</td>
                          <td>{a.expectedValue?.toFixed(2) ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="table-scroll">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Employee</th><th>Gross</th><th>Deductions</th><th>Tax</th><th>Net</th>
                    <th>Days Worked</th><th>Paid Leave</th><th>Unpaid Leave</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {run.lines.map((line) => (
                    <tr key={line.id}>
                      <td>#{line.employeeId}</td>
                      <td>{line.grossPay.toFixed(2)}</td>
                      <td>{line.totalDeductions.toFixed(2)}</td>
                      <td>{line.taxAmount.toFixed(2)}</td>
                      <td><strong>{line.netPay.toFixed(2)}</strong></td>
                      <td>{line.daysWorked}</td>
                      <td>{line.daysOnLeavePaid}</td>
                      <td>{line.daysOnLeaveUnpaid}</td>
                      <td>
                        <button
                          type="button"
                          className="table-btn edit"
                          onClick={() => handleGeneratePayslip(line.id)}
                          disabled={generatingLineId === line.id}
                        >
                          {generatingLineId === line.id ? 'Generating…' : 'Generate Payslip'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
