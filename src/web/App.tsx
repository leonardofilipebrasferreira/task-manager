import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Tarefa } from "../tarefas.js";
import { CATEGORIAS } from "../categorias.js";

export default function App() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [filtro, setFiltro] = useState("Todas");
  const [data, setData] = useState("");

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
      body: JSON.stringify({ titulo, categoria, data }),
    });
    setTarefas(await resposta.json());
    setTitulo("");
    setData("");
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
        <input
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
          aria-label="Data"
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
              {t.data && (
                <time className={`data ${estadoData(t.data)}`} dateTime={t.data}>
                  {textoData(t.data)}
                </time>
              )}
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

// "2026-12-07" -> quantos dias faltam a partir de hoje (0 = hoje, -1 = ontem)
function diasAte(data: string): number {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dia = new Date(data + "T00:00:00");
  return Math.round((dia.getTime() - hoje.getTime()) / 86_400_000);
}

function textoData(data: string): string {
  const dias = diasAte(data);
  if (dias === 0) return "Hoje";
  if (dias === 1) return "Amanhã";
  return new Date(data + "T00:00:00").toLocaleDateString("pt-PT", { day: "numeric", month: "short" });
}

function estadoData(data: string): string {
  const dias = diasAte(data);
  if (dias < 0) return "atrasada";
  if (dias <= 1) return "proxima";
  return "";
}
