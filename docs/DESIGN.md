# Design: Calor e Chuva Vivo

Identidade própria, distinta dos dashboards anteriores: **termômetro e
pluviômetro sobre areia clara**, com split quente/frio no hero e no
mapa. Vermelho calor e azul chuva são a linguagem de dados, sempre com
tipo e nível escritos ao lado (cor nunca é o único sinal); tipografia
editorial forte (serifa de display e sans de leitura). Não é grade
genérica de cards iguais nem Power BI tradicional.

## Tokens (`styles.css` `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--fundo` | `#fff8ee` | fundo da página |
| `--papel` | `#fffdf7` | superfícies de seção e tabela |
| `--tinta` | `#2b1d12` | texto principal e faixas |
| `--tinta-suave` | `#6b5844` | texto secundário |
| `--linha` / `--areia` | `#e6c98a` | bordas, trilhos e sombra areia |
| `--calor` | `#c0391f` | calor vermelho (estado, com rótulo) |
| `--calor-escuro` | `#8f2412` | texto calor sobre fundo claro (AA) |
| `--calor-fundo` | `#fbe7dd` | bloco quente |
| `--chuva` | `#14648c` | chuva azul (estado, com rótulo) |
| `--chuva-escuro` | `#0d4a68` | texto chuva sobre fundo claro (AA) |
| `--chuva-fundo` | `#ddeef6` | bloco frio |
| `--laranja` | `#9a4a00` | texto laranja sobre fundo claro (AA) |
| `--raio` | `16px` | raio padrão de superfícies |
| `--fonte-display` | Georgia, serif | títulos, KPI e valores |
| `--fonte` | pilha do sistema | leitura, zero fonte externa |

## Regras de layout

- **Hero split:** metade quente e metade fria, termômetro com coluna
  alta e pluviômetro cheio desenhados em CSS, rótulo com total escrito.
- **Mapa por UF:** grade geográfica própria sem tile externo (TO, PI e
  BA no norte; GO, MG e ES no meio; RJ ao sul), bloco clicável que
  filtra, MG em split por estar nos dois avisos. No celular a grade
  vira duas colunas sem corte.
- **Contagens:** cada linha é grade de três colunas (rótulo com ponto
  de cor, trilho, valor). O valor fica fora da barra; no celular o
  trilho desce para a linha de baixo.
- **Estados:** carregando com skeleton aria-busy, vazio com próxima
  ação, erro com `role="alert"`, foco visível, alvos de toque de pelo
  menos 44px, `prefers-reduced-motion` respeitado, skip-links.
- **Acessibilidade:** axe-core real no navegador reprova violação
  critical/serious nos 3 viewports; contraste AA conferido pelo axe.
