// Regressões de nascimento (19/12/2026): os números da dor real e as
// travas que o painel promete. Se um destes quebrar, o painel mente.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contagensDoRecorte, somaChuvaPorUf } from "../src/analytics.mjs";
import { ALERTAS, AVISO, MUNICIPIOS_NOMEADOS, UF_RESUMO } from "../src/data.mjs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("17/12/2026: calor vermelho 147 e chuva laranja 394 ao mesmo tempo", () => {
  const c = contagensDoRecorte();
  assert.equal(c.calor, 147);
  assert.equal(c.chuva, 394);
  assert.equal(ALERTAS[0].validade, "17/12/2026 às 23h59");
  assert.equal(ALERTAS[1].validade, "17/12/2026 às 23h59");
});

test("chuva por UF: MG 241, RJ 85, ES 68 somando 394", () => {
  assert.equal(somaChuvaPorUf(), 394);
  const porUf = Object.fromEntries(UF_RESUMO.map((u) => [u.uf, u.chuvaMunicipios]));
  assert.deepEqual(
    { MG: porUf.MG, RJ: porUf.RJ, ES: porUf.ES },
    { MG: 241, RJ: 85, ES: 68 },
  );
});

test("MG é o único estado nos dois avisos", () => {
  const ambos = UF_RESUMO.filter((u) => u.calor && u.chuva).map((u) => u.uf);
  assert.deepEqual(ambos, ["MG"]);
});

test("recorte declarado: nunca finge tempo real nem lista completa", () => {
  assert.match(AVISO, /não é tempo real/);
  const html = ler("index.html");
  assert.match(html, /nomeados nas fontes/);
  assert.match(html, /nenhum nome foi inventado/);
  assert.equal(MUNICIPIOS_NOMEADOS.length, 9);
});

test("cor nunca é o único sinal: tipo e nível escritos", () => {
  const app = ler("src/app.mjs");
  assert.match(app, /rotuloTipo/);
  assert.match(app, /rotuloNivel/);
  assert.match(app, /leituraDaUf/);
  for (const a of ALERTAS) assert.ok(a.rotuloNivel.length > 5);
});

test("dado vencido é dito em texto, com caminho oficial", () => {
  const app = ler("src/app.mjs");
  assert.match(app, /Dado vencido para decisão/);
  assert.match(AVISO, /Defesa Civil 199/);
});

test("mapa próprio sem tile externo: grade por UF, zero rede", () => {
  const html = ler("index.html");
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /sem tile externo/);
  const css = ler("styles.css");
  assert.match(css, /\.mapa-uf/);
  assert.ok(!/url\(https?:/.test(css), "CSS sem recurso externo");
});

test("regiões roláveis focáveis por teclado nos 3 viewports", () => {
  const html = ler("index.html");
  const regioes = html.match(/<div class="tabela-rolavel"[^>]*>/g) ?? [];
  assert.equal(regioes.length, 2);
  for (const regiao of regioes) {
    assert.match(regiao, /tabindex="0"/);
    assert.match(regiao, /role="region"/);
    assert.match(regiao, /aria-label="Tabela rolável:/);
  }
  const axe = ler("scripts/axe-check.mjs");
  assert.match(axe, /width: 390/);
  assert.match(axe, /width: 768/);
  assert.match(axe, /width: 1440/);
});

test("celular: contagem em largura total, sem palavra por linha", () => {
  const css = ler("styles.css");
  const mobile = css.slice(css.indexOf("@media (max-width: 760px)"));
  const regra = mobile.match(/\.contagem \{[^}]*\}/)?.[0] ?? "";
  assert.match(regra, /grid-template-columns: minmax\(0, 1fr\)/);
  const valor = mobile.match(/\.contagem-valor \{[^}]*\}/)?.[0] ?? "";
  assert.match(valor, /text-align: left/);
});

test("identidade própria: split quente/frio nos tokens, sem Armadaine", () => {
  const css = ler("styles.css");
  for (const token of ["#fff8ee", "#c0391f", "#14648c", "#e6c98a"]) {
    assert.ok(css.includes(token), `token ausente: ${token}`);
  }
  assert.ok(!css.toLowerCase().includes("armadaine"));
  assert.ok(!css.includes("#0a1628") && !css.includes("#00d4b8"));
});

test("sem form GET: spider não gera atributo controlável (ZAP 10031)", () => {
  const html = ler("index.html");
  assert.ok(!/<form[\s>]/.test(html), "filtros são div, não form submetível");
});
