# Changelog: Calor e Chuva Vivo

## 1.0.0: 2026-12-19

- Nascimento do projeto (lote GitHub 19/12, BI & Dashboards, aprovado
  em 18/12/2026): painel dos alertas do INMET de 17/12/2026, calor
  vermelho em 147 municípios (BA, PI, TO, GO, MG) e chuva laranja em
  394 (MG 241, RJ 85, ES 68), com mapa esquemático por UF sem tile
  externo, filtros por tipo, nível e UF, busca tolerante a acento,
  detalhe com orientação prática, contagens por UF, exportação CSV e
  resumo, lista do usuário via CSV local cruzada por UF e checklist.
  Recorte declarado com fonte e data, sem fingir tempo real e sem
  município inventado; aviso de dado vencido fixo.
- Identidade própria: termômetro e pluviômetro sobre areia clara,
  split quente/frio, cor sempre com rótulo (tokens em
  `docs/DESIGN.md`).
- Nascimento completo do piso: coverage com threshold, mutação
  Stryker agendada com `break`, axe real no navegador, regressão
  visual em 3 viewports (1440×900, 768×1024, 390×844) com baselines
  pixelmatch e screenshots olhados, orçamento de performance, frescor
  com validade de 30 dias, zero `innerHTML`, UI abaixo de 500 linhas
  por arquivo, estados completos.
- Segurança de nascimento: CI bloqueante completo (Gitleaks e trava
  A51, TruffleHog, Semgrep e CodeQL SARIF, Trivy, zizmor, SBOM,
  actions.lock, console A39, canary-trava), ZAP DAST, Socket,
  pre-commit, Dependabot com cooldown, CODEOWNERS, INCIDENT-RESPONSE,
  THREAT-MODEL A57 a A64, matriz de testes, AUD-01 a AUD-09,
  ESP-01 a ESP-21, security.txt.
- Canário A49 plantado em 19/12/2026 (README, THREAT-MODEL e SECURITY,
  URL nunca acessada).
