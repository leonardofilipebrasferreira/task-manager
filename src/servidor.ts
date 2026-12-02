import express from "express";
import type { NextFunction, Request, Response } from "express";
import { adicionar, alternar, apagar, listar } from "./tarefas.js";
import { categoriaValida } from "./categorias.js";
import { criarSessao, entrar, quemEsta, registar, sair } from "./contas.js";
import { palavraPasseForte } from "./palavraPasse.js";

const app = express();
app.use(express.json());

// ---------- Cookie da sessão ----------
// O cookie é "HttpOnly": o código do browser não o consegue ler, só o servidor.

function lerToken(req: Request): string | null {
  const cookies = req.headers.cookie ?? "";
  const encontrado = cookies.split("; ").find((c) => c.startsWith("sessao="));
  return encontrado ? encontrado.slice("sessao=".length) : null;
}

function enviarCookie(res: Response, token: string, dias: number) {
  res.cookie("sessao", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // só por https quando estiver online
    maxAge: dias * 86_400_000,
  });
}

// ---------- Contas ----------

function validarDados(req: Request, res: Response): { email: string; palavraPasse: string } | null {
  const email = req.body?.email;
  const palavraPasse = req.body?.palavraPasse;
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ erro: "Escreve um email válido." });
    return null;
  }
  if (typeof palavraPasse !== "string" || palavraPasse === "") {
    res.status(400).json({ erro: "Escreve a palavra-passe." });
    return null;
  }
  return { email, palavraPasse };
}

app.post("/contas/registar", (req, res) => {
  const dados = validarDados(req, res);
  if (!dados) return;
  // As regras só se confirmam ao criar conta (ao entrar, basta estar certa).
  if (!palavraPasseForte(dados.palavraPasse)) {
    res.status(400).json({ erro: "A palavra-passe não cumpre todas as regras." });
    return;
  }
  const resultado = registar(dados.email, dados.palavraPasse);
  if (resultado === "email-repetido") {
    res.status(409).json({ erro: "Este email já está registado." });
    return;
  }
  const { token, dias } = criarSessao(resultado.id);
  enviarCookie(res, token, dias);
  res.status(201).json(resultado);
});

app.post("/contas/entrar", (req, res) => {
  const dados = validarDados(req, res);
  if (!dados) return;
  const utilizador = entrar(dados.email, dados.palavraPasse);
  if (!utilizador) {
    // Não dizemos qual dos dois está errado, para não ajudar quem tenta adivinhar.
    res.status(401).json({ erro: "Email ou palavra-passe errados." });
    return;
  }
  const { token, dias } = criarSessao(utilizador.id);
  enviarCookie(res, token, dias);
  res.json(utilizador);
});

app.post("/contas/sair", (req, res) => {
  const token = lerToken(req);
  if (token) sair(token);
  res.clearCookie("sessao");
  res.status(204).end();
});

app.get("/contas/eu", (req, res) => {
  const token = lerToken(req);
  const utilizador = token ? quemEsta(token) : null;
  if (!utilizador) {
    res.status(401).json({ erro: "Sem sessão iniciada." });
    return;
  }
  res.json(utilizador);
});

// ---------- Porteiro: sem sessão, não há tarefas ----------

function exigirSessao(req: Request, res: Response, seguinte: NextFunction) {
  const token = lerToken(req);
  const utilizador = token ? quemEsta(token) : null;
  if (!utilizador) {
    res.status(401).json({ erro: "Sem sessão iniciada." });
    return;
  }
  res.locals.utilizadorId = utilizador.id;
  seguinte();
}

app.use("/tarefas", exigirSessao);

// ---------- Tarefas ----------

app.get("/tarefas", (req, res) => {
  res.json(listar(res.locals.utilizadorId));
});

app.post("/tarefas", (req, res) => {
  const dono = res.locals.utilizadorId;
  const titulo = req.body?.titulo;
  if (typeof titulo !== "string" || titulo.trim() === "") {
    res.status(400).json({ erro: "O título é obrigatório." });
    return;
  }
  const categoria = req.body?.categoria ?? "Pessoal";
  if (typeof categoria !== "string" || !categoriaValida(categoria)) {
    res.status(400).json({ erro: "Categoria inválida." });
    return;
  }
  const data = req.body?.data || null;
  if (data !== null && (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data))) {
    res.status(400).json({ erro: "Data inválida." });
    return;
  }
  adicionar(dono, titulo.trim(), categoria, data);
  res.status(201).json(listar(dono));
});

app.patch("/tarefas/:id/alternar", (req, res) => {
  const dono = res.locals.utilizadorId;
  alternar(dono, Number(req.params.id));
  res.json(listar(dono));
});

app.delete("/tarefas/:id", (req, res) => {
  const dono = res.locals.utilizadorId;
  apagar(dono, Number(req.params.id));
  res.json(listar(dono));
});

// ---------- Ecrã (só online) ----------
// Depois de "npm run build", o ecrã fica na pasta dist e é o próprio servidor que o mostra.

app.use(express.static("dist"));
app.get("/{*resto}", (req, res) => {
  res.sendFile("index.html", { root: "dist" });
});

const PORTA = Number(process.env.PORT ?? 3000);
app.listen(PORTA, () => {
  console.log(`Servidor a correr em http://localhost:${PORTA}`);
});
