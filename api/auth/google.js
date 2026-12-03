const { OAuth2Client } = require("google-auth-library");
const { COOKIE_NAME, createSession, cookieOptions } = require("../../lib/account-session");

const json = (res, status, body) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json(body);
};

function requestIsSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  const protocol = req.headers["x-forwarded-proto"] || (process.env.NODE_ENV === "production" ? "https" : "http");
  return origin === `${protocol}://${req.headers.host}`;
}

module.exports = async function handler(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.RIVA_SESSION_SECRET;
  if (req.method === "GET") return json(res, 200, { enabled: Boolean(clientId && secret && secret.length >= 32), clientId: clientId || "" });
  if (req.method !== "POST") return json(res, 405, { error: "Método não permitido." });
  if (!requestIsSameOrigin(req)) return json(res, 403, { error: "Origem da solicitação não autorizada." });
  if (!clientId || !secret || secret.length < 32) return json(res, 503, { error: "A autenticação ainda não está configurada." });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const credential = typeof body?.credential === "string" ? body.credential : "";
  if (!credential || credential.length > 16000) return json(res, 400, { error: "Credencial do Google inválida." });
  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({ idToken: credential, audience: clientId });
    const profile = ticket.getPayload();
    if (!profile?.sub || !profile.email || profile.email_verified !== true) return json(res, 401, { error: "Não foi possível validar esta conta Google." });

    const user = { sub: profile.sub, email: profile.email.toLowerCase(), name: profile.name || profile.given_name || "Cliente", picture: profile.picture || "", provider: "google" };
    const session = createSession(user, secret);
    res.setHeader("Set-Cookie", `${COOKIE_NAME}=${session}; ${cookieOptions(req)}`);
    return json(res, 200, { user });
  } catch {
    return json(res, 401, { error: "A autenticação com Google não foi concluída. Tente novamente." });
  }
};
