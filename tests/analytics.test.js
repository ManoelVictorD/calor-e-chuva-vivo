import assert from "node:assert/strict";
import test from "node:test";
import {
  alertaPorTipo, contagensDoRecorte, estadoFrescor, filtrarMunicipios,
  formatarNumero, formatarPct, fracaoBarra, gerarCsvMunicipios,
  gerarResumoTexto, normalizarTexto, ordenarMunicipios,
  participacaoChuvaUf, seriePorUf, somaChuvaPorUf, ufPorSigla,
  validarAlertas, validarKpis, validarMunicipios,
} from "../src/analytics.mjs";
import { ALERTAS, AVISO, KPIS, MUNICIPIOS_NOMEADOS } from "../src/data.mjs";

test("totais oficiais do recorte: calor 147 e chuva 394", () => {
  assert.equal(alertaPorTipo("calor").totalMunicipios, 147);
  assert.equal(alertaPorTipo("calor").nivel, "vermelho");
  assert.deepEqual([...alertaPorTipo("calor").ufs], ["BA", "PI", "TO", "GO", "MG"]);
  assert.equal(alertaPorTipo("chuva").totalMunicipios, 394);
  assert.equal(alertaPorTipo("chuva").nivel, "laranja");
  assert.deepEqual([...alertaPorTipo("chuva").ufs], ["MG", "RJ", "ES"]);
});

test("contagens: 541 exposições, 9 nomeados, 7 UFs", () => {
  const c = contagensDoRecorte();
  assert.equal(c.exposicoes, 541);
  assert.equal(c.nomeados, 9);
  assert.equal(c.nomeadosCalor, 2);
  assert.equal(c.nomeadosChuva, 7);
  assert.equal(c.ufsTotal, 7);
});

test("chuva por UF fecha nos 394: MG 241, RJ 85, ES 68", () => {
  assert.equal(somaChuvaPorUf(), 394);
  assert.equal(ufPorSigla("MG").chuvaMunicipios, 241);
  assert.equal(ufPorSigla("RJ").chuvaMunicipios, 85);
  assert.equal(ufPorSigla("ES").chuvaMunicipios, 68);
  assert.equal(ufPorSigla("MG").calor, true);
});

test("calor sem contagem por UF publicada é null, nunca zero", () => {
  for (const u of seriePorUf()) assert.equal(u.calorMunicipios, null);
  assert.equal(participacaoChuvaUf("BA"), null);
  assert.ok(Math.abs(participacaoChuvaUf("MG") - 61.1675) < 0.01);
});

test("filtro por tipo, nível, UF e busca combinados", () => {
  assert.equal(filtrarMunicipios(MUNICIPIOS_NOMEADOS).length, 9);
  assert.equal(filtrarMunicipios(MUNICIPIOS_NOMEADOS, { tipo: "calor" }).length, 2);
  assert.equal(filtrarMunicipios(MUNICIPIOS_NOMEADOS, { nivel: "laranja" }).length, 7);
  assert.equal(filtrarMunicipios(MUNICIPIOS_NOMEADOS, { uf: "RJ" }).length, 4);
  assert.equal(filtrarMunicipios(MUNICIPIOS_NOMEADOS, { tipo: "chuva", uf: "MG" }).length, 2);
  assert.equal(filtrarMunicipios(MUNICIPIOS_NOMEADOS, { tipo: "calor", uf: "RJ" }).length, 0);
});

test("busca tolera acento, caixa e espaço", () => {
  assert.equal(normalizarTexto("  Vitória   ES "), "vitoria es");
  const achados = filtrarMunicipios(MUNICIPIOS_NOMEADOS, { busca: "vitoria" });
  assert.equal(achados.length, 1);
  assert.equal(achados[0].nome, "Vitória");
  assert.equal(filtrarMunicipios(MUNICIPIOS_NOMEADOS, { busca: "IPATINGA" }).length, 1);
  assert.equal(filtrarMunicipios(MUNICIPIOS_NOMEADOS, { busca: "xyz" }).length, 0);
});

test("ordenação estável por tipo, UF e nome", () => {
  const ordenados = ordenarMunicipios(MUNICIPIOS_NOMEADOS);
  assert.equal(ordenados[0].tipo, "calor");
  assert.equal(ordenados[ordenados.length - 1].uf, "RJ");
  assert.notEqual(ordenados, MUNICIPIOS_NOMEADOS);
});

test("frescor: alerta encerrado depois de 17/12/2026", () => {
  assert.equal(estadoFrescor("2026-12-17").alertaEncerrado, false);
  assert.equal(estadoFrescor("2026-12-19").alertaEncerrado, true);
  assert.equal(estadoFrescor("2026-12-19").diasDesdeColeta, 0);
  assert.equal(estadoFrescor("2026-12-19").dentroDaValidadeDoRecorte, true);
  assert.equal(estadoFrescor("2027-03-01").dentroDaValidadeDoRecorte, false);
  assert.throws(() => estadoFrescor("lixo"), RangeError);
});

test("fração da barra limitada a 0..1 e valida teto", () => {
  assert.equal(fracaoBarra(0, 241), 0);
  assert.equal(fracaoBarra(241, 241), 1);
  assert.equal(fracaoBarra(999, 241), 1);
  assert.throws(() => fracaoBarra(-1, 10), RangeError);
  assert.throws(() => fracaoBarra(1, 0), RangeError);
});

test("formatação pt-BR de número e percentual", () => {
  assert.equal(formatarNumero(541), "541");
  assert.equal(formatarPct(61.1675), "61,2%");
  assert.throws(() => formatarNumero(NaN), RangeError);
});

test("dados íntegros: fonte e data em cada número", () => {
  assert.deepEqual(validarAlertas(ALERTAS), []);
  assert.deepEqual(validarMunicipios(MUNICIPIOS_NOMEADOS), []);
  assert.deepEqual(validarKpis(KPIS), []);
});

test("validação pega duplicado, sem fonte e UF incoerente", () => {
  const ruim = [
    { nome: "X", uf: "SP", tipo: "calor", nivel: "vermelho", fonte: "", dataFonte: "" },
    { nome: "X", uf: "SP", tipo: "calor", nivel: "vermelho", fonte: "f", dataFonte: "d" },
  ];
  const problemas = validarMunicipios(ruim);
  assert.ok(problemas.length >= 3, problemas.join("; "));
});

test("exportações: CSV e resumo com aviso de recorte", () => {
  const csv = gerarCsvMunicipios(MUNICIPIOS_NOMEADOS);
  const linhas = csv.trim().split("\n");
  assert.equal(linhas.length, 10);
  assert.match(linhas[0], /^municipio;uf;tipo;nivel;/);
  assert.match(csv, /Ipatinga;MG;chuva;laranja/);
  const resumo = gerarResumoTexto(MUNICIPIOS_NOMEADOS, AVISO);
  assert.match(resumo, /147 municípios/);
  assert.match(resumo, /394 municípios/);
  assert.match(resumo, /não é tempo real/);
});

test("CSV neutraliza fórmula de planilha", () => {
  const csv = gerarCsvMunicipios([
    { nome: "=2+2", uf: "MG", tipo: "chuva", nivel: "laranja", fonte: "f", dataFonte: "d" },
  ]);
  assert.match(csv, /'=2\+2/);
});

test("tipo e UF desconhecidos lançam RangeError", () => {
  assert.throws(() => alertaPorTipo("vento"), RangeError);
  assert.throws(() => ufPorSigla("SP"), RangeError);
  assert.throws(() => filtrarMunicipios("x"), RangeError);
});

test("validação de alertas e KPIs pega cada ramo de problema", () => {
  const alertasRuins = [
    { tipo: "calor", totalMunicipios: 0, ufs: [], fonte: "", dataFonte: "", orientacao: [] },
    { tipo: "calor", totalMunicipios: -1, ufs: ["MG"], fonte: "f", dataFonte: "d", orientacao: ["x"] },
  ];
  assert.ok(validarAlertas(alertasRuins).length >= 5);
  const kpisRuins = [
    { id: "a", rotulo: "", valor: "", fonte: "", dataFonte: "" },
    { id: "a", rotulo: "r", valor: "1", fonte: "f", dataFonte: "d" },
  ];
  assert.ok(validarKpis(kpisRuins).length >= 3);
  assert.ok(validarMunicipios([
    { nome: "Y", uf: "RJ", tipo: "calor", nivel: "roxo", fonte: "f", dataFonte: "d" },
    { nome: "Z", uf: "BA", tipo: "chuva", nivel: "laranja", fonte: "f", dataFonte: "d" },
    { nome: "", uf: "", tipo: "vento", nivel: "laranja", fonte: "f", dataFonte: "d" },
  ]).length >= 4);
});

test("soma de chuva divergente é problema nomeado", () => {
  assert.ok(validarAlertas(ALERTAS, 393).some((p) => /não fecha/.test(p)));
});
