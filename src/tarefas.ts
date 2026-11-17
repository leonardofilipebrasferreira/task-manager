import { inserir, lerTodas, marcarConcluida, remover } from "./armazenamento.js";

export type Tarefa = {
  id: number;
  titulo: string;
  concluida: boolean;
};

export function adicionar(titulo: string) {
  inserir(titulo);
}

export function concluir(id: number) {
  marcarConcluida(id);
}

export function apagar(id: number) {
  remover(id);
}

export function listar(): Tarefa[] {
  return lerTodas();
}
