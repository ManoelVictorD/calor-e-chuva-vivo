# SLO e recuperação: Calor e Chuva Vivo

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Quando chamar uma pessoa (2026-12-27)

A issue horaria vira chamado quando o mapa dos alertas do INMET esta
fora do ar ou exibe alerta vencido como vigente, existe acao imediata
(republicar a casca ou reingerir o dado) e quem consulta pode sair de
casa sem saber do calor ou da chuva severa anunciados. Atraso de uma
verificacao com o dado ainda dentro da validade nao chama ninguem.
