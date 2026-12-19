# Produto: Calor e Chuva Vivo

Painel imersivo dos alertas do INMET de 17/12/2026: calor vermelho em
147 municípios e chuva laranja em 394 ao mesmo tempo, com mapa
esquemático por UF, filtros, busca, detalhe com orientação prática e
recorte declarado com fonte e data. Site estático, zero dependência de
runtime.

## Persona
Morador, gestor municipal, jornalista ou pesquisador que precisa ver os
dois extremos juntos e entender o que fazer em cada um, sem confundir
recorte histórico com aviso vigente.

## Métrica de sucesso
A pessoa encontra o município ou a UF, entende tipo, nível, medida e
orientação, e sai sabendo que o recorte encerrou e onde conferir o
aviso vigente (INMET, Defesa Civil 199).

## Critérios de aceite
- Totais 147 e 394 e soma de chuva por UF fechando, com fonte e data.
- Nenhum município inventado: só nomeados nas fontes e agregados por UF.
- Dado vencido dito em texto, com caminho oficial.
- Acessível por teclado, cor sempre com rótulo, movimento reduzido.
- Regressão coberta por teste automatizado no CI.
