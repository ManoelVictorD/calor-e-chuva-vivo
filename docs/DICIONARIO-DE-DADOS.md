# Dicionário de dados: Calor e Chuva Vivo

Fonte: INMET, avisos de onda de calor e chuvas intensas de 17/12/2026.
Coleta do recorte: 19/12/2026. Frescor: validade de 30 dias para
revisão (revisar até 18/01/2027); o teste de frescor reprova depois do
teto. Os avisos encerraram em 17/12/2026 às 23h59 e a interface mostra
dado vencido para decisão.

| Conjunto | Campos | Significado |
|---|---|---|
| `ALERTAS` | tipo, nível, totalMunicipios, ufs, medida, risco, validade, orientação, fonte, dataFonte | os dois avisos oficiais do recorte |
| `UF_RESUMO` | uf, nome, calor, calorMunicipios, chuva, chuvaMunicipios, fonte, dataFonte | agregado por UF; null é não publicado no recorte, nunca zero |
| `MUNICIPIOS_NOMEADOS` | nome, uf, tipo, nível, nota, fonte, dataFonte | municípios nomeados nas fontes do recorte |
| `KPIS` | id, rótulo, valor, detalhe, fonte, dataFonte | manchetes do recorte |
| CSV do usuário | municipio;uf | lista local cruzada por UF, nunca enviada |

Campo novo entra neste dicionário na mesma mudança que o cria.
