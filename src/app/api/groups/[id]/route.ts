import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const db = getDb();

  const isMember = db
    .prepare("SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?")
    .get(id, user.id);
  if (!isMember) return NextResponse.json({ error: "Not a member of this group." }, { status: 403 });

  const group = db.prepare("SELECT * FROM study_groups WHERE id = ?").get(id);
  const members = db
    .prepare(
      `SELECT u.id, u.display_name, u.avatar, u.avatar_color, u.xp, u.streak_days, m.role, m.joined_at,
              (SELECT COUNT(DISTINCT problem_slug) FROM problem_submissions s WHERE s.user_id = u.id AND s.status = 'accepted') as problems_solved,
              (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.completed = 1) as lessons_completed
       FROM study_group_members m
       JOIN users u ON u.id = m.user_id
       WHERE m.group_id = ?
       ORDER BY u.xp DESC`
    )
    .all(id);

  const messages = db
    .prepare(
      `SELECT msg.id, msg.content, msg.created_at, u.id as user_id, u.display_name, u.avatar, u.avatar_color
       FROM study_group_messages msg
       JOIN users u ON u.id = msg.user_id
       WHERE msg.group_id = ?
       ORDER BY msg.created_at ASC
       LIMIT 100`
    )
    .all(id);

  const challenges = db
    .prepare(
      `SELECT c.*, u.display_name as creator_name,
              (SELECT COUNT(DISTINCT s.user_id)
               FROM problem_submissions s
               JOIN study_group_members gm ON gm.user_id = s.user_id AND gm.group_id = c.group_id
               WHERE s.problem_slug = c.problem_slug AND s.status = 'accepted') as solved_count
       FROM friend_challenges c
       JOIN users u ON u.id = c.created_by
       WHERE c.group_id = ?
       ORDER BY c.created_at DESC`
    )
    .all(id);

  return NextResponse.json({ group, members, messages, challenges });
}
