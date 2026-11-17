import express from "express";
import { adicionar, concluir, listar } from "./tarefas.js";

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
  adicionar(titulo.trim());
  res.status(201).json(listar());
});

app.patch("/tarefas/:id/concluir", (req, res) => {
  concluir(Number(req.params.id));
  res.json(listar());
});

app.listen(3000, () => {
  console.log("Servidor a correr em http://localhost:3000");
});
