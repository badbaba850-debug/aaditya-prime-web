import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "aaditya_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function readEnvFallback(): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    const envPath = path.join(process.cwd(), ".env.local");
    if (!fs.existsSync(envPath)) return result;
    const raw = fs.readFileSync(envPath, "utf-8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim();
      result[k] = v;
    }
  } catch {
    // ignore read errors
  }
  return result;
}

function getEnvValue(key: string): string {
  if (process.env[key]) return process.env[key] as string;
  const fallback = readEnvFallback();
  return fallback[key] ?? "";
}

export function getAdminCredentials(): {
  email: string;
  password: string;
  secret: string;
} {
  return {
    email: getEnvValue("ADMIN_EMAIL").trim().toLowerCase(),
    password: getEnvValue("ADMIN_PASSWORD"),
    secret:
      getEnvValue("ADMIN_SESSION_SECRET") || "aaditya-prime-fallback-secret",
  };
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

export function createAdminSessionToken(email: string): string {
  const { secret } = getAdminCredentials();
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = Buffer.from(payload, "utf-8").toString("base64url");
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null
): { valid: boolean; email?: string } {
  if (!token) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return { valid: false };

  const { email: adminEmail, secret } = getAdminCredentials();
  const expectedSig = signPayload(payloadB64, secret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as { email?: string; exp?: number };
    if (!parsed.exp || Date.now() > parsed.exp) return { valid: false };
    if (!parsed.email || parsed.email !== adminEmail) return { valid: false };
    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}

export function isAdminRequest(req: NextRequest): boolean {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token).valid;
}
