import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getProblemBySlug } from "@/lib/curriculum";
import { safeId } from "@/lib/server-utils";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const db = getDb();

  const isMember = db
    .prepare("SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?")
    .get(id, user.id);
  if (!isMember) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const problem = getProblemBySlug(body.problemSlug);
  if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });

  const chId = safeId();
  const now = new Date().toISOString();
  const title = String(body.title || `Solve: ${problem.title}`).slice(0, 100);
  db.prepare(
    "INSERT INTO friend_challenges (id, group_id, created_by, title, problem_slug, due_date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(chId, id, user.id, title, problem.slug, body.dueDate || null, now);

  return NextResponse.json({ id: chId, title, problem_slug: problem.slug, created_at: now }, { status: 201 });
}
