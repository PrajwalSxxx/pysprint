import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ALL_LESSONS, ALL_PROBLEMS, DAY_METADATA, DEBUGGING_CHALLENGES, PROJECTS } from "@/lib/curriculum";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();

  const lessonsDone = db
    .prepare("SELECT lesson_slug, day_number, time_spent_seconds, completed_at, active_tab, saved_code, predict_correct FROM lesson_progress WHERE user_id = ?")
    .all(user.id) as Array<{
    lesson_slug: string;
    day_number: number;
    time_spent_seconds: number;
    completed_at: string | null;
    active_tab: string;
    saved_code: string | null;
    predict_correct: number;
  }>;

  const completedLessonSet = new Set(lessonsDone.filter((l) => l.completed_at).map((l) => l.lesson_slug));

  const submissions = db
    .prepare("SELECT problem_slug, day_number, topic, difficulty, status, independent, runtime_ms, created_at FROM problem_submissions WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id) as Array<{
    problem_slug: string;
    day_number: number;
    topic: string;
    difficulty: string;
    status: string;
    independent: number;
    runtime_ms: number;
    created_at: string;
  }>;

  const solvedSet = new Set(submissions.filter((s) => s.status === "accepted").map((s) => s.problem_slug));
  const independentSolved = new Set(
    submissions.filter((s) => s.status === "accepted" && s.independent).map((s) => s.problem_slug)
  );

  const debugDone = db
    .prepare("SELECT debug_slug FROM debugging_progress WHERE user_id = ? AND completed = 1")
    .all(user.id) as Array<{ debug_slug: string }>;

  const projectsDone = db
    .prepare("SELECT project_slug, completed, completed_milestones_json FROM project_progress WHERE user_id = ?")
    .all(user.id) as Array<{ project_slug: string; completed: number; completed_milestones_json: string }>;

  const attempts = db
    .prepare("SELECT assessment_slug, title, score_percent, passed, topic_scores_json, completed_at FROM assessment_attempts WHERE user_id = ? ORDER BY completed_at DESC")
    .all(user.id) as Array<{
    assessment_slug: string;
    title: string;
    score_percent: number;
    passed: number;
    topic_scores_json: string;
    completed_at: string;
  }>;

  const activities = db
    .prepare("SELECT * FROM daily_activity WHERE user_id = ? ORDER BY activity_date DESC LIMIT 28")
    .all(user.id) as Array<{
    activity_date: string;
    seconds_spent: number;
    problems_solved: number;
    lessons_completed: number;
    xp_earned: number;
  }>;

  const groups = db
    .prepare(
      `SELECT g.id, g.name, g.invite_code, g.daily_target_problems,
              (SELECT COUNT(*) FROM study_group_members m2 WHERE m2.group_id = g.id) as member_count
       FROM study_group_members m
       JOIN study_groups g ON g.id = m.group_id
       WHERE m.user_id = ?`
    )
    .all(user.id) as Array<{ id: string; name: string; invite_code: string; daily_target_problems: number; member_count: number }>;

  // Day-by-day stats
  const dayStats = DAY_METADATA.map((dm) => {
    const dayLessons = ALL_LESSONS.filter((l) => l.day === dm.day);
    const dayProbs = ALL_PROBLEMS.filter((p) => p.day === dm.day);
    const lDone = dayLessons.filter((l) => completedLessonSet.has(l.slug)).length;
    const pDone = dayProbs.filter((p) => solvedSet.has(p.slug)).length;
    const pct = Math.round(((lDone + pDone) / (dayLessons.length + dayProbs.length)) * 100);
    return {
      day: dm.day,
      title: dm.shortTitle,
      lessonsCompleted: lDone,
      lessonsTotal: dayLessons.length,
      problemsSolved: pDone,
      problemsTotal: dayProbs.length,
      percent: pct,
    };
  });

  // Determine current learning day (first incomplete day, else 5)
  const currentDay = dayStats.find((d) => d.percent < 100)?.day ?? 5;

  // Next recommended lesson
  const nextLesson =
    ALL_LESSONS.find((l) => !completedLessonSet.has(l.slug)) || ALL_LESSONS[ALL_LESSONS.length - 1];

  // Topic accuracy calculation (real data only)
  const topicAgg: Record<string, { attempts: number; accepted: number }> = {};
  for (const s of submissions) {
    if (!topicAgg[s.topic]) topicAgg[s.topic] = { attempts: 0, accepted: 0 };
    topicAgg[s.topic].attempts += 1;
    if (s.status === "accepted") topicAgg[s.topic].accepted += 1;
  }
  const topicMastery = Object.entries(topicAgg).map(([topic, stats]) => ({
    topic,
    attempts: stats.attempts,
    accepted: stats.accepted,
    accuracy: Math.round((stats.accepted / stats.attempts) * 100),
  }));

  const weakTopics = topicMastery
    .filter((t) => t.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5);
  const strongTopics = topicMastery
    .filter((t) => t.accuracy >= 80)
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 5);

  const totalAttempts = submissions.length;
  const totalAccepted = submissions.filter((s) => s.status === "accepted").length;
  const accuracyPercent = totalAttempts ? Math.round((totalAccepted / totalAttempts) * 100) : 0;

  const totalTimeSeconds =
    activities.reduce((acc, a) => acc + (a.seconds_spent || 0), 0) +
    lessonsDone.reduce((acc, l) => acc + (l.time_spent_seconds || 0), 0);

  const overallPercent = Math.round(
    ((completedLessonSet.size + solvedSet.size + debugDone.length + projectsDone.filter((p) => p.completed).length) /
      (ALL_LESSONS.length + ALL_PROBLEMS.length + DEBUGGING_CHALLENGES.length + PROJECTS.filter((p) => p.kind === "guided").length)) *
      100
  );

  // Build 14-day heatmap array with real values
  const actMap = new Map(activities.map((a) => [a.activity_date, a]));
  const heatmap = [];
  for (let i = 13; i >= 0; i--) {
    const dt = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const a = actMap.get(dt);
    heatmap.push({
      date: dt,
      label: new Date(dt + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      xp: a?.xp_earned || 0,
      solved: a?.problems_solved || 0,
      lessons: a?.lessons_completed || 0,
    });
  }

  return NextResponse.json({
    user,
    currentDay,
    overallPercent,
    lessonsCompleted: completedLessonSet.size,
    lessonsTotal: ALL_LESSONS.length,
    problemsSolved: solvedSet.size,
    problemsTotal: ALL_PROBLEMS.length,
    independentSolved: independentSolved.size,
    debugCompleted: debugDone.length,
    debugTotal: DEBUGGING_CHALLENGES.length,
    projectsCompleted: projectsDone.filter((p) => p.completed).length,
    projectsTotal: PROJECTS.filter((p) => p.kind === "guided").length,
    accuracyPercent,
    totalAttempts,
    totalTimeSeconds,
    dayStats,
    nextLesson: { slug: nextLesson.slug, title: nextLesson.title, day: nextLesson.day, topic: nextLesson.topic },
    recentSubmissions: submissions.slice(0, 8),
    assessmentAttempts: attempts.slice(0, 8),
    topicMastery,
    weakTopics,
    strongTopics,
    groups,
    heatmap,
    completedLessonSlugs: Array.from(completedLessonSet),
    solvedProblemSlugs: Array.from(solvedSet),
  });
}
