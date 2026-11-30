// Regras da palavra-passe. Ficam num ficheiro à parte porque o ecrã (para mostrar
// a lista enquanto escreves) e o servidor (para confirmar) precisam das mesmas regras.

export const REGRAS = [
  { texto: "Pelo menos 8 caracteres", cumpre: (p: string) => p.length >= 8 },
  { texto: "Uma letra maiúscula", cumpre: (p: string) => /[A-Z]/.test(p) },
  { texto: "Uma letra minúscula", cumpre: (p: string) => /[a-z]/.test(p) },
  { texto: "Um número", cumpre: (p: string) => /[0-9]/.test(p) },
  { texto: "Um símbolo (ex.: ! # % &)", cumpre: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export function palavraPasseForte(palavraPasse: string): boolean {
  return REGRAS.every((regra) => regra.cumpre(palavraPasse));
}
