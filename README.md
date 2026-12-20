# PySprint — Master Python in 5 Days

A complete, interactive, production-ready Python learning platform built for college students and study groups. Combines Claude-inspired minimalism, a blue educational identity, LeetCode-style practice, real `sys.settrace` code visualisation inside Pyodide Web Workers, guided mini projects, timed assessments, and collaborative study groups.

---

## Features Implemented

- **Real Browser Python Execution**: Pyodide running inside an isolated Web Worker (`public/workers/pyodide-worker.js`) with custom `stdin`, output capping, timeout termination, infinite-loop protection, and runtime reset.
- **Blue Blueprint Interactive Design**: Tactile dot-grid blueprint aesthetic (Light Blueprint Ice & Dark Blueprint Navy), 2px crisp borders, offset shadows, animated SVG connectors, and a step-by-step **Blueprint Storyboard** engine (`src/components/visualiser/BlueprintStoryboard.tsx`) with clickable nodes, Auto Play/Pause, numbered step pills, and `←` / `→` / `Space` keyboard shortcuts.
- **Real Step-by-Step Visualiser (`Visual Learning Lab`)**: Powered by Python's actual `sys.settrace`. Captures live local/global variables, call stack frames, OOP class blueprints & instances, dictionaries, sets, strings, sorting bars, binary search windows, stdout snapshots, and exceptions across 24 concept modules or any custom Python code.
- **Complete Verified 5-Day Curriculum**:
  - **60 full interactive lessons** (12/day) with 3-tab layout (*Learn / Visualise / Practise*), line-by-line explanations, dry-run tables, predict-the-output drills, common mistakes, and interview Q&As.
  - **150 programming problems** (30/day) with starter code, tested reference solutions (**494/494 test cases passing**), 4 progressive hints, Independent Thinking scratchpad, editorial, and Big-O complexity.
  - **100 MCQs** & **50 output-prediction questions**.
  - **30 debugging challenges** (**30/30 reference fixes verified**).
  - **5 daily assessments + 3 mock tests** with countdown timer, review flags, autosave/resume, live Pyodide coding checks, and topic-wise score breakdown.
  - **5 guided day projects + 5 optional projects** with milestone checklists and downloadable `.py` files.
  - **100 interview Q&As** with interactive flip flashcards and printable cheat sheets.
- **Real Persistence & Authentication**: Built-in Node 24 `node:sqlite` database (`.data/pysprint.db`) with salted `scrypt` password hashing, HTTP-only session cookies, guest learning mode, password recovery token flow, and full duplicate-XP prevention (`xp_events` unique constraint).
- **Supabase PostgreSQL Ready**: Full production schema included in `supabase/schema.sql` with RLS policies enabled.
- **Collaborative Study Groups**: Create private groups, share `PY-XXXXXX` invite codes, post friend challenges, chat with live polling, and view real group progress and leaderboards.
- **AI Tutor**: Optional live OpenAI or Gemini integration via environment variables, transparently falling back to an offline curriculum tutor when unconfigured.
- **Certificates & Analytics**: Real eligibility verification (40 lessons, 50 problems, ≥70% best assessment), printable PDF certificates, 14-day XP activity chart & heatmap, and weak-topic revision links.
- **Light & Dark Theme + Accessibility**: Custom design tokens, Inter/Newsreader/JetBrains Mono typography, `Ctrl + K` global search palette, `Ctrl + Enter` run shortcut, reduced-motion toggle, and responsive mobile drawer.

---

## Local Setup

Requirements: **Node.js 22+** (Node 24 recommended for built-in `node:sqlite`) and **Python 3.10+** (optional, for content verification and optional server-side grader).

```bash
cd pysprint
npm install
cp .env.example .env.local
npm run dev
```

Open **http://localhost:3000**.

---

## Verification & Testing

```bash
# Run unit tests (curriculum completeness, utilities, offline AI tutor)
npm test

# Execute ALL 150 Python problem solutions & 30 debugging fixes against every test case
npm run verify:content

# Production build check
npm run build
```

---

## Environment Variables (`.env.example`)

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional Supabase PostgreSQL credentials for cloud deployment |
| `SESSION_SECRET` | Strong random secret in production |
| `OPENAI_API_KEY` / `GEMINI_API_KEY` | Optional live LLM key for AI Tutor (defaults to transparent Offline Curriculum Guide) |
| `NEXT_PUBLIC_PYODIDE_CDN_URL` | Pyodide runtime CDN base URL (default: jsDelivr `v0.27.4`) |
| `ENABLE_SERVER_GRADER` | Set `true` only on trusted/sandboxed local environments for server-side hidden test grading |

---

## Deployment Notes

- **Frontend & API**: Deployable to Vercel (note: Vercel serverless functions are read-only for SQLite files — attach Supabase PostgreSQL using `supabase/schema.sql` for persistent cloud hosting).
- **Server-side Python Grading**: Keep `ENABLE_SERVER_GRADER=false` on serverless hosts without container sandboxing; browser execution safely runs inside the isolated Pyodide Web Worker.
- **Local Email / Google Auth**: SMTP email reset and Google OAuth require external provider keys. In local mode, forgot-password displays a clear recovery token flow directly so password reset remains testable offline.

---

## Git & Update Workflow

Repository: `https://github.com/PrajwalSxxx/pysprint.git`

```bash
git status
git add .
git commit -m "Describe your change"
git push origin main
```

---

## Architecture Decision Log

- **`node:sqlite` locally + Supabase SQL schema**: Chosen for zero native compilation failures on Windows while delivering real ACID SQL persistence, foreign keys, and unique XP constraints out of the box.
- **Pyodide Web Worker + `sys.settrace`**: Ensures real Python execution and live tracing never block the UI thread and can be forcefully terminated on infinite loops.
- **Monaco Editor via dynamic import**: Provides full IDE syntax highlighting and shortcuts without SSR issues in Next.js App Router.
