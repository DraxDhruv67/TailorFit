const express = require('express');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const { extractJobProfileFromResume, searchAdzuna } = require('../utils/jobSearch');
const OpenAI = require('openai');

const router = express.Router();

async function callOpenAI({ system, messages, maxTokens = 600 }) {
  const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1'
  });
  const response = await client.chat.completions.create({
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    max_tokens: maxTokens,
    messages: [{ role: 'system', content: system }, ...messages]
  });
  return response.choices[0].message.content || '';
}

/**
 * POST /api/jobs/smart-search
 * AI reads the user's resume and auto-generates job searches.
 * Body: { resumeId, location? }
 */
router.post('/smart-search', requireAuth, async (req, res) => {
  try {
    const { resumeId, location } = req.body;
    if (!resumeId) return res.status(400).json({ error: 'resumeId is required.' });

    const resume = db.findOne('resumes', r => r.id === resumeId && r.userId === req.userId);
    if (!resume) return res.status(404).json({ error: 'Resume not found.' });

    // Step 1: AI extracts profile from resume
    const profile = await extractJobProfileFromResume(resume.originalText, callOpenAI);

    // Step 2: Search Adzuna for each job title (up to 3), merge results
    const searchPromises = profile.jobTitles.slice(0, 3).map(title =>
      searchAdzuna({ query: title, location: location || 'India', resultsPerPage: 6 })
        .catch(() => []) // don't fail if one query errors
    );

    const resultsArrays = await Promise.all(searchPromises);

    // Deduplicate by job id
    const seen = new Set();
    const jobs = resultsArrays.flat().filter(job => {
      if (seen.has(job.id)) return false;
      seen.add(job.id);
      return true;
    });

    res.json({ profile, jobs, totalFound: jobs.length });
  } catch (err) {
    console.error('SMART SEARCH ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/jobs/search
 * Manual search with a custom query string.
 * Body: { query, location? }
 */
router.post('/search', requireAuth, async (req, res) => {
  try {
    const { query, location } = req.body;
    if (!query?.trim()) return res.status(400).json({ error: 'query is required.' });

    const jobs = await searchAdzuna({ query, location: location || 'India', resultsPerPage: 15 });
    res.json({ jobs, totalFound: jobs.length });
  } catch (err) {
    console.error('SEARCH ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
