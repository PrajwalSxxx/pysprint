import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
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
  const content = String(body.content || "").trim().slice(0, 1000);
  if (!content) return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });

  const msgId = safeId();
  const now = new Date().toISOString();
  db.prepare(
    "INSERT INTO study_group_messages (id, group_id, user_id, content, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(msgId, id, user.id, content, now);

  return NextResponse.json({
    message: {
      id: msgId,
      content,
      created_at: now,
      user_id: user.id,
      display_name: user.displayName,
      avatar: user.avatar,
      avatar_color: user.avatarColor,
    },
  }, { status: 201 });
}
