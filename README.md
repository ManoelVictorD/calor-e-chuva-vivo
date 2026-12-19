# Calor e Chuva Vivo

![Tela inicial em desktop, baseline visual versionada](tests/visual-baselines/desktop.png)

Painel imersivo dos **dois alertas do INMET de 17/12/2026** num mapa só:
**calor vermelho em 147 municípios** e **chuva laranja em 394** ao mesmo
tempo.

**Site:** https://manoelvictord.github.io/calor-e-chuva-vivo/

## A dor real

Em **17/12/2026**, o INMET manteve ao mesmo tempo alerta **vermelho de
onda de calor** (grande perigo) em **147 municípios** de BA, PI, TO, GO
e MG, prorrogado até as 23h59 daquele dia, e alerta **laranja de chuvas
intensas** (perigo) em **394 municípios** de MG (241), RJ (85) e ES
(68), com chuva de 30 a 60 mm por hora ou 50 a 100 mm no dia e rajadas
de 60 a 100 km/h. Minas Gerais estava nos dois extremos. Sem mapa
único, ninguém via calor e chuva juntos, e a orientação prática ficava
espalhada.

## Recorte declarado, sem fingir tempo real

Este painel **não é tempo real**. Ele versiona o recorte de 17/12/2026
com fonte e data em cada número: totais oficiais, agregados por UF e os
municípios **nomeados nas fontes do recorte** (Barreiras e Abaíra no
calor; Rio de Janeiro, Petrópolis, Macaé, Campos dos Goytacazes,
Vitória, Governador Valadares e Ipatinga na chuva). A lista completa
dos 541 não estava nas fontes consultadas, então nenhum nome foi
inventado e a contagem de calor por UF, não publicada nas fontes,
aparece como presença no aviso, sem número inventado. Os avisos
encerraram em 17/12/2026 às 23h59 e a interface diz que o dado está
vencido para decisão. Para o aviso vigente, consulte o INMET; em
emergência, Defesa Civil 199, Bombeiros 193 e SAMU 192.

## O que o painel mostra

- **Mapa esquemático por UF**, grade própria sem tile externo, com
  termômetro e pluviômetro desenhados e split quente/frio. Cor sempre
  com tipo e nível escritos, nunca só cor.
- **Filtros por tipo, nível e UF e busca de município** tolerante a
  acento, com detalhe de medida, risco, validade e orientação prática.
- **Contagens por UF** com valor fora da barra: MG 241 (61,2% dos 394),
  RJ 85 e ES 68.
- **Exportação CSV e resumo** do filtro atual, com fonte e data.
- **Sua lista de municípios (CSV local)** `municipio;uf` cruzada com o
  recorte por UF, lida só no navegador.
- **Frescor com validade**: recorte coletado em 19/12/2026, revisar até
  18/01/2027, com aviso de dado vencido.

## Como rodar

Site estático, zero dependência de runtime (HTML, CSS e JS vanilla):

```bash
npm ci
npm run serve        # http://127.0.0.1:4173/
npm test             # suíte completa
npm run test:coverage
npm run test:mutation
node scripts/export-data.mjs   # regenera data/ a partir de src/
node scripts/ingest.mjs data/modelo-municipios.csv
```

## Estrutura

- `src/data.mjs`: recorte versionado com fonte e data (fonte única).
- `src/analytics.mjs`: filtros, contagens, frescor, validação e
  exportações.
- `src/pipeline.mjs`: ingestão defensiva do CSV de municípios.
- `src/estados.mjs`: estados carregando e vazio da interface.
- `src/app.mjs`: interface (só `textContent` e `createElement`).
- `data/`: contexto oficial e exemplos gerados de `src/`.
- `docs/MATRIZ-TESTES.md`: matriz de testes e piso de nascimento.
- `docs/DESIGN.md`: identidade e tokens. `docs/AUDITORIA-ESPECIALIZADA.md`:
  AUD-01 a AUD-09. `docs/ESPECIALISTAS.md`: ESP-01 a ESP-21.
- `THREAT-MODEL.md`, `SECURITY.md`, `INCIDENT-RESPONSE.md`.

## Segurança e privacidade

Cálculo 100% local: nenhum dado sai do navegador (CSP
`connect-src 'none'`), sem conta, sem coleta, sem telemetria. CI com
testes, cobertura com threshold, CodeQL, Semgrep, Gitleaks, TruffleHog,
Trivy, Scorecard, dependency-review, zizmor, axe, regressão visual em
3 viewports e console silencioso.

- **Canary token (A49) plantado em 19/12/2026:** https://gfb2n6sd8nvmg3kwymrxfihv3.canarytokens.com/
  Tripwire de detecção (web bug): se alguém acessar, o alerta chega ao
  mantenedor. Não acesse.

Licença MIT. Veja `LICENSE`.
