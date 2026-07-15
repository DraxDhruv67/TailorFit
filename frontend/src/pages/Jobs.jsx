import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const LOCATIONS = [
  'India', 'Mumbai', 'Bengaluru', 'Pune', 'Delhi', 'Hyderabad',
  'Chennai', 'Kolkata', 'Ahmedabad', 'Remote'
];

export default function Jobs() {
  const navigate = useNavigate();

  // Resume context
  const [resumeText, setResumeText] = useState('');
  const [resumeId, setResumeId] = useState('');
  const [resumeSaved, setResumeSaved] = useState(false);
  const [location, setLocation] = useState('India');

  // Manual search
  const [manualQuery, setManualQuery] = useState('');

  // Results
  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('smart'); // 'smart' | 'manual'

  async function handleSaveResume() {
    if (resumeText.trim().length < 50) { setError('Paste more of your resume.'); return; }
    setError('');
    try {
      const data = await api.saveResumeText(resumeText, 'job-search-resume.txt');
      setResumeId(data.resume.id);
      setResumeSaved(true);
    } catch (err) { setError(err.message); }
  }

  async function handleSmartSearch() {
    if (!resumeId) { setError('Save your resume first.'); return; }
    setError(''); setLoading(true); setJobs([]); setProfile(null);
    try {
      const data = await api.smartJobSearch(resumeId, location);
      setJobs(data.jobs);
      setProfile(data.profile);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function handleManualSearch() {
    if (!manualQuery.trim()) { setError('Enter a job title or keyword.'); return; }
    setError(''); setLoading(true); setJobs([]); setProfile(null);
    try {
      const data = await api.manualJobSearch(manualQuery, location);
      setJobs(data.jobs);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  function handleTailorForJob(job) {
    // Store job description in sessionStorage, redirect to dashboard
    sessionStorage.setItem('tailorfit_job', JSON.stringify({
      title: job.title,
      company: job.company,
      description: job.description
    }));
    navigate('/dashboard?from=jobs');
  }

  return (
    <div className="container" style={{ padding: '36px 24px 80px' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 4 }}>
          Find Jobs
        </h1>
        <p style={{ color: 'var(--text-2)', fontSize: 14 }}>
          AI reads your resume and finds matching jobs from Adzuna (India, Indeed, Reed + more).
        </p>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: 20 }}>{error}</div>}

      {/* Search panel */}
      <div className="card" style={{ marginBottom: 24 }}>
        {/* Mode toggle */}
        <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: 8, padding: 3, marginBottom: 20, border: '1px solid var(--border)', width: 'fit-content' }}>
          {[['smart', '✦ Smart Search (AI)'], ['manual', '🔍 Manual Search']].map(([m, label]) => (
            <button key={m} onClick={() => setMode(m)} style={{
              padding: '7px 16px', borderRadius: 6, fontSize: 13, fontWeight: 600,
              background: mode === m ? 'var(--bg-card)' : 'transparent',
              color: mode === m ? 'var(--text)' : 'var(--text-3)',
              border: mode === m ? '1px solid var(--border)' : '1px solid transparent',
              transition: 'all 0.15s'
            }}>{label}</button>
          ))}
        </div>

        {mode === 'smart' ? (
          <div>
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
              Paste your resume — our AI will extract your skills and job titles, then automatically search for matching roles.
            </p>

            {resumeSaved ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '12px 16px' }}>
                <span style={{ fontSize: 18 }}>✅</span>
                <span style={{ fontSize: 14, fontWeight: 600 }}>Resume saved</span>
                <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }} onClick={() => { setResumeSaved(false); setResumeId(''); }}>
                  Change
                </button>
              </div>
            ) : (
              <div style={{ marginBottom: 16 }}>
                <label className="label">Your resume</label>
                <textarea className="textarea" rows={5}
                  placeholder="Paste your resume text here…"
                  value={resumeText}
                  onChange={e => setResumeText(e.target.value)}
                  style={{ fontSize: 13, marginBottom: 10 }} />
                <button className="btn btn-ghost btn-sm" onClick={handleSaveResume}>
                  Save resume
                </button>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div>
                <label className="label">Location</label>
                <select className="input" style={{ width: 180 }}
                  value={location} onChange={e => setLocation(e.target.value)}>
                  {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" onClick={handleSmartSearch}
                disabled={loading || !resumeSaved}>
                {loading ? <><div className="spinner" />Finding jobs…</> : '✦ Find matching jobs'}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
              Search for any job title, skill, or keyword across India's job market.
            </p>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label className="label">Job title / keyword</label>
                <input className="input" placeholder="e.g. Python Developer, Data Analyst…"
                  value={manualQuery} onChange={e => setManualQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleManualSearch()} />
              </div>
              <div>
                <label className="label">Location</label>
                <select className="input" style={{ width: 180 }}
                  value={location} onChange={e => setLocation(e.target.value)}>
                  {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" onClick={handleManualSearch} disabled={loading}>
                {loading ? <><div className="spinner" />Searching…</> : '🔍 Search jobs'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* AI Profile card */}
      {profile && (
        <div className="card" style={{ marginBottom: 20, borderColor: 'var(--accent)', background: 'var(--accent-soft)' }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
            ✦ AI EXTRACTED YOUR PROFILE
          </p>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <p className="label" style={{ marginBottom: 6 }}>Recommended job titles</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {profile.jobTitles.map(t => <span key={t} className="badge badge-accent">{t}</span>)}
              </div>
            </div>
            <div>
              <p className="label" style={{ marginBottom: 6 }}>Top skills detected</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {profile.skills.map(s => <span key={s} className="badge badge-muted">{s}</span>)}
              </div>
            </div>
            <div>
              <p className="label" style={{ marginBottom: 6 }}>Level</p>
              <span className="badge badge-gold" style={{ textTransform: 'capitalize' }}>{profile.experienceLevel}</span>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {jobs.length > 0 && (
        <div>
          <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
            Found <strong style={{ color: 'var(--text)' }}>{jobs.length} jobs</strong>
            {location !== 'India' ? ` in ${location}` : ' across India'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {jobs.map(job => <JobCard key={job.id} job={job} onTailor={() => handleTailorForJob(job)} />)}
          </div>
        </div>
      )}

      {!loading && jobs.length === 0 && profile && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-3)' }}>
          No jobs found for your location. Try changing the location to "India" or use manual search.
        </div>
      )}
    </div>
  );
}

function JobCard({ job, onTailor }) {
  const [expanded, setExpanded] = useState(false);
  const ago = timeAgo(job.created);

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15 }}>{job.title}</h3>
            {job.category && <span className="badge badge-muted">{job.category}</span>}
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', color: 'var(--text-2)', fontSize: 13 }}>
            <span>🏢 {job.company}</span>
            <span>📍 {job.location}</span>
            {job.salary && <span style={{ color: 'var(--good)' }}>💰 {job.salary}</span>}
            {ago && <span>🕐 {ago}</span>}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button className="btn btn-primary btn-sm" onClick={onTailor}>
            ✦ Tailor for this
          </button>
          <a href={job.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
            Apply ↗
          </a>
        </div>
      </div>

      {job.description && (
        <div style={{ marginTop: 14 }}>
          <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.65 }}>
            {expanded ? job.description : job.description.slice(0, 180) + '…'}
          </p>
          <button onClick={() => setExpanded(!expanded)}
            style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 13, fontWeight: 600, marginTop: 6, padding: 0, cursor: 'pointer' }}>
            {expanded ? 'Show less' : 'Read more'}
          </button>
        </div>
      )}
    </div>
  );
}

function timeAgo(dateStr) {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}
