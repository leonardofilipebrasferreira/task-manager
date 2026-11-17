import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Tarefa } from "../tarefas.js";

export default function App() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [titulo, setTitulo] = useState("");

  useEffect(() => {
    fetch("/tarefas")
      .then((resposta) => resposta.json())
      .then(setTarefas);
  }, []);

  async function adicionar(evento: FormEvent) {
    evento.preventDefault();
    if (titulo.trim() === "") return;
    const resposta = await fetch("/tarefas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo }),
    });
    setTarefas(await resposta.json());
    setTitulo("");
  }

  async function concluir(id: number) {
    const resposta = await fetch(`/tarefas/${id}/concluir`, { method: "PATCH" });
    setTarefas(await resposta.json());
  }

  async function apagar(id: number) {
    const resposta = await fetch(`/tarefas/${id}`, { method: "DELETE" });
    setTarefas(await resposta.json());
  }

  const porFazer = tarefas.filter((t) => !t.concluida).length;

  return (
    <main className="pagina">
      <header>
        <h1>Tarefas</h1>
        <p className="resumo">{porFazer} por fazer</p>
      </header>

      <form className="nova" onSubmit={adicionar}>
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Nova tarefa"
          aria-label="Nova tarefa"
        />
        <button type="submit">Adicionar</button>
      </form>

      {tarefas.length === 0 ? (
        <p className="vazio">Ainda não há tarefas.</p>
      ) : (
        <ul className="lista">
          {tarefas.map((t) => (
            <li key={t.id} className={t.concluida ? "feita" : ""}>
              <button
                className="circulo"
                onClick={() => concluir(t.id)}
                disabled={t.concluida}
                aria-label={`Concluir ${t.titulo}`}
              >
                {t.concluida ? "✓" : ""}
              </button>
              <span>{t.titulo}</span>
              <button
                className="apagar"
                onClick={() => apagar(t.id)}
                aria-label={`Apagar ${t.titulo}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
