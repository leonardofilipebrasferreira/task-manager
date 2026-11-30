import { useState } from "react";
import type { FormEvent } from "react";
import { REGRAS, palavraPasseForte } from "../palavraPasse.js";

type Utilizador = { id: number; email: string };

export default function Entrar({ aoEntrar }: { aoEntrar: (u: Utilizador) => void }) {
  const [modo, setModo] = useState<"entrar" | "registar">("entrar");
  const [email, setEmail] = useState("");
  const [palavraPasse, setPalavraPasse] = useState("");
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    if (modo === "registar" && !palavraPasseForte(palavraPasse)) {
      setErro("A palavra-passe ainda não cumpre todas as regras.");
      return;
    }
    setAEnviar(true);
    const resposta = await fetch(`/contas/${modo}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, palavraPasse }),
    });
    const corpo = await resposta.json();
    setAEnviar(false);
    if (!resposta.ok) {
      setErro(corpo.erro ?? "Algo correu mal. Tenta outra vez.");
      return;
    }
    aoEntrar(corpo);
  }

  const registar = modo === "registar";

  return (
    <main className="pagina entrar">
      <h1>{registar ? "Criar conta" : "Entrar"}</h1>
      <p className="resumo">
        {registar ? "Começa a organizar as tuas tarefas." : "Bem-vindo de volta."}
      </p>

      <form className="cartao-entrar" onSubmit={enviar}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Palavra-passe
          <input
            type="password"
            value={palavraPasse}
            onChange={(e) => setPalavraPasse(e.target.value)}
            autoComplete={registar ? "new-password" : "current-password"}
            required
          />
        </label>
        {registar && (
          <ul className="regras" aria-label="Regras da palavra-passe">
            {REGRAS.map((regra) => {
              const cumpre = regra.cumpre(palavraPasse);
              return (
                <li key={regra.texto} className={cumpre ? "cumpre" : ""}>
                  <span aria-hidden="true">{cumpre ? "✓" : "○"}</span> {regra.texto}
                </li>
              );
            })}
          </ul>
        )}
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button type="submit" disabled={aEnviar}>
          {aEnviar ? "Um momento…" : registar ? "Criar conta" : "Entrar"}
        </button>
      </form>

      <p className="trocar">
        {registar ? "Já tens conta?" : "Ainda não tens conta?"}{" "}
        <button
          type="button"
          onClick={() => {
            setModo(registar ? "entrar" : "registar");
            setErro("");
          }}
        >
          {registar ? "Entrar" : "Criar conta"}
        </button>
      </p>
    </main>
  );
}
