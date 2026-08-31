import { useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { useAuth } from '../auth/AuthContext';
import { policyChatbotApi, type AskPolicyResponse } from './policyChatbot.api';

interface ChatTurn {
  question: string;
  response: AskPolicyResponse | null;
  loading: boolean;
}

export function PolicyChatbotPage() {
  const { user } = useAuth();
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  // Simple ingest form, HRAdmin-only — matches the backend's
  // [Authorize(Roles = "HRAdmin")] on POST /api/policy-chatbot/ingest.
  const [showIngest, setShowIngest] = useState(false);
  const [ingestFileName, setIngestFileName] = useState('');
  const [ingestText, setIngestText] = useState('');
  const [ingestStatus, setIngestStatus] = useState<string | null>(null);

  async function handleAsk(e: FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    setQuestion('');

    const turnIndex = turns.length;
    setTurns((prev) => [...prev, { question: q, response: null, loading: true }]);

    try {
      const response = await policyChatbotApi.ask(q);
      setTurns((prev) => prev.map((t, i) => (i === turnIndex ? { ...t, response, loading: false } : t)));
    } catch {
      setTurns((prev) =>
        prev.map((t, i) =>
          i === turnIndex
            ? { ...t, response: { answer: 'Something went wrong asking that — try again.', sources: [] }, loading: false }
            : t,
        ),
      );
    }
  }

  async function handleIngest(e: FormEvent) {
    e.preventDefault();
    setIngestStatus('Uploading and embedding…');
    try {
      await policyChatbotApi.ingest(ingestFileName, ingestText);
      setIngestStatus('Policy document ingested — you can ask about it now.');
      setIngestFileName('');
      setIngestText('');
    } catch {
      setIngestStatus('Ingestion failed.');
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Ask HR</h1>
          <p>Ask a question about company policy — answers are grounded only in documents HR has uploaded.</p>
        </div>
        {(user?.role === 'HRAdmin' || user?.role === 'SuperAdmin') && (
          <div className="page-actions">
            <button type="button" className="secondary-btn" onClick={() => setShowIngest(true)}>
              + Upload Policy Document
            </button>
          </div>
        )}
      </div>

      <div className="card" style={{ minHeight: 240, marginBottom: 16 }}>
        {turns.length === 0 && <p className="empty-state">No questions yet — try "How many casual leaves do I have?"</p>}
        {turns.map((turn, i) => (
          <div key={i} style={{ marginBottom: '1rem' }}>
            <p><strong>You:</strong> {turn.question}</p>
            {turn.loading ? (
              <p><em>Thinking…</em></p>
            ) : (
              <>
                <p><strong>HR Assistant:</strong> {turn.response?.answer}</p>
                {turn.response && turn.response.sources.length > 0 && (
                  <details>
                    <summary style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{turn.response.sources.length} source excerpt(s)</summary>
                    {turn.response.sources.map((s, j) => (
                      <p key={j} style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>[{j + 1}] {s.content}</p>
                    ))}
                  </details>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleAsk} className="filter-panel">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question…"
          style={{ flex: 1, minWidth: 200 }}
        />
        <button type="submit" className="primary-btn">Ask</button>
      </form>

      <Drawer
        open={showIngest}
        title="Upload a Policy Document"
        subtitle="Paste in policy text to make it available to the chatbot."
        onClose={() => setShowIngest(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setShowIngest(false)}>
              Close
            </button>
            <button type="submit" form="ingest-form" className="primary-btn">
              Ingest
            </button>
          </>
        }
      >
        <form id="ingest-form" className="form-grid cols-1" onSubmit={handleIngest}>
          <div className="form-group">
            <label>Document Name</label>
            <input type="text" value={ingestFileName} onChange={(e) => setIngestFileName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Policy Text</label>
            {/* Plain-text paste for MVP, matching the backend's
                IngestPolicyDocumentDto(FileName, Text) shape — real
                PDF upload + text extraction is a follow-up, same
                scoping note as RagLearningApi's original ingest
                endpoint. */}
            <textarea value={ingestText} onChange={(e) => setIngestText(e.target.value)} rows={8} required />
          </div>
          {ingestStatus && <p className="message info">{ingestStatus}</p>}
        </form>
      </Drawer>
    </div>
  );
}
