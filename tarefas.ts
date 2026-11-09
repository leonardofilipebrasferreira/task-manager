type Tarefa = {
    id: number;
    titulo: string;
    concluida: boolean;
};

const tarefas: Tarefa[] = [];
function adicionar(titulo: string) {
  tarefas.push({ id: tarefas.length + 1, titulo:titulo, concluida:false });
}
adicionar("Estudar TypeScript")
adicionar("Fazer exercicio")
function concluir(id:1) {
    for(const t of tarefas) {
        if(t.id ===id) {
            t.concluida = true;
        }
    }
}
concluir(1);
console.log(tarefas);