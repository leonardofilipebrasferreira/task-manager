import { alternarConcluida, inserir, lerTodas, remover } from "./armazenamento.js";

export type Tarefa = {
  id: number;
  titulo: string;
  concluida: boolean;
  categoria: string;
  data: string | null; // "2026-12-07", ou null se não tiver data
};

// Todas as funções recebem o dono: cada pessoa só mexe nas suas tarefas.

export function adicionar(
  utilizadorId: number,
  titulo: string,
  categoria = "Pessoal",
  data: string | null = null,
) {
  inserir(utilizadorId, titulo, categoria, data);
}

export function alternar(utilizadorId: number, id: number) {
  alternarConcluida(utilizadorId, id);
}

export function apagar(utilizadorId: number, id: number) {
  remover(utilizadorId, id);
}

export function listar(utilizadorId: number): Tarefa[] {
  return lerTodas(utilizadorId);
}
