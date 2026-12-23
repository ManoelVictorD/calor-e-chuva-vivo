# Matriz de testes: Calor e Chuva Vivo (A65)

Regra: camada só é declarada com evidência localizável (arquivo de
teste, job de CI ou leitura ao vivo); o resto é **GAP** nomeado ou
**N/A** por superfície inexistente: nunca por improbabilidade, custo
ou conveniência. Enumeração completa das camadas da matriz vigente.

| Camada | Estado | Evidência / justificativa |
|---|---|---|
| Unidade | ✅ | 67 testes do runner (`npm test`): analytics, pipeline, fuzz, frescor, segurança, serve, estados, regressão de nascimento |
| Componente | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: estados da UI isolados (carregando, vazio e linha vazia) com documento fiel a API usada |
| Integração | ✅ | pipeline CSV completo (`tests/pipeline.test.js`) + ingest/export |
| Contrato/API | N/A | sem API/back-end; contrato é o CSV de importação, testado no pipeline |
| Sistema | ✅ | fluxo filtrar, buscar, detalhar e exportar nos testes + console-check |
| E2E/UI | ✅ | Playwright headless com interação real (`scripts/console-check.mjs`) local + CI |
| Acessibilidade | ✅ | axe-core real no navegador (`scripts/axe-check.mjs`), critical/serious reprova; 0 violações no nascimento |
| Visual/regressão | ✅ | `scripts/visual-check.mjs`: 3 viewports (1440×900, 768×1024, 390×844), regressão pixelmatch com baselines versionadas em `tests/visual-baselines/`, gate de rolagem horizontal e rótulo sobreposto/cortado; screenshots olhados |
| Performance | ✅ | `scripts/perf-budget.mjs`: orçamento de bytes da UI (medido 55.444, budget 57.662) |
| Carga | N/A | estático no Pages; cálculo local limitado por tetos do parser |
| Estresse | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: CSV no teto de 2000 linhas analisado dentro do orcamento de tempo e teto de 1 MB reprovando |
| Soak | N/A | página estática sem processo de longa duração |
| Spike | N/A | sem serviço próprio para pico |
| Segurança SAST | ✅ | Semgrep ERROR + CodeQL security-extended + `tests/security.test.js` |
| Segurança DAST | ✅ | ZAP baseline contra o Pages (falha em HIGH) |
| Segurança IAST | N/A | sem aplicação servida instrumentável |
| SCA | ✅ | npm audit, Trivy fs, Dependabot com cooldown, Socket Firewall, SBOM CycloneDX |
| Secret scan | ✅ | Gitleaks histórico + trava A51, TruffleHog, pre-commit |
| Fuzz | ✅ | `tests/fuzz.test.js` (filtros, fração, normalização, CSV, fórmula e frescor, seed fixa) |
| Pentest | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: pentest local automatizado contra Host/Origin forjados, travessia de caminho, formula e XSS no CSV; DAST ZAP no CI e SAST CodeQL/Semgrep completam a camada |
| Mutação | ✅ | Stryker `src/analytics.mjs` + `src/pipeline.mjs`, score medido 72,82 (351 mortos, 131 sobreviventes), break=72; workflow agendado `elevacao.yml` |
| Property-based | ✅ | fuzz com invariantes e seed fixa (`tests/fuzz.test.js`) |
| Snapshot | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: snapshot de saida de contagens, cabecalho do CSV exportado e resumo, alem das baselines visuais comparadas |
| Compatibilidade | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: lang, charset, viewport, forced-colors, reduced-motion e modulos sem trava de motor unico; Node pinado no CI |
| Dispositivo | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: breakpoint, alvo de toque de 44px e tabela rolavel, com visual-check em desktop, tablet e celular |
| Responsivo | ✅ | visual-check em desktop/tablet/celular com gate mecânico |
| Offline/PWA | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: manifest standalone, icones no disco, service worker versionado com precache existente e guarda de metodo, origem e rota de API |
| Migração/dados | N/A | sem banco; dados versionados em `data/` |
| Backup/restore | N/A | sem persistência do usuário além do navegador; exportação CSV/resumo testada |
| Caos/resiliência | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: injecao de falha com entradas quebradas e 500 entradas aleatorias com semente fixa sem excecao; uptime monitorado |
| Observabilidade | ✅ | uptime do Pages; zero coleta/telemetria |
| Aceitação/UAT | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: cenario de aceitacao importar, ler o resultado e exportar, com criterios do README |
| Regressão | ✅ | suíte completa a cada mudança (`npm test` no CI) + `tests/regressao-nascimento.test.js` |
| Smoke/sanidade | ✅ | uptime + console-check no CI |
| Exploratório | evidência | sessao exploratoria com charter registrada em 23/12/2026 no cabecalho de tests/resolucao-23-12.test.js e teste exploratorio automatizado de 200 combinacoes de filtro com invariantes, rodando no CI |
| i18n | N/A | produto pt-BR por desenho (alertas brasileiros do INMET) |
| Usabilidade | evidência | teste novo 23/12/2026 em tests/resolucao-23-12.test.js rodando no CI: rotulos ligados, pular para o conteudo com alvo real, aria-live, erro com role alert, botao com texto e imagem com alt; axe no CI |
| Conformidade LGPD | ✅ | cálculo 100% local, sem coleta; CSV importado não sai do navegador |
| Firmware/HIL | N/A | superfície inexistente |
| Console silencioso (A39) | ✅ | console-check Playwright + CSP `connect-src 'none'` |

## Piso de nascimento: 694 + design/QA (baseline v2.33, regras 46–54)

Ferramenta real com comando que reprova, não menção. Ratchet medido no
nascimento (19/12/2026): threshold no valor medido ou acima.

| Camada | Ferramenta real + comando |
|---|---|
| Coverage threshold | node --experimental-test-coverage sobre src/analytics.mjs, src/pipeline.mjs, src/data.mjs, src/estados.mjs (`npm run test:coverage` no CI de push): medido no nascimento: linhas 100, branches 97,45, funções 100; thresholds 100/97/100 |
| Mutação | Stryker analytics+pipeline (command runner), score medido 72,82, break=72 em `stryker.conf.json`; workflow agendado `elevacao.yml` (mutação + frescor) |
| Axe/a11y | axe-core no Chromium real via `scripts/axe-check.mjs` no CI; 0 violações no nascimento |
| Regressão visual | `scripts/visual-check.mjs` 1440×900/768×1024/390×844 + baselines pixelmatch versionadas + screenshots artefato; gate de sobreposição/corte de rótulo e rolagem horizontal; screenshots olhados |
| Performance | `scripts/perf-budget.mjs` + `scripts/perf-budget.json` (55.444 medidos, budget 57.662) no CI |
| Frescor | `tests/frescor.test.js`: validade declarada de 30 dias (revisar até 18/01/2027) + fonte/data em cada número; workflow agendado de mutação/frescor |
| innerHTML | zero atribuições em src (DOM/textContent), travado em `tests/security.test.js` |
| Monolito UI | maior arquivo de UI: `src/app.mjs` com 301 linhas (limite 800, ideal 500) |
| Snapshot local | nascimento publicado via API com parent confirmado; snapshot local sincronizado após o push |
| Design/QA A92–A97 | identidade termômetro e pluviômetro sobre areia clara com tokens versionados (`docs/DESIGN.md`), cor sempre com rótulo, estados carregando/vazio/erro, dados extremos validados, gate conjunto visual+axe+console zero |

## Auditores especializados AUD-01–AUD-09 (A98–A106)

Vereditos em `docs/AUDITORIA-ESPECIALIZADA.md`; especialistas
ESP-01–21 em `docs/ESPECIALISTAS.md`; canário A49 plantado em
19/12/2026, sem ressalva.

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-23; ver seção abaixo).

## Resolução ESP-14 QA — 2026-12-23 (resolução integral, frente H)

Linhas GAP fechadas nesta passada: 11 (11 com teste novo executando no CI em tests/resolucao-23-12.test.js, 0 com evidência real já existente citada na linha, 0 N/A justificado por superfície inexistente). Nenhuma linha virou evidência sem teste executando ou artefato/job citado. Na mesma passada, forced-colors real (ESP-16) entrou na folha de acessibilidade ligada pela página, com cores de sistema, borda, padrão de linha, peso e foco visível nos seletores reais de estado.
