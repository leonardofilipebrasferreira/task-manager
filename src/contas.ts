import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import {
  apagarSessao,
  apagarSessoesDe,
  contarUtilizadores,
  darTarefasSemDono,
  guardarSessao,
  inserirUtilizador,
  lerSessao,
  mudarPalavraPasse,
  procurarUtilizador,
} from "./armazenamento.js";

export type Utilizador = { id: number; email: string };

const DIAS_DE_SESSAO = 30;

// A palavra-passe nunca é guardada como foi escrita.
// Junta-se um "sal" (texto aleatório) e baralha-se com scrypt: não dá para voltar atrás.
function protegerPalavraPasse(palavraPasse: string): string {
  const sal = randomBytes(16).toString("hex");
  const baralhada = scryptSync(palavraPasse, sal, 64).toString("hex");
  return `${sal}:${baralhada}`;
}

function palavraPasseCerta(palavraPasse: string, guardada: string): boolean {
  const [sal, baralhada] = guardada.split(":");
  const tentativa = scryptSync(palavraPasse, sal, 64);
  return timingSafeEqual(tentativa, Buffer.from(baralhada, "hex"));
}

// Na base de dados guarda-se só uma "impressão digital" do token, nunca o token.
function impressao(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function registar(email: string, palavraPasse: string): Utilizador | "email-repetido" {
  email = normalizarEmail(email);
  if (procurarUtilizador(email)) return "email-repetido";
  const primeiraConta = contarUtilizadores() === 0;
  const id = inserirUtilizador(email, protegerPalavraPasse(palavraPasse));
  if (primeiraConta) darTarefasSemDono(id);
  return { id, email };
}

export function entrar(email: string, palavraPasse: string): Utilizador | null {
  const utilizador = procurarUtilizador(normalizarEmail(email));
  if (!utilizador || !palavraPasseCerta(palavraPasse, utilizador.palavraPasse)) return null;
  return { id: utilizador.id, email: utilizador.email };
}

export function criarSessao(utilizadorId: number): { token: string; dias: number } {
  const token = randomBytes(32).toString("hex");
  const expira = new Date(Date.now() + DIAS_DE_SESSAO * 86_400_000).toISOString();
  guardarSessao(impressao(token), utilizadorId, expira);
  return { token, dias: DIAS_DE_SESSAO };
}

export function quemEsta(token: string): Utilizador | null {
  return lerSessao(impressao(token));
}

export function sair(token: string) {
  apagarSessao(impressao(token));
}

// Para quem se esqueceu da palavra-passe (usado pelo comando "npm run redefinir").
// Termina também as sessões abertas dessa conta.
export function redefinirPalavraPasse(email: string, novaPalavraPasse: string): boolean {
  email = normalizarEmail(email);
  const mudou = mudarPalavraPasse(email, protegerPalavraPasse(novaPalavraPasse));
  if (mudou) apagarSessoesDe(email);
  return mudou;
}
