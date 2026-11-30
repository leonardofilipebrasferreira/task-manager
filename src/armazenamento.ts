import { DatabaseSync } from "node:sqlite";
import type { Tarefa } from "./tarefas.js";

const db = new DatabaseSync("tarefas.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    concluida INTEGER NOT NULL DEFAULT 0,
    categoria TEXT NOT NULL DEFAULT 'Pessoal',
    data TEXT
  )
`);

// Bases de dados antigas não têm as colunas novas: acrescenta-as uma vez.
const colunas = db.prepare("PRAGMA table_info(tarefas)").all();
const temColuna = (nome: string) => colunas.some((coluna) => coluna.name === nome);
if (!temColuna("categoria")) {
  db.exec("ALTER TABLE tarefas ADD COLUMN categoria TEXT NOT NULL DEFAULT 'Pessoal'");
}
if (!temColuna("data")) {
  db.exec("ALTER TABLE tarefas ADD COLUMN data TEXT");
}

export function lerTodas(): Tarefa[] {
  const linhas = db.prepare(`SELECT id, titulo, concluida, categoria, data FROM tarefas
     ORDER BY data IS NULL, data, id`).all();
  return linhas.map((linha) => ({
    id: Number(linha.id),
    titulo: String(linha.titulo),
    concluida: linha.concluida === 1,
    categoria: String(linha.categoria),
    data: linha.data === null ? null : String(linha.data),
  }));
}

export function inserir(titulo: string, categoria: string, data: string | null) {
  db.prepare("INSERT INTO tarefas (titulo, categoria, data) VALUES (?, ?, ?)").run(
    titulo,
    categoria,
    data,
  );
}

export function alternarConcluida(id: number) {
  db.prepare("UPDATE tarefas SET concluida = 1 - concluida WHERE id = ?").run(id);
}

export function remover(id: number) {
  db.prepare("DELETE FROM tarefas WHERE id = ?").run(id);
}
