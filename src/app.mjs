// app.mjs: interface. Sem HTML injetado: textContent + createElement.
import {
  alertaPorTipo, contagensDoRecorte, estadoFrescor, filtrarMunicipios,
  formatarNumero, formatarPct, fracaoBarra, gerarCsvMunicipios,
  gerarResumoTexto, ordenarMunicipios, participacaoChuvaUf, seriePorUf,
} from "./analytics.mjs";
import {
  ALERTAS, AVISO, FONTE_INMET, FRESCOR, KPIS, MUNICIPIOS_NOMEADOS,
  UF_RESUMO,
} from "./data.mjs";
import { analisarCsvMunicipios } from "./pipeline.mjs";
import { montarCarregando, linhaVazia } from "./estados.mjs";

// Frame-buster (Pages nao permite header frame-ancestors; A39/A7).
if (window.top !== window.self) {
  try { window.top.location.href = window.self.location.href; } catch { /* cross-origin: segue */ }
}

/** @returns {HTMLElement & HTMLInputElement & HTMLSelectElement} */
const $ = (id) => /** @type {any} */ (document.getElementById(id));
function el(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
}

// --- Frescor e fonte do hero -------------------------------------------------
const hojeISO = new Date().toISOString().slice(0, 10);
const frescor = estadoFrescor(hojeISO);
$("frescor-aviso").textContent = frescor.alertaEncerrado
  ? "Dado vencido para decisão: os avisos encerraram em 17/12/2026 às 23h59. Recorte histórico, confira o aviso vigente no INMET."
  : "Avisos válidos até 17/12/2026 às 23h59. Confira a atualização no INMET.";
$("hero-fonte").textContent =
  `Fonte dos números: ${FONTE_INMET.nome}, ${FONTE_INMET.data} (período: ${FONTE_INMET.periodo}). ` +
  `Recorte coletado em 19/12/2026, revisar até 18/01/2027.`;

// --- KPIs do recorte -----------------------------------------------------------
const kpis = $("kpis");
kpis.replaceChildren(); // cartoes pre-renderizados no HTML (CLS); troca na mesma tarefa, sem pintura intermediaria
for (const k of KPIS) {
  const card = el("article", "kpi");
  card.append(
    el("div", "kpi-valor", k.valor),
    el("div", "kpi-rotulo", k.rotulo),
    el("p", "kpi-detalhe", k.detalhe),
    el("p", "kpi-fonte", `Fonte: ${k.fonte} · ${k.dataFonte}`),
  );
  kpis.append(card);
}

// --- Mapa esquemático por UF -----------------------------------------------------
function tipoDaUf(u) {
  if (u.calor && u.chuva) return "ambos";
  return u.calor ? "calor" : "chuva";
}
function leituraDaUf(u) {
  if (u.calor && u.chuva) {
    return `Calor vermelho e chuva laranja (${formatarNumero(u.chuvaMunicipios)} municípios na chuva)`;
  }
  if (u.calor) return "Calor vermelho, grande perigo";
  return `Chuva laranja (${formatarNumero(u.chuvaMunicipios)} municípios)`;
}
const mapa = $("mapa-uf");
for (const u of UF_RESUMO) {
  const bloco = el("button", `uf-bloco uf-${u.uf.toLowerCase()}`);
  bloco.type = "button";
  bloco.dataset.tipo = tipoDaUf(u);
  bloco.dataset.uf = u.uf;
  // Sem aria-label: o nome acessivel vem do texto visivel (regra
  // label-content-name-mismatch do axe, auditoria 2026-12-19), com a
  // acao em texto so para leitor de tela ao final do proprio conteudo.
  bloco.append(
    el("div", "uf-sigla", u.uf),
    el("div", "uf-nome", u.nome),
    el("div", "uf-leitura", leituraDaUf(u)),
    el("span", "sr-only", ". Filtrar por esta UF."),
  );
  bloco.addEventListener("click", () => {
    $("filtro-uf").value = u.uf;
    renderizarFiltro();
    $("explorar").scrollIntoView({ block: "start" });
  });
  mapa.append(bloco);
}

// --- Filtros, tabela e detalhe ---------------------------------------------------
const selectUf = $("filtro-uf");
for (const u of UF_RESUMO) {
  const opcao = el("option", null, `${u.uf}, ${u.nome}`);
  opcao.value = u.uf;
  selectUf.append(opcao);
}
$("aviso").textContent = AVISO;

let exibidos = ordenarMunicipios(MUNICIPIOS_NOMEADOS);

function renderizarDetalhe(municipio) {
  const caixa = $("detalhe");
  caixa.replaceChildren();
  if (!municipio) {
    caixa.dataset.tipo = "";
    caixa.append(
      el("h3", null, "Nenhum município selecionado"),
      el("p", null, "Ajuste os filtros ou a busca e toque em Detalhe num município para ver medida, risco e orientação prática."),
    );
    return;
  }
  const alerta = alertaPorTipo(municipio.tipo);
  caixa.dataset.tipo = municipio.tipo;
  const lista = el("ul");
  for (const item of alerta.orientacao) lista.append(el("li", null, item));
  caixa.append(
    el("h3", null, `${municipio.nome}/${municipio.uf}: ${alerta.rotuloTipo.toLowerCase()} ${alerta.nivel}`),
    el("p", "medida", `${alerta.rotuloNivel}. ${alerta.medida}.`),
    el("p", null, alerta.risco),
    el("p", null, `Validade do aviso: ${alerta.validade}. ${municipio.nota}`),
    el("p", null, "Orientação prática:"),
    lista,
    el("p", "fonte", `Fonte: ${municipio.fonte} · ${municipio.dataFonte}. Recorte histórico, confira o aviso vigente no INMET.`),
  );
}

function renderizarFiltro() {
  const filtro = {
    tipo: $("filtro-tipo").value,
    nivel: $("filtro-nivel").value,
    uf: $("filtro-uf").value,
    busca: $("busca").value,
  };
  exibidos = ordenarMunicipios(filtrarMunicipios(MUNICIPIOS_NOMEADOS, filtro));
  const contagens = contagensDoRecorte();
  const resultado = $("resultado");
  resultado.replaceChildren(el("p", null,
    exibidos.length
      ? `${exibidos.length} de ${contagens.nomeados} municípios nomeados no recorte. Totais oficiais: calor ${contagens.calor}, chuva ${contagens.chuva}.`
      : "Nenhum município nomeado bate com esse filtro. Limpe a busca ou volte os filtros para todos."));
  const corpo = $("tabela-municipios").querySelector("tbody");
  corpo.replaceChildren();
  if (!exibidos.length) {
    corpo.append(linhaVazia(document, 5, "Nenhum município nomeado nesse filtro.",
      "Ajuste tipo, nível, UF ou busca para ver os nomeados do recorte."));
    renderizarDetalhe(null);
    return;
  }
  for (const m of exibidos) {
    const alerta = alertaPorTipo(m.tipo);
    const tr = el("tr");
    tr.append(
      el("td", null, m.nome),
      el("td", null, m.uf),
      el("td", null, alerta.rotuloTipo),
      el("td", null, alerta.rotuloNivel),
    );
    const tdBotao = el("td");
    const botao = el("button", "btn-detalhe", "Detalhe");
    botao.type = "button";
    botao.setAttribute("aria-label", `Ver detalhe e orientação de ${m.nome}/${m.uf}`);
    botao.addEventListener("click", () => renderizarDetalhe(m));
    tdBotao.append(botao);
    tr.append(tdBotao);
    corpo.append(tr);
  }
  renderizarDetalhe(exibidos[0]);
}

for (const id of ["filtro-tipo", "filtro-nivel", "filtro-uf", "busca"]) {
  $(id).addEventListener("input", renderizarFiltro);
  $(id).addEventListener("change", renderizarFiltro);
}
renderizarFiltro();
$("resultado").setAttribute("aria-busy", "false");

// --- Exportações ------------------------------------------------------------------
$("btn-copiar").addEventListener("click", async () => {
  const status = $("acao-status");
  try {
    await navigator.clipboard.writeText(gerarResumoTexto(exibidos, AVISO));
    status.textContent = "Resumo copiado.";
  } catch {
    status.textContent = "Não foi possível copiar neste navegador.";
  }
});
$("btn-csv").addEventListener("click", () => {
  const blob = new Blob([gerarCsvMunicipios(exibidos)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = el("a");
  a.href = url;
  a.download = "calor-e-chuva-vivo-municipios-nomeados.csv";
  a.click();
  URL.revokeObjectURL(url);
  $("acao-status").textContent = "CSV baixado.";
});

// --- Contagens por UF ----------------------------------------------------------------
const tetoChuva = Math.max(...seriePorUf().map((u) => u.chuvaMunicipios ?? 0));
const contagensCaixa = $("contagens");
for (const u of seriePorUf()) {
  const linha = el("div", "contagem");
  linha.dataset.tipo = tipoDaUf(u);
  const texto = el("div");
  const nome = el("div", "contagem-nome");
  const ponto = el("span", "contagem-ponto");
  ponto.setAttribute("aria-hidden", "true");
  nome.append(ponto, el("span", null, `${u.nome} (${u.uf})`));
  texto.append(nome, el("p", "contagem-leitura", leituraDaUf(u)));
  const trilho = el("div", "contagem-trilho");
  trilho.setAttribute("role", "img");
  trilho.setAttribute("aria-label", u.chuvaMunicipios === null
    ? `${u.nome}: sem contagem de chuva por UF no recorte`
    : `${u.nome}: ${formatarNumero(u.chuvaMunicipios)} municípios em chuva laranja`);
  const barra = el("div", "contagem-barra");
  barra.style.width = u.chuvaMunicipios === null
    ? "0%"
    : `${(fracaoBarra(u.chuvaMunicipios, tetoChuva) * 100).toFixed(1)}%`;
  trilho.append(barra);
  const participacao = participacaoChuvaUf(u.uf);
  const valor = el("div", "contagem-valor",
    u.chuvaMunicipios === null ? "calor" : formatarNumero(u.chuvaMunicipios));
  valor.append(el("small", null, participacao === null
    ? "sem contagem por UF no recorte"
    : `municípios na chuva, ${formatarPct(participacao)} dos 394`));
  linha.append(texto, trilho, valor);
  contagensCaixa.append(linha);
}

// --- Lista do usuário via CSV ----------------------------------------------------------
function analisarLista(texto) {
  const status = $("csv-status");
  const corpo = $("tabela-importados").querySelector("tbody");
  const { linhas, rejeitadas, erro, emUfComAviso } = analisarCsvMunicipios(texto);
  corpo.replaceChildren();
  if (erro) {
    status.textContent = `Importação recusada: ${erro}.`;
    corpo.append(linhaVazia(document, 3, "Nenhuma lista cruzada.",
      "Confira o CSV e tente de novo."));
    return;
  }
  for (const linha of linhas) {
    const tr = el("tr");
    for (const celula of [linha.nome, linha.uf, linha.leitura]) {
      tr.append(el("td", null, celula));
    }
    corpo.append(tr);
  }
  if (!linhas.length) {
    corpo.append(linhaVazia(document, 3, "Nenhum município válido no CSV.",
      "Confira o cabeçalho municipio;uf e tente de novo."));
  }
  const rejeitadasTxt = rejeitadas.length
    ? ` ${rejeitadas.length} linha(s) rejeitada(s): ${rejeitadas.map((r) => `linha ${r.numero} (${r.motivo})`).join("; ")}.`
    : "";
  status.textContent = linhas.length
    ? `${linhas.length} município(s) cruzado(s); ${emUfComAviso} em UF com aviso no recorte. Cruzamento por UF, não pela lista completa.${rejeitadasTxt}`
    : `Nenhum município válido.${rejeitadasTxt}`;
}
$("btn-importar").addEventListener("click", () => analisarLista($("csv-texto").value));
$("csv-arquivo").addEventListener("change", async (evento) => {
  const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
  if (!arquivo) return;
  if (arquivo.size > 1_000_000) {
    $("csv-status").textContent = "Importação recusada: arquivo acima do teto de 1 MB.";
    return;
  }
  const corpo = $("tabela-importados").querySelector("tbody");
  const tr = el("tr");
  const td = el("td");
  td.colSpan = 3;
  td.append(montarCarregando(document, "Carregando a lista do arquivo…"));
  tr.append(td);
  corpo.replaceChildren(tr);
  $("tabela-importados").setAttribute("aria-busy", "true");
  try {
    analisarLista(await arquivo.text());
  } catch {
    $("csv-status").textContent = "Não foi possível ler o arquivo. Confira o CSV e tente de novo.";
  } finally {
    $("tabela-importados").setAttribute("aria-busy", "false");
  }
});

// --- Checklist e fontes ------------------------------------------------------------------
const ITENS_CHECKLIST = [
  "Confira o aviso vigente no INMET antes de sair de casa: recorte histórico não decide segurança.",
  "No calor vermelho, hidrate-se e evite esforço nas horas quentes; tontura e confusão pedem atendimento.",
  "Na chuva laranja, nunca atravesse rua alagada e fique longe de árvores, placas e fios caídos.",
  "Guarde os números: Defesa Civil 199, Bombeiros 193, SAMU 192.",
  "Desconfie de mensagem pedindo pagamento por link em nome da Defesa Civil: emergência não se resolve por link de pagamento.",
  `Lembre que Minas Gerais pode estar nos dois extremos ao mesmo tempo, como em ${ALERTAS[0].dataFonte}.`,
];
const lista = $("checklist");
for (const item of ITENS_CHECKLIST) {
  const li = el("li");
  const rotulo = el("label");
  const caixa = el("input");
  caixa.type = "checkbox";
  rotulo.append(caixa, el("span", null, item));
  li.append(rotulo);
  lista.append(li);
}
$("fontes").textContent =
  `Fontes: ${FONTE_INMET.nome}, ${FONTE_INMET.data} (fonte primária oficial: ${FONTE_INMET.url}); ` +
  `recorte coletado em 19/12/2026 com validade de ${FRESCOR.validadeDias} dias para revisão ` +
  `(revisar até 18/01/2027). ` + AVISO;
