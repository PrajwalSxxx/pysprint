import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { awardXpOnce, getDb } from "@/lib/db";
import { getProjectBySlug } from "@/lib/curriculum";
import { XP_RULES } from "@/lib/utils";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ progress: null });
  const { slug } = await context.params;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM project_progress WHERE user_id = ? AND project_slug = ?")
    .get(user.id, slug);
  return NextResponse.json({ progress: row || null });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await context.params;
  const project = getProjectBySlug(slug);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const body = await req.json();
  const milestones: string[] = Array.isArray(body.completedMilestones) ? body.completedMilestones : [];
  const allDone = milestones.length >= project.milestones.length || Boolean(body.completed);
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(
    `INSERT INTO project_progress (user_id, project_slug, completed_milestones_json, saved_code, completed, completed_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, project_slug) DO UPDATE SET
       completed_milestones_json = excluded.completed_milestones_json,
       saved_code = COALESCE(excluded.saved_code, saved_code),
       completed = MAX(completed, excluded.completed),
       completed_at = COALESCE(completed_at, excluded.completed_at),
       updated_at = excluded.updated_at`
  ).run(user.id, slug, JSON.stringify(milestones), body.code ?? null, allDone ? 1 : 0, allDone ? now : null, now);

  let xpAwarded = 0;
  for (const mId of milestones) {
    if (awardXpOnce(user.id, `proj_m:${slug}:${mId}`, XP_RULES.projectMilestone, `Milestone in ${project.title}`)) {
      xpAwarded += XP_RULES.projectMilestone;
    }
  }
  if (allDone) {
    if (awardXpOnce(user.id, `proj_done:${slug}`, XP_RULES.projectComplete, `Completed project: ${project.title}`)) {
      xpAwarded += XP_RULES.projectComplete;
    }
  }
  return NextResponse.json({ ok: true, completed: allDone, xpAwarded });
}
