import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, mapUserRow, type DbUserRow } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/server-utils";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
    }

    const db = getDb();
    const email = parsed.data.email.trim().toLowerCase();
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as DbUserRow | undefined;

    if (!row || !row.password_hash || !verifyPassword(parsed.data.password, row.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await createSession(row.id);
    return NextResponse.json({ user: mapUserRow(row) });
  } catch (err) {
    console.error("login error", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
