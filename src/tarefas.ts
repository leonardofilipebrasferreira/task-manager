import { alternarConcluida, inserir, lerTodas, remover } from "./armazenamento.js";

export type Tarefa = {
  id: number;
  titulo: string;
  concluida: boolean;
  categoria: string;
  data: string | null; // "2026-12-07", ou null se não tiver data
};

export function adicionar(titulo: string, categoria = "Pessoal", data: string | null = null) {
  inserir(titulo, categoria, data);
}

export function alternar(id: number) {
  alternarConcluida(id);
}

export function apagar(id: number) {
  remover(id);
}

export function listar(): Tarefa[] {
  return lerTodas();
}
