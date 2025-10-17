import { prisma } from "@/lib/db";
import { readSessionToken, verifyToken } from "@/lib/auth";

export async function getCurrentUser() {
  const token = await readSessionToken();
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true, locale: true, isVerified: true, avatarUrl: true },
  });
  return user;
}
