import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { safeId } from "@/lib/server-utils";
import { generateInviteCode } from "@/lib/utils";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ groups: [] });
  const db = getDb();
  const groups = db
    .prepare(
      `SELECT g.*, m.role,
              (SELECT COUNT(*) FROM study_group_members m2 WHERE m2.group_id = g.id) as member_count
       FROM study_group_members m
       JOIN study_groups g ON g.id = m.group_id
       WHERE m.user_id = ?
       ORDER BY g.created_at DESC`
    )
    .all(user.id);
  return NextResponse.json({ groups });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (name.length < 2) return NextResponse.json({ error: "Group name must be at least 2 characters." }, { status: 400 });

  const db = getDb();
  const id = safeId();
  const inviteCode = generateInviteCode();
  const now = new Date().toISOString();

  db.prepare(
    "INSERT INTO study_groups (id, name, description, invite_code, created_by, daily_target_problems, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, name.slice(0, 60), String(body.description || "").slice(0, 240), inviteCode, user.id, Number(body.dailyTargetProblems) || 5, now);

  db.prepare(
    "INSERT INTO study_group_members (group_id, user_id, role, joined_at) VALUES (?, ?, 'admin', ?)"
  ).run(id, user.id, now);

  return NextResponse.json({
    group: { id, name, description: body.description || "", invite_code: inviteCode, member_count: 1, role: "admin" },
  }, { status: 201 });
}
