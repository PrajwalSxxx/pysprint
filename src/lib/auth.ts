import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { getDb, mapUserRow, type DbUserRow } from "./db";
import type { UserProfile } from "./types";

const SESSION_COOKIE = "pysprint_session";
const SESSION_DAYS = 30;

export async function createSession(userId: string): Promise<string> {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 86400000);

  db.prepare(
    "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).run(token, userId, expires.toISOString(), now.toISOString());

  const hdrs = await headers();
  const proto = hdrs.get("x-forwarded-proto") || "";
  const isHttps = proto === "https";

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    expires,
  });

  return token;
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      const db = getDb();
      db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    } catch {
      // ignore
    }
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`
    )
    .get(token, new Date().toISOString()) as DbUserRow | undefined;

  if (!row) return null;
  return mapUserRow(row);
}

export async function requireUser(): Promise<UserProfile | null> {
  return getSessionUser();
}
