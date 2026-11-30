import express from "express";
import { adicionar, alternar, apagar, listar } from "./tarefas.js";
import { categoriaValida } from "./categorias.js";

const app = express();
app.use(express.json());

app.get("/tarefas", (req, res) => {
  res.json(listar());
});

app.post("/tarefas", (req, res) => {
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
  adicionar(titulo.trim(), categoria, data);
  res.status(201).json(listar());
});

app.patch("/tarefas/:id/alternar", (req, res) => {
  alternar(Number(req.params.id));
  res.json(listar());
});

app.delete("/tarefas/:id", (req, res) => {
  apagar(Number(req.params.id));
  res.json(listar());
});

app.listen(3000, () => {
  console.log("Servidor a correr em http://localhost:3000");
});
