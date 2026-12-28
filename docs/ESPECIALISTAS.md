# Especialistas por disciplina: calor-e-chuva-vivo (A110)

Camada adicional aos 9 auditores AUD-01 a AUD-09 e à auditoria
mecânica: nenhum substitui o outro, ambos crescem, nada diminui.
Achado de especialista que vira critério geral entra também no
auditor ou detector correspondente na mesma passada.

**Amarração:** nascimento em 19/12/2026; vereditos conferidos sobre o
código do nascimento e re-verificados no CI do HEAD publicado.
Referência, decisão e evidência em cada linha; departamento sem
superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | dor real de 17/12/2026: calor 147 e chuva 394 sem mapa único; recorte declarado com orientação prática |
| ESP-02 | Arquitetura de software | PASSA | site estático zero-dep runtime: data, analytics, pipeline, estados e app em módulos puros; ADR 0001 |
| ESP-03 | UX/UI/design system | PASSA | termômetro e pluviômetro, split quente/frio, tokens versionados, cor sempre com rótulo, estados completos |
| ESP-04 | Front-end | PASSA | JS com typecheck checkJs, textContent-only, CSP connect-src none, console zero |
| ESP-05 | Back-end/API | N/A | sem servidor, API ou banco: superfície inexistente |
| ESP-06 | Dados/BI | PASSA | fonte e data em cada número, validade de 30 dias que faz teste falhar, data/ gerado de src/, null para não publicado |
| ESP-07 | Mobile | PASSA | responsivo 390×844 conferido visualmente, manifest e service worker versionado |
| ESP-08 | Desktop | N/A | sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | sem firmware ou hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages, CI completo e uptime; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | CSV hostil rejeitado por linha, busca e filtros fuzz, fórmula de planilha neutralizada |
| ESP-12 | Segurança defensiva/AppSec | PASSA | serve local com realpath e denylist de dotfiles, anti-rebinding, canário A49 plantado |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | CSV só no aparelho; sem conta nem envio |
| ESP-14 | QA/testes todas camadas | PASSA | cobertura com threshold, mutação com break, axe, regressão visual 3 viewports, matriz completa |
| ESP-15 | Performance | PASSA | budget de bytes medido e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | axe 0 critical/serious, cor com rótulo, foco visível, aria-busy liberado |
| ESP-17 | Código limpo/higiene | PASSA | lint e typecheck checkJs reais; maior arquivo de UI abaixo de 500 linhas |
| ESP-18 | Documentação/DX | PASSA | arquitetura, pipeline, design, matriz, adversarial, auditoria, arsenal e ADR |
| ESP-19 | Release/supply chain | PASSA | lockfile com integrity, SBOM, actions pinadas por SHA e actions.lock |
| ESP-20 | Observabilidade/incidente | PASSA | uptime com issue de alerta, INCIDENT-RESPONSE, sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | sem modelo, ML ou IA própria: superfície inexistente |

Canário A49 presente em README, THREAT-MODEL e SECURITY, conferido por
leitura de arquivo; URL nunca acessada.

## ESP-20: runbook e taxa de queima (2026-12-22)

Procedimento de incidente deste projeto em [`docs/RUNBOOK.md`](RUNBOOK.md): sintomas reais da stack, onde olhar logs, métricas e health, diagnóstico passo a passo, mitigação, rollback, alerta por taxa de queima do orçamento de erro do SLO de 99% (14,4x em 1 h/5 min e 6x em 6 h/30 min, com a tradução para a medição real do projeto), escalação e pós-incidente. Gate executável no CI em `tests/runbook-esp20.test.js` cobra as seções obrigatórias e os limiares numéricos.

## ESP-17 Código limpo: knip como gate (2026-12-23)

- Veredito: PASSA. Código morto e dependência sem uso viraram gate
  executável: knip 6.57.0 fixado em devDependencies, configuração em
  `knip.json` com as entradas reais do projeto, script `npm run knip` e
  passo próprio no CI (`.github/workflows/ci.yml`) que reprova em
  qualquer achado. Gate rodado localmente com dependências instaladas
  antes do commit.
- Achados da primeira rodada e destino de cada um: 1 dependência apontada, axe-core, carregada por leitura de node_modules/axe-core/axe.min.js em scripts/axe-check.mjs, exceção nomeada em ignoreDependencies ao lado de k6 (binário externo do teste de carga). Nenhum arquivo, export ou tipo morto.
- Exceção nomeada na configuração, quando existe, é só para dependência
  carregada fora de import (leitura do arquivo em `node_modules` ou
  `requireTools`), uso real que o knip não enxerga. Nenhum achado foi
  silenciado sem justificativa e o gate não foi enfraquecido.

## ESP-08 a ESP-14, passada de 2026-12-25 (baseline A175)

HEAD base conferido local e remoto antes da aplicacao: `f7ce346d41429004a232a8ff766a7aa055f0c75f`.
Veredito por disciplina, com referencia, decisao e evidencia. N/A so por
superficie inexistente nomeada, nunca por improbabilidade.

- **ESP-08 Abertura externa validada: N/A.** Sem aplicativo desktop e sem
  Electron neste repositorio, nao ha `shell.openExternal` nem abertura de
  destino externo pelo sistema operacional para validar. Referencia da
  pratica: documentacao de seguranca do Electron.
- **ESP-09 Divulgacao de vulnerabilidade IoT: N/A.** sem firmware, sem aparelho IoT e sem rede de casa: painel estatico.
- **ESP-10 Comando de incidente: PASSA.** Secao de comando de incidente
  com comandante, operacoes e comunicacao nomeados e documento vivo do
  estado acrescentada a `INCIDENT-RESPONSE.md`, especifica do cenario deste projeto.
  Referencia: Google SRE Workbook.
- **ESP-11 Injecao no cabecalho Host: N/A.** sem servidor proprio, sem hospedagem virtual, sem link absoluto gerado, sem cache compartilhado e sem redefinicao de senha.
  Referencia: OWASP WSTG-INPV-17.
- **ESP-12 Configuracao segura por padrao: PASSA.** Linha de base por
  ajuste conferida contra o codigo nesta data, na tabela abaixo.
  Referencia: NIST SSDF PW.9.
- **ESP-13 Direitos do titular sem custo: PASSA.** Secao de direitos do
  artigo 18 da LGPD com canal nomeado, sem custo e registro acrescentada
  a `PRIVACY.md`, especifica do dado deste projeto.
- **ESP-14 Tabela de decisao: PASSA.** Teste executavel novo em
  `tests/tabela-decisao-esp14.test.js` exercendo as colunas viaveis da regra central: leitura do municipio por presenca no recorte e tipo de aviso na UF (`cruzarComRecorte`).
  Cobertura medida pelas colunas da tabela declarada no proprio teste,
  sem coluna viavel de fora. Referencia: ISTQB, tecnica de tabela de
  decisao, secao 4.2.3.

### Linha de base de configuracao segura por padrao (ESP-12)

| Ajuste | Valor por padrao conferido | Motivo |
| --- | --- | --- |
| CSP da pagina (`index.html`) | `default-src 'self'; script-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'` | painel nao chama rede |
| Limites do CSV (`src/pipeline.mjs`) | teto de bytes e de linhas do CSV de municipios, nome validado contra caracteres de injecao | entrada da pessoa tratada como hostil |
| Frescor do recorte | recorte INMET versionado com data e validade declaradas em `src/data.mjs` | dado vencido nao finge tempo real |

## ESP-15 a ESP-21 em 2026-12-27

Passada das sete praticas no mapa que junta os alertas de calor e de
chuva do INMET. Nao ha imagem de conteudo na pagina, o mapa e desenho
vetorial, logo srcset nao se aplica (ESP-15 N/A). O titulo cita os dois
alertas e a data do caso (ESP-16). O registro do service worker, que
engolia a falha em silencio, agora explica que o mapa abre igual sem
ele (ESP-17). Nasceu o .env.example com o navegador das capturas e a
marca de CI (ESP-18). A revisao de dependencias do pull request foi
conferida no workflow e barra severidade alta (ESP-19). O SLO passou a
dizer quando a issue horaria chama uma pessoa: alerta vencido exibido
como vigente (ESP-20). Os dados sao oficiais e cruzados por regra, sem
treino de modelo (ESP-21 N/A).

## Correção semanal de 28/12/2026: skip-link único

A varredura profunda semanal dos especialistas de 28/12/2026 achou dois links de pular sobrepostos no mesmo ponto nas dez larguras capturadas. Ficou um só, para o conteúdo principal, com foco visível ao tabular e altura mínima de 44 px. O destino secundário segue alcançável pela navegação e pela rolagem da página, sem segundo link escondido competindo pelo mesmo ponto. Identidade, layout e o restante da página foram preservados.
