import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const code = String(body.inviteCode || "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "Please enter an invite code." }, { status: 400 });

  const db = getDb();
  const group = db.prepare("SELECT * FROM study_groups WHERE invite_code = ?").get(code) as { id: string; name: string } | undefined;
  if (!group) return NextResponse.json({ error: "No study group found with that invite code." }, { status: 404 });

  const exists = db
    .prepare("SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?")
    .get(group.id, user.id);

  if (!exists) {
    db.prepare(
      "INSERT INTO study_group_members (group_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?)"
    ).run(group.id, user.id, new Date().toISOString());
  }

  return NextResponse.json({ ok: true, group });
}
