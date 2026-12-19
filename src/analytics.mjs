// analytics.mjs: leitura do recorte de alertas (filtros, contagens,
// frescor, validação e exportações). Funções puras e validadas: entrada
// fora do contrato lança RangeError ou vira lista de problemas, nunca
// um número silenciosamente errado.
import { ALERTAS, FRESCOR, MUNICIPIOS_NOMEADOS, UF_RESUMO } from "./data.mjs";

function exigir(condicao, mensagem) {
  if (!condicao) throw new RangeError(mensagem);
}

// Busca tolerante: sem acento, sem caixa, espaços colapsados.
export function normalizarTexto(texto) {
  if (typeof texto !== "string") return "";
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

export function alertaPorTipo(tipo) {
  const alerta = ALERTAS.find((a) => a.tipo === tipo);
  exigir(Boolean(alerta), `tipo de alerta desconhecido: ${tipo}`);
  return alerta;
}

export function ufPorSigla(uf) {
  const resumo = UF_RESUMO.find((u) => u.uf === uf);
  exigir(Boolean(resumo), `UF fora do recorte: ${uf}`);
  return resumo;
}

// Filtro do painel: tipo, nível, UF e busca livre combinados (E lógico).
// Valor vazio ou "todos" não filtra naquele eixo.
export function filtrarMunicipios(lista, { tipo = "todos", nivel = "todos", uf = "todos", busca = "" } = {}) {
  exigir(Array.isArray(lista), "lista de municípios inválida");
  const termo = normalizarTexto(busca);
  return lista.filter((m) => {
    if (tipo !== "todos" && m.tipo !== tipo) return false;
    if (nivel !== "todos" && m.nivel !== nivel) return false;
    if (uf !== "todos" && m.uf !== uf) return false;
    if (termo && !normalizarTexto(`${m.nome} ${m.uf}`).includes(termo)) return false;
    return true;
  });
}

export function ordenarMunicipios(lista) {
  exigir(Array.isArray(lista), "lista de municípios inválida");
  return [...lista].sort((a, b) =>
    a.tipo.localeCompare(b.tipo) || a.uf.localeCompare(b.uf) ||
    a.nome.localeCompare(b.nome, "pt-BR"));
}

// Contagens do recorte: totais oficiais, soma de exposições e nomeados.
export function contagensDoRecorte() {
  const calor = alertaPorTipo("calor");
  const chuva = alertaPorTipo("chuva");
  return {
    calor: calor.totalMunicipios,
    chuva: chuva.totalMunicipios,
    exposicoes: calor.totalMunicipios + chuva.totalMunicipios,
    nomeados: MUNICIPIOS_NOMEADOS.length,
    nomeadosCalor: MUNICIPIOS_NOMEADOS.filter((m) => m.tipo === "calor").length,
    nomeadosChuva: MUNICIPIOS_NOMEADOS.filter((m) => m.tipo === "chuva").length,
    ufsCalor: calor.ufs.length,
    ufsChuva: chuva.ufs.length,
    ufsTotal: UF_RESUMO.length,
  };
}

// Soma das contagens de chuva por UF: tem que fechar nos 394 oficiais.
export function somaChuvaPorUf() {
  return UF_RESUMO.reduce((soma, u) => soma + (u.chuvaMunicipios ?? 0), 0);
}

// Série de contagens por UF para o gráfico (valor fora da barra).
// Calor sem contagem por UF publicada entra como null, nunca zero.
export function seriePorUf() {
  return UF_RESUMO.map((u) => ({
    uf: u.uf,
    nome: u.nome,
    calor: u.calor,
    calorMunicipios: u.calorMunicipios,
    chuva: u.chuva,
    chuvaMunicipios: u.chuvaMunicipios,
  }));
}

// Frescor: o alerta encerrou em 17/12/2026; depois disso o dado está
// vencido para decisão e a interface tem que dizer isso em texto.
export function estadoFrescor(hojeISO) {
  const hoje = Date.parse(`${hojeISO}T12:00:00Z`);
  exigir(Number.isFinite(hoje), "data inválida");
  const validadeAlerta = Date.parse(`${ALERTAS[0].validadeISO}T23:59:00Z`);
  const coleta = Date.parse(`${FRESCOR.coletadoEm}T12:00:00Z`);
  const diasDesdeColeta = Math.round((hoje - coleta) / 86_400_000);
  return {
    alertaEncerrado: hoje > validadeAlerta,
    diasDesdeColeta,
    dentroDaValidadeDoRecorte: diasDesdeColeta >= 0 && diasDesdeColeta <= FRESCOR.validadeDias,
    revisarAte: FRESCOR.revisarAte,
  };
}

// Fração 0..1 da barra (escala linear até o teto dado).
export function fracaoBarra(valor, teto) {
  exigir(Number.isFinite(valor) && valor >= 0, "valor não pode ser negativo");
  exigir(Number.isFinite(teto) && teto > 0, "teto deve ser positivo");
  return Math.min(1, valor / teto);
}

const NUMERO = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
export function formatarNumero(valor) {
  exigir(Number.isFinite(valor), "valor não finito");
  return NUMERO.format(valor);
}

export function formatarPct(valor, casas = 1) {
  exigir(Number.isFinite(valor), "valor não finito");
  return `${valor.toFixed(casas).replace(".", ",")}%`;
}

// Participação de uma UF no total de chuva (MG: 241 de 394).
export function participacaoChuvaUf(uf) {
  const resumo = ufPorSigla(uf);
  if (!resumo.chuva || resumo.chuvaMunicipios === null) return null;
  return (resumo.chuvaMunicipios / alertaPorTipo("chuva").totalMunicipios) * 100;
}

// Validação estrutural: nenhum número sem fonte e data, soma fechando.
export function validarAlertas(alertas, somaChuva = somaChuvaPorUf()) {
  const problemas = [];
  const tipos = new Set();
  for (const a of alertas) {
    if (!a.tipo || tipos.has(a.tipo)) problemas.push(`Alerta com tipo ausente/duplicado: ${a.tipo}`);
    tipos.add(a.tipo);
    if (!Number.isInteger(a.totalMunicipios) || a.totalMunicipios <= 0) {
      problemas.push(`Total de municípios inválido: ${a.tipo} ${a.totalMunicipios}`);
    }
    if (!a.ufs?.length) problemas.push(`Alerta ${a.tipo} sem UFs`);
    if (!a.fonte || !a.dataFonte) problemas.push(`Alerta ${a.tipo} sem fonte/data`);
    if (!a.orientacao?.length) problemas.push(`Alerta ${a.tipo} sem orientação prática`);
  }
  if (somaChuva !== alertaPorTipo("chuva").totalMunicipios) {
    problemas.push("Soma de chuva por UF não fecha no total oficial");
  }
  return problemas;
}

export function validarMunicipios(lista) {
  const problemas = [];
  const vistos = new Set();
  for (const m of lista) {
    const chave = `${normalizarTexto(m.nome)}|${m.uf}|${m.tipo}`;
    if (vistos.has(chave)) problemas.push(`Município duplicado: ${m.nome}/${m.uf}`);
    vistos.add(chave);
    if (!m.nome || !m.uf) problemas.push("Município sem nome/UF");
    if (!["calor", "chuva"].includes(m.tipo)) problemas.push(`Tipo inválido: ${m.nome} ${m.tipo}`);
    if (!["vermelho", "laranja"].includes(m.nivel)) problemas.push(`Nível inválido: ${m.nome} ${m.nivel}`);
    if (!m.fonte || !m.dataFonte) problemas.push(`Município ${m.nome} sem fonte/data`);
    const resumo = UF_RESUMO.find((u) => u.uf === m.uf);
    if (!resumo) problemas.push(`Município ${m.nome} em UF fora do recorte: ${m.uf}`);
    else if (m.tipo === "calor" && !resumo.calor) problemas.push(`${m.nome}: calor fora das UFs do aviso`);
    else if (m.tipo === "chuva" && !resumo.chuva) problemas.push(`${m.nome}: chuva fora das UFs do aviso`);
  }
  return problemas;
}

export function validarKpis(kpis) {
  const problemas = [];
  const ids = new Set();
  for (const k of kpis) {
    if (!k.id || ids.has(k.id)) problemas.push(`KPI com id ausente/duplicado: ${k.id}`);
    ids.add(k.id);
    if (!k.rotulo || !k.valor) problemas.push(`KPI ${k.id} sem rótulo/valor`);
    if (!k.fonte || !k.dataFonte) problemas.push(`KPI ${k.id} sem fonte/data`);
  }
  return problemas;
}

function csvCelula(valor) {
  const texto = String(valor ?? "");
  // Neutraliza fórmula de planilha e separador dentro da célula.
  const seguro = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
  return seguro.replace(/;/g, ",").replace(/\r?\n/g, " ");
}

export function gerarCsvMunicipios(lista) {
  exigir(Array.isArray(lista), "lista de municípios inválida");
  const linhas = [
    "municipio;uf;tipo;nivel;fonte;data_fonte",
    ...ordenarMunicipios(lista).map((m) => [
      csvCelula(m.nome), m.uf, m.tipo, m.nivel, csvCelula(m.fonte), m.dataFonte,
    ].join(";")),
  ];
  return linhas.join("\n") + "\n";
}

export function gerarResumoTexto(lista, aviso) {
  const c = contagensDoRecorte();
  const linhas = [
    "CALOR E CHUVA VIVO: recorte dos avisos do INMET de 17/12/2026",
    `Calor vermelho: ${c.calor} municípios (BA, PI, TO, GO, MG). Chuva laranja: ${c.chuva} municípios (MG 241, RJ 85, ES 68).`,
    `Municípios nomeados no recorte exibidos: ${lista.length} de ${c.nomeados}.`,
    ...ordenarMunicipios(lista).map((m) => `${m.nome}/${m.uf}: ${m.tipo} ${m.nivel}`),
    aviso,
  ];
  return linhas.join("\n");
}
