import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Tarefa } from "../tarefas.js";
import { CATEGORIAS } from "../categorias.js";

export default function App() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [filtro, setFiltro] = useState("Todas");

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
      body: JSON.stringify({ titulo, categoria }),
    });
    setTarefas(await resposta.json());
    setTitulo("");
  }

  async function alternar(id: number) {
    const resposta = await fetch(`/tarefas/${id}/alternar`, { method: "PATCH" });
    setTarefas(await resposta.json());
  }

  async function apagar(id: number) {
    const resposta = await fetch(`/tarefas/${id}`, { method: "DELETE" });
    setTarefas(await resposta.json());
  }

  const visiveis = filtro === "Todas" ? tarefas : tarefas.filter((t) => t.categoria === filtro);
  const porFazer = visiveis.filter((t) => !t.concluida).length;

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
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          aria-label="Categoria"
        >
          {CATEGORIAS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button type="submit">Adicionar</button>
      </form>

      <nav className="filtros" aria-label="Filtrar por categoria">
        {["Todas", ...CATEGORIAS].map((c) => (
          <button
            key={c}
            className={filtro === c ? "ativo" : ""}
            onClick={() => setFiltro(c)}
          >
            {c}
          </button>
        ))}
      </nav>

      {visiveis.length === 0 ? (
        <p className="vazio">
          {filtro === "Todas" ? "Ainda não há tarefas." : `Não há tarefas em ${filtro}.`}
        </p>
      ) : (
        <ul className="lista">
          {visiveis.map((t) => (
            <li key={t.id} className={t.concluida ? "feita" : ""}>
              <button
                className="circulo"
                onClick={() => alternar(t.id)}
                aria-label={`${t.concluida ? "Desmarcar" : "Concluir"} ${t.titulo}`}
              >
                {t.concluida ? "✓" : ""}
              </button>
              <span>{t.titulo}</span>
              <small className="etiqueta" data-categoria={t.categoria}>
                {t.categoria}
              </small>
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
