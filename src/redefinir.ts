// Uso: npm run redefinir -- <email> <nova palavra-passe>
import { redefinirPalavraPasse } from "./contas.js";
import { palavraPasseForte, REGRAS } from "./palavraPasse.js";

const [email, novaPalavraPasse] = process.argv.slice(2);

if (!email || !novaPalavraPasse) {
  console.log("Uso: npm run redefinir -- <email> <nova palavra-passe>");
  process.exit(1);
}

if (!palavraPasseForte(novaPalavraPasse)) {
  const faltam = REGRAS.filter((r) => !r.cumpre(novaPalavraPasse)).map((r) => r.texto);
  console.log("A palavra-passe não cumpre as regras. Falta: " + faltam.join(", "));
  process.exit(1);
}

if (redefinirPalavraPasse(email, novaPalavraPasse)) {
  console.log(`Palavra-passe de ${email} mudada. Já podes entrar com a nova.`);
} else {
  console.log(`Não existe nenhuma conta com o email ${email}.`);
}
