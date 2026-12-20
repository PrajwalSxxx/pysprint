import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ draft: null, attempts: [] });
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const db = getDb();
  if (slug) {
    const draft = db
      .prepare("SELECT * FROM assessment_drafts WHERE user_id = ? AND assessment_slug = ?")
      .get(user.id, slug);
    const attempts = db
      .prepare("SELECT * FROM assessment_attempts WHERE user_id = ? AND assessment_slug = ? ORDER BY completed_at DESC")
      .all(user.id, slug);
    return NextResponse.json({ draft: draft || null, attempts });
  }
  const attempts = db
    .prepare("SELECT * FROM assessment_attempts WHERE user_id = ? ORDER BY completed_at DESC")
    .all(user.id);
  return NextResponse.json({ attempts });
}

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.assessmentSlug) return NextResponse.json({ error: "Missing slug" }, { status: 400 });

  const db = getDb();
  db.prepare(
    `INSERT INTO assessment_drafts (user_id, assessment_slug, answers_json, flagged_json, remaining_seconds, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, assessment_slug) DO UPDATE SET
       answers_json = excluded.answers_json,
       flagged_json = excluded.flagged_json,
       remaining_seconds = excluded.remaining_seconds,
       updated_at = excluded.updated_at`
  ).run(
    user.id,
    body.assessmentSlug,
    JSON.stringify(body.answers || {}),
    JSON.stringify(body.flagged || []),
    body.remainingSeconds ?? 1800,
    new Date().toISOString()
  );
  return NextResponse.json({ ok: true });
}
