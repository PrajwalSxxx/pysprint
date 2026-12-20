import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { awardXpOnce, getDb, recordActivity } from "@/lib/db";
import { getProblemBySlug } from "@/lib/curriculum";
import { safeId } from "@/lib/server-utils";
import { XP_RULES } from "@/lib/utils";

const schema = z.object({
  problemSlug: z.string(),
  code: z.string().max(50000),
  status: z.enum(["accepted", "wrong_answer", "runtime_error", "syntax_error", "timeout"]),
  passedTests: z.number().int().min(0),
  totalTests: z.number().int().min(0),
  runtimeMs: z.number().int().min(0).optional(),
  hintsUsed: z.number().int().min(0).optional(),
  thinkingNotes: z.string().max(5000).optional(),
  errorMessage: z.string().max(2000).optional(),
});

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ submissions: [], draft: null });

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const db = getDb();

  if (slug) {
    const submissions = db
      .prepare("SELECT * FROM problem_submissions WHERE user_id = ? AND problem_slug = ? ORDER BY created_at DESC LIMIT 20")
      .all(user.id, slug);
    const draft = db
      .prepare("SELECT * FROM problem_drafts WHERE user_id = ? AND problem_slug = ?")
      .get(user.id, slug);
    return NextResponse.json({ submissions, draft: draft || null });
  }

  const submissions = db
    .prepare("SELECT * FROM problem_submissions WHERE user_id = ? ORDER BY created_at DESC LIMIT 100")
    .all(user.id);
  return NextResponse.json({ submissions });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission payload" }, { status: 400 });
  }

  const prob = getProblemBySlug(parsed.data.problemSlug);
  if (!prob) return NextResponse.json({ error: "Problem not found" }, { status: 404 });

  const db = getDb();
  const now = new Date().toISOString();
  const hintsUsed = parsed.data.hintsUsed ?? 0;
  const independent = hintsUsed === 0;
  const id = safeId();

  db.prepare(
    `INSERT INTO problem_submissions
     (id, user_id, problem_slug, day_number, topic, difficulty, code, status, passed_tests, total_tests, runtime_ms, hints_used, independent, thinking_notes, error_message, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    user.id,
    prob.slug,
    prob.day,
    prob.topic,
    prob.difficulty,
    parsed.data.code,
    parsed.data.status,
    parsed.data.passedTests,
    parsed.data.totalTests,
    parsed.data.runtimeMs ?? 0,
    hintsUsed,
    independent ? 1 : 0,
    parsed.data.thinkingNotes || null,
    parsed.data.errorMessage || null,
    now
  );

  // Save latest draft too
  db.prepare(
    `INSERT INTO problem_drafts (user_id, problem_slug, code, scratchpad, hints_unlocked, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, problem_slug) DO UPDATE SET
       code = excluded.code,
       scratchpad = COALESCE(excluded.scratchpad, scratchpad),
       hints_unlocked = MAX(hints_unlocked, excluded.hints_unlocked),
       updated_at = excluded.updated_at`
  ).run(user.id, prob.slug, parsed.data.code, parsed.data.thinkingNotes || "", hintsUsed, now);

  let xpAwarded = 0;
  if (parsed.data.status === "accepted") {
    const baseXp =
      prob.difficulty === "Easy"
        ? XP_RULES.problemEasy
        : prob.difficulty === "Medium"
        ? XP_RULES.problemMedium
        : XP_RULES.problemHard;

    if (awardXpOnce(user.id, `problem:${prob.slug}`, baseXp, `Solved ${prob.title}`)) {
      xpAwarded += baseXp;
      recordActivity(user.id, { problemsSolved: 1 });
    }
    if (independent) {
      if (awardXpOnce(user.id, `problem_ind:${prob.slug}`, XP_RULES.independentBonus, `Solved ${prob.title} independently`)) {
        xpAwarded += XP_RULES.independentBonus;
      }
    }
  }

  return NextResponse.json({ id, xpAwarded, independent });
}

export async function PUT(req: Request) {
  // Draft autosave endpoint
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (!body.problemSlug) return NextResponse.json({ error: "Missing problemSlug" }, { status: 400 });

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO problem_drafts (user_id, problem_slug, code, scratchpad, hints_unlocked, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, problem_slug) DO UPDATE SET
       code = excluded.code,
       scratchpad = excluded.scratchpad,
       hints_unlocked = MAX(hints_unlocked, excluded.hints_unlocked),
       updated_at = excluded.updated_at`
  ).run(user.id, body.problemSlug, body.code || "", body.scratchpad || "", body.hintsUnlocked || 0, now);

  return NextResponse.json({ ok: true });
}
