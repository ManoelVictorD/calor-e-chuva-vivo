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

## Árvore de oportunidade e solução (OST)

Método de Teresa Torres (Product Talk), registrado em 2026-12-21 na
passada ESP-01. A North Star já declarada neste documento é a pessoa
encontrar o município ou a UF, entender tipo, nível, medida e
orientação, e sair sabendo que o recorte encerrou e onde conferir o
aviso vigente. Como definição registrada e sem telemetria, ela se mede
em sessões de teste acompanhadas e pela suíte verde no CI; o site não
coleta dado de quem visita.

Resultado mensurável buscado: morador, gestor municipal, jornalista ou
pesquisador vê calor vermelho e chuva laranja do mesmo dia num mapa só,
sem confundir recorte histórico de 17/12/2026 com aviso vigente.

Oportunidades do cliente, derivadas da dor documentada no README:

1. Os dois extremos do mesmo dia ficavam em avisos separados, e Minas
   Gerais estava nos dois sem que ninguém visse o conjunto.
2. Número sem fonte, data e validade vira boato: o recorte vencido pode
   ser compartilhado como se fosse alerta atual.
3. A lista completa dos 541 municípios não estava nas fontes, e
   completar por chute inventaria município em alerta.

Soluções comparadas para a oportunidade principal (a primeira):

| Solução | Como atacaria | Decisão e motivo |
|---|---|---|
| Painel com mapa esquemático por UF, filtros, busca e detalhe com orientação (adotada) | Junta os dois alertas com totais oficiais, agregados por UF e municípios nomeados nas fontes, com recorte e vencimento declarados | Adotada: mostra o conjunto sem inventar nome nem fingir tempo real, em site estático sem dependência de runtime |
| Republicar os dois avisos oficiais lado a lado em texto | Copiar os comunicados com link para a fonte | Descartada: mantém a leitura separada que causou a dor e não permite filtrar por UF nem buscar município |
| Mapa em tempo real alimentado por API de alertas | Buscar avisos vigentes a cada visita | Descartada neste produto: o recorte versionado com fonte e data é a promessa; tempo real exigiria operação contínua e mudaria a natureza do painel |

Teste de suposição antes da próxima evolução: a suposição mais arriscada
é que o aviso de dado vencido impede o uso do recorte como alerta
atual. Antes de adicionar recorte novo, observar participantes
respondendo o que fariam diante do painel. Limiar declarado como
hipótese, antes do teste: pelo menos 9 de 10 participantes dizem que o
recorte encerrou e apontam INMET ou Defesa Civil 199 como caminho do
aviso vigente. Abaixo disso, reforça-se a sinalização de vencimento
antes de qualquer conteúdo novo.

## Classificação de Kano das funcionalidades

Método de Kano e outros (1984), baseline A158. Origem: hipótese
registrada com evidência do README e do painel real, sem amostra de
visitantes; coeficientes só com amostra futura. Regra de decisão:
obrigatória incompleta reprova o lançamento; indiferente e reversa não
entram sem justificativa registrada.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Totais 147 e 394 com fonte e data, e soma de chuva por UF fechando | Obrigatória | Número errado ou sem origem destrói a confiança do recorte |
| Aviso de dado vencido com caminho oficial do aviso vigente | Obrigatória | Sem isso, o painel histórico pode induzir decisão errada hoje |
| Nenhum município inventado, só nomeados nas fontes e agregados por UF | Obrigatória | Completar lista por inferência seria fabricar alerta |
| Filtros por tipo, nível e UF e busca tolerante a acento | Desempenho | Quanto mais rápido achar o lugar, mais útil o painel sob pressa |
| Detalhe com medida, risco, validade e orientação prática | Desempenho | Orientação é o que transforma alerta em conduta |
| Exportação CSV e resumo do filtro com fonte e data | Atrativa | Jornalista e gestor levam o recorte citado, sem copiar tela |
| Cruzar lista própria de municípios em CSV local com o recorte por UF | Atrativa | A lista não sai do navegador e mesmo assim responde pelo conjunto da pessoa |
| Notificação de alerta novo a partir deste painel | Reversa | O recorte é histórico; prometer aviso novo criaria falsa sensação de cobertura; fora |
| Comentários e compartilhamento social embutidos | Indiferente | Não melhora entender o recorte; fora |
