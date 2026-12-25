// ESP-14 (2026-12-25): tabela de decisao da leitura do municipio no
// recorte INMET. Condicoes: UF fora do recorte, UF so com calor, UF so
// com chuva, UF nos dois avisos. Colunas viaveis: as que existirem no
// recorte versionado, derivadas dos dados, mais UF fora. Cobertura
// medida pelas colunas presentes nos dados, sem inventar UF.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cruzarComRecorte } from "../src/pipeline.mjs";
import { UF_RESUMO } from "../src/data.mjs";

describe("tabela de decisao: cruzarComRecorte", () => {
  it("UF fora do recorte e declarada fora, sem aviso inventado", () => {
    const dentro = new Set(UF_RESUMO.map((u) => u.uf));
    const fora = ["AC", "AM", "RR", "AP", "PA"].find((uf) => !dentro.has(uf));
    assert.ok(fora, "recorte nao pode cobrir todas as UFs de teste");
    const [r] = cruzarComRecorte([{ nome: "Municipio Teste", uf: fora }]);
    assert.equal(r.noRecorte, false);
    assert.equal(r.calorNaUf, false);
    assert.equal(r.chuvaNaUf, false);
  });
  it("cada UF do recorte reflete exatamente calor e chuva dos dados", () => {
    for (const u of UF_RESUMO) {
      const [r] = cruzarComRecorte([{ nome: "Municipio Teste", uf: u.uf }]);
      assert.equal(r.noRecorte, true);
      assert.equal(r.calorNaUf, Boolean(u.calor), u.uf);
      assert.equal(r.chuvaNaUf, Boolean(u.chuva), u.uf);
    }
  });
});
