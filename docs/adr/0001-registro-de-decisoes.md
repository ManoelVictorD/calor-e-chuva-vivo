# ADR 0001: Registro de decisões de arquitetura

Status: aceito (2026-12-19, elevação ESP-02).

## Contexto
Painel imersivo dos alertas do INMET de 17/12/2026 (calor vermelho em
147 municípios e chuva laranja em 394), com recorte declarado, fonte e
data em cada número. Site estático, zero dependência de runtime, que
evolui com auditorias recorrentes de especialistas (ESP-01 a ESP-21).
Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra fica puro e testável; borda (UI, disco) depende do
núcleo, nunca o contrário. Mapa é grade esquemática própria por UF,
sem tile externo, para manter CSP fechada e custo zero. Recorte
histórico nunca se apresenta como tempo real.

## Consequência
Histórico auditável; revisão de arquitetura compara código e ADR.
