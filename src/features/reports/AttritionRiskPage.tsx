import { Fragment, useEffect, useState } from 'react';
import { attritionRiskApi, type AttritionRiskDto } from './attritionRisk.api';

const levelClass: Record<string, string> = { High: 'danger', Medium: 'warning', Low: 'positive' };

export function AttritionRiskPage() {
  const [scores, setScores] = useState<AttritionRiskDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    attritionRiskApi.getAll().then((data) => {
      setScores(data);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Attrition Risk</h1>
          <p>
            A heuristic score based on tenure, performance trend, compensation history, attendance
            patterns, and goal completion — not a trained prediction model. Every point is explained;
            expand a row to see exactly why an employee scored the way they did.
          </p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p className="loading-state">Calculating risk scores…</p>
        ) : (
          <div className="table-scroll">
            <table className="erp-table">
              <thead><tr><th>Employee</th><th>Risk Level</th><th>Score</th><th></th></tr></thead>
              <tbody>
                {scores.map((s) => (
                  <Fragment key={s.employeeId}>
                    <tr>
                      <td>{s.employeeName}</td>
                      <td><span className={`status-badge ${levelClass[s.riskLevel] ?? 'neutral'}`}>{s.riskLevel}</span></td>
                      <td>{s.riskScore}</td>
                      <td>
                        {s.factors.length > 0 && (
                          <button type="button" className="table-btn edit" onClick={() => setExpandedId(expandedId === s.employeeId ? null : s.employeeId)}>
                            {expandedId === s.employeeId ? 'Hide' : 'Why?'}
                          </button>
                        )}
                      </td>
                    </tr>
                    {expandedId === s.employeeId && (
                      <tr>
                        <td colSpan={4} style={{ background: 'var(--blue-50)' }}>
                          <ul style={{ margin: 0, paddingLeft: 20 }}>
                            {s.factors.map((f, i) => (
                              <li key={i}>
                                <strong>+{f.points} — {f.factorName}:</strong> {f.explanation}
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
                {scores.length === 0 && (
                  <tr><td colSpan={4} className="empty-state">No risk scores available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
