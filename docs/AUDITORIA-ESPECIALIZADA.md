# Auditoria especializada: AUD-01 a AUD-09 (baseline A98 a A106)

Nascimento em 19/12/2026 (lote GitHub 19/12, BI & Dashboards, aprovado
em 18/12/2026). Auditor que reprova corrige e re-verifica na mesma
passada; evidência abaixo é do nascimento, antes da declaração de
publicado (CI do HEAD final conferido ao vivo).

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Identidade termômetro e pluviômetro sobre areia clara, split quente/frio, KPI como manchetes, mapa esquemático por UF e contagens com valor fora da barra. Diferenciação estrutural dos dashboards anteriores; tokens em `docs/DESIGN.md` |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440×900, tablet 768×1024 e celular 390×844 olhados (baselines versionadas e tela de explorar): zero sobreposição, zero corte, zero overflow horizontal |
| AUD-03 UX/navegação | PASSA | Percurso KPI, mapa por UF, filtros e busca, detalhe com orientação, contagens, CSV local e checklist exercitado no console-check; estados carregando, vazio com próxima ação e erro testados |
| AUD-04 Acessibilidade/performance | PASSA | Axe-core real no Chromium 0 violações critical/serious nos 3 viewports; cor nunca é o único sinal; orçamento de performance medido e ratchet; foco visível, alvos de pelo menos 44px, movimento reduzido |
| AUD-05 Front-end | PASSA | Console zero no carregamento e na interação, zero innerHTML travado em teste, suíte verde com coverage threshold, maior arquivo de UI abaixo de 500 linhas, dados extremos validados |
| AUD-06 Back-end/dados | PASSA | Recorte INMET 17/12/2026 com fonte e data e validade de 30 dias, recorte declarado sem nome inventado, pipeline CSV com rejeição nomeada e teto de 1 MB, nenhum dado sai do navegador (CSP connect-src 'none'), fuzz verde |
| AUD-07 Full-stack | N/A | Superfície inexistente: sem servidor nem integração cliente-servidor (painel estático); contrato interno CSV e JSON validado com testes |
| AUD-08 Arsenal/referências | PASSA | Referência, decisão e evidência em `docs/ARSENAL-2026-12-19.md`: BI como código, tokens como fonte única, gráfico leve próprio, mapa sem tile externo, arquétipo nomeado |
| AUD-09 Cético independente | PASSA | Refutação tentada: soma de chuva por UF conferida (241 + 85 + 68 = 394), exposições 147 + 394 = 541 sem afirmar municípios únicos, MG único nos dois avisos, busca sem acento, CSV hostil rejeitado por linha, dado vencido dito em texto, canário A49 plantado em 19/12/2026 com URL nunca acessada |

## Correção da auditoria especializada de 2026-12-19 (AUD-04)

Base auditada: HEAD `896e6ddff1efad4563ad720ab2a60bb621550eb8`, relido ao
vivo e igual ao snapshot local antes da correção.

| Erro | Correção na causa | Evidência depois |
|---|---|---|
| axe `label-content-name-mismatch` (7 nós): `aria-label` dos botões de UF divergia do texto visível | removido o `aria-label`; o nome acessível vem do texto visível, com a ação em texto só para leitor de tela ao final do conteúdo do botão | axe zero nos 3 viewports, servindo o snapshot local |
| CLS confirmado sem interceptação: 0,438 no desktop, 0,672 no tablet e 0,533 no celular, causado pelo hero e pelos KPIs preenchidos por JavaScript depois da primeira pintura | aviso de frescor, fonte do hero e cartões de KPI pré-renderizados no HTML com os mesmos valores dos dados; o JavaScript troca o conteúdo na mesma tarefa, sem pintura intermediária | CLS 0 nos 3 viewports; console zero; overflow horizontal 0 |

O erro de console da captura interceptada era artefato da interceptação:
`sw.js` responde 200 por curl e o console local é zero. Screenshots antes
e depois olhados com rubrica de sobreposição, corte, fora de card e
overflow: nenhum defeito visual. Suíte completa: 69 testes verdes,
incluindo a regressão nomeada `regressao-auditoria-2026-12-19.test.js`,
que confere os KPIs do HTML contra os dados.

O pré-render dos KPIs respeitou o orçamento de performance existente
sem subir o teto (57.624 de 57.662 bytes), com enxugamento de marcação e comentários.
