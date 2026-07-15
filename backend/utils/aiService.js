const OpenAI = require('openai');

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1'
});

const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

async function callOpenAI({ system, messages, maxTokens = 2000 }) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set. Add it to backend/.env');
  }
  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: 'system', content: system }, ...messages]
  });
  return response.choices[0].message.content || '';
}

function extractJson(raw) {
  let cleaned = raw.replace(/```json|```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in AI response.');
  cleaned = cleaned.slice(start, end + 1);
  cleaned = cleaned.replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, '');
  cleaned = cleaned.replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
  cleaned = cleaned.replace(/\\'/g, "'");
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    throw new Error('Could not parse AI response as JSON: ' + e.message);
  }
}

async function tailorResume(resumeText, jobDescription) {
  const system = `You are an expert resume writer and ATS specialist.

STRICT RULES:
1. PRESERVE every section: Summary, Education, Skills, ALL projects with ALL bullet points, ALL experience with ALL bullets, Certifications, Leadership, Awards.
2. NEVER delete, shorten, or omit anything.
3. ENHANCE by:
   - Rewording bullets with job-description keywords
   - Strengthening the summary to match the role
   - Adding relevant skills the candidate genuinely has
   - Applying ALL improvement suggestions directly into the resume text — do not list them separately, just implement them
4. NEVER invent experience or skills not in the original resume.
5. Output plain text preserving the original structure.

Respond with ONLY a JSON object, no preamble, no markdown fences:
{"tailoredResume":"full enhanced resume with all improvements already applied","atsScore":82,"matchedKeywords":["Python"],"missingKeywords":["Docker"],"suggestions":["Quantified IPL auction system with 20+ concurrent users","Added WebSocket keyword to backend skills","Strengthened summary with consulting language"]}`;

  const raw = await callOpenAI({
    system,
    messages: [{ role: 'user', content: `ORIGINAL RESUME:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}` }],
    maxTokens: 4000
  });
  return extractJson(raw);
}

async function generateCoverLetter(resumeText, jobDescription, tone = 'professional') {
  const system = `Write a concise, ${tone} cover letter under 350 words using only truthful details from the resume. Plain text only, no preamble.`;
  const letter = await callOpenAI({
    system,
    messages: [{ role: 'user', content: `RESUME:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}` }],
    maxTokens: 1000
  });
  return letter.trim();
}

async function careerCoachReply(history, resumeContext) {
  const system = `You are a direct, practical career coach. Be specific, not generic. Keep replies under 200 words unless asked for more.${resumeContext ? `\nUser's resume:\n${resumeContext}` : ''}`;
  return await callOpenAI({
    system,
    messages: history.map(m => ({ role: m.role, content: m.content })),
    maxTokens: 800
  });
}

module.exports = { tailorResume, generateCoverLetter, careerCoachReply };