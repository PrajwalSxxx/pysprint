import crypto from "crypto";

export const safeId = () => crypto.randomUUID();
