# Runbook de operação: Calor e Chuva Vivo

Superfície: painel web estático publicado no GitHub Pages com os alertas do INMET de calor e chuva, pipeline de dados em `src/pipeline.mjs`, dados em `src/data.mjs` e arquivos em `data/`, service worker para uso offline e testes com o runner nativo do Node. O risco central é exibir alerta vencido como se fosse vigente.

Este runbook é o procedimento de incidente deste projeto (ESP-20,
observabilidade e incidente). O objetivo de disponibilidade e o
orçamento de erro estão em `docs/SLO.md`; a resposta a incidente de
segurança, quando existir, está em `docs/INCIDENT-RESPONSE.md`.

## Sintomas e primeiros sinais

- Painel fora do ar, mapa vazio ou municípios sem cor com o site respondendo 200.
- Alerta de calor ou chuva exibido depois da validade do recorte, ou contagem de municípios divergindo da fonte do INMET.
- Service worker servindo a versão anterior do painel depois de publicação nova.
- Erro no console, gráfico que não redimensiona ou tela travada em celular.

## Onde olhar: logs, métricas e health

- Actions: `uptime.yml` (horário), `pages.yml`, `ci.yml` e o workflow de elevação com mutação e frescor.
- Frescor: `tests/frescor.test.js` declara a validade do recorte; `scripts/ingest.mjs` e `scripts/export-data.mjs` mostram como o dado entra e sai.
- Console do navegador e aba de rede na página publicada; confira a versão servida pelo service worker.
- Local: `npm test`, `npm run test:coverage` e `node scripts/console-check.mjs`.
- Alerta nunca fecha por silêncio: só fecha com a recuperação
  verificada ao vivo, do mesmo jeito que um usuário veria.

## Diagnóstico passo a passo

1. Abra o painel publicado e confira a data e a validade exibidas contra a fonte oficial do recorte em `data/contexto-oficial.json`.
2. Se o mapa está vazio com 200, confira no console se o dado carregou e se `src/data.mjs` bate com os arquivos de `data/`.
3. Se a contagem diverge, rode o pipeline localmente e compare município a município antes de corrigir número na mão.
4. Se a versão está antiga, force a atualização do service worker e compare com o último `pages.yml` verde.
5. Registre HEAD publicado, horário, validade do recorte e sintoma exato.

## Mitigação

- Publicação quebrada: rollback para a última versão boa e investigação com o painel de pé.
- Recorte vencido no ar: o painel precisa mostrar o vencido como vencido; se mostrou como vigente, corrija o dado ou o aviso na mesma passada e registre no CHANGELOG.
- Fonte oficial mudou: atualize pelo pipeline com fonte e data novas, nunca editando número direto na interface.
- Contenha antes de corrigir a causa: serviço de pé com a última
  versão boa vale mais que diagnóstico rápido com o serviço fora.

## Rollback

O procedimento completo está em `docs/ROLLBACK.md`. Resumo de
incidente: identifique a última versão boa pelo histórico de
publicações e Releases, volte para ela sem apagar dado local de
usuário, confirme ao vivo como espectador e só então investigue a
versão quebrada fora do ar. Rollback não é correção: a causa volta
como item rastreado com teste de regressão antes de republicar.

## Alerta por taxa de queima do orçamento de erro

SLO vigente em `docs/SLO.md`: 99% em janela móvel de 30 dias, ou
seja, orçamento de erro de 1% das verificações. A taxa de queima é
a taxa de erro observada dividida por 1%: queima de 1x consome o
orçamento exatamente no ritmo do mês; acima disso, o orçamento
acaba antes do fim da janela.

SLI medido: verificações horárias do workflow `.github/workflows/uptime.yml` sobre https://manoelvictord.github.io/calor-e-chuva-vivo/, somadas ao frescor do recorte cobrado em `tests/frescor.test.js`.

| Severidade | Queima | Janela longa | Janela curta | Orçamento consumido | Ação |
|---|---|---|---|---|---|
| Página imediata | 14,4x | 1 h | 5 min | 2% em 1 h | acordar o dono e mitigar agora |
| Página | 6x | 6 h | 30 min | 5% em 6 h | mitigar no mesmo turno |
| Ticket | 3x | 24 h | 2 h | 10% em 24 h | corrigir com prazo no dia seguinte |
| Ticket | 1x | 3 dias | 6 h | 10% em 3 dias | planejar a correção na semana |

A janela curta confirma que a queima continua agora e evita alerta
por um pico já resolvido: as duas janelas precisam estar acima do
limiar ao mesmo tempo. Com SLO de 99%, queima de 14,4x significa
taxa de erro de 14,4% sustentada; 6x significa 6%; 3x significa 3%.

Tradução para a medição real deste projeto: com probe horário são cerca de 720 verificações no mês e o orçamento de 1% tolera cerca de 7 falhas. Dado vencido exibido como vigente não espera taxa de queima: é incidente imediato, porque o painel passa a afirmar o que a fonte não afirma mais.

Orçamento estourado no mês congela publicação de funcionalidade
nova até a confiabilidade voltar: só entra correção de incidente,
segurança e dado errado, registrada no CHANGELOG.

## Escalação

- Dono do projeto: Manoel Victor Duarte. Incidente de página
  imediata, veredito ou dado errado no ar e suspeita de segurança
  sobem para ele na hora, com sintoma, horário da primeira falha,
  HEAD publicado e o que já foi tentado.
- Quem detectar abre issue no repositório com esses quatro dados e
  mantém a issue como registro único do incidente até o fechamento.
- Suspeita de segurança segue também `SECURITY.md` e, quando
  existir, `docs/INCIDENT-RESPONSE.md`, sem esperar o fim do
  diagnóstico de disponibilidade.

## Pós-incidente

Sem culpa e na mesma passada do fechamento: causa, impacto com
horário de início e fim, orçamento de erro consumido, correção
aplicada, teste de regressão que reprova o defeito antigo e trava
nova no checklist ou no CI quando o defeito puder voltar. O resumo
vai para a issue do incidente e para o CHANGELOG quando o usuário
foi afetado. Se o runbook não cobriu o caso, ele é atualizado no
mesmo commit da correção.
