import { DatabaseSync } from "node:sqlite";
import type { Tarefa } from "./tarefas.js";

const db = new DatabaseSync("tarefas.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    concluida INTEGER NOT NULL DEFAULT 0
  )
`);

export function lerTodas(): Tarefa[] {
  const linhas = db.prepare("SELECT id, titulo, concluida FROM tarefas").all();
  return linhas.map((linha) => ({
    id: Number(linha.id),
    titulo: String(linha.titulo),
    concluida: linha.concluida === 1,
  }));
}

export function inserir(titulo: string) {
  db.prepare("INSERT INTO tarefas (titulo) VALUES (?)").run(titulo);
}

export function alternarConcluida(id: number) {
  db.prepare("UPDATE tarefas SET concluida = 1 - concluida WHERE id = ?").run(id);
}

export function remover(id: number) {
  db.prepare("DELETE FROM tarefas WHERE id = ?").run(id);
}
