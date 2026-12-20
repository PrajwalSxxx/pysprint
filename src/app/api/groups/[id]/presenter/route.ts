import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();

  const member = db
    .prepare("SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?")
    .get(id, user.id);

  if (!member) {
    return NextResponse.json({ error: "Not a member of this study group" }, { status: 403 });
  }

  const row = db
    .prepare("SELECT * FROM study_room_presenter WHERE group_id = ?")
    .get(id) as
    | {
        group_id: string;
        presenter_user_id: string;
        lesson_slug: string;
        step_index: number;
        is_playing: number;
        updated_at: string;
      }
    | undefined;

  return NextResponse.json({
    presenterState: row || {
      group_id: id,
      presenter_user_id: user.id,
      lesson_slug: "d1-variables-data-types",
      step_index: 1,
      is_playing: 0,
      updated_at: new Date().toISOString(),
    },
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();

  const member = db
    .prepare("SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?")
    .get(id, user.id);

  if (!member) {
    return NextResponse.json({ error: "Not a member of this study group" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const lessonSlug =
    typeof body.lessonSlug === "string" && body.lessonSlug.trim()
      ? body.lessonSlug.trim()
      : "d1-variables-data-types";
  const stepIndex = Math.max(1, Math.min(20, Number(body.stepIndex) || 1));
  const isPlaying = body.isPlaying ? 1 : 0;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO study_room_presenter (group_id, presenter_user_id, lesson_slug, step_index, is_playing, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(group_id) DO UPDATE SET
       presenter_user_id = excluded.presenter_user_id,
       lesson_slug = excluded.lesson_slug,
       step_index = excluded.step_index,
       is_playing = excluded.is_playing,
       updated_at = excluded.updated_at`
  ).run(id, user.id, lessonSlug, stepIndex, isPlaying, now);

  return NextResponse.json({
    ok: true,
    presenterState: {
      group_id: id,
      presenter_user_id: user.id,
      lesson_slug: lessonSlug,
      step_index: stepIndex,
      is_playing: isPlaying,
      updated_at: now,
    },
  });
}
