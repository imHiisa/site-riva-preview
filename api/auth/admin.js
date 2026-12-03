const { readSession } = require("../../lib/account-session");

const json = (res, status, body) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Cookie");
  res.status(status).json(body);
};

module.exports = function handler(req, res) {
  if (req.method !== "GET") return json(res, 405, { error: "Método não permitido." });

  const secret = process.env.RIVA_SESSION_SECRET;
  const allowedEmails = new Set(
    (process.env.RIVA_ADMIN_EMAILS || "")
      .split(",")
      .map(email => email.trim().toLowerCase())
      .filter(Boolean)
  );
  if (!secret || secret.length < 32 || !allowedEmails.size) {
    return json(res, 503, { error: "O acesso administrativo ainda não foi configurado." });
  }

  const user = readSession(req, secret);
  if (!user) return json(res, 401, { error: "Entre com sua conta autorizada para acessar a gestão." });
  if (!allowedEmails.has(user.email.toLowerCase())) {
    return json(res, 403, { error: "Esta conta Google não está autorizada a acessar a gestão da loja." });
  }

  return json(res, 200, { authorized: true, user: { email: user.email, name: user.name } });
};
