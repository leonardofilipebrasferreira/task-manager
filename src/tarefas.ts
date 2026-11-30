import { alternarConcluida, inserir, lerTodas, remover } from "./armazenamento.js";

export type Tarefa = {
  id: number;
  titulo: string;
  concluida: boolean;
};

export function adicionar(titulo: string) {
  inserir(titulo);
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
