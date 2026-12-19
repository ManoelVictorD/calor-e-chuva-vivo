// pipeline.mjs: ingestão defensiva da lista de municípios do usuário
// (CSV local municipio;uf) cruzada com o recorte por UF.
//
// Nada sai da máquina: o arquivo é lido no navegador ou pelo script
// local e nunca enviado. Limites duros de tamanho e linhas; linha
// inválida é rejeitada com motivo, nunca quebra a importação inteira
// nem vira afirmação errada. O cruzamento é por UF (o recorte não tem
// a lista completa de municípios), e o resultado diz isso em texto.
import { LIMITES, UF_RESUMO } from "./data.mjs";
import { normalizarTexto } from "./analytics.mjs";

export const MAX_BYTES_CSV = LIMITES.maxBytesCsv;
export const MAX_LINHAS_CSV = LIMITES.maxLinhasCsv;

const UFS_BRASIL = new Set([
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
  "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
  "SP", "SE", "TO",
]);

export function parseUf(texto) {
  if (typeof texto !== "string") return null;
  const uf = texto.trim().toUpperCase();
  return UFS_BRASIL.has(uf) ? uf : null;
}

export function parseNomeMunicipio(texto) {
  if (typeof texto !== "string") return null;
  const nome = texto.trim().replace(/\s+/g, " ");
  if (!nome || nome.length > LIMITES.maxNome) return null;
  if (/[<>"'`=;]/.test(nome)) return null;
  if (!/^[\p{L}\p{M} .'-]+$/u.test(nome)) return null;
  return nome;
}

export function parseCsvMunicipios(conteudo) {
  if (typeof conteudo !== "string") {
    return { municipios: [], rejeitadas: [], erro: "conteúdo inválido" };
  }
  if (new TextEncoder().encode(conteudo).length > MAX_BYTES_CSV) {
    return { municipios: [], rejeitadas: [], erro: "arquivo acima do teto de 1 MB" };
  }
  const linhas = conteudo.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (linhas.length > MAX_LINHAS_CSV) {
    return { municipios: [], rejeitadas: [], erro: `acima do teto de ${MAX_LINHAS_CSV} linhas` };
  }
  const municipios = [];
  const rejeitadas = [];
  const vistos = new Set();
  linhas.forEach((linha, indice) => {
    const numero = indice + 1;
    const partes = linha.split(";").map((p) => p.trim());
    if (indice === 0 && /^municipio$/i.test(normalizarTexto(partes[0]))) return;
    if (partes.length !== 2) {
      rejeitadas.push({ numero, motivo: "esperado municipio;uf" });
      return;
    }
    const nome = parseNomeMunicipio(partes[0]);
    if (nome === null) {
      rejeitadas.push({ numero, motivo: "nome de município inválido" });
      return;
    }
    const uf = parseUf(partes[1]);
    if (uf === null) {
      rejeitadas.push({ numero, motivo: "UF inválida (use a sigla, ex.: MG)" });
      return;
    }
    const chave = `${normalizarTexto(nome)}|${uf}`;
    if (vistos.has(chave)) {
      rejeitadas.push({ numero, motivo: "município repetido" });
      return;
    }
    vistos.add(chave);
    municipios.push({ nome, uf });
  });
  municipios.sort((a, b) => a.uf.localeCompare(b.uf) || a.nome.localeCompare(b.nome, "pt-BR"));
  return { municipios, rejeitadas, erro: null };
}

// Cruzamento por UF: diz se a UF estava em cada aviso do recorte e,
// na chuva, quantos municípios da UF estavam no aviso. Nunca afirma
// que o município específico estava na lista completa.
export function cruzarComRecorte(municipios) {
  return municipios.map((m) => {
    const resumo = UF_RESUMO.find((u) => u.uf === m.uf) ?? null;
    return {
      ...m,
      noRecorte: Boolean(resumo),
      calorNaUf: resumo ? resumo.calor : false,
      chuvaNaUf: resumo ? resumo.chuva : false,
      chuvaMunicipiosNaUf: resumo ? resumo.chuvaMunicipios : null,
      leitura: !resumo
        ? "UF fora dos dois avisos do recorte de 17/12/2026."
        : resumo.calor && resumo.chuva
          ? "UF nos dois avisos: calor vermelho e chuva laranja."
          : resumo.calor
            ? "UF no aviso vermelho de calor."
            : "UF no aviso laranja de chuva.",
    };
  });
}

export function analisarCsvMunicipios(texto) {
  const { municipios, rejeitadas, erro } = parseCsvMunicipios(texto);
  if (erro) return { linhas: [], rejeitadas, erro, emUfComAviso: 0 };
  const linhas = cruzarComRecorte(municipios);
  return {
    linhas,
    rejeitadas,
    erro: null,
    emUfComAviso: linhas.filter((l) => l.noRecorte).length,
  };
}
