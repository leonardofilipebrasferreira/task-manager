import { adicionar, alternar, listar } from "./tarefas.js";

adicionar("Estudar TypeScript");
adicionar("Fazer exercicio");
alternar(1);

for (const t of listar()) {
  console.log(t.id + " - " + t.titulo + (t.concluida ? " [x]" : " [ ]"));
}
