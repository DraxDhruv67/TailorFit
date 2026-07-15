
const OpenAI = require('openai');

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1'
});

const MODEL = process.env.GROQ_MODEL || 'llama-3.1-70b-versatile';

async function callOpenAI({ system, messages, maxTokens = 2000 }) {
  if (!process.env.SAMBANOVA_API_KEY) {
    throw new Error('SAMBANOVA_API_KEY is not set. Add it to backend/.env');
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

  // Find the outermost { } block
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in AI response.');
  cleaned = cleaned.slice(start, end + 1);

  // Fix unescaped control characters inside JSON strings
  // Strategy: only replace control chars that appear inside string values
  cleaned = cleaned.replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, '');
  cleaned = cleaned.replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');

  // Fix double-escaped quotes that models sometimes produce
  cleaned = cleaned.replace(/\\'/g, "'");

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    throw new Error('Could not parse AI response as JSON: ' + e.message);
  }
}

async function tailorResume(resumeText, jobDescription) {
  const system = `You are an expert resume writer and ATS specialist. Your task is to produce an enhanced resume.

STRICT RULES:
1. PRESERVE every section from the original: Summary, Education, Skills, ALL projects with ALL bullet points, ALL experience entries with ALL bullets, Certifications, Leadership, Awards — everything.
2. ENHANCE by: rewording bullets to use job-description keywords, strengthening the summary, adding relevant skills from the JD that the candidate genuinely has.
3. NEVER delete, shorten, or omit any project, experience, certification, or achievement.
4. NEVER invent experience or skills not present in the original resume.
5. Output the tailored resume as plain text preserving the original formatting structure.

You must respond with ONLY a JSON object. No preamble, no explanation, no markdown fences.
The JSON must have exactly these keys:
- tailoredResume: string (the complete enhanced resume, all sections intact)
- atsScore: number 0-100
- matchedKeywords: array of strings
- missingKeywords: array of strings  
- suggestions: array of 3-5 strings

Example format:
{"tailoredResume":"NAME\\nEmail...","atsScore":82,"matchedKeywords":["Python"],"missingKeywords":["Docker"],"suggestions":["Add Docker experience"]}`;

  const messages = [{
    role: 'user',
    content: `ORIGINAL RESUME:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}`
  }];

  const raw = await callOpenAI({ system, messages, maxTokens: 4000 });
  return extractJson(raw);

  async function callOpenAI({ system, messages, maxTokens = 2000 }) {
  if (!process.env.SAMBANOVA_API_KEY) {
    throw new Error('SAMBANOVA_API_KEY is not set.');
  }

  const maxRetries = 3;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await client.chat.completions.create({
        model: MODEL,
        max_tokens: maxTokens,
        messages: [{ role: 'system', content: system }, ...messages]
      });
      return response.choices[0].message.content || '';
    } catch (err) {
      const is429 = err?.status === 429 || err?.message?.includes('429');
      if (is429 && attempt < maxRetries) {
        console.log(`Rate limited. Waiting 15s before retry ${attempt}/${maxRetries}…`);
        await new Promise(r => setTimeout(r, 15000)); // wait 15 seconds
        continue;
      }
      throw err;
    }
  }
}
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