import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { compare, hash } from "bcryptjs";
import { cookies } from "next/headers";

const TOKEN_COOKIE = "sv_token";
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length > 0) return secret;
  if (process.env.NODE_ENV !== "production") return "dev-secret-not-for-production";
  throw new Error("JWT_SECRET is not set");
}

export type JwtPayload = { userId: string; exp: number };

export async function hashPassword(plain: string) {
  return hash(plain, 10);
}

export async function verifyPassword(plain: string, hashed: string) {
  return compare(plain, hashed);
}

export function signToken(userId: string, expiresIn: string | number = "7d") {
  const secret = getJwtSecret();
  return jwt.sign({ userId } as Partial<JwtPayload>, secret, { expiresIn } as SignOptions);
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const secret = getJwtSecret();
    return jwt.verify(token, secret) as JwtPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(TOKEN_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export async function readSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value ?? null;
}
