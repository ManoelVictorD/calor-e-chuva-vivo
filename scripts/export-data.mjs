// export-data.mjs: gera data/ a partir de src/ (fonte única):
// contexto oficial do recorte, CSV dos nomeados, resumo e modelo CSV.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  gerarCsvMunicipios, gerarResumoTexto, validarAlertas, validarKpis,
  validarMunicipios,
} from "../src/analytics.mjs";
import {
  ALERTAS, AVISO, FRESCOR, KPIS, MUNICIPIOS_NOMEADOS, UF_RESUMO,
} from "../src/data.mjs";

const problemas = [
  ...validarKpis(KPIS), ...validarAlertas(ALERTAS),
  ...validarMunicipios(MUNICIPIOS_NOMEADOS),
];
if (problemas.length) {
  console.error("Dados inválidos:\n" + problemas.join("\n"));
  process.exit(1);
}
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(raiz, "data"), { recursive: true });
const contexto = {
  frescor: FRESCOR, kpis: KPIS, alertas: ALERTAS, ufResumo: UF_RESUMO,
  municipiosNomeados: MUNICIPIOS_NOMEADOS,
};
writeFileSync(join(raiz, "data", "contexto-oficial.json"),
  JSON.stringify(contexto, null, 2) + "\n", "utf8");
writeFileSync(join(raiz, "data", "municipios-nomeados.csv"),
  gerarCsvMunicipios(MUNICIPIOS_NOMEADOS), "utf8");
writeFileSync(join(raiz, "data", "resumo-recorte.txt"),
  gerarResumoTexto(MUNICIPIOS_NOMEADOS, AVISO) + "\n", "utf8");
const modelo = [
  "municipio;uf",
  "Ipatinga;MG",
  "Barreiras;BA",
  "São Paulo;SP",
].join("\n") + "\n";
writeFileSync(join(raiz, "data", "modelo-municipios.csv"), modelo, "utf8");
console.log("data/contexto-oficial.json, data/municipios-nomeados.csv, data/resumo-recorte.txt e data/modelo-municipios.csv gerados.");
