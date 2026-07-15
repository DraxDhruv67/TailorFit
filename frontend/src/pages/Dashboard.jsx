import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [resume, setResume] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [tailoring, setTailoring] = useState(null);
  const [coverLetter, setCoverLetter] = useState(null);
  const [activeTab, setActiveTab] = useState('resume');
  const [uploading, setUploading] = useState(false);
  const [tailoringLoading, setTailoringLoading] = useState(false);
  const [letterLoading, setLetterLoading] = useState(false);
  const [error, setError] = useState('');
  const [inputMode, setInputMode] = useState('upload');
  const [jobContext, setJobContext] = useState(null);
  const [resumeView, setResumeView] = useState('tailored');
  const [savedResumes, setSavedResumes] = useState([]);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('tailorfit_job');
    if (stored) {
      try {
        const job = JSON.parse(stored);
        setJobDescription(job.description || '');
        setJobUrl(job.url || '');
        setJobContext(job);
        sessionStorage.removeItem('tailorfit_job');
      } catch {}
    }
  }, []);

  async function loadSavedResumes() {
    try {
      const data = await api.listResumes();
      setSavedResumes(data.resumes);
      setShowSaved(true);
    } catch (err) { setError(err.message); }
  }

  async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError(''); setUploading(true);
    try {
      const data = await api.uploadResume(file);
      setResume(data.resume);
    } catch (err) { setError(err.message); }
    finally { setUploading(false); }
  }

  async function handlePasteSave() {
    if (pastedText.trim().length < 30) { setError('Add at least a few lines of your resume.'); return; }
    setError('');
    try {
      const data = await api.saveResumeText(pastedText, 'pasted-resume.txt');
      setResume(data.resume);
    } catch (err) { setError(err.message); }
  }

  async function handleTailor() {
    if (!resume || !jobDescription.trim()) { setError('Add a resume and a job description first.'); return; }
    setError(''); setTailoringLoading(true); setTailoring(null); setCoverLetter(null);
    try {
      const data = await api.tailorResume(resume.id, jobDescription);
      setTailoring(data.tailoring);
      refreshUser({ credits: data.creditsRemaining });
      setActiveTab('resume');
      setResumeView('tailored');
    } catch (err) { setError(err.message); }
    finally { setTailoringLoading(false); }
  }

  async function handleCoverLetter() {
    if (!resume || !jobDescription.trim()) { setError('Add a resume and job description first.'); return; }
    setError(''); setLetterLoading(true);
    try {
      const data = await api.generateCoverLetter(resume.id, jobDescription, 'professional');
      setCoverLetter(data.coverLetter);
      refreshUser({ credits: data.creditsRemaining });
      setActiveTab('cover');
    } catch (err) { setError(err.message); }
    finally { setLetterLoading(false); }
  }

  const applyUrl = jobContext?.url || jobUrl || null;

  return (
    <div className="container" style={{ padding: '36px 24px 80px' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 4 }}>
          Dashboard
        </h1>
        <p style={{ color: 'var(--text-2)', fontSize: 14 }}>
          Upload your resume and tailor it to any job description.
          {user && <span style={{ marginLeft: 10 }} className="badge badge-accent">
            {user.plan === 'unlimited' ? '∞ Unlimited' : `${user.credits} credits left`}
          </span>}
        </p>
      </div>

      {jobContext && (
        <div style={{
          background: 'var(--accent-soft)', border: '1px solid rgba(108,99,255,0.3)',
          borderRadius: 8, padding: '12px 16px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap'
        }}>
          <span>✦</span>
          <span style={{ fontSize: 14, flex: 1 }}>
            Tailoring for <strong>{jobContext.title}</strong> at <strong>{jobContext.company}</strong>
          </span>
          {applyUrl && (
            <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              Apply now ↗
            </a>
          )}
          <button onClick={() => { setJobContext(null); setJobUrl(''); }}
            style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize: 20, cursor: 'pointer' }}>×</button>
        </div>
      )}

      {error && <div className="error-banner" style={{ marginBottom: 20 }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Resume panel */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 2 }}>STEP 1</p>
              <h3 style={{ fontWeight: 700, fontSize: 15 }}>Your Resume</h3>
            </div>
            {resume && <button className="btn btn-ghost btn-sm" onClick={() => setResume(null)}>Change</button>}
          </div>

          {resume ? (
            <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span>📄</span>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{resume.fileName}</span>
                <span className="badge badge-good" style={{ marginLeft: 'auto' }}>Ready</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-3)', lineHeight: 1.5, fontFamily: 'monospace' }}>
                {resume.text.slice(0, 180)}…
              </p>
            </div>
          ) : (
            <div>
              {/* Mode tabs */}
              <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: 8, padding: 3, marginBottom: 16, border: '1px solid var(--border)' }}>
                {[['upload', '📁 Upload'], ['paste', '📋 Paste'], ['saved', '🕐 Saved']].map(([mode, label]) => (
                  <button key={mode} onClick={() => { setInputMode(mode); if (mode === 'saved') loadSavedResumes(); }} style={{
                    flex: 1, padding: '6px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                    background: inputMode === mode ? 'var(--bg-card)' : 'transparent',
                    color: inputMode === mode ? 'var(--text)' : 'var(--text-3)',
                    border: inputMode === mode ? '1px solid var(--border)' : '1px solid transparent',
                    transition: 'all 0.15s'
                  }}>{label}</button>
                ))}
              </div>

              {inputMode === 'upload' && (
                <label style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  border: '2px dashed var(--border)', borderRadius: 8, padding: '28px 20px',
                  cursor: 'pointer', gap: 8
                }}>
                  <span style={{ fontSize: 28 }}>{uploading ? '⏳' : '📤'}</span>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{uploading ? 'Reading…' : 'Click to upload'}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-3)' }}>PDF, DOCX, TXT · Max 8MB</span>
                  <input type="file" accept=".pdf,.docx,.txt" onChange={handleFileUpload} disabled={uploading} style={{ display: 'none' }} />
                </label>
              )}

              {inputMode === 'paste' && (
                <div>
                  <textarea className="textarea" rows={6} placeholder="Paste your resume text here…"
                    value={pastedText} onChange={e => setPastedText(e.target.value)} style={{ fontSize: 13 }} />
                  <button className="btn btn-ghost btn-full" style={{ marginTop: 10 }} onClick={handlePasteSave}>
                    Save resume
                  </button>
                </div>
              )}

              {inputMode === 'saved' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {savedResumes.length === 0 ? (
                    <p style={{ color: 'var(--text-3)', fontSize: 14, textAlign: 'center', padding: '20px 0' }}>
                      No saved resumes yet.
                    </p>
                  ) : (
                    savedResumes.map(r => (
                      <button key={r.id} onClick={() => setResume({ id: r.id, fileName: r.fileName, text: r.preview + '...' })}
                        style={{
                          background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8,
                          padding: '12px 14px', textAlign: 'left', cursor: 'pointer',
                          transition: 'border-color 0.15s'
                        }}
                        onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                        onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span>📄</span>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{r.fileName}</span>
                          <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-3)' }}>
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'monospace', margin: 0 }}>
                          {r.preview.slice(0, 80)}…
                        </p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Job description panel */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 2 }}>STEP 2</p>
            <h3 style={{ fontWeight: 700, fontSize: 15 }}>Job Description</h3>
          </div>
          <textarea className="textarea" rows={6}
            placeholder="Paste the full job description here…"
            value={jobDescription} onChange={e => setJobDescription(e.target.value)}
            style={{ fontSize: 13, marginBottom: 12 }} />

          {/* Optional job URL */}
          <div style={{ marginBottom: 14 }}>
            <label className="label">Job post URL (optional — enables Apply button)</label>
            <input className="input" placeholder="https://linkedin.com/jobs/…"
              value={jobUrl} onChange={e => setJobUrl(e.target.value)} style={{ fontSize: 13 }} />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" style={{ flex: 1 }}
              onClick={handleTailor} disabled={tailoringLoading || !resume || !jobDescription.trim()}>
              {tailoringLoading ? <><div className="spinner" />Tailoring…</> : '✦ Tailor Resume (1cr)'}
            </button>
            <button className="btn btn-ghost"
              onClick={handleCoverLetter} disabled={letterLoading || !resume || !jobDescription.trim()}>
              {letterLoading ? <><div className="spinner spinner-accent" />Writing…</> : '📄 Cover Letter (1cr)'}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {(tailoring || coverLetter) && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '0 20px', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex' }}>
              {tailoring && (
                <button onClick={() => setActiveTab('resume')} style={{
                  padding: '14px 16px', fontSize: 14, fontWeight: 600, background: 'none',
                  color: activeTab === 'resume' ? 'var(--text)' : 'var(--text-3)',
                  borderBottom: activeTab === 'resume' ? '2px solid var(--accent)' : '2px solid transparent',
                  marginBottom: -1
                }}>✦ Tailored Resume</button>
              )}
              {coverLetter && (
                <button onClick={() => setActiveTab('cover')} style={{
                  padding: '14px 16px', fontSize: 14, fontWeight: 600, background: 'none',
                  color: activeTab === 'cover' ? 'var(--text)' : 'var(--text-3)',
                  borderBottom: activeTab === 'cover' ? '2px solid var(--accent)' : '2px solid transparent',
                  marginBottom: -1
                }}>📄 Cover Letter</button>
              )}
            </div>
            {applyUrl && (
              <a href={applyUrl} target="_blank" rel="noopener noreferrer"
                className="btn btn-primary btn-sm" style={{ margin: '8px 0' }}>
                Apply ↗
              </a>
            )}
          </div>

          <div style={{ padding: 24 }}>
            {activeTab === 'resume' && tailoring && (
              <div>
                <AtsScore score={tailoring.atsScore} />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, margin: '20px 0' }}>
                  <div>
                    <p className="label" style={{ marginBottom: 10 }}>✅ Matched keywords</p>
                    <KeywordPills items={tailoring.matchedKeywords} type="good" />
                  </div>
                  <div>
                    <p className="label" style={{ marginBottom: 10 }}>⚠️ Missing keywords</p>
                    <KeywordPills items={tailoring.missingKeywords} type="warn" />
                  </div>
                </div>

                <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: 16, marginBottom: 20 }}>
                  <p className="label" style={{ marginBottom: 10 }}>💡 Suggestions</p>
                  <ul style={{ color: 'var(--text-2)', lineHeight: 1.8, fontSize: 14, paddingLeft: 18 }}>
                    {tailoring.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: 6, padding: 2, border: '1px solid var(--border)' }}>
                    {[['tailored', '✦ Tailored'], ['original', '📄 Original']].map(([v, label]) => (
                      <button key={v} onClick={() => setResumeView(v)} style={{
                        padding: '5px 14px', borderRadius: 4, fontSize: 12, fontWeight: 600,
                        background: resumeView === v ? 'var(--bg-card)' : 'transparent',
                        color: resumeView === v ? 'var(--text)' : 'var(--text-3)',
                        border: resumeView === v ? '1px solid var(--border)' : '1px solid transparent',
                        transition: 'all 0.15s'
                      }}>{label}</button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-ghost btn-sm"
                      onClick={() => navigator.clipboard.writeText(resumeView === 'tailored' ? tailoring.tailoredText : resume?.text)}>
                      Copy
                    </button>
                    {applyUrl && (
                      <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                        Apply ↗
                      </a>
                    )}
                  </div>
                </div>

                <pre style={{
                  whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: 12.5,
                  background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8,
                  padding: 18, lineHeight: 1.7, maxHeight: 520, overflow: 'auto', color: 'var(--text-2)'
                }}>
                  {resumeView === 'tailored' ? tailoring.tailoredText : resume?.text}
                </pre>
              </div>
            )}

            {activeTab === 'cover' && coverLetter && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <p style={{ fontWeight: 600, fontSize: 15 }}>Your cover letter</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(coverLetter.content)}>Copy</button>
                    {applyUrl && (
                      <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Apply ↗</a>
                    )}
                  </div>
                </div>
                <pre style={{
                  whiteSpace: 'pre-wrap', fontFamily: 'var(--font)', fontSize: 14,
                  lineHeight: 1.75, color: 'var(--text-2)', margin: 0
                }}>
                  {coverLetter.content}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AtsScore({ score }) {
  const color = score >= 75 ? 'var(--good)' : score >= 50 ? 'var(--gold)' : 'var(--warn)';
  const label = score >= 75 ? 'Strong match' : score >= 50 ? 'Decent match' : 'Needs work';
  return (
    <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)' }}>ATS Match Score</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 11, color, fontWeight: 600 }}>{label}</span>
          <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 20, color }}>
            {score}<span style={{ fontSize: 13, color: 'var(--text-3)' }}>/100</span>
          </span>
        </div>
      </div>
      <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score}%`, background: color, borderRadius: 4, transition: 'width 0.8s ease' }} />
      </div>
    </div>
  );
}

function KeywordPills({ items, type }) {
  if (!items?.length) return <p style={{ color: 'var(--text-3)', fontSize: 13 }}>None found</p>;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {items.map(k => (
        <span key={k} className={`badge badge-${type === 'good' ? 'good' : 'warn'}`} style={{ fontSize: 12 }}>{k}</span>
      ))}
    </div>
  );
}