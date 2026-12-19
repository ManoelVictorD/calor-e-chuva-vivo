# Arquitetura: Calor e Chuva Vivo

Site estático sem build e sem dependência de runtime. Camadas puras e
interface:

- `src/data.mjs`: fonte única do recorte de 17/12/2026 (alertas, UF,
  nomeados, KPIs) com fonte e data por número, frescor declarado e
  aviso de recorte histórico.
- `src/analytics.mjs`: núcleo puro e testável (filtros, contagens,
  série por UF, frescor, validações estruturais, formatação pt-BR e
  exportações CSV e resumo com neutralização de fórmula).
- `src/pipeline.mjs`: ingestão defensiva do CSV `municipio;uf` do
  usuário (tetos de 1 MB e 2.000 linhas, UF validada, nome estrito,
  rejeição contada com motivo, cruzamento por UF).
- `src/estados.mjs`: estados carregando e vazio da interface (A95).
- `src/app.mjs`: DOM via `createElement` e `textContent` (zero
  `innerHTML`), mapa esquemático por UF sem tile externo, download via
  Blob, frame-buster, CSP `connect-src 'none'`: nada sai do navegador.

Scripts: `export-data.mjs` regenera `data/` de `src/`; `ingest.mjs`
valida CSV fora do navegador; `serve.mjs` (trava Host/Origin
anti-rebinding e confinamento com realpath) serve localmente para os
gates `console-check.mjs` (A39), `axe-check.mjs` e `visual-check.mjs`
(3 viewports); `perf-budget.mjs` cobra o orçamento de bytes. Deploy:
GitHub Pages via workflow com actions pinadas por SHA e `actions.lock`
verificado.
