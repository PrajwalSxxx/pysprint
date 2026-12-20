import { NextResponse } from "next/server";
import { getDb, mapUserRow, type DbUserRow } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { safeId } from "@/lib/server-utils";
import { AVATAR_COLORS } from "@/lib/utils";

export async function POST() {
  try {
    const db = getDb();
    const id = safeId();
    const now = new Date().toISOString();
    const suffix = id.slice(0, 4).toUpperCase();
    const displayName = `Guest ${suffix}`;
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    db.prepare(
      `INSERT INTO users (id, email, password_hash, display_name, avatar, avatar_color, is_guest, onboarding_completed, created_at, updated_at)
       VALUES (?, NULL, NULL, ?, 'GS', ?, 1, 0, ?, ?)`
    ).run(id, displayName, color, now, now);

    await createSession(id);
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as unknown as DbUserRow;
    return NextResponse.json({ user: mapUserRow(row) }, { status: 201 });
  } catch (err) {
    console.error("guest error", err);
    return NextResponse.json({ error: "Could not start guest session." }, { status: 500 });
  }
}
