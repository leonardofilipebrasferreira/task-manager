import { DatabaseSync } from "node:sqlite";
import type { Tarefa } from "./tarefas.js";

// Online, o ficheiro pode ficar noutro sítio (DB_FICHEIRO). Nos testes usa-se ":memory:".
const db = new DatabaseSync(process.env.DB_FICHEIRO ?? "tarefas.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS utilizadores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    palavra_passe TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessoes (
    token TEXT PRIMARY KEY,
    utilizador_id INTEGER NOT NULL REFERENCES utilizadores(id),
    expira TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    concluida INTEGER NOT NULL DEFAULT 0,
    categoria TEXT NOT NULL DEFAULT 'Pessoal',
    data TEXT,
    utilizador_id INTEGER REFERENCES utilizadores(id)
  );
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
if (!temColuna("utilizador_id")) {
  db.exec("ALTER TABLE tarefas ADD COLUMN utilizador_id INTEGER REFERENCES utilizadores(id)");
}

// ---------- Tarefas (cada uma pertence a um utilizador) ----------

export function lerTodas(utilizadorId: number): Tarefa[] {
  const linhas = db
    .prepare(
      `SELECT id, titulo, concluida, categoria, data FROM tarefas
       WHERE utilizador_id = ?
       ORDER BY data IS NULL, data, id`,
    )
    .all(utilizadorId);
  return linhas.map((linha) => ({
    id: Number(linha.id),
    titulo: String(linha.titulo),
    concluida: linha.concluida === 1,
    categoria: String(linha.categoria),
    data: linha.data === null ? null : String(linha.data),
  }));
}

export function inserir(utilizadorId: number, titulo: string, categoria: string, data: string | null) {
  db.prepare(
    "INSERT INTO tarefas (utilizador_id, titulo, categoria, data) VALUES (?, ?, ?, ?)",
  ).run(utilizadorId, titulo, categoria, data);
}

export function alternarConcluida(utilizadorId: number, id: number) {
  db.prepare(
    "UPDATE tarefas SET concluida = 1 - concluida WHERE id = ? AND utilizador_id = ?",
  ).run(id, utilizadorId);
}

export function remover(utilizadorId: number, id: number) {
  db.prepare("DELETE FROM tarefas WHERE id = ? AND utilizador_id = ?").run(id, utilizadorId);
}

// As tarefas de antes do login não têm dono: ficam para a primeira conta criada.
export function darTarefasSemDono(utilizadorId: number) {
  db.prepare("UPDATE tarefas SET utilizador_id = ? WHERE utilizador_id IS NULL").run(utilizadorId);
}

// ---------- Utilizadores ----------

export type UtilizadorGuardado = { id: number; email: string; palavraPasse: string };

export function procurarUtilizador(email: string): UtilizadorGuardado | null {
  const linha = db
    .prepare("SELECT id, email, palavra_passe FROM utilizadores WHERE email = ?")
    .get(email);
  if (!linha) return null;
  return { id: Number(linha.id), email: String(linha.email), palavraPasse: String(linha.palavra_passe) };
}

export function inserirUtilizador(email: string, palavraPasse: string): number {
  const resultado = db
    .prepare("INSERT INTO utilizadores (email, palavra_passe) VALUES (?, ?)")
    .run(email, palavraPasse);
  return Number(resultado.lastInsertRowid);
}

export function mudarPalavraPasse(email: string, palavraPasse: string): boolean {
  const resultado = db
    .prepare("UPDATE utilizadores SET palavra_passe = ? WHERE email = ?")
    .run(palavraPasse, email);
  return Number(resultado.changes) > 0;
}

export function apagarSessoesDe(email: string) {
  db.prepare(
    "DELETE FROM sessoes WHERE utilizador_id = (SELECT id FROM utilizadores WHERE email = ?)",
  ).run(email);
}

export function contarUtilizadores(): number {
  const linha = db.prepare("SELECT COUNT(*) AS total FROM utilizadores").get();
  return Number(linha?.total ?? 0);
}

// ---------- Sessões ----------

export function guardarSessao(token: string, utilizadorId: number, expira: string) {
  db.prepare("INSERT INTO sessoes (token, utilizador_id, expira) VALUES (?, ?, ?)").run(
    token,
    utilizadorId,
    expira,
  );
}

export function lerSessao(token: string): { id: number; email: string } | null {
  const linha = db
    .prepare(
      `SELECT utilizadores.id, utilizadores.email FROM sessoes
       JOIN utilizadores ON utilizadores.id = sessoes.utilizador_id
       WHERE sessoes.token = ? AND sessoes.expira > ?`,
    )
    .get(token, new Date().toISOString());
  if (!linha) return null;
  return { id: Number(linha.id), email: String(linha.email) };
}

export function apagarSessao(token: string) {
  db.prepare("DELETE FROM sessoes WHERE token = ?").run(token);
}
