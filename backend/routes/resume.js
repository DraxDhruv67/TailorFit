const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const { extractTextFromFile } = require('../utils/parseFile');
const { tailorResume, generateCoverLetter, careerCoachReply } = require('../utils/aiService');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 } // 8MB
});

const CREDIT_COST = {
  tailor: 1,
  coverLetter: 1,
  chat: 0 // chat is free/unlimited on all plans
};

function getUser(userId) {
  return db.findOne('users', (u) => u.id === userId);
}

function spendCredits(userId, amount) {
  const user = getUser(userId);
  if (!user) throw new Error('User not found.');
  if (user.plan !== 'unlimited' && user.credits < amount) {
    const err = new Error('Not enough credits. Upgrade your plan to continue.');
    err.code = 'NO_CREDITS';
    throw err;
  }
  if (user.plan !== 'unlimited') {
    db.updateOne('users', (u) => u.id === userId, { credits: user.credits - amount });
  }
}

// ---- Upload + parse resume ----
router.post('/upload', requireAuth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    const text = await extractTextFromFile(req.file.buffer, req.file.mimetype, req.file.originalname);
    if (!text || text.length < 30) {
      return res.status(422).json({ error: 'Could not extract readable text from this file.' });
    }

    const resume = {
      id: uuidv4(),
      userId: req.userId,
      originalText: text,
      fileName: req.file.originalname,
      createdAt: new Date().toISOString()
    };
    db.insert('resumes', resume);

    res.json({ resume: { id: resume.id, fileName: resume.fileName, text: resume.originalText } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to process resume file.', detail: err.message });
  }
});

// ---- Save pasted resume text directly (no file) ----
router.post('/text', requireAuth, (req, res) => {
  const { text, fileName } = req.body;
  if (!text || text.trim().length < 30) {
    return res.status(400).json({ error: 'Resume text is too short.' });
  }
  const resume = {
    id: uuidv4(),
    userId: req.userId,
    originalText: text.trim(),
    fileName: fileName || 'pasted-resume.txt',
    createdAt: new Date().toISOString()
  };
  db.insert('resumes', resume);
  res.json({ resume: { id: resume.id, fileName: resume.fileName, text: resume.originalText } });
});

// ---- Tailor resume to a job description + ATS score ----
router.post('/tailor', requireAuth, async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;
    if (!resumeId || !jobDescription) {
      return res.status(400).json({ error: 'resumeId and jobDescription are required.' });
    }

    const resume = db.findOne('resumes', (r) => r.id === resumeId && r.userId === req.userId);
    if (!resume) return res.status(404).json({ error: 'Resume not found.' });

    spendCredits(req.userId, CREDIT_COST.tailor);

    const result = await tailorResume(resume.originalText, jobDescription);

    const tailoring = {
      id: uuidv4(),
      userId: req.userId,
      resumeId,
      jobDescription,
      tailoredText: result.tailoredResume,
      atsScore: result.atsScore,
      matchedKeywords: result.matchedKeywords,
      missingKeywords: result.missingKeywords,
      suggestions: result.suggestions,
      createdAt: new Date().toISOString()
    };
    db.insert('tailorings', tailoring);

    const user = getUser(req.userId);
    res.json({ tailoring, creditsRemaining: user.credits });
  } catch (err) {
    console.error('TAILOR ERROR:', err.message); // ADD THIS LINE
    if (err.code === 'NO_CREDITS') return res.status(402).json({ error: err.message });
    res.status(500).json({ error: 'Failed to tailor resume.', detail: err.message });
  }
});

// ---- Generate cover letter ----
router.post('/cover-letter', requireAuth, async (req, res) => {
  try {
    const { resumeId, jobDescription, tone } = req.body;
    if (!resumeId || !jobDescription) {
      return res.status(400).json({ error: 'resumeId and jobDescription are required.' });
    }

    const resume = db.findOne('resumes', (r) => r.id === resumeId && r.userId === req.userId);
    if (!resume) return res.status(404).json({ error: 'Resume not found.' });

    spendCredits(req.userId, CREDIT_COST.coverLetter);

    const content = await generateCoverLetter(resume.originalText, jobDescription, tone || 'professional');

    const letter = {
      id: uuidv4(),
      userId: req.userId,
      content,
      createdAt: new Date().toISOString()
    };
    db.insert('coverLetters', letter);

    const user = getUser(req.userId);
    res.json({ coverLetter: letter, creditsRemaining: user.credits });
  } catch (err) {
    if (err.code === 'NO_CREDITS') return res.status(402).json({ error: err.message });
    res.status(500).json({ error: 'Failed to generate cover letter.', detail: err.message });
  }
});

// ---- Career coach chat ----
router.post('/chat', requireAuth, async (req, res) => {
  try {
    const { messages, resumeId } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required.' });
    }

    let resumeContext = null;
    if (resumeId) {
      const resume = db.findOne('resumes', (r) => r.id === resumeId && r.userId === req.userId);
      if (resume) resumeContext = resume.originalText;
    }

    const reply = await careerCoachReply(messages, resumeContext);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: 'Chat failed.', detail: err.message });
  }
});

// ---- History ----
router.get('/history', requireAuth, (req, res) => {
  const tailorings = db.findMany('tailorings', (t) => t.userId === req.userId);
  const coverLetters = db.findMany('coverLetters', (c) => c.userId === req.userId);
  res.json({ tailorings, coverLetters });
});

// List user's saved resumes
router.get('/list', requireAuth, (req, res) => {
  const resumes = db.findMany('resumes', (r) => r.userId === req.userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10)
    .map(r => ({ id: r.id, fileName: r.fileName, preview: r.originalText.slice(0, 120), createdAt: r.createdAt }));
  res.json({ resumes });
});

module.exports = router;
