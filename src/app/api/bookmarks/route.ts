import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { safeId } from "@/lib/server-utils";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ bookmarks: [] });
  const db = getDb();
  const bookmarks = db
    .prepare("SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id);
  return NextResponse.json({ bookmarks });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.itemType || !body.itemSlug || !body.title) {
    return NextResponse.json({ error: "Missing bookmark fields" }, { status: 400 });
  }
  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_slug = ?")
    .get(user.id, body.itemType, body.itemSlug) as { id: string } | undefined;

  if (existing) {
    db.prepare("DELETE FROM bookmarks WHERE id = ?").run(existing.id);
    return NextResponse.json({ bookmarked: false });
  }
  db.prepare(
    "INSERT INTO bookmarks (id, user_id, item_type, item_slug, title, subtitle, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(safeId(), user.id, body.itemType, body.itemSlug, body.title, body.subtitle || "", new Date().toISOString());
  return NextResponse.json({ bookmarked: true });
}
