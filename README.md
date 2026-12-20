# PySprint — Master Python in 5 Days

PySprint opens directly into an interactive Python lesson. Explore the source file, interpreter and terminal, predict the output, then edit the greeting and run it in your browser. The course includes 60 lessons, 150 practice problems and collaborative study groups.

---

## Features Implemented

- **Three-Column Interactive Visual Learning Workspace (`src/components/workspace/`)**: Compact top bar, collapsible 5-day pastel folder tree sidebar covering all 60 lessons, 2.5D isometric interactive visual canvas (`src/components/isometric/IsometricPrimitives.tsx` & `src/components/visualiser/scenes/`), numbered bottom step timeline (`LessonTimeline.tsx`), synchronized right explanation rail (`ExplanationPanel.tsx`), and direct shareable routes (`/learn/variables/1`, `/learn/for-loops/3`, `/learn/recursion/5`, `/learn/classes-and-objects/2`).
- **Two Real Visualisation Modes**: **Guided Visual** (interactive sliders, editable loop ranges, object creation, array builders, MRO lookup, predict-before-execution checks) and **Live Python Trace** driven by real `sys.settrace` inside Pyodide Web Workers (`public/workers/pyodide-worker.js`).
- **Collaborative Study Rooms (`Follow Presenter`)**: Private friend groups (`PY-XXXXXX`), challenge sharing, and synchronized **Follow Presenter** lesson/step state via `/api/groups/[id]/presenter` without overwriting individual coding drafts.
- **Practice Assistant**: Includes **"Watch My Code Execute"** directly in the Visual Learning Lab and non-spoiling **"Explain My Mistake"** mentor feedback.
- **Keyboard Shortcuts**: `←` / `→` (Previous / Next Step), `Space` (Play / Pause), `R` (Replay), `F` / `Esc` (Fullscreen Canvas), `Ctrl + K` (Global Search), `Ctrl + Enter` (Run Code), automatically disabled while typing in editors or inputs.
- **Complete Verified 5-Day Curriculum**:
  - **60 full interactive lessons** (12/day) with interactive diagrams, line-by-line explanations, dry-run tables, predict-the-output drills, common mistakes, and interview Q&As.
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

Requirements: **Node.js 22.13+** (Node 24 recommended for built-in `node:sqlite`) and **Python 3.10+** (optional, for content verification and optional server-side grader).

```bash
cd pysprint
npm ci
cp .env.example .env.local
npm run dev
```

Open [PySprint](http://localhost:3000). On Windows PowerShell use `Copy-Item .env.example .env.local` for the configuration step. Keep `.env.local` private. The build downloads Google Fonts. The editor and Python runtime use CDN resources, so allow internet access for the first run.

For a local production preview, run `npm run build` followed by `npm start`. The app needs a writable `.data` directory for SQLite.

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

- **Hosting** requires a Node.js server with persistent writable storage for SQLite. The Supabase schema is included for migration. Using it requires adapting the database layer before deploying to a read-only serverless host.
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
