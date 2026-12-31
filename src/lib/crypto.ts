import crypto from "crypto";

export function generateInviteToken(): { raw: string; hash: string; hint: string } {
  const raw = crypto.randomBytes(24).toString("base64url");
  const hash = hashInviteToken(raw);
  const hint = raw.slice(-6);
  return { raw, hash, hint };
}

export function hashInviteToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}
