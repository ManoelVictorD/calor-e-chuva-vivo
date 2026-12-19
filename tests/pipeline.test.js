import assert from "node:assert/strict";
import test from "node:test";
import {
  analisarCsvMunicipios, cruzarComRecorte, parseCsvMunicipios,
  parseNomeMunicipio, parseUf,
} from "../src/pipeline.mjs";

test("parseUf: sigla válida, caixa e lixo", () => {
  assert.equal(parseUf("mg"), "MG");
  assert.equal(parseUf(" RJ "), "RJ");
  assert.equal(parseUf("XX"), null);
  assert.equal(parseUf(42), null);
});

test("parseNomeMunicipio: nome real passa, hostil não", () => {
  assert.equal(parseNomeMunicipio("São José do Rio Preto"), "São José do Rio Preto");
  assert.equal(parseNomeMunicipio("<script>"), null);
  assert.equal(parseNomeMunicipio("=formula"), null);
  assert.equal(parseNomeMunicipio(""), null);
  assert.equal(parseNomeMunicipio("a".repeat(81)), null);
});

test("CSV válido com cabeçalho: ordenado e cruzado por UF", () => {
  const { linhas, rejeitadas, erro, emUfComAviso } = analisarCsvMunicipios(
    "municipio;uf\nIpatinga;MG\nBarreiras;BA\nSão Paulo;SP\n",
  );
  assert.equal(erro, null);
  assert.equal(rejeitadas.length, 0);
  assert.equal(linhas.length, 3);
  assert.equal(emUfComAviso, 2);
  const mg = linhas.find((l) => l.uf === "MG");
  assert.match(mg.leitura, /dois avisos/);
  assert.equal(mg.chuvaMunicipiosNaUf, 241);
  const sp = linhas.find((l) => l.uf === "SP");
  assert.match(sp.leitura, /fora dos dois avisos/);
});

test("CSV sem cabeçalho também funciona", () => {
  const { municipios, erro } = parseCsvMunicipios("Vitória;ES\nPetrópolis;RJ");
  assert.equal(erro, null);
  assert.equal(municipios.length, 2);
});

test("linha inválida é rejeitada com motivo, sem quebrar o resto", () => {
  const { linhas, rejeitadas } = analisarCsvMunicipios(
    "municipio;uf\nIpatinga;MG\nlinha-ruim\nX;ZZ\nIpatinga;MG\n",
  );
  assert.equal(linhas.length, 1);
  assert.equal(rejeitadas.length, 3);
  assert.match(rejeitadas[0].motivo, /municipio;uf/);
  assert.match(rejeitadas[1].motivo, /UF inválida/);
  assert.match(rejeitadas[2].motivo, /repetido/);
});

test("tetos duros: tamanho, linhas e conteúdo não-texto", () => {
  assert.match(parseCsvMunicipios("a".repeat(1_000_001)).erro, /1 MB/);
  assert.match(parseCsvMunicipios("A;MG\n".repeat(2001)).erro, /teto/);
  assert.match(parseCsvMunicipios(null).erro, /inválido/);
  assert.equal(analisarCsvMunicipios(null).linhas.length, 0);
});

test("CSV vazio: nenhuma linha, nenhum erro", () => {
  const r = analisarCsvMunicipios("");
  assert.equal(r.erro, null);
  assert.equal(r.linhas.length, 0);
  assert.equal(r.emUfComAviso, 0);
});

test("cruzamento nunca afirma o município na lista completa", () => {
  const [linha] = cruzarComRecorte([{ nome: "Qualquer", uf: "MG" }]);
  assert.match(linha.leitura, /^UF /);
  assert.equal(linha.calorNaUf, true);
  assert.equal(linha.chuvaNaUf, true);
});

test("ramos de leitura: chuva, calor e fora do recorte", () => {
  const linhas = cruzarComRecorte([
    { nome: "A", uf: "RJ" }, { nome: "B", uf: "BA" }, { nome: "C", uf: "SP" },
  ]);
  assert.match(linhas[0].leitura, /chuva/);
  assert.match(linhas[1].leitura, /calor/);
  assert.equal(linhas[2].chuvaMunicipiosNaUf, null);
  assert.equal(parseNomeMunicipio(null), null);
  assert.equal(parseNomeMunicipio("Nome;com"), null);
});
