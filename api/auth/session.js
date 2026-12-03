const { readSession } = require("../../lib/account-session");

module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "Método não permitido." });
  const secret = process.env.RIVA_SESSION_SECRET;
  const user = secret ? readSession(req, secret) : null;
  if (!user) return res.status(401).json({ authenticated: false });
  return res.status(200).json({ authenticated: true, user });
};
