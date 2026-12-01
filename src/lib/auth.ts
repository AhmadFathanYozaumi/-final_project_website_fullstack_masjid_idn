import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { SessionUser, UserRecord, UserRole } from "./types";

const SESSION_COOKIE_NAME = "masjid_alfurqon_session";
const SECRET =
  process.env.AUTH_SECRET ||
  "masjid-al-furqon-idn-luminous-sanctuary-local-dev-secret-2026";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHash] = stored.split(":");
  if (!salt || !originalHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHash, "hex");
  if (derived.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derived, originalBuf);
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", SECRET)
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const payload = {
    ...user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    const [encoded, signature] = token.split(".");
    if (!encoded || !signature) return null;
    const expected = signPayload(encoded);
    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionUser & { exp?: number };
    if (!decoded.id || !decoded.email || !decoded.role) return null;
    if (decoded.exp && decoded.exp < Date.now()) return null;

    return {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      whatsapp: decoded.whatsapp,
      category: decoded.category,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

export function toSessionUser(record: UserRecord): SessionUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    whatsapp: record.whatsapp,
    category: record.category,
    role: record.role,
  };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const cookieStore = await cookies();
  const token = createSessionToken(user);
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireSession(
  requiredRole?: UserRole
): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user) return null;
  if (requiredRole && user.role !== requiredRole) return null;
  return user;
}
