// Frescor de dados (A85): recorte com fonte/data em cada número e
// validade declarada. O teto obriga revisar o recorte em vez de exibir
// dado vencido como aviso vigente; a interface mostra o vencido.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ALERTAS, FRESCOR, KPIS, MUNICIPIOS_NOMEADOS, UF_RESUMO } from "../src/data.mjs";

test("frescor: dentro da validade declarada do recorte", () => {
  const idade = (Date.now() - Date.parse(FRESCOR.coletadoEm)) / 86400000;
  assert.ok(idade >= -1 && idade <= FRESCOR.validadeDias,
    `recorte com ${Math.floor(idade)} dias (validade ${FRESCOR.validadeDias}, revisar até ${FRESCOR.revisarAte}): revisar a fonte no INMET`);
});

test("frescor: data/ gerado bate com src/ e carrega fonte/data", () => {
  const contexto = JSON.parse(
    readFileSync(new URL("../data/contexto-oficial.json", import.meta.url), "utf8"),
  );
  assert.equal(contexto.frescor.coletadoEm, FRESCOR.coletadoEm);
  assert.equal(contexto.kpis.length, KPIS.length);
  assert.equal(contexto.alertas.length, ALERTAS.length);
  assert.equal(contexto.ufResumo.length, UF_RESUMO.length);
  assert.equal(contexto.municipiosNomeados.length, MUNICIPIOS_NOMEADOS.length);
  for (const item of [...contexto.kpis, ...contexto.alertas,
    ...contexto.ufResumo, ...contexto.municipiosNomeados]) {
    assert.ok(item.fonte && item.dataFonte, `item sem fonte/data: ${item.id ?? item.nome ?? item.uf}`);
  }
});
