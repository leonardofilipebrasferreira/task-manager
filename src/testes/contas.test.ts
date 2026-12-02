// A base de dados fica só na memória: os testes não tocam no tarefas.db.
process.env.DB_FICHEIRO = ":memory:";

import { test } from "node:test";
import assert from "node:assert/strict";

const { criarSessao, entrar, quemEsta, registar, sair } = await import("../contas.js");
const { adicionar, apagar, listar } = await import("../tarefas.js");

test("o mesmo email não se pode registar duas vezes", () => {
  registar("Ana@Teste.pt", "Segredo123!");
  assert.equal(registar("ana@teste.pt ", "Outra123!"), "email-repetido");
});

test("só entra com a palavra-passe certa", () => {
  assert.ok(entrar("ana@teste.pt", "Segredo123!"));
  assert.equal(entrar("ana@teste.pt", "Errada123!"), null);
});

test("cada pessoa só vê e só apaga as suas tarefas", () => {
  const ana = entrar("ana@teste.pt", "Segredo123!")!;
  const rui = registar("rui@teste.pt", "Segredo456!");
  assert.notEqual(rui, "email-repetido");
  if (rui === "email-repetido") return;

  adicionar(ana.id, "Tarefa da Ana");
  adicionar(rui.id, "Tarefa do Rui");
  assert.deepEqual(listar(ana.id).map((t) => t.titulo), ["Tarefa da Ana"]);

  apagar(rui.id, listar(ana.id)[0].id); // o Rui tenta apagar a tarefa da Ana
  assert.equal(listar(ana.id).length, 1);
});

test("depois de sair, a sessão deixa de valer", () => {
  const ana = entrar("ana@teste.pt", "Segredo123!")!;
  const { token } = criarSessao(ana.id);
  assert.equal(quemEsta(token)?.email, "ana@teste.pt");
  sair(token);
  assert.equal(quemEsta(token), null);
});
