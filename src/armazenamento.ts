import { DatabaseSync } from "node:sqlite";
import type { Tarefa } from "./tarefas.js";

const db = new DatabaseSync("tarefas.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    concluida INTEGER NOT NULL DEFAULT 0,
    categoria TEXT NOT NULL DEFAULT 'Pessoal'
  )
`);

// A base de dados antiga não tem a coluna categoria: acrescenta-a uma vez.
const colunas = db.prepare("PRAGMA table_info(tarefas)").all();
if (!colunas.some((coluna) => coluna.name === "categoria")) {
  db.exec("ALTER TABLE tarefas ADD COLUMN categoria TEXT NOT NULL DEFAULT 'Pessoal'");
}

export function lerTodas(): Tarefa[] {
  const linhas = db.prepare("SELECT id, titulo, concluida, categoria FROM tarefas").all();
  return linhas.map((linha) => ({
    id: Number(linha.id),
    titulo: String(linha.titulo),
    concluida: linha.concluida === 1,
    categoria: String(linha.categoria),
  }));
}

export function inserir(titulo: string, categoria: string) {
  db.prepare("INSERT INTO tarefas (titulo, categoria) VALUES (?, ?)").run(titulo, categoria);
}

export function alternarConcluida(id: number) {
  db.prepare("UPDATE tarefas SET concluida = 1 - concluida WHERE id = ?").run(id);
}

export function remover(id: number) {
  db.prepare("DELETE FROM tarefas WHERE id = ?").run(id);
}
