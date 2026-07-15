import { useRef, useState, useEffect } from 'react';
import { api } from '../api';

const STARTERS = [
  'How can I improve my resume summary?',
  'How do I prepare for a technical interview?',
  'What should I highlight as a fresher?',
  'How do I negotiate salary as a new grad?'
];

export default function Coach() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm your career coach. Ask me anything about your resume, interview prep, or job search strategy. I'll give you direct, practical advice." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function handleSend(text) {
    const msg = text || input.trim();
    if (!msg || loading) return;
    const next = [...messages, { role: 'user', content: msg }];
    setMessages(next); setInput(''); setError(''); setLoading(true);
    try {
      const data = await api.chat(next);
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="container" style={{ padding: '36px 24px 80px', maxWidth: 780 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Career Coach</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 14 }}>Direct, practical advice — no fluff.</p>
      </div>

      {/* Quick starters */}
      {messages.length === 1 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
          {STARTERS.map(s => (
            <button key={s} className="btn btn-ghost btn-sm" onClick={() => handleSend(s)}
              style={{ fontSize: 13 }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Chat */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', height: 500, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {messages.map((m, i) => (
            <div key={i} style={{
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '82%',
              background: m.role === 'user' ? 'var(--accent)' : 'var(--bg-hover)',
              color: m.role === 'user' ? '#fff' : 'var(--text)',
              padding: '10px 14px',
              borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
              fontSize: 14,
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap'
            }}>
              {m.content}
            </div>
          ))}
          {loading && (
            <div style={{ alignSelf: 'flex-start', display: 'flex', gap: 6, padding: '10px 14px', background: 'var(--bg-hover)', borderRadius: '12px 12px 12px 2px' }}>
              {[0,1,2].map(i => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: '50%', background: 'var(--text-3)',
                  animation: `bounce 1.2s ease ${i * 0.2}s infinite`
                }} />
              ))}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && <div className="error-banner" style={{ margin: '0 20px 12px', borderRadius: 6 }}>{error}</div>}

        <div style={{ borderTop: '1px solid var(--border)', display: 'flex', gap: 0 }}>
          <input className="input" style={{ border: 'none', borderRadius: 0, flex: 1, fontSize: 14, padding: '14px 16px' }}
            placeholder="Ask anything about your career…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          />
          <button className="btn btn-primary" style={{ borderRadius: 0, padding: '0 20px', flexShrink: 0 }}
            onClick={() => handleSend()} disabled={loading || !input.trim()}>
            Send
          </button>
        </div>
      </div>

      <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }`}</style>
    </div>
  );
}
