import { carregar, guardar } from "./armazenamento.js";

export type Tarefa = {
  id: number;
  titulo: string;
  concluida: boolean;
};

const tarefas: Tarefa[] = carregar();

export function adicionar(titulo: string) {
  tarefas.push({ id: tarefas.length + 1, titulo: titulo, concluida: false });
  guardar(tarefas);
}

export function concluir(id: number) {
  for (const t of tarefas) {
    if (t.id === id) {
      t.concluida = true;
    }
  }
  guardar(tarefas);
}

export function listar() {
  for (const t of tarefas) {
    if (t.concluida) {
      console.log(t.id + " - " + t.titulo + " [x]");
    } else {
      console.log(t.id + " - " + t.titulo + " [ ]");
    }
  }
}
