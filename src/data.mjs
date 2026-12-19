// data.mjs: recorte versionado dos avisos do INMET de 17/12/2026.
// Fonte única: painel, testes e exportador leem daqui; data/ e gerado
// a partir deste arquivo.
//
// RECORTE DECLARADO (honestidade de dados): em 17/12/2026 o INMET
// manteve, ao mesmo tempo, alerta vermelho de onda de calor em 147
// municípios (BA, PI, TO, GO e MG) e alerta laranja de chuvas intensas
// em 394 municípios (MG 241, RJ 85, ES 68), ambos válidos até às 23h59
// daquele dia. Este painel NAO finge tempo real: ele versiona esse
// recorte com fonte e data, lista os municípios nomeados nas fontes do
// recorte e os agregados por UF. A lista completa dos 541 municípios
// não estava nas fontes consultadas, entao nenhum nome foi inventado.
// Para o aviso vigente, o caminho é o INMET e a Defesa Civil (199).

export const FONTE_INMET = Object.freeze({
  nome: "INMET, avisos de onda de calor e chuvas intensas de 17/12/2026",
  data: "17/12/2026",
  periodo: "17/12/2026, até às 23h59 (horario de Brasília)",
  tipo: "primaria",
  url: "https://portal.inmet.gov.br/",
});

// Frescor (A85): o recorte e histórico e o alerta ja encerrou; a
// validade curta obriga revisar o recorte em vez de exibir dado vencido
// como se fosse aviso vigente. A interface mostra o aviso de vencido.
export const FRESCOR = Object.freeze({
  coletadoEm: "2026-12-19",
  validadeDias: 30,
  revisarAte: "2027-01-18",
});

const ORIENTACAO_CALOR = Object.freeze([
  "Beba água ao longo do dia, mesmo sem sede, e evite esforço físico nas horas mais quentes.",
  "Procure sombra e ambiente ventilado; não deixe crianças, idosos ou animais em carro fechado.",
  "Sinais de alerta no corpo: tontura, náusea, pele muito quente e confusão pedem aténdimento imédiato.",
  "Em emergência, ligue 192 (SAMU) ou 193 (Bombeiros).",
]);

const ORIENTACAO_CHUVA = Object.freeze([
  "Não atravesse rua alagada, a pé ou de carro: 30 cm de água já arrastam uma pessoa.",
  "Evite abrigo debaixo de árvores e perto de placas, postes e fios caidos durante rajadas.",
  "Desligue aparelhos da tomada em tempestade com raios e afaste móveis de áreas que alagam.",
  "Em emergência, ligue 199 (Defesa Civil) ou 193 (Bombeiros).",
]);

export const ALERTAS = Object.freeze([
  Object.freeze({
    id: "calor-vermelho",
    tipo: "calor",
    rotuloTipo: "Onda de calor",
    nivel: "vermelho",
    rotuloNivel: "Vermelho, grande perigo",
    totalMunicipios: 147,
    ufs: Object.freeze(["BA", "PI", "TO", "GO", "MG"]),
    medida: "Temperatura 5 °C acima da média por mais de cinco dias",
    risco: "Risco à saúde por calor extremo prolongado, sobretudo para idosos, crianças e quem trabalha ao ar livre.",
    validade: "17/12/2026 às 23h59",
    validadeISO: "2026-12-17",
    orientacao: ORIENTACAO_CALOR,
    fonte: FONTE_INMET.nome,
    dataFonte: FONTE_INMET.data,
  }),
  Object.freeze({
    id: "chuva-laranja",
    tipo: "chuva",
    rotuloTipo: "Chuvas intensas",
    nivel: "laranja",
    rotuloNivel: "Laranja, perigo",
    totalMunicipios: 394,
    ufs: Object.freeze(["MG", "RJ", "ES"]),
    medida: "Chuva de 30 a 60 mm por hora ou 50 a 100 mm no dia, com rajadas de 60 a 100 km/h",
    risco: "Risco de alagamentos, queda de galhos, interrupção de energia e descargas elétricas.",
    validade: "17/12/2026 às 23h59",
    validadeISO: "2026-12-17",
    orientacao: ORIENTACAO_CHUVA,
    fonte: FONTE_INMET.nome,
    dataFonte: FONTE_INMET.data,
  }),
]);

// Agregados por UF. A chuva tem contagem por UF nas fontes do recorte
// (241 + 85 + 68 = 394). O calor não teve contagem por UF públicada nas
// fontes consultadas: calorMunicipios null significa "não públicado no
// recorte", nunca zero inventado.
export const UF_RESUMO = Object.freeze([
  Object.freeze({ uf: "TO", nome: "Tocantins", calor: true, calorMunicipios: null, chuva: false, chuvaMunicipios: null, fonte: FONTE_INMET.nome, dataFonte: FONTE_INMET.data }),
  Object.freeze({ uf: "PI", nome: "Piauí", calor: true, calorMunicipios: null, chuva: false, chuvaMunicipios: null, fonte: FONTE_INMET.nome, dataFonte: FONTE_INMET.data }),
  Object.freeze({ uf: "BA", nome: "Bahia", calor: true, calorMunicipios: null, chuva: false, chuvaMunicipios: null, fonte: FONTE_INMET.nome, dataFonte: FONTE_INMET.data }),
  Object.freeze({ uf: "GO", nome: "Goiás", calor: true, calorMunicipios: null, chuva: false, chuvaMunicipios: null, fonte: FONTE_INMET.nome, dataFonte: FONTE_INMET.data }),
  Object.freeze({ uf: "MG", nome: "Minas Gerais", calor: true, calorMunicipios: null, chuva: true, chuvaMunicipios: 241, fonte: FONTE_INMET.nome, dataFonte: FONTE_INMET.data }),
  Object.freeze({ uf: "ES", nome: "Espírito Santo", calor: false, calorMunicipios: null, chuva: true, chuvaMunicipios: 68, fonte: FONTE_INMET.nome, dataFonte: FONTE_INMET.data }),
  Object.freeze({ uf: "RJ", nome: "Rio de Janeiro", calor: false, calorMunicipios: null, chuva: true, chuvaMunicipios: 85, fonte: FONTE_INMET.nome, dataFonte: FONTE_INMET.data }),
]);

// Municípios nomeados nas fontes do recorte. São os únicos nomes que o
// painel afirma; o restante entra pelos agregados por UF acima.
const nomeado = (nome, uf, tipo) => Object.freeze({
  nome,
  uf,
  tipo,
  nivel: tipo === "calor" ? "vermelho" : "laranja",
  nota: "Município nomeado nas fontes do recorte de 17/12/2026.",
  fonte: FONTE_INMET.nome,
  dataFonte: FONTE_INMET.data,
});

export const MUNICIPIOS_NOMEADOS = Object.freeze([
  nomeado("Barreiras", "BA", "calor"),
  nomeado("Abaíra", "BA", "calor"),
  nomeado("Rio de Janeiro", "RJ", "chuva"),
  nomeado("Petrópolis", "RJ", "chuva"),
  nomeado("Macaé", "RJ", "chuva"),
  nomeado("Campos dos Goytacazes", "RJ", "chuva"),
  nomeado("Vitória", "ES", "chuva"),
  nomeado("Governador Valadares", "MG", "chuva"),
  nomeado("Ipatinga", "MG", "chuva"),
]);

// KPIs do recorte. Todo item carrega fonte e data (validado em analytics).
export const KPIS = Object.freeze([
  Object.freeze({
    id: "calor-147",
    rotulo: "Municípios em alerta vermelho de calor",
    valor: "147",
    detalhe: "Onda de calor de grande perigo em BA, PI, TO, GO e MG, prorrogada até 17/12/2026 às 23h59.",
    fonte: FONTE_INMET.nome,
    dataFonte: FONTE_INMET.data,
  }),
  Object.freeze({
    id: "chuva-394",
    rotulo: "Municípios em alerta laranja de chuva",
    valor: "394",
    detalhe: "Chuvas intensas em MG (241), RJ (85) e ES (68), válidas até 17/12/2026 às 23h59.",
    fonte: FONTE_INMET.nome,
    dataFonte: FONTE_INMET.data,
  }),
  Object.freeze({
    id: "exposições-541",
    rotulo: "Exposições somadas dos dois avisos",
    valor: "541",
    detalhe: "147 mais 394. E soma de exposições, não de municípios únicos: MG aparece nos dois avisos.",
    fonte: FONTE_INMET.nome,
    dataFonte: FONTE_INMET.data,
  }),
  Object.freeze({
    id: "mg-duplo",
    rotulo: "Minas Gerais nos dois extremos",
    valor: "MG",
    detalhe: "O estado estava no alerta vermelho de calor e tinha 241 municípios no alerta laranja de chuva.",
    fonte: FONTE_INMET.nome,
    dataFonte: FONTE_INMET.data,
  }),
  Object.freeze({
    id: "chuva-medida",
    rotulo: "Chuva prevista no aviso laranja",
    valor: "50 a 100 mm",
    detalhe: "Acumulado do dia, com 30 a 60 mm por hora nos momentos fortes e rajadas de 60 a 100 km/h.",
    fonte: FONTE_INMET.nome,
    dataFonte: FONTE_INMET.data,
  }),
]);

export const AVISO =
  "Recorte histórico e declarado de 17/12/2026: os dois avisos encerraram " +
  "às 23h59 daquele dia e este painel não é tempo real. Não decida nada de " +
  "segurança por ele. Para o aviso vigente, consulte o INMET; em emergência, " +
  "Defesa Civil 199, Bombeiros 193 e SAMU 192.";

export const LIMITES = Object.freeze({
  maxBytesCsv: 1_000_000,
  maxLinhasCsv: 2000,
  maxNome: 80,
});
