# Resposta a Incidentes: Calor e Chuva Vivo

Site estático sem dado de usuário: incidente aqui é **integridade** (site alterado, número oficial errado ou recorte histórico lido como aviso vigente), **disponibilidade** (Pages fora) ou **cadeia de suprimentos** (action/pacote/segredo comprometido).

## Detecção

- Uptime horário (workflow `uptime`): Pages fora de 200 abre issue de alerta (uma por vez).
- Secret scanning + push protection, Gitleaks/TruffleHog no CI e semanal, Dependabot alerts, ZAP DAST semanal/push, canary-trava a cada push.
- Teste de frescor: recorte do INMET vencido (revisar até 18/01/2027) reprova o CI em vez de envelhecer em silêncio.
- Reporte externo via Private Vulnerability Reporting ou `security.txt`.

## Triagem (primeira hora)

1. Confirmar o fato na fonte: site ao vivo, HEAD do repo, run do CI: nunca só pelo alerta.
2. Classificar: conteúdo alterado? número oficial errado? recorte lido como vigente? segredo exposto? dependência comprometida? só indisponibilidade?
3. Se houver segredo exposto: **revogar/rotacionar primeiro**, limpar depois: histórico reescrito não desfaz vazamento.

## Contenção e correção

- **Conteúdo/dado/conta errados:** corrigir em commit novo (nunca apagar histórico sem decisão registrada), republicar via Pages, conferir ao vivo (conteúdo, console silencioso e filtros) e registrar a correção no CHANGELOG. Número oficial só muda com nova fonte e data do INMET.
- **Dependência/action comprometida:** pinar versão limpa conhecida ou remover, rodar CI completo, revisar `actions.lock` e SBOM; se o comprometimento tocou o site publicado, tratar como conteúdo alterado.
- **Conta/CI:** revisar permissões, CODEOWNERS, branch protection e runs recentes; rotacionar credenciais do mantenedor fora do repo.
- **Indisponibilidade do Pages:** confirmar status do GitHub, aguardar/redeploy via `workflow_dispatch` do deploy; fechar a issue de uptime só com 200 confirmado.

## Pós-incidente

Registrar linha do tempo, causa raiz e controle novo (baseline/checklist/CI) na mesma passada: gap encontrado vira item rastreado até zerar, sem exceção silenciosa. Evidência amarrada ao SHA corrigido: CI verde no HEAD novo + site conferido ao vivo.

## Comando de incidente (ESP-10, 2026-12-25)

Este painel versiona um recorte fechado: os alertas do INMET de
17/12/2026, com calor vermelho em 147 municípios e chuva laranja em 394
ao mesmo tempo. Ele não é aviso em tempo real, e o incidente mais grave
é justamente alguém ler o recorte histórico como alerta vigente, ou um
total oficial aparecer trocado no mapa. Não há conta, servidor nem
coleta: a lista de municípios do visitante fica no navegador dele, com
`connect-src 'none'` na política de conteúdo. Os papéis nomeados vêm do
Google SRE Workbook.

Declaração. O incidente abre se os totais de 147 e 394, ou os agregados
por UF, divergirem da fonte e da data exibidas; se o workflow de
disponibilidade ou o de frescor acusar página quebrada ou dado vencido
sem aviso; se a página publicada divergir do repositório; ou se chegar
relato pelo Private Vulnerability Reporting do GitHub ou pelo contato
em `.well-known/security.txt`. Um município a mais ou a menos no
cruzamento do CSV já basta para investigar como incidente de dado.

Papéis. Comandante do incidente: Manoel Victor Duarte, que decide entre
corrigir o dado, reverter a publicação ou retirar o painel do ar.
Operações: o mantenedor com apoio da Pôti, conferindo arquivo de dados,
filtros, busca e o service worker que pode segurar versão antiga no
aparelho do visitante. Comunicação: o mantenedor, com confirmação em
até sete dias a quem relatou e, havendo erro público de número, nota de
correção visível com fonte, data do recorte e orientação para consultar
o INMET e a Defesa Civil pelo alerta vigente, nunca este painel.

Contenção e reversão. Congela-se a publicação, corrige-se o dado na
origem com a fonte ao lado, invalida-se o cache do service worker e
republica-se do commit íntegro. A prova de volta é reler o painel ao
vivo como visitante: totais, agregados por UF, busca de município e o
aviso de recorte histórico aparecendo antes de qualquer número. Página
adulterada volta ao último estado íntegro conhecido do Pages.

Documento vivo do estado: nota única com o número errado e o certo, a
fonte consultada, horários, HEAD afetado e corrigido, decisão do
comandante e a leitura ao vivo de conferência, atualizada a cada
mudança até o encerramento.
