import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "snow_admin";

function getPassword(): string | undefined {
  return process.env.ADMIN_PASSWORD;
}

/**
 * The cookie holds a hash of the password, never the password itself, so a
 * leaked cookie doesn't reveal the credential. It can't be forged without
 * knowing the password.
 */
function tokenFor(password: string): string {
  return createHash("sha256").update(`snow-admin:${password}`).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function checkPassword(candidate: string): string | null {
  const password = getPassword();
  if (!password) return null;
  if (!safeEqual(candidate, password)) return null;
  return tokenFor(password);
}

export async function isAuthed(): Promise<boolean> {
  const password = getPassword();
  if (!password) return false;
  const store = await cookies();
  const cookie = store.get(ADMIN_COOKIE)?.value;
  if (!cookie) return false;
  return safeEqual(cookie, tokenFor(password));
}

export function isAdminConfigured(): boolean {
  return Boolean(getPassword());
}
