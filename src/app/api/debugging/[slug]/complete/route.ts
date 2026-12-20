import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { awardXpOnce, getDb } from "@/lib/db";
import { getDebuggingBySlug } from "@/lib/curriculum";
import { XP_RULES } from "@/lib/utils";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await context.params;
  const item = getDebuggingBySlug(slug);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const completed = Boolean(body.completed);
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(
    `INSERT INTO debugging_progress (user_id, debug_slug, completed, saved_code, attempts, completed_at)
     VALUES (?, ?, ?, ?, 1, ?)
     ON CONFLICT(user_id, debug_slug) DO UPDATE SET
       completed = MAX(completed, excluded.completed),
       saved_code = excluded.saved_code,
       attempts = attempts + 1,
       completed_at = COALESCE(completed_at, excluded.completed_at)`
  ).run(user.id, slug, completed ? 1 : 0, body.code || "", completed ? now : null);

  let xpAwarded = 0;
  if (completed && awardXpOnce(user.id, `debug:${slug}`, XP_RULES.debugComplete, `Fixed debug bug: ${item.title}`)) {
    xpAwarded = XP_RULES.debugComplete;
  }
  return NextResponse.json({ ok: true, xpAwarded });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ progress: [] });
  const db = getDb();
  const progress = db.prepare("SELECT * FROM debugging_progress WHERE user_id = ?").all(user.id);
  return NextResponse.json({ progress });
}
