import jwt from "jsonwebtoken";
import { prisma } from "../../../config/prisma.js";

const accessSecret = process.env.JWT_ACCESS_SECRET;
const refreshSecret = process.env.JWT_REFRESH_SECRET;

export function signAccessToken(payload) {
  return jwt.sign(payload, accessSecret, { expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m" });
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, refreshSecret, { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, accessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, refreshSecret);
}

export async function persistRefreshToken({ token, userId, expiresAt, userAgent, ip }) {
  return prisma.refreshToken.create({
    data: { token, userId, expiresAt, userAgent, ip }
  });
}

export async function revokeRefreshToken(token) {
  return prisma.refreshToken.update({
    where: { token },
    data: { revokedAt: new Date() }
  });
}

export async function isRefreshTokenActive(token) {
  const row = await prisma.refreshToken.findUnique({ where: { token } });
  if (!row) return false;
  if (row.revokedAt) return false;
  if (row.expiresAt < new Date()) return false;
  return true;
}
