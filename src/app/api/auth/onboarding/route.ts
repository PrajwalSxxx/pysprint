import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb, mapUserRow, type DbUserRow } from "@/lib/db";

const schema = z.object({
  pythonLevel: z.enum(["beginner", "basic", "intermediate"]),
  learningGoal: z.enum(["exam", "placement", "interview", "logic", "general"]),
  dailyStudyHours: z.number().int().min(1).max(8),
  studyMode: z.enum(["solo", "friends"]),
  displayName: z.string().min(2).max(40).optional(),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid onboarding preferences." }, { status: 400 });
  }

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE users
     SET python_level = ?, learning_goal = ?, daily_study_hours = ?, study_mode = ?,
         display_name = COALESCE(?, display_name), onboarding_completed = 1, updated_at = ?
     WHERE id = ?`
  ).run(
    parsed.data.pythonLevel,
    parsed.data.learningGoal,
    parsed.data.dailyStudyHours,
    parsed.data.studyMode,
    parsed.data.displayName || null,
    now,
    user.id
  );

  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id) as unknown as DbUserRow;
  return NextResponse.json({ user: mapUserRow(row) });
}
