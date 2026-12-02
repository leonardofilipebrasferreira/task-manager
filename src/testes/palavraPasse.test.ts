import { test } from "node:test";
import assert from "node:assert/strict";
import { palavraPasseForte } from "../palavraPasse.js";

test("aceita uma palavra-passe que cumpre as 5 regras", () => {
  assert.equal(palavraPasseForte("Segredo123!"), true);
});

test("recusa palavras-passe a que falta alguma regra", () => {
  assert.equal(palavraPasseForte("Ab1!"), false); // curta
  assert.equal(palavraPasseForte("segredo123!"), false); // sem maiúscula
  assert.equal(palavraPasseForte("SEGREDO123!"), false); // sem minúscula
  assert.equal(palavraPasseForte("Segredo!!!"), false); // sem número
  assert.equal(palavraPasseForte("Segredo123"), false); // sem símbolo
});
