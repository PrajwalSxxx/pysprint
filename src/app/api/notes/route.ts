import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { safeId } from "@/lib/server-utils";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ notes: [] });
  const db = getDb();
  const notes = db
    .prepare("SELECT * FROM user_notes WHERE user_id = ? ORDER BY updated_at DESC")
    .all(user.id);
  return NextResponse.json({ notes });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const title = String(body.title || "").trim();
  const content = String(body.content || "").trim();
  if (!title || !content) return NextResponse.json({ error: "Title and content required" }, { status: 400 });

  const db = getDb();
  const id = safeId();
  const now = new Date().toISOString();
  db.prepare(
    "INSERT INTO user_notes (id, user_id, title, content, day_number, topic, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(id, user.id, title.slice(0, 120), content.slice(0, 20000), body.dayNumber || null, body.topic || null, now, now);

  return NextResponse.json({ id, title, content, day_number: body.dayNumber || null, topic: body.topic || null, updated_at: now }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const db = getDb();
  db.prepare("DELETE FROM user_notes WHERE id = ? AND user_id = ?").run(id, user.id);
  return NextResponse.json({ ok: true });
}
