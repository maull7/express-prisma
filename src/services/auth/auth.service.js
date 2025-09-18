import bcrypt from "bcrypt";
import { createUser, findUserByEmail } from "./user.service.js";
import { signAccessToken, signRefreshToken, persistRefreshToken, isRefreshTokenActive, verifyRefreshToken, revokeRefreshToken } from "./token.service.js";

function addDays(d, days) {
  const dt = new Date(d);
  dt.setDate(dt.getDate() + days);
  return dt;
}

export async function register({ email, name, password }) {
  const exists = await findUserByEmail(email);
  if (exists) throw new Error("Email sudah terdaftar");
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await createUser({ email, name, passwordHash });
  const accessToken = signAccessToken({ sub: user.id, email: user.email });
  const refreshToken = signRefreshToken({ sub: user.id });
  await persistRefreshToken({
    token: refreshToken,
    userId: user.id,
    expiresAt: addDays(new Date(), 7)
  });
  return { user: { id: user.id, email: user.email, name: user.name }, accessToken, refreshToken };
}

export async function login({ email, password, ua, ip }) {
  const user = await findUserByEmail(email);
  if (!user) throw new Error("Kredensial salah");
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new Error("Kredensial salah");

  const accessToken = signAccessToken({ sub: user.id, email: user.email });
  const refreshToken = signRefreshToken({ sub: user.id });

  // simpan refresh token
  const expDays = parseInt((process.env.JWT_REFRESH_EXPIRES || "7d").replace("d",""), 10) || 7;
  await persistRefreshToken({
    token: refreshToken,
    userId: user.id,
    expiresAt: addDays(new Date(), expDays),
    userAgent: ua,
    ip
  });

  return { user: { id: user.id, email: user.email, name: user.name }, accessToken, refreshToken };
}

export async function refresh({ token }) {
  // validasi JWT dan cek token masih aktif di DB
  const payload = verifyRefreshToken(token);
  const active = await isRefreshTokenActive(token);
  if (!active) throw new Error("Refresh token tidak valid/expired");
  const accessToken = signAccessToken({ sub: payload.sub });
  return { accessToken };
}

export async function logout({ token }) {
  await revokeRefreshToken(token);
  return { message: "Logged out" };
}
