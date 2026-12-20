import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { awardXpOnce, getDb, recordActivity } from "@/lib/db";
import { getLessonBySlug } from "@/lib/curriculum";
import { safeId } from "@/lib/server-utils";
import { XP_RULES } from "@/lib/utils";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await context.params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) return NextResponse.json({ error: "Lesson not found" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const db = getDb();
  const now = new Date().toISOString();

  const existing = db
    .prepare("SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_slug = ?")
    .get(user.id, slug) as { completed: number; predict_correct: number; predict_answered: number } | undefined;

  const markComplete = body.completed === true;
  const predictAnswered = body.predictAnswered === true || Boolean(existing?.predict_answered);
  const predictCorrect = body.predictCorrect === true || Boolean(existing?.predict_correct);
  const savedCode = typeof body.savedCode === "string" ? body.savedCode : null;
  const activeTab = typeof body.activeTab === "string" ? body.activeTab : "learn";
  const timeDelta = typeof body.timeSpentDelta === "number" ? Math.min(600, Math.max(0, Math.round(body.timeSpentDelta))) : 0;

  if (existing) {
    db.prepare(
      `UPDATE lesson_progress
       SET completed = CASE WHEN ? = 1 THEN 1 ELSE completed END,
           active_tab = ?,
           saved_code = COALESCE(?, saved_code),
           time_spent_seconds = time_spent_seconds + ?,
           predict_answered = ?,
           predict_correct = ?,
           completed_at = CASE WHEN ? = 1 AND completed_at IS NULL THEN ? ELSE completed_at END,
           updated_at = ?
       WHERE user_id = ? AND lesson_slug = ?`
    ).run(
      markComplete ? 1 : 0,
      activeTab,
      savedCode,
      timeDelta,
      predictAnswered ? 1 : 0,
      predictCorrect ? 1 : 0,
      markComplete ? 1 : 0,
      now,
      now,
      user.id,
      slug
    );
  } else {
    db.prepare(
      `INSERT INTO lesson_progress (id, user_id, lesson_slug, day_number, completed, active_tab, saved_code, time_spent_seconds, predict_answered, predict_correct, completed_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      safeId(),
      user.id,
      slug,
      lesson.day,
      markComplete ? 1 : 0,
      activeTab,
      savedCode,
      timeDelta,
      predictAnswered ? 1 : 0,
      predictCorrect ? 1 : 0,
      markComplete ? now : null,
      now
    );
  }

  let xpAwarded = 0;
  if (markComplete) {
    if (awardXpOnce(user.id, `lesson:${slug}`, XP_RULES.lessonComplete, `Completed lesson: ${lesson.title}`)) {
      xpAwarded += XP_RULES.lessonComplete;
      recordActivity(user.id, { lessonsCompleted: 1 });
    }
  }
  if (predictCorrect) {
    if (awardXpOnce(user.id, `predict:${slug}`, XP_RULES.predictCorrect, `Correct prediction in ${lesson.title}`)) {
      xpAwarded += XP_RULES.predictCorrect;
    }
  }
  if (timeDelta > 0) {
    recordActivity(user.id, { secondsSpent: timeDelta });
  }

  return NextResponse.json({ ok: true, xpAwarded });
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ progress: null });

  const { slug } = await context.params;
  const db = getDb();
  const progress = db
    .prepare("SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_slug = ?")
    .get(user.id, slug);
  return NextResponse.json({ progress: progress || null });
}
