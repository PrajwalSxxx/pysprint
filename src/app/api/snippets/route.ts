import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { safeId } from "@/lib/server-utils";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ snippets: [] });
  const db = getDb();
  const snippets = db
    .prepare("SELECT * FROM code_snippets WHERE user_id = ? ORDER BY updated_at DESC")
    .all(user.id);
  return NextResponse.json({ snippets });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const title = (body.title || "Untitled snippet").slice(0, 80);
  const code = String(body.code || "");
  const stdinText = String(body.stdinText || "");
  const now = new Date().toISOString();
  const db = getDb();
  const id = safeId();

  db.prepare(
    "INSERT INTO code_snippets (id, user_id, title, code, stdin_text, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, user.id, title, code, stdinText, now, now);

  return NextResponse.json({ id, title, code, stdinText, updated_at: now }, { status: 201 });
}
