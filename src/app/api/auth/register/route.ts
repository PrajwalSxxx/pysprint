import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, mapUserRow, type DbUserRow } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { hashPassword, safeId } from "@/lib/server-utils";
import { AVATAR_COLORS, initials } from "@/lib/utils";

const schema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  displayName: z.string().min(2, "Display name must be at least 2 characters.").max(40),
  avatarColor: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const db = getDb();
    const email = parsed.data.email.trim().toLowerCase();
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const id = safeId();
    const now = new Date().toISOString();
    const name = parsed.data.displayName.trim();
    const color = parsed.data.avatarColor || AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    db.prepare(
      `INSERT INTO users (id, email, password_hash, display_name, avatar, avatar_color, is_guest, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`
    ).run(id, email, hashPassword(parsed.data.password), name, initials(name), color, now, now);

    await createSession(id);
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as unknown as DbUserRow;
    return NextResponse.json({ user: mapUserRow(row) }, { status: 201 });
  } catch (err) {
    console.error("register error", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
