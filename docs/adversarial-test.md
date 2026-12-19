# Teste adversarial: Calor e Chuva Vivo

Superfície de entrada: filtros, busca e CSV de municípios importado.
Sem servidor, o adversário realista é o arquivo ou texto hostil
tentando injetar script, quebrar a leitura ou fazer recorte histórico
parecer aviso vigente.

Casos cobertos (testes e fuzz determinístico):

- CSV com HTML/script, colunas erradas, UF inválida, município
  repetido, arquivo gigante e linhas demais: rejeitado ou contado com
  motivo, nunca executado (`tests/pipeline.test.js`,
  `tests/fuzz.test.js`).
- Busca e filtros com eixos aleatórios: resultado sempre subconjunto
  válido dos nomeados, sem exceção fora do contrato.
- XSS por conteúdo importado: impossível por construção, DOM só com
  `textContent`; teste proíbe `innerHTML`, `eval` e `document.write`.
- Fórmula de planilha no CSV exportado: primeira célula neutralizada
  com apóstrofo, fuzz de 1.000 casos.
- Confusão recorte histórico e aviso vigente: testes travam totais
  147 e 394, soma por UF, validade encerrada, aviso de dado vencido e
  caminho oficial (INMET, Defesa Civil 199).
- Município inventado: teste trava os 9 nomeados e a coerência de UF
  com o aviso; contagem não publicada é null, nunca zero.
- Placeholder ou segredo no histórico: URI de teste só em pedaços;
  Gitleaks e TruffleHog no CI.
- Serve local: trava Host/Origin anti-rebinding, confinamento com
  separador e realpath, dotfiles bloqueados (`tests/serve.test.js`).

Nenhum achado confirmado em aberto nesta versão.
