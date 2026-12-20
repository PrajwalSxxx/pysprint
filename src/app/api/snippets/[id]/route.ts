import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM code_snippets WHERE id = ? AND user_id = ?").run(id, user.id);
  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json();
  const db = getDb();
  db.prepare(
    "UPDATE code_snippets SET title = COALESCE(?, title), code = COALESCE(?, code), stdin_text = COALESCE(?, stdin_text), updated_at = ? WHERE id = ? AND user_id = ?"
  ).run(body.title || null, body.code ?? null, body.stdinText ?? null, new Date().toISOString(), id, user.id);
  return NextResponse.json({ ok: true });
}
