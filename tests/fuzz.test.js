import assert from "node:assert/strict";
import test from "node:test";
import {
  estadoFrescor, filtrarMunicipios, fracaoBarra, gerarCsvMunicipios,
  normalizarTexto,
} from "../src/analytics.mjs";
import { MUNICIPIOS_NOMEADOS } from "../src/data.mjs";
import { parseCsvMunicipios, parseNomeMunicipio, parseUf } from "../src/pipeline.mjs";

// Fuzz determinístico (seed fixa): entrada hostil nunca gera exceção
// fora do contrato nem afirmação inválida.
function rng(seed) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

test("fuzz 3000: filtro com eixos aleatórios sempre subconjunto válido", () => {
  const r = rng(42);
  const tipos = ["todos", "calor", "chuva", "vento", ""];
  const niveis = ["todos", "vermelho", "laranja", "amarelo"];
  const ufs = ["todos", "MG", "RJ", "ES", "BA", "SP"];
  for (let i = 0; i < 3000; i += 1) {
    const achados = filtrarMunicipios(MUNICIPIOS_NOMEADOS, {
      tipo: tipos[Math.floor(r() * tipos.length)],
      nivel: niveis[Math.floor(r() * niveis.length)],
      uf: ufs[Math.floor(r() * ufs.length)],
      busca: r() < 0.5 ? "" : "a",
    });
    assert.ok(achados.length <= MUNICIPIOS_NOMEADOS.length);
    for (const m of achados) assert.ok(MUNICIPIOS_NOMEADOS.includes(m));
  }
});

test("fuzz 2000: fração da barra sempre entre 0 e 1", () => {
  const r = rng(7);
  for (let i = 0; i < 2000; i += 1) {
    const f = fracaoBarra(r() * 10000, 1 + r() * 10000);
    assert.ok(f >= 0 && f <= 1);
  }
});

test("fuzz 2000: normalizarTexto nunca lança e devolve texto", () => {
  const r = rng(99);
  const lixo = [null, undefined, 42, {}, [], "Vitória", "  A  B  "];
  for (let i = 0; i < 2000; i += 1) {
    const v = normalizarTexto(lixo[Math.floor(r() * lixo.length)]);
    assert.equal(typeof v, "string");
    assert.equal(v, v.toLowerCase());
  }
});

test("fuzz 1000: CSV aleatório nunca lança nem gera UF inválida", () => {
  const r = rng(1234);
  const alfabeto = "abcXYZ0123456789;,. \n<>\"'=áé";
  for (let i = 0; i < 1000; i += 1) {
    let texto = "";
    const tamanho = Math.floor(r() * 400);
    for (let j = 0; j < tamanho; j += 1) texto += alfabeto[Math.floor(r() * alfabeto.length)];
    const { municipios } = parseCsvMunicipios(texto);
    const vistos = new Set();
    for (const m of municipios) {
      assert.equal(parseUf(m.uf), m.uf);
      assert.ok(parseNomeMunicipio(m.nome));
      const chave = `${m.nome}|${m.uf}`;
      assert.ok(!vistos.has(chave));
      vistos.add(chave);
    }
  }
});

test("fuzz 1000: CSV gerado nunca tem fórmula executável na primeira célula", () => {
  const r = rng(555);
  for (let i = 0; i < 1000; i += 1) {
    const nome = `${"=+@-".charAt(Math.floor(r() * 4))}x${i}`;
    const csv = gerarCsvMunicipios([
      { nome, uf: "MG", tipo: "chuva", nivel: "laranja", fonte: "f", dataFonte: "d" },
    ]);
    const primeira = csv.trim().split("\n")[1].split(";")[0];
    assert.ok(!/^[=+@-]/.test(primeira), primeira);
  }
});

test("fuzz 500: frescor de datas válidas é consistente", () => {
  const r = rng(31);
  for (let i = 0; i < 500; i += 1) {
    const ano = 2026 + Math.floor(r() * 3);
    const mes = String(1 + Math.floor(r() * 12)).padStart(2, "0");
    const dia = String(1 + Math.floor(r() * 28)).padStart(2, "0");
    const e = estadoFrescor(`${ano}-${mes}-${dia}`);
    assert.equal(typeof e.alertaEncerrado, "boolean");
    assert.ok(Number.isInteger(e.diasDesdeColeta));
  }
});
