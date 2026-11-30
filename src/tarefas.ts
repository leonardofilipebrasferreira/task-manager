import { alternarConcluida, inserir, lerTodas, remover } from "./armazenamento.js";

export type Tarefa = {
  id: number;
  titulo: string;
  concluida: boolean;
  categoria: string;
};

export function adicionar(titulo: string, categoria = "Pessoal") {
  inserir(titulo, categoria);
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
