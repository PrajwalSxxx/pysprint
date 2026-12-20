import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { awardXpOnce, getDb } from "@/lib/db";
import { getAssessmentBySlug, getMcqById, getOutputById } from "@/lib/curriculum";
import { safeId } from "@/lib/server-utils";
import { XP_RULES } from "@/lib/utils";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const assessment = getAssessmentBySlug(body.assessmentSlug);
  if (!assessment) return NextResponse.json({ error: "Assessment not found" }, { status: 404 });

  const mcqAnswers: Record<string, number> = body.mcqAnswers || {};
  const outputAnswers: Record<string, number> = body.outputAnswers || {};
  const debugResults: Record<string, boolean> = body.debugResults || {};
  const problemResults: Record<string, boolean> = body.problemResults || {};

  let correct = 0;
  let total = 0;
  const topicScores: Record<string, { correct: number; total: number }> = {};

  const record = (topic: string, ok: boolean) => {
    total += 1;
    if (ok) correct += 1;
    if (!topicScores[topic]) topicScores[topic] = { correct: 0, total: 0 };
    topicScores[topic].total += 1;
    if (ok) topicScores[topic].correct += 1;
  };

  for (const id of assessment.mcqIds) {
    const q = getMcqById(id);
    if (!q) continue;
    record(q.topic, mcqAnswers[id] === q.correctIndex);
  }
  for (const id of assessment.outputIds) {
    const q = getOutputById(id);
    if (!q) continue;
    record(q.topic, outputAnswers[id] === q.correctIndex);
  }
  for (const slug of assessment.debugSlugs) {
    record("Debugging", Boolean(debugResults[slug]));
  }
  for (const slug of assessment.problemSlugs) {
    record("Coding", Boolean(problemResults[slug]));
  }

  const scorePercent = total ? Math.round((correct / total) * 100) : 0;
  const passed = scorePercent >= assessment.passingScore;
  const db = getDb();
  const now = new Date().toISOString();
  const id = safeId();

  db.prepare(
    `INSERT INTO assessment_attempts
     (id, user_id, assessment_slug, title, score_percent, passed, correct_count, total_count, answers_json, topic_scores_json, time_taken_seconds, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    user.id,
    assessment.slug,
    assessment.title,
    scorePercent,
    passed ? 1 : 0,
    correct,
    total,
    JSON.stringify({ mcqAnswers, outputAnswers, debugResults, problemResults }),
    JSON.stringify(topicScores),
    body.timeTakenSeconds || 0,
    now
  );

  db.prepare("DELETE FROM assessment_drafts WHERE user_id = ? AND assessment_slug = ?").run(
    user.id,
    assessment.slug
  );

  let xpAwarded = 0;
  if (passed) {
    if (awardXpOnce(user.id, `assessment:${assessment.slug}`, XP_RULES.assessmentPass, `Passed ${assessment.title}`)) {
      xpAwarded = XP_RULES.assessmentPass;
    }
  }

  return NextResponse.json({
    id,
    scorePercent,
    passed,
    correct,
    total,
    topicScores,
    xpAwarded,
  });
}
