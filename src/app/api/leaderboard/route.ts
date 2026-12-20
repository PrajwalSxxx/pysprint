import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ entries: [] });
  const { searchParams } = new URL(req.url);
  const groupId = searchParams.get("groupId");
  const db = getDb();

  if (groupId) {
    const isMember = db
      .prepare("SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?")
      .get(groupId, user.id);
    if (!isMember) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const entries = db
      .prepare(
        `SELECT u.id, u.display_name, u.avatar, u.avatar_color, u.xp, u.streak_days,
                (SELECT COUNT(DISTINCT problem_slug) FROM problem_submissions s WHERE s.user_id = u.id AND s.status = 'accepted') as problems_solved,
                (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.completed = 1) as lessons_completed
         FROM study_group_members m
         JOIN users u ON u.id = m.user_id
         WHERE m.group_id = ?
         ORDER BY u.xp DESC, problems_solved DESC`
      )
      .all(groupId);
    return NextResponse.json({ entries });
  }

  // Real users only — zero fake profiles!
  const entries = db
    .prepare(
      `SELECT u.id, u.display_name, u.avatar, u.avatar_color, u.xp, u.streak_days, u.is_guest,
              (SELECT COUNT(DISTINCT problem_slug) FROM problem_submissions s WHERE s.user_id = u.id AND s.status = 'accepted') as problems_solved,
              (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.completed = 1) as lessons_completed
       FROM users u
       WHERE u.xp > 0 OR u.id = ?
       ORDER BY u.xp DESC, problems_solved DESC
       LIMIT 50`
    )
    .all(user.id);
  return NextResponse.json({ entries });
}
