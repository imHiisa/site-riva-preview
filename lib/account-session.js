const { createHmac, timingSafeEqual } = require("node:crypto");

const COOKIE_NAME = "riva_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function encode(value) {
  return Buffer.from(value).toString("base64url");
}

function cookieValue(req, name = COOKIE_NAME) {
  const cookieHeader = req.headers.cookie || "";
  for (const part of cookieHeader.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return value.join("=");
  }
  return "";
}

function createSession(user, secret) {
  const payload = encode(JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }));
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function readSession(req, secret) {
  const token = cookieValue(req);
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;
  const expected = createHmac("sha256", secret).update(payload).digest();
  let received;
  try { received = Buffer.from(signature, "base64url"); } catch { return null; }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!session.sub || !session.email || !session.exp || session.exp <= Math.floor(Date.now() / 1000)) return null;
    const { exp, ...user } = session;
    return user;
  } catch {
    return null;
  }
}

function cookieOptions(req) {
  const secure = process.env.NODE_ENV === "production" || req.headers["x-forwarded-proto"] === "https";
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secure ? "; Secure" : ""}`;
}

function clearSessionCookie(req) {
  const secure = process.env.NODE_ENV === "production" || req.headers["x-forwarded-proto"] === "https";
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}

module.exports = { COOKIE_NAME, createSession, readSession, cookieOptions, clearSessionCookie };
