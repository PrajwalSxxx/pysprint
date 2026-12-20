import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb, mapUserRow, type DbUserRow } from "@/lib/db";
import { initials } from "@/lib/utils";

const schema = z.object({
  displayName: z.string().min(2).max(40).optional(),
  avatarColor: z.string().optional(),
  theme: z.enum(["light", "dark"]).optional(),
  reducedMotion: z.boolean().optional(),
  dailyStudyHours: z.number().int().min(1).max(8).optional(),
  learningGoal: z.string().optional(),
  pythonLevel: z.string().optional(),
});

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
  }

  const db = getDb();
  const d = parsed.data;
  const now = new Date().toISOString();
  const newName = d.displayName?.trim() || user.displayName;
  db.prepare(
    `UPDATE users
     SET display_name = ?,
         avatar = ?,
         avatar_color = COALESCE(?, avatar_color),
         theme = COALESCE(?, theme),
         reduced_motion = COALESCE(?, reduced_motion),
         daily_study_hours = COALESCE(?, daily_study_hours),
         learning_goal = COALESCE(?, learning_goal),
         python_level = COALESCE(?, python_level),
         updated_at = ?
     WHERE id = ?`
  ).run(
    newName,
    initials(newName),
    d.avatarColor || null,
    d.theme || null,
    d.reducedMotion === undefined ? null : d.reducedMotion ? 1 : 0,
    d.dailyStudyHours ?? null,
    d.learningGoal || null,
    d.pythonLevel || null,
    now,
    user.id
  );

  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id) as unknown as DbUserRow;
  return NextResponse.json({ user: mapUserRow(row) });
}
