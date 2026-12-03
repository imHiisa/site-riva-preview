const express = require("express");
const path = require("node:path");

const app = express();
const root = __dirname;
const port = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

app.all("/api/auth/google", require("./api/auth/google"));
app.all("/api/auth/session", require("./api/auth/session"));
app.all("/api/auth/logout", require("./api/auth/logout"));
app.all("/api/auth/admin", require("./api/auth/admin"));

app.get("/_health", (_req, res) => res.status(200).json({ ok: true }));

app.get(["/", "/index.html"], (_req, res) => res.sendFile(path.join(root, "index.html")));
app.get(["/produtos", "/produtos.html"], (_req, res) => res.sendFile(path.join(root, "produtos.html")));
app.get("/layout-alta-fidelidade.html", (_req, res) => res.sendFile(path.join(root, "layout-alta-fidelidade.html")));
app.get("/riva-site.css", (_req, res) => {
  res.setHeader("Content-Type", "text/css; charset=utf-8");
  res.sendFile(path.join(root, "riva-site.css"));
});
app.use("/imagens", express.static(path.join(root, "imagens"), { dotfiles: "deny", index: false, maxAge: "1d" }));

app.use((_req, res) => {
  res.status(404).type("html").send('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Página não encontrada · Riva</title><body style="font:16px Arial,sans-serif;max-width:680px;margin:12vh auto;padding:24px;color:#151d26"><h1>Página não encontrada</h1><p>O endereço pode ter mudado ou não existe.</p><a href="/">Voltar para a loja</a></body></html>');
});

app.listen(port, "0.0.0.0", () => console.log(`Riva web app listening on ${port}`));
