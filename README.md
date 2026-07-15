# TailorFit AI

A working AI resume-tailoring product — same core feature set as tools like Jobsuit AI, built from
scratch with your own branding, frontend, backend, and infra. Nothing here is copied from any other
product's code, text, or design; it's an original implementation of the same functionality.

## What it does

- **Resume upload** — PDF, DOCX, or pasted text, parsed server-side.
- **AI tailoring** — rewrites the resume to match a pasted job description, using only the candidate's
  real experience (no invented skills).
- **ATS score** — 0–100 match score, matched keywords, missing keywords, and concrete suggestions.
- **Cover letter generator** — a complete, role-specific cover letter in one click.
- **Career coach chat** — an AI chat for interview prep and job-search strategy.
- **Auth** — email/password signup & login (JWT-based).
- **Payments** — Razorpay checkout for credit packs and an unlimited monthly plan.

## Stack

- **Frontend:** React + Vite, React Router, plain CSS (no Tailwind/MUI — a custom "tailor shop" visual identity).
- **Backend:** Node.js + Express, JWT auth, Multer file uploads, `pdf-parse` + `mammoth` for parsing.
- **AI:** Anthropic API (Claude) for tailoring, scoring, cover letters, and chat.
- **Payments:** Razorpay (India-first; swap for Stripe if you need global cards).
- **Storage:** a simple JSON-file database (`backend/db/data.json`) — zero native dependencies, runs
  anywhere. Swap for Postgres/MySQL before you have real concurrent traffic (see "Going to production" below).

## Project structure

```
tailorfit/
  backend/
    server.js              # Express entrypoint
    routes/auth.js          # signup, login, /me
    routes/resume.js        # upload, tailor, cover letter, chat, history
    routes/payment.js       # Razorpay order creation + verification
    middleware/auth.js      # JWT guard
    utils/parseFile.js      # PDF/DOCX/TXT text extraction
    utils/aiService.js      # all Claude API calls live here
    db/database.js          # JSON file persistence
    .env.example
  frontend/
    src/
      pages/                # Landing, Signup, Login, Dashboard, Coach, Pricing
      components/NavBar.jsx
      context/AuthContext.jsx
      api.js                # typed fetch wrapper for the backend
    .env (VITE_API_URL)
```

## Run it locally

**Backend**
```bash
cd backend
cp .env.example .env     # then fill in your real keys (see below)
npm install
npm start                 # http://localhost:4000
```

**Frontend** (in a second terminal)
```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```

## Keys you need to add to `backend/.env`

| Key | Where to get it | Required for |
|---|---|---|
| `ANTHROPIC_API_KEY` | console.anthropic.com → API Keys | Tailoring, ATS score, cover letters, chat coach |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | dashboard.razorpay.com → Settings → API Keys (use test keys first) | Payments |
| `JWT_SECRET` | any long random string | Auth |

Without `ANTHROPIC_API_KEY`, every AI feature (tailor, cover letter, chat) will return a clear error
telling you the key is missing — auth, uploads, and the UI all still work so you can develop without it.

Without Razorpay keys, the Pricing page loads but checkout will return a clear "payments not configured" error.

## Going to production

1. **Database:** swap `backend/db/database.js` for Postgres (e.g. via `pg` + a hosted instance on
   Supabase/Railway/Neon). The function signatures (`insert`, `findOne`, `findMany`, `updateOne`) are
   small enough to reimplement as SQL queries without touching any route file.
2. **File storage:** resumes are currently kept as plain text in the JSON DB. For scale, store the
   original file in S3/Cloudflare R2 and keep just the extracted text + a pointer.
3. **Deploy backend:** Render, Railway, or Fly.io all work well for a small Express app.
4. **Deploy frontend:** Vercel or Netlify — set `VITE_API_URL` to your deployed backend URL.
5. **Razorpay:** switch from test keys to live keys once KYC is approved, and verify webhooks if you
   want to handle subscription renewals/refunds server-side instead of only the checkout callback.
6. **Rate limiting:** add a simple per-user rate limit on `/resume/tailor` and `/resume/chat` before
   opening this up publicly — each call costs you real Anthropic API spend.

## Notes on positioning vs. existing tools

Functionality like "tailor a resume to a job description" isn't owned by any one company — plenty of
tools do this. What you can't do is copy another product's actual code, copyrighted text/UI, or brand
name. This build is a clean-room implementation: own branding ("TailorFit AI"), own copy, own visual
design, own backend — just the same category of product. If you want to differentiate further for the
Indian freelancer/creator audience, the credit-pack + Razorpay pricing here is already aimed at that.
