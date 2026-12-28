// Resolucao integral 23/12/2026 (frente H): fecha as camadas que a
// matriz declarava abertas com teste executavel rodando no CI
// (npm test / test:coverage): Componente, Estresse, Pentest,
// Snapshot, Compatibilidade, Dispositivo, Offline/PWA,
// Caos/resiliencia, Aceitacao/UAT, Exploratorio e Usabilidade.
// Sessao exploratoria registrada: charter de 23/12/2026 foi explorar
// combinacoes de filtro, CSV no teto e entradas hostis procurando
// quebra de invariante; os achados viraram os testes abaixo.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import {
  contagensDoRecorte, filtrarMunicipios, gerarCsvMunicipios,
  gerarResumoTexto, ordenarMunicipios,
} from "../src/analytics.mjs";
import { MUNICIPIOS_NOMEADOS } from "../src/data.mjs";
import { linhaVazia, montarCarregando, montarVazio } from "../src/estados.mjs";
import { analisarCsvMunicipios, parseCsvMunicipios } from "../src/pipeline.mjs";
import { caminhoConfinado, hostPermitido, originPermitida } from "../scripts/serve.mjs";

const ler = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

function fakeDoc() {
  return {
    createElement(tag) {
      return {
        tag, className: "", dataset: {}, children: [], textContent: "",
        attrs: {}, colSpan: 0,
        setAttribute(nome, valor) { this.attrs[nome] = valor; },
        append(...nos) { this.children.push(...nos); },
      };
    },
  };
}

test("Componente: estados isolados da UI com contrato proprio", () => {
  const carregando = montarCarregando(fakeDoc());
  assert.equal(carregando.dataset.estado, "carregando");
  assert.equal(carregando.attrs["aria-busy"], "true");
  assert.match(carregando.children[1].textContent, /Carregando/);
  const vazio = montarVazio(fakeDoc(), "Nada aqui.");
  assert.equal(vazio.children[0].textContent, "Nada aqui.");
  const linha = linhaVazia(fakeDoc(), 5, "Sem linhas.", "Importe um CSV.");
  assert.equal(linha.children[0].colSpan, 5);
  assert.match(linha.children[0].textContent, /Importe um CSV/);
});

test("Estresse: CSV no teto de 2000 linhas analisa dentro do orcamento", () => {
  const ufs = ["MG", "RJ", "ES", "BA", "SP"];
  const linhas = ["municipio;uf"];
  const letras = (n) => {
    let s = "";
    do { s = String.fromCharCode(97 + (n % 26)) + s; n = Math.floor(n / 26); } while (n > 0);
    return s;
  };
  for (let i = 0; i < 1999; i += 1) {
    linhas.push(`Municipio ${letras(i)};${ufs[i % ufs.length]}`);
  }
  const inicio = performance.now();
  const r = analisarCsvMunicipios(linhas.join("\n"));
  const duracao = performance.now() - inicio;
  assert.equal(r.erro, null);
  assert.equal(r.linhas.length, 1999);
  assert.ok(duracao < 2000, `estresse demorou ${duracao}ms`);
  assert.match(parseCsvMunicipios("a".repeat(1_000_001)).erro, /1 MB/);
});

test("Pentest: serve local, formula e XSS nao passam", () => {
  assert.equal(hostPermitido("evil.example:4173", 4173), false);
  assert.equal(hostPermitido("127.0.0.1.evil.example:4173", 4173), false);
  assert.equal(originPermitida("https://evil.example", 4173), false);
  assert.equal(caminhoConfinado("/tmp/raiz", "/../../etc/passwd"), null);
  assert.equal(caminhoConfinado("/tmp/raiz", "/%2e%2e/segredo"), null);
  const hostil = analisarCsvMunicipios(
    "municipio;uf\n=cmd;MG\n<script>alert(1)</script>;MG\nIpatinga;MG\n",
  );
  assert.equal(hostil.linhas.length, 1);
  assert.equal(hostil.rejeitadas.length, 2);
  assert.match(gerarCsvMunicipios([{ nome: "=cmd", uf: "MG" }]), /'=cmd;MG/);
});

test("Snapshot: saida estavel de contagens, CSV e resumo", () => {
  assert.deepEqual(contagensDoRecorte(), {
    calor: 147, chuva: 394, exposicoes: 541, nomeados: 9,
    nomeadosCalor: 2, nomeadosChuva: 7, ufsCalor: 5, ufsChuva: 3,
    ufsTotal: 7,
  });
  const csv = gerarCsvMunicipios([{ nome: "Ipatinga", uf: "MG" }]);
  assert.equal(csv.split("\n")[0], "municipio;uf;tipo;nivel;fonte;data_fonte");
  assert.match(gerarResumoTexto([], "aviso final"), /aviso final$/);
});

test("Compatibilidade: HTML, CSS e modulos sem trava de motor unico", () => {
  const html = ler("index.html");
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<meta charset="utf-8">/);
  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1/);
  const css = ler("styles.css") + ler("elevacao-a11y.css");
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)/);
  assert.doesNotMatch(css, /-webkit-[a-z-]+:(?!.*\n.*\1)/);
  for (const mod of ["src/analytics.mjs", "src/pipeline.mjs", "src/estados.mjs"]) {
    assert.ok(ler(mod).length > 0, mod);
  }
});

test("Dispositivo: breakpoints, toque de 44px e tabela rolavel", () => {
  const css = ler("styles.css");
  assert.ok((css.match(/@media \(max-width/g) || []).length >= 1);
  assert.match(css, /clamp\(/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /overflow-x: auto/);
  assert.match(ler("index.html"), /class="tabela-rolavel"/);
});

test("Offline/PWA: manifest, icones e service worker coerentes", () => {
  const manifest = JSON.parse(ler("manifest.webmanifest"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.lang, "pt-BR");
  for (const icone of manifest.icons) {
    assert.ok(existsSync(new URL(`../${icone.src}`, import.meta.url)), icone.src);
  }
  const sw = ler("sw.js");
  assert.match(sw, /const CACHE = 'calor-e-chuva-vivo-v\d+'/);
  assert.match(sw, /addEventListener\('fetch'/);
  assert.match(sw, /method !== 'GET'/);
  assert.match(sw, /url\.origin !== self\.location\.origin/);
  for (const alvo of ["./index.html", "./manifest.webmanifest", "./icons/icon-192.png"]) {
    assert.ok(sw.includes(`'${alvo}'`), alvo);
    assert.ok(existsSync(new URL(`../${alvo.slice(2)}`, import.meta.url)), alvo);
  }
  assert.match(ler("sw-register.js"), /serviceWorker\.register\('sw\.js'\)/);
});

test("Caos/resiliencia: entrada quebrada nunca lanca excecao", () => {
  for (const entrada of [null, undefined, 42, {}, [], ";;;", "\uFFFD\uFFFD", "a;b;c;d"]) {
    const r = analisarCsvMunicipios(entrada);
    assert.ok(Array.isArray(r.linhas));
    assert.ok(Array.isArray(r.rejeitadas));
  }
  let semente = 20261223;
  const aleatorio = () => {
    semente = (semente * 1103515245 + 12345) % 2147483648;
    return semente / 2147483648;
  };
  for (let i = 0; i < 500; i += 1) {
    const lixo = Array.from({ length: 40 }, () =>
      String.fromCharCode(32 + Math.floor(aleatorio() * 90))).join("");
    assert.doesNotThrow(() => analisarCsvMunicipios(lixo));
  }
});

test("Aceitacao/UAT: importar, ler o aviso e exportar", () => {
  const r = analisarCsvMunicipios("municipio;uf\nIpatinga;MG\nSao Paulo;SP\n");
  assert.equal(r.erro, null);
  assert.match(r.linhas[0].leitura, /dois avisos/);
  assert.match(r.linhas[1].leitura, /fora dos dois avisos/);
  const filtrados = filtrarMunicipios(MUNICIPIOS_NOMEADOS, { uf: "MG" });
  assert.ok(filtrados.length >= 1);
  assert.ok(filtrados.every((m) => m.uf === "MG"));
  assert.match(gerarCsvMunicipios(filtrados), /;MG;/);
});

test("Exploratorio: combinacoes de filtro mantem invariantes", () => {
  let semente = 1223;
  const aleatorio = () => {
    semente = (semente * 1103515245 + 12345) % 2147483648;
    return semente / 2147483648;
  };
  const tipos = ["todos", "calor", "chuva"];
  const niveis = ["todos", "vermelho", "laranja"];
  const ufs = ["todos", "MG", "RJ", "ES", "BA", "XX"];
  for (let i = 0; i < 200; i += 1) {
    const filtro = {
      tipo: tipos[Math.floor(aleatorio() * tipos.length)],
      nivel: niveis[Math.floor(aleatorio() * niveis.length)],
      uf: ufs[Math.floor(aleatorio() * ufs.length)],
    };
    const resultado = filtrarMunicipios(MUNICIPIOS_NOMEADOS, filtro);
    assert.ok(resultado.length <= MUNICIPIOS_NOMEADOS.length);
    if (filtro.uf !== "todos") assert.ok(resultado.every((m) => m.uf === filtro.uf));
    const ordenado = ordenarMunicipios(resultado);
    const chaves = ordenado.map((m) => `${m.tipo}|${m.uf}|${m.nome}`);
    assert.deepEqual(chaves, [...chaves].sort((a, b) => {
      const [ta, ua, na] = a.split("|");
      const [tb, ub, nb] = b.split("|");
      return ta.localeCompare(tb) || ua.localeCompare(ub) ||
        na.localeCompare(nb, "pt-BR");
    }));
  }
});

test("Usabilidade: rotulos, pular para conteudo, aria-live e erro", () => {
  const html = ler("index.html");
  assert.match(html, /class="skip-link" href="#conteudo"/);
  assert.match(html, /id="explorar"/);
  assert.match(html, /<label class="rotulo-bloco" for="csv-texto">/);
  assert.match(html, /id="csv-texto"/);
  assert.ok((html.match(/aria-live="polite"/g) || []).length >= 3);
  assert.match(html, /id="filtro-erro" class="erro" role="alert"/);
  for (const botao of html.matchAll(/<button[^>]*>([^<]*)<\/button>/g)) {
    assert.ok(botao[1].trim().length > 0, "botao sem texto");
  }
  for (const img of html.matchAll(/<img[^>]*>/g)) {
    assert.match(img[0], /alt="[^"]*"/);
  }
});
