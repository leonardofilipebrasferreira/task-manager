// Ficheiro de treino antigo: experimenta as regras sem servidor nem ecrã.
// Usa o utilizador com o id 1 (a primeira conta criada).
import { adicionar, alternar, listar } from "./tarefas.js";

const utilizadorId = 1;

adicionar(utilizadorId, "Estudar TypeScript");
adicionar(utilizadorId, "Fazer exercicio");
alternar(utilizadorId, 1);

for (const t of listar(utilizadorId)) {
  console.log(t.id + " - " + t.titulo + (t.concluida ? " [x]" : " [ ]"));
}
