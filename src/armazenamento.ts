import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Tarefa } from "./tarefas.js";

const FICHEIRO = "tarefas.json";

export function carregar(): Tarefa[] {
  if (!existsSync(FICHEIRO)) {
    return [];
  }
  const texto = readFileSync(FICHEIRO, "utf-8");
  return JSON.parse(texto);
}

export function guardar(tarefas: Tarefa[]) {
  const texto = JSON.stringify(tarefas, null, 2);
  writeFileSync(FICHEIRO, texto);
}
