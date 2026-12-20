import crypto from "crypto";

export function safeId(): string {
  return crypto.randomUUID();
}

export function generateCertCode(userId: string): string {
  const hash = crypto
    .createHash("sha256")
    .update(`${userId}:${Date.now()}:${crypto.randomBytes(8).toString("hex")}`)
    .digest("hex");
  return `PYS-${hash.slice(0, 4).toUpperCase()}-${hash.slice(4, 8).toUpperCase()}`;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!stored || !stored.includes(":")) return false;
  const [salt, keyHex] = stored.split(":");
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}
