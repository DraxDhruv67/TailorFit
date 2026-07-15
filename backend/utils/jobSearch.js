// Job search via Adzuna India API.
// Flow: AI reads resume → extracts job titles + skills → queries Adzuna → returns ranked results.

const ADZUNA_BASE = 'https://api.adzuna.com/v1/api/jobs/in/search';

/**
 * AI extracts relevant job titles and key skills from a resume.
 * Returns { jobTitles, skills, experienceLevel }
 */
async function extractJobProfileFromResume(resumeText, callOpenAI) {
  const system = `You are a career analyst. Given a resume, extract:
1. 3-5 most relevant job titles the candidate should apply for (be specific, e.g. "Backend Developer", "ML Engineer", "Data Analyst")
2. Top 6 technical skills from the resume
3. Experience level: "fresher" (0-1 yr), "junior" (1-3 yr), "mid" (3-6 yr), or "senior" (6+ yr)

Respond ONLY with valid JSON, no preamble:
{"jobTitles":["title1","title2"],"skills":["skill1","skill2"],"experienceLevel":"fresher"}`;

  const raw = await callOpenAI({
    system,
    messages: [{ role: 'user', content: `RESUME:\n${resumeText}` }],
    maxTokens: 400
  });

  const cleaned = raw.replace(/```json|```/g, '').trim();
  try { return JSON.parse(cleaned); }
  catch { return { jobTitles: ['Software Developer'], skills: [], experienceLevel: 'fresher' }; }
}

/**
 * Search Adzuna India for jobs matching a query string.
 */
async function searchAdzuna({ query, location = '', resultsPerPage = 10, page = 1 }) {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    throw new Error('ADZUNA_APP_ID and ADZUNA_APP_KEY are not set. Add them to backend/.env — get a free key at developer.adzuna.com');
  }

  const params = new URLSearchParams({
  app_id: appId,
  app_key: appKey,
  results_per_page: resultsPerPage,
  what: query,
  max_days_old: 30,          // ← add this — only jobs from last 30 days
  sort_by: 'date',           // ← add this — newest first
  'content-type': 'application/json'
});

  if (location) params.set('where', location);

  const url = `${ADZUNA_BASE}/${page}?${params.toString()}`;
  const res = await fetch(url);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Adzuna API error (${res.status}): ${text.slice(0, 200)}`);
  }

  const data = await res.json();
  return (data.results || []).map(formatJob);
}

function formatJob(job) {
  return {
    id: job.id,
    title: job.title,
    company: job.company?.display_name || 'Company',
    location: job.location?.display_name || 'India',
    description: (job.description || '').slice(0, 400),
    salary: job.salary_min && job.salary_max
      ? `₹${Math.round(job.salary_min / 1000)}k – ₹${Math.round(job.salary_max / 1000)}k`
      : job.salary_min
        ? `From ₹${Math.round(job.salary_min / 1000)}k`
        : null,
    url: job.redirect_url,
    created: job.created,
    category: job.category?.label || null
  };
}

module.exports = { extractJobProfileFromResume, searchAdzuna };
