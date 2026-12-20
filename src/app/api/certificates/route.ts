import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ALL_LESSONS, ALL_PROBLEMS, DEBUGGING_CHALLENGES, PROJECTS } from "@/lib/curriculum";
import { generateCertCode, safeId } from "@/lib/server-utils";

const ELIGIBILITY_MIN_LESSONS = 40;
const ELIGIBILITY_MIN_PROBLEMS = 50;
const ELIGIBILITY_MIN_SCORE = 70;

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getDb();

  const lessonsCompleted = (
    db.prepare("SELECT COUNT(*) as c FROM lesson_progress WHERE user_id = ? AND completed = 1").get(user.id) as { c: number }
  ).c;
  const problemsSolved = (
    db.prepare("SELECT COUNT(DISTINCT problem_slug) as c FROM problem_submissions WHERE user_id = ? AND status = 'accepted'").get(user.id) as { c: number }
  ).c;
  const projectsDone = (
    db.prepare("SELECT COUNT(*) as c FROM project_progress WHERE user_id = ? AND completed = 1").get(user.id) as { c: number }
  ).c;
  const bestAssess = db
    .prepare("SELECT MAX(score_percent) as best, AVG(score_percent) as avg_score FROM assessment_attempts WHERE user_id = ?")
    .get(user.id) as { best: number | null; avg_score: number | null };

  const debugDone = (
    db.prepare("SELECT COUNT(*) as c FROM debugging_progress WHERE user_id = ? AND completed = 1").get(user.id) as { c: number }
  ).c;

  const avgScore = Math.round(bestAssess.avg_score || 0);
  const bestScore = Math.round(bestAssess.best || 0);
  const completionPercent = Math.round(
    ((lessonsCompleted + problemsSolved + debugDone + projectsDone) /
      (ALL_LESSONS.length + ALL_PROBLEMS.length + DEBUGGING_CHALLENGES.length + PROJECTS.filter((p) => p.kind === "guided").length)) *
      100
  );

  const eligible =
    lessonsCompleted >= ELIGIBILITY_MIN_LESSONS &&
    problemsSolved >= ELIGIBILITY_MIN_PROBLEMS &&
    bestScore >= ELIGIBILITY_MIN_SCORE;

  const existing = db.prepare("SELECT * FROM certificates WHERE user_id = ?").get(user.id);

  return NextResponse.json({
    eligible,
    certificate: existing || null,
    requirements: {
      lessonsCompleted,
      lessonsRequired: ELIGIBILITY_MIN_LESSONS,
      problemsSolved,
      problemsRequired: ELIGIBILITY_MIN_PROBLEMS,
      bestScore,
      scoreRequired: ELIGIBILITY_MIN_SCORE,
      projectsDone,
      completionPercent,
      avgScore,
    },
  });
}

export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getDb();

  const existing = db.prepare("SELECT * FROM certificates WHERE user_id = ?").get(user.id);
  if (existing) return NextResponse.json({ certificate: existing });

  const lessonsCompleted = (
    db.prepare("SELECT COUNT(*) as c FROM lesson_progress WHERE user_id = ? AND completed = 1").get(user.id) as { c: number }
  ).c;
  const problemsSolved = (
    db.prepare("SELECT COUNT(DISTINCT problem_slug) as c FROM problem_submissions WHERE user_id = ? AND status = 'accepted'").get(user.id) as { c: number }
  ).c;
  const bestAssess = db
    .prepare("SELECT MAX(score_percent) as best, AVG(score_percent) as avg_score FROM assessment_attempts WHERE user_id = ?")
    .get(user.id) as { best: number | null; avg_score: number | null };

  if (
    lessonsCompleted < ELIGIBILITY_MIN_LESSONS ||
    problemsSolved < ELIGIBILITY_MIN_PROBLEMS ||
    (bestAssess.best || 0) < ELIGIBILITY_MIN_SCORE
  ) {
    return NextResponse.json(
      { error: "Complete the eligibility requirements before issuing a certificate." },
      { status: 403 }
    );
  }

  const cert = {
    id: safeId(),
    user_id: user.id,
    certificate_code: generateCertCode(user.id),
    holder_name: user.displayName,
    completion_percent: Math.round(((lessonsCompleted + problemsSolved) / (ALL_LESSONS.length + ALL_PROBLEMS.length)) * 100),
    problems_solved: problemsSolved,
    average_score: Math.round(bestAssess.avg_score || 0),
    issued_at: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO certificates (id, user_id, certificate_code, holder_name, completion_percent, problems_solved, average_score, issued_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    cert.id,
    cert.user_id,
    cert.certificate_code,
    cert.holder_name,
    cert.completion_percent,
    cert.problems_solved,
    cert.average_score,
    cert.issued_at
  );

  return NextResponse.json({ certificate: cert }, { status: 201 });
}
