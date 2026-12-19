// Regressao da auditoria especializada de 2026-12-19 (AUD-04):
// label-content-name-mismatch nos 7 botoes de UF e CLS do hero.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KPIS } from "../src/data.mjs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.mjs", import.meta.url), "utf8");

describe("regressao 2026-12-19 label-content-name-mismatch", () => {
  it("botao de UF sem aria-label divergente do texto visivel", () => {
    assert.doesNotMatch(app, /bloco\.setAttribute\("aria-label"/);
    assert.match(app, /el\("span", "sr-only", "\. Filtrar por esta UF\."\)/);
  });
  it("CLS: hero e KPIs pre-renderizados no HTML, iguais aos dados", () => {
    assert.match(html, /id="frescor-aviso" role="status">Dado vencido/);
    assert.match(html, /id="hero-fonte">Fonte dos números: INMET/);
    for (const k of KPIS) assert.ok(html.includes(`>${k.valor}</div>`), k.id);
    assert.match(app, /kpis\.replaceChildren\(\)/);
  });
});
