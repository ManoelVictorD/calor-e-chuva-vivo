# Pipeline de dados: Calor e Chuva Vivo

1. **Fonte oficial (manual, versionada):** os avisos do INMET de
   17/12/2026 entram em `src/data.mjs` com fonte e data por número:
   calor vermelho 147 (BA, PI, TO, GO, MG) e chuva laranja 394
   (MG 241, RJ 85, ES 68), válidos até as 23h59 daquele dia.
   `validarAlertas`, `validarMunicipios` e `validarKpis` reprovam item
   sem fonte/data e soma que não fecha, em teste e no `export-data`.
2. **Recorte declarado:** só entram municípios nomeados nas fontes do
   recorte e agregados por UF. Contagem não publicada entra como null,
   nunca zero inventado. O painel não finge tempo real.
3. **Frescor:** `FRESCOR` declara coleta em 19/12/2026 e validade de
   30 dias (revisar até 18/01/2027); `tests/frescor.test.js` reprova
   após o teto. A interface mostra dado vencido porque os avisos
   encerraram em 17/12/2026.
4. **Exportação:** `npm run export-data` gera
   `data/contexto-oficial.json`, `data/municipios-nomeados.csv`,
   `data/resumo-recorte.txt` e `data/modelo-municipios.csv` a partir de
   `src/`. Dado derivado nunca é editado à mão.
5. **Ingestão do usuário:** CSV `municipio;uf` lido localmente
   (navegador ou `scripts/ingest.mjs`), tetos de 1 MB e 2.000 linhas,
   rejeição contada com motivo e cruzamento por UF dito em texto.
6. **Atualização:** novo recorte entra com nova fonte, data e frescor,
   testes travando os valores, `data/` regenerado e CHANGELOG.
