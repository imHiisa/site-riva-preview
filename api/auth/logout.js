const { COOKIE_NAME, clearSessionCookie } = require("../../lib/account-session");

module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido." });
  const origin = req.headers.origin;
  const protocol = req.headers["x-forwarded-proto"] || (process.env.NODE_ENV === "production" ? "https" : "http");
  if (!origin || origin !== `${protocol}://${req.headers.host}`) return res.status(403).json({ error: "Origem da solicitação não autorizada." });
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; ${clearSessionCookie(req)}`);
  return res.status(200).json({ signedOut: true });
};
