# Modelo de ameaças: Calor e Chuva Vivo

Site estático (GitHub Pages), cálculo 100% local no navegador, sem
back-end, sem conta, sem coleta. Superfícies: página publicada,
repositório e CI, CSV importado pelo usuário e servidor local de
desenvolvimento (`scripts/serve.mjs`).

- **Canary token (A49) plantado em 19/12/2026:** https://canarytokens.com/tags/traffic/gfb2n6sd8nvmg3kwymrxfihv3/submit.aspx
  Tripwire de detecção (web bug): se alguém acessar, o alerta chega ao
  e-mail do mantenedor. Nunca acessada por nós; a trava `canary-trava`
  confere a presença sem acessar a URL.

## Ameaças e controles (A57 a A64)

| Item | Ameaça | Controle |
|---|---|---|
| A57 | XSS pelo CSV importado ou pela busca | Só `textContent` e `createElement`; zero `innerHTML` e `eval` travado em `tests/security.test.js`; CSP `script-src 'self'`, `connect-src 'none'` |
| A58 | CSV hostil (tamanho, linhas, UF inválida, nome com script) | Tetos duros de 1 MB e 2.000 linhas, validação por linha com motivo, nome estrito, fuzz de CSV |
| A59 | Número errado ou velho exibido como atual | Fonte e data em cada número, validação estrutural, frescor com validade que faz teste falhar e aviso de dado vencido na interface |
| A60 | Recorte histórico lido como aviso vigente, ou município inventado | Rótulo de recorte declarado, só nomeados nas fontes e agregados por UF, null para contagem não publicada, caminho oficial no INMET e Defesa Civil 199 |
| A61 | Segredo vazado no repo ou no histórico | Gitleaks com trava A51, TruffleHog verified/unknown, secret scanning e push protection, pre-commit |
| A62 | Cadeia de suprimentos comprometida | Actions fixadas por SHA e `actions.lock`, Dependabot com cooldown, npm audit, Trivy, Socket Firewall, SBOM, dependency-review, Scorecard, zizmor |
| A63 | Servidor local lido por site externo (DNS rebinding) ou path traversal | Trava de Host/Origin loopback, confinamento com separador e realpath, dotfiles nunca servidos (só `.well-known`), testes dedicados |
| A64 | Clickjacking ou incorporação da página | Frame-buster no `app.mjs` (Pages não permite `frame-ancestors`); CSP via meta sem diretiva que gere ruído no console |

## Fora de escopo (superfície inexistente)

Autenticação, banco de dados, API, pagamento, upload para servidor e
modelo de IA não existem neste produto. A lista de municípios do
usuário nunca sai do navegador; exportação é arquivo local.

## Risco residual conhecido

O GitHub Pages não permite headers de segurança próprios; a compensação
é CSP via meta, frame-buster e ZAP baseline no CI (falha em HIGH). O
recorte depende das fontes de 17/12/2026: a lista completa dos 541
municípios não estava nelas, e o painel declara esse limite em vez de
preencher com nome inventado.
