import { useState, type FormEvent } from 'react';
import { complianceApi, type ComplianceCheckResponseDto } from './compliance.api';

export function CompliancePage() {
  const [country, setCountry] = useState('Pakistan');
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState<ComplianceCheckResponseDto | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCheck(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      setResult(await complianceApi.check(country, topic));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Compliance Check</h1>
          <p>
            A manual, on-demand check — not a background monitor. Ask about a specific rate or rule, and
            this searches the web and compares it against your current configuration, always citing the
            sources it based its assessment on. If it can't confirm something clearly, it will say so
            rather than guess.
          </p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleCheck} className="inline-fields">
          <div className="form-group">
            <label>Country</label>
            <select value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="Pakistan">Pakistan</option>
              <option value="UAE">UAE</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: 260 }}>
            <label>Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. income tax slabs for salaried individuals"
              required
            />
          </div>
          <button type="submit" className="primary-btn" disabled={loading} style={{ alignSelf: 'flex-end' }}>
            {loading ? 'Checking…' : 'Check'}
          </button>
        </form>

        {result && (
          <div style={{ marginTop: '1.5rem' }}>
            <h2 className="section-title">Assessment</h2>
            <p>{result.assessment}</p>

            {result.sources.length > 0 && (
              <>
                <h3 style={{ color: 'var(--ink)' }}>Sources</h3>
                <ul>
                  {result.sources.map((s, i) => (
                    <li key={i}>
                      <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
                      <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{s.snippet}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <details>
              <summary style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Current configuration checked against</summary>
              <pre style={{ fontSize: '0.75rem', background: '#f5f5f5', padding: 8, overflowX: 'auto' }}>
                {result.currentConfigurationSummary}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
