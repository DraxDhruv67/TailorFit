import { Link } from 'react-router-dom';

const features = [
  {
    icon: '🎯',
    title: 'ATS Score',
    desc: 'Know your match percentage before you apply. See exactly which keywords are missing.'
  },
  {
    icon: '✍️',
    title: 'AI Resume Tailoring',
    desc: 'Your resume, rewritten to fit the job. Real experience, better framing — never invented.'
  },
  {
    icon: '📄',
    title: 'Cover Letter',
    desc: 'Role-specific cover letter generated in seconds. Under 350 words, ready to send.'
  },
  {
    icon: '💬',
    title: 'Career Coach',
    desc: 'Chat with an AI coach on interview prep, strategy, or how to position your experience.'
  },
  {
    icon: '🔍',
    title: 'Job Finder',
    desc: 'AI scans your resume and finds matching jobs from LinkedIn, Naukri, Indeed and more.'
  },
  {
    icon: '⚡',
    title: 'One-Click Apply',
    desc: 'Find a job, tailor your resume for it, generate a cover letter — all in one flow.'
  }
];

const steps = [
  { n: '01', title: 'Upload your resume', desc: 'PDF, DOCX, or paste text. One upload, use it forever.' },
  { n: '02', title: 'Paste a job description', desc: 'Or let our Job Finder pull the right roles for you automatically.' },
  { n: '03', title: 'Get your tailored resume', desc: 'ATS score, rewritten resume, cover letter, missing keywords — in 15 seconds.' }
];

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section style={{ padding: '80px 0 60px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        {/* Glow */}
        <div style={{
          position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 400,
          background: 'radial-gradient(ellipse, rgba(108,99,255,0.15) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div className="container" style={{ position: 'relative' }}>
          <div className="badge badge-accent" style={{ marginBottom: 20, display: 'inline-flex' }}>
            ✦ AI Resume Tailoring — Built for Indian Job Seekers
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(36px, 6vw, 68px)',
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            marginBottom: 24,
            maxWidth: 800,
            margin: '0 auto 24px'
          }}>
            Every application,<br />
            <span className="grad">tailored to fit.</span>
          </h1>

          <p style={{
            fontSize: 18,
            color: 'var(--text-2)',
            maxWidth: 520,
            margin: '0 auto 36px',
            lineHeight: 1.65
          }}>
            Stop sending generic resumes. TailorFit rewrites your resume for each job,
            scores it against ATS logic, and finds matching jobs — all in one place.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn btn-primary btn-lg">
              Tailor your first resume — free →
            </Link>
            <Link to="/pricing" className="btn btn-ghost btn-lg">
              See pricing
            </Link>
          </div>

          <p style={{ marginTop: 18, fontSize: 13, color: 'var(--text-3)' }}>
            3 free credits · No credit card required
          </p>
        </div>
      </section>

      {/* Steps */}
      <section style={{ padding: '60px 0', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <p style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>HOW IT WORKS</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4vw, 38px)', fontWeight: 700 }}>
              Three steps. One perfect application.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
            {steps.map((s) => (
              <div key={s.n} className="card" style={{ position: 'relative' }}>
                <div style={{
                  fontSize: 13, fontWeight: 700, color: 'var(--accent)',
                  fontFamily: 'monospace', marginBottom: 14
                }}>{s.n}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{s.title}</h3>
                <p style={{ color: 'var(--text-2)', lineHeight: 1.6, fontSize: 14 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '60px 0', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <p style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>FEATURES</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4vw, 38px)', fontWeight: 700 }}>
              Everything you need to land the job
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
            {features.map((f) => (
              <div key={f.title} className="card" style={{ display: 'flex', gap: 16, padding: 20 }}>
                <div style={{ fontSize: 24, flexShrink: 0 }}>{f.icon}</div>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{f.title}</h3>
                  <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '60px 0 80px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4vw, 42px)', fontWeight: 700, marginBottom: 16 }}>
            Ready to stop getting ghosted?
          </h2>
          <p style={{ color: 'var(--text-2)', marginBottom: 32, fontSize: 16 }}>
            Join thousands of job seekers tailoring smarter applications.
          </p>
          <Link to="/signup" className="btn btn-primary btn-lg">
            Start for free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '24px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>
            TailorFit <span style={{ color: 'var(--accent)' }}>AI</span>
          </span>
          <span style={{ color: 'var(--text-3)', fontSize: 13 }}>© 2026 TailorFit AI · Built for Indian job seekers</span>
        </div>
      </footer>
    </div>
  );
}
