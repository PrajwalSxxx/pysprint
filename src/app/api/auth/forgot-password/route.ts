import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/server-utils";

const reqSchema = z.object({
  email: z.string().email(),
  newPassword: z.string().min(6).optional(),
  resetToken: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = reqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    const db = getDb();
    const email = parsed.data.email.trim().toLowerCase();

    if (parsed.data.resetToken && parsed.data.newPassword) {
      const row = db
        .prepare("SELECT * FROM password_resets WHERE token = ? AND used = 0 AND expires_at > ?")
        .get(parsed.data.resetToken, new Date().toISOString()) as { user_id: string } | undefined;
      if (!row) {
        return NextResponse.json({ error: "Reset token is invalid or expired." }, { status: 400 });
      }
      db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(
        hashPassword(parsed.data.newPassword),
        new Date().toISOString(),
        row.user_id
      );
      db.prepare("UPDATE password_resets SET used = 1 WHERE token = ?").run(parsed.data.resetToken);
      return NextResponse.json({ ok: true, message: "Password updated successfully. You can now log in." });
    }

    const user = db.prepare("SELECT id FROM users WHERE email = ?").get(email) as { id: string } | undefined;
    if (!user) {
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a reset link has been prepared.",
      });
    }

    const token = crypto.randomBytes(16).toString("hex");
    const expires = new Date(Date.now() + 3600000).toISOString();
    db.prepare(
      "INSERT INTO password_resets (token, user_id, expires_at, used, created_at) VALUES (?, ?, ?, 0, ?)"
    ).run(token, user.id, expires, new Date().toISOString());

    // Local development helper: returns token because no SMTP server is configured by default
    return NextResponse.json({
      ok: true,
      message: "No email SMTP provider configured in local mode. Use the generated recovery token below to reset your password.",
      devResetToken: token,
    });
  } catch (err) {
    console.error("forgot-password error", err);
    return NextResponse.json({ error: "Password reset request failed." }, { status: 500 });
  }
}
