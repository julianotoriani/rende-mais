# Rende Mais — Simulador de Renda Fixa

[![CI/CD](https://github.com/julianotoriani/rende-mais/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/julianotoriani/rende-mais/actions/workflows/ci-cd.yml)
[![Monitoramento](https://github.com/julianotoriani/rende-mais/actions/workflows/monitor.yml/badge.svg)](https://github.com/julianotoriani/rende-mais/actions/workflows/monitor.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/julianotoriani/rende-mais/badge)](https://scorecard.dev/viewer/?uri=github.com/julianotoriani/rende-mais)
[![Release](https://img.shields.io/github/v/release/julianotoriani/rende-mais)](https://github.com/julianotoriani/rende-mais/releases)

| Entrega               | Link                                             |
| --------------------- | ------------------------------------------------ |
| Aplicação publicada   | **https://julianotoriani.github.io/rende-mais/** |
| Repositório           | https://github.com/julianotoriani/rende-mais     |
| Vídeo de apresentação | _(link do vídeo)_                                |
| Imagem Docker         | `ghcr.io/julianotoriani/rende-mais`              |

Trabalho final da disciplina de **Integração Contínua** (UTFPR). A aplicação é
pequena de propósito: ela é o produto que passa, a cada mudança, por um
processo automatizado de testes, qualidade, segurança, build, deploy e
monitoramento.

```
Código → Git → Pipeline → Testes → Qualidade → Segurança → Build → Deploy → Aplicação publicada → Monitoramento
```

---

## 1. Sobre o projeto

O Rende Mais é uma **Single Page Application** que compara, com as taxas do dia
publicadas pelo Banco Central, quanto a mesma aplicação renderia em cinco
investimentos de renda fixa, já descontado o Imposto de Renda.

O repositório contém, além do código, todo o processo de entrega: workflows do
GitHub Actions, configuração de qualidade e segurança, Dockerfile e a
documentação abaixo. Cada etapa do processo entrou no projeto por um Pull
Request próprio, na ordem em que a disciplina apresentou os conteúdos
(seção 6).

## 2. Serviço proposto

**Problema.** Muita gente deixa o dinheiro na poupança porque comparar as
alternativas exige entender CDI, IPCA, percentual do CDI e a tabela regressiva
do IR, e as calculadoras dos bancos mostram só o produto do próprio banco.

**Solução.** O usuário informa quanto tem, quanto pode guardar por mês e por
quanto tempo. Em menos de um segundo ele vê o ranking dos investimentos pelo
valor líquido no resgate, quanto ganharia a mais do que na poupança e a
evolução mês a mês. As taxas vêm da API pública do Banco Central, sem cadastro
e sem backend.

**Público.** Quem está saindo da poupança e quer uma resposta rápida, sem
planilha.

**Monetização (prevista, não implementada).** O público de um simulador de
investimentos é valioso para anunciantes do setor financeiro. A interface já
reserva:

- um banner no topo (728 × 90) e um retângulo lateral (300 × 250) para display;
- um card de **conteúdo patrocinado**, sempre identificado como tal, para
  bancos e corretoras apresentarem CDBs e LCIs;
- no futuro, links de afiliado para abertura de conta.

## 3. Funcionalidades

- Simulação com **valor inicial**, **aporte mensal** e **prazo** (com atalhos
  de 6 meses a 5 anos).
- Comparação de **Poupança, Tesouro Selic, CDB, LCI/LCA e Tesouro IPCA+**,
  com as condições do CDB, da LCI/LCA e do IPCA+ editáveis.
- **Taxas do dia** (Selic, CDI, IPCA 12 meses, TR) buscadas na API SGS do
  Banco Central. Se a API falhar, o app usa taxas de referência embutidas e
  avisa na tela.
- **IR regressivo por aporte**: cada aporte mensal paga a alíquota do tempo
  que ficou aplicado, como fazem bancos e corretoras.
- Ranking com destaque para a melhor opção e a diferença para a poupança.
- **Gráfico** do rendimento líquido acumulado mês a mês, com tooltip.
- **Link compartilhável**: a URL guarda a simulação; quem abrir vê o mesmo
  resultado.
- Páginas **Como calculamos** (fórmulas, tabela do IR, séries do BCB,
  simplificações) e **Sobre** (modelo de negócio).
- Layout responsivo, validação de formulário acessível, versão e commit no
  rodapé.

<p align="center">
  <img src="docs/img/app-desktop.png" alt="Simulador no desktop" width="720">
  <img src="docs/img/app-mobile.png" alt="Simulador no celular" width="220">
</p>

## 4. Tecnologias utilizadas

| Camada                           | Ferramenta                                                                           | Por que esta                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Aplicação                        | React 19 + TypeScript 7 + Vite 8                                                     | SPA estática, sem backend; build rápido e com hash nos arquivos              |
| Dados                            | API SGS do Banco Central                                                             | pública, sem chave, com CORS liberado                                        |
| Testes unitários e de componente | Vitest 5 + Testing Library + jsdom                                                   | mesmo pipeline de transformação do Vite; cobertura nativa (v8)               |
| Testes ponta a ponta             | Playwright (Chromium desktop e mobile)                                               | testa o artefato real; reaproveitado no smoke pós-deploy e no monitoramento  |
| Lint / análise estática          | Oxlint (com regras type-aware), TypeScript strict, actionlint                        | Oxlint é o linter padrão do template atual do Vite e roda em milissegundos   |
| Formatação                       | Prettier                                                                             | padrão de mercado, sem discussão de estilo em PR                             |
| Qualidade de UX                  | Lighthouse CI                                                                        | notas mínimas automáticas de desempenho, acessibilidade, boas práticas e SEO |
| CI/CD                            | GitHub Actions                                                                       | integrado ao repositório, gratuito para repositório público                  |
| Segurança                        | CodeQL, Gitleaks, npm audit, Dependency Review, Dependabot, OpenSSF Scorecard, Grype | ver seção 10                                                                 |
| Hospedagem                       | GitHub Pages                                                                         | gratuito, HTTPS, deploy por Actions com ambiente protegido                   |
| Container (bônus)                | Docker (Alpine + nginx), GitHub Container Registry                                   | imagem de 18 MB, não-root, publicada sem custo                               |

## 5. Arquitetura da aplicação

```mermaid
flowchart LR
  user([Usuário]) --> spa

  subgraph spa [SPA no navegador]
    direction TB
    pages[pages/<br/>Simulador · Como calculamos · Sobre]
    components[components/<br/>formulário, ranking, gráfico, anúncios]
    hooks[hooks/<br/>useMarketRates · useHashRoute]
    domain[domain/<br/>cálculos puros: taxas, IR, simulação, validação]
    services[services/bcb.ts<br/>cliente da API + fallback]
    pages --> components --> domain
    pages --> hooks --> services
  end

  services -- HTTPS --> bcb[(API SGS<br/>Banco Central)]
  services -. falhou .-> fallback[(taxas de referência<br/>embutidas no build)]
  host[GitHub Pages / nginx] -- index.html + assets --> spa
```

- **`src/domain/`** é TypeScript puro, sem React: taxas, IR regressivo,
  simulação por lotes, validação e link compartilhável. É onde estão as regras
  de negócio e onde a cobertura de testes é de 100%.
- **`src/services/bcb.ts`** busca as cinco séries em paralelo, com timeout,
  uma nova tentativa por série e validação da resposta. Qualquer falha cai nas
  taxas de referência.
- **Roteamento por hash** (`#/sobre`): funciona em qualquer hospedagem
  estática, sem regra de rewrite no servidor.
- **Sem backend**: o build é um conjunto de arquivos estáticos (seção 11).

## 6. Estratégia de branches e versionamento

**GitHub Flow**, adequado a um projeto com entrega contínua e um único
ambiente de produção:

```mermaid
gitGraph
  commit id: "bootstrap"
  branch ci/base-pipeline
  commit id: "pipeline base"
  checkout main
  merge ci/base-pipeline id: "PR #1"
  branch feat/investment-calculator
  commit id: "motor de cálculo + testes"
  checkout main
  merge feat/investment-calculator id: "PR #2"
  branch feat/simulator-ui
  commit id: "UI + E2E"
  checkout main
  merge feat/simulator-ui id: "PR #3"
  commit id: "... PRs #4 a #16"
  commit id: "v1.0.0" tag: "v1.0.0"
```

- **`main`** é sempre implantável: cada merge nela vai para produção.
- Todo trabalho acontece em **branches curtas** com prefixo do tipo de
  mudança: `feat/`, `fix/`, `ci/`, `docs/`, `build/`, `test/`, `chore/`.
- A `main` é protegida por um **ruleset**: não aceita push direto, force push
  nem exclusão; merge só por Pull Request, com todos os checks obrigatórios
  verdes e a branch atualizada com a `main`.
- **Commits e títulos de PR seguem Conventional Commits** (`feat:`, `fix:`,
  `ci:`...). Um workflow reprova PR com título fora do padrão, porque o título
  vira a mensagem do merge commit.
- Merge com **merge commit** (não squash), para o histórico mostrar cada
  branch e cada PR.
- **Versionamento semântico**: a versão do `package.json` aparece no rodapé e
  no `version.json`. Uma tag `vX.Y.Z` dispara a release (seção 11), e o
  pipeline confere que a tag bate com o `package.json`.

O processo foi construído de forma incremental, um PR por etapa:

| PR                                                          | Etapa           | O que entrou                                                                                                 |
| ----------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| [#1](https://github.com/julianotoriani/rende-mais/pull/1)   | Pipeline        | workflow base: dependências → lint → typecheck → build → artefato                                            |
| [#2](https://github.com/julianotoriani/rende-mais/pull/2)   | Testes          | motor de cálculo + 71 testes + gate de cobertura                                                             |
| [#3](https://github.com/julianotoriani/rende-mais/pull/3)   | Produto + E2E   | interface, API do BCB, testes de componente e Playwright                                                     |
| [#4](https://github.com/julianotoriani/rende-mais/pull/4)   | Qualidade       | análise estática estrita, Prettier, orçamento de bundle, Lighthouse                                          |
| [#5](https://github.com/julianotoriani/rende-mais/pull/5)   | Segurança       | CodeQL, Gitleaks, auditoria e revisão de dependências, SBOM, Scorecard, CSP                                  |
| [#6](https://github.com/julianotoriani/rende-mais/pull/6)   | Deploy          | publicação no GitHub Pages + verificação pós-deploy                                                          |
| [#7](https://github.com/julianotoriani/rende-mais/pull/7)   | Observabilidade | monitoramento agendado + issues de incidente                                                                 |
| [#8](https://github.com/julianotoriani/rende-mais/pull/8)   | Demonstração    | alíquota do IR errada de propósito: `Testes` falha e o merge fica bloqueado (fechado sem merge)              |
| [#9](https://github.com/julianotoriani/rende-mais/pull/9)   | Demonstração    | dependência com vulnerabilidade conhecida: `Dependências` falha e o merge fica bloqueado (fechado sem merge) |
| [#10](https://github.com/julianotoriani/rende-mais/pull/10) | Docker (bônus)  | imagem nginx não-root, Grype, GHCR, atestado                                                                 |
| [#12](https://github.com/julianotoriani/rende-mais/pull/12) | Correção        | tabela de resultados cabendo no card, com teste E2E de regressão                                             |
| [#13](https://github.com/julianotoriani/rende-mais/pull/13) | Release         | tags viram GitHub Releases com zip, SBOM e checksums                                                         |
| [#14](https://github.com/julianotoriani/rende-mais/pull/14) | Correção        | SBOM que saía vazio passa a listar as dependências de produção                                               |
| [#15](https://github.com/julianotoriani/rende-mais/pull/15) | Documentação    | este README e as evidências                                                                                  |
| [#16](https://github.com/julianotoriani/rende-mais/pull/16) | Versão 1.0.0    | versão no `package.json`, CHANGELOG e tag `v1.0.0`                                                           |

A [issue #11](https://github.com/julianotoriani/rende-mais/issues/11) foi aberta e fechada pelo monitoramento (seção 13).

## 7. Pipeline CI/CD

Arquivo: [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml).

**Gatilhos:** todo Pull Request, todo push na `main`, tags `v*.*.*`, uma
execução semanal (para pegar vulnerabilidades novas sem mudança de código) e
execução manual.

```mermaid
flowchart LR
  dep[Dependências<br/>npm ci · audit · signatures]
  lint[Lint<br/>oxlint · prettier · actionlint]
  type[Typecheck]
  test[Testes<br/>Vitest + cobertura]
  sast[CodeQL<br/>JS/TS + Actions]
  leak[Gitleaks]
  rev[Revisão de<br/>dependências · PR]
  build[Build<br/>dist/ · SBOM · orçamento]
  e2e[Testes E2E]
  lh[Lighthouse]
  docker[Docker<br/>build · Grype · GHCR]
  deploy[Deploy<br/>GitHub Pages]
  verify[Verificação<br/>pós-deploy]
  rel[Release]

  dep --> lint & type & test & sast
  lint & type & test & sast & leak & rev --> build
  build --> e2e & lh & docker
  e2e & lh & docker --> deploy --> verify
  e2e & lh & docker --> rel
```

| Etapa        | Job                                 | O que reprova o pipeline                                                                |
| ------------ | ----------------------------------- | --------------------------------------------------------------------------------------- |
| Dependências | `Dependências`                      | lockfile divergente; vulnerabilidade high/critical; assinatura de pacote inválida       |
| Qualidade    | `Lint`                              | qualquer achado do Oxlint (inclusive aviso), arquivo fora do Prettier, erro em workflow |
| Qualidade    | `Typecheck`                         | qualquer erro de tipo (modo strict)                                                     |
| Testes       | `Testes`                            | teste falhando ou cobertura abaixo de 90% (linhas/funções) / 85% (ramos)                |
| Segurança    | `CodeQL (SAST)`                     | alerta de segurança no código ou nos workflows                                          |
| Segurança    | `Gitleaks (segredos)`               | segredo em qualquer commit do histórico                                                 |
| Segurança    | `Revisão de dependências`           | dependência nova com vulnerabilidade ou licença GPL/AGPL                                |
| Build        | `Build`                             | erro de build; bundle acima do orçamento (90 kB JS gzip); SBOM sem componentes          |
| Testes       | `Testes E2E`                        | jornada quebrada no artefato, no desktop ou no celular; erro no console                 |
| Qualidade    | `Lighthouse`                        | nota abaixo do mínimo (desempenho 80, acessibilidade 95, boas práticas 95, SEO 90)      |
| Docker       | `Docker`                            | container não sobe ou não fica healthy; CVE high/critical corrigível                    |
| Deploy       | `Deploy` + `Verificação pós-deploy` | publicação falha; nova versão não aparece no ar; smoke test falha                       |

**Como uma falha interrompe a entrega.** O build só roda se testes, qualidade
e segurança passaram. O deploy só roda se o build, os testes E2E, o
Lighthouse e o Docker passaram, e só para a `main`. Em PRs, os mesmos jobs são
**checks obrigatórios** do ruleset: um PR vermelho não pode ser mesclado.

**Boas práticas no próprio pipeline:**

- `permissions: contents: read` por padrão; cada job pede só o que precisa
  (`pages: write` só no deploy, `packages: write` só no Docker...).
- Todas as actions são **fixadas por SHA de commit**, com a versão em
  comentário; o Dependabot propõe as atualizações.
- Uma action local (`.github/actions/setup`) concentra Node + `npm ci` com
  cache.
- `concurrency`: um push novo no PR cancela a execução anterior; deploys nunca
  são cancelados no meio.
- Os resumos de cada job (cobertura, orçamento do bundle, notas do Lighthouse,
  health check) aparecem na página da execução.

<p align="center"><img src="docs/img/pipeline.png" alt="Grafo do pipeline no GitHub Actions" width="900"></p>

## 8. Testes automatizados

| Tipo                                                  | Ferramenta                             | Onde                                          | Quantidade                     |
| ----------------------------------------------------- | -------------------------------------- | --------------------------------------------- | ------------------------------ |
| Unitários (regras de negócio)                         | Vitest                                 | `src/domain/*.test.ts`                        | 79                             |
| Unitários (cliente da API, rotas, escalas do gráfico) | Vitest                                 | `src/services`, `src/hooks`, `src/components` | 42                             |
| Componente / integração                               | Vitest + Testing Library               | `src/App.test.tsx`                            | 12                             |
| Ponta a ponta                                         | Playwright, Chromium desktop + Pixel 7 | `e2e/simulador.spec.ts`                       | 7 cenários                     |
| Smoke (`@smoke`)                                      | Playwright                             | `e2e/smoke.spec.ts`                           | 2 cenários, também em produção |

- Os testes do domínio conferem resultados contra fórmulas fechadas (juros
  compostos, valor futuro de uma série, limites de 180/360/720 dias do IR).
- Os testes do cliente da API usam um `fetch` falso para cobrir sucesso,
  `304` sem corpo, erro HTTP, resposta malformada, timeout e fallback.
- Os testes E2E rodam contra o **artefato de build** e simulam a API do
  Banco Central, para os números serem determinísticos. Um fixture reprova
  qualquer teste em que a página registre erro no console (o que inclui
  violação da Content-Security-Policy).
- Os testes `@smoke` usam a API real e são reaproveitados depois do deploy e
  pelo monitoramento.
- Um cenário confere que a tabela de resultados não transborda do card. Ele
  passou na minha máquina e falhou no CI, só no celular: o runner do GitHub
  usa a fonte DejaVu Sans, mais larga. A falha era real (usuários de Linux
  veriam o mesmo) e foi corrigida no [PR #12](https://github.com/julianotoriani/rende-mais/pull/12).

**Cobertura** (v8), com limites que reprovam o pipeline:

| Métrica    | Atual | Mínimo |
| ---------- | ----- | ------ |
| Linhas     | 98,5% | 90%    |
| Instruções | 97,7% | 90%    |
| Funções    | 97,6% | 90%    |
| Ramos      | 91,0% | 85%    |

O relatório HTML fica como artefato `coverage-report` em cada execução, e a
tabela aparece no resumo do job.

```bash
npm test                # unitários + componentes
npm run test:coverage   # com cobertura e limites
npm run test:e2e        # Playwright contra o build (rode npm run build antes)
```

## 9. Qualidade de código

| Critério         | Ferramenta                                | Regra                                                                                                                                                                                                           |
| ---------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Análise estática | **Oxlint** `--type-aware --deny-warnings` | categorias _correctness_, _suspicious_ e _perf_; plugins typescript, react, jsx-a11y, import, unicorn, promise e vitest; regras com informação de tipos (`no-floating-promises`, `no-unsafe-type-assertion`...) |
| Tipos            | **TypeScript**                            | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`                                                                                                                         |
| Formatação       | **Prettier** `--check`                    | arquivo fora do padrão reprova                                                                                                                                                                                  |
| Workflows        | **actionlint**                            | sintaxe, expressões e shell dos workflows                                                                                                                                                                       |
| Tamanho          | `scripts/check-bundle-size.mjs`           | JS ≤ 90 kB e CSS ≤ 12 kB (gzip); hoje 75 kB e 3 kB                                                                                                                                                              |
| Experiência      | **Lighthouse CI** (3 execuções, mediana)  | desempenho ≥ 80, acessibilidade ≥ 95, boas práticas ≥ 95, SEO ≥ 90; hoje 100 nas quatro                                                                                                                         |
| Processo         | título de PR em Conventional Commits      | `pr-title.yml`                                                                                                                                                                                                  |

Quando a configuração estrita entrou ([PR #4](https://github.com/julianotoriani/rende-mais/pull/4)),
ela encontrou cerca de 40 problemas reais no código existente: asserções de
tipo inseguras, `sort()` que mutava arrays, `then()` sem retorno, `String()`
aplicado a um `Request`, papéis ARIA onde havia elemento HTML nativo. Todos
foram corrigidos no mesmo PR. A única exceção deliberada (tentativas em
sequência no cliente da API) tem justificativa no próprio código.

## 10. Segurança

| Preocupação                          | Ferramenta                                                                                | Quando roda                                             | Por que esta ferramenta                                                                                                                                                                |
| ------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SAST**                             | CodeQL `security-extended` para JavaScript/TypeScript **e para os workflows** (`actions`) | todo PR, push e semanal                                 | nativo do GitHub, gratuito para repositório público, alertas na aba Security; a linguagem `actions` pega injeção de expressão e permissões excessivas nos próprios workflows           |
| **Secret scanning**                  | Gitleaks no **histórico completo** + secret scanning e **push protection** do GitHub      | todo PR e push; o push protection bloqueia o `git push` | Gitleaks roda no CI e acha segredo em commit antigo; o push protection impede que ele chegue ao repositório                                                                            |
| **Vulnerabilidades em dependências** | `npm audit --audit-level=high`, Dependabot (alertas e PRs de correção)                    | todo PR e push; semanal                                 | base GitHub Advisory, sem cadastro                                                                                                                                                     |
| **Dependências novas em PR**         | Dependency Review                                                                         | todo PR                                                 | reprova dependência nova com vulnerabilidade moderate+ ou licença copyleft, antes do merge                                                                                             |
| **Integridade dos pacotes**          | `npm audit signatures`                                                                    | todo PR e push                                          | confere assinatura do registry e atestado de proveniência de cada pacote                                                                                                               |
| **Imagem Docker**                    | Grype                                                                                     | todo PR e push                                          | escolhido no lugar do Trivy: o ecossistema Trivy teve a cadeia de suprimentos comprometida em março de 2026 ([GHSA-69fq-xp46-6x23](https://github.com/advisories/GHSA-69fq-xp46-6x23)) |
| **Postura do repositório**           | OpenSSF Scorecard                                                                         | push na `main` e semanal                                | nota pública de práticas de cadeia de suprimentos (badge no topo)                                                                                                                      |

**Cadeia de suprimentos:**

- Actions fixadas por **SHA de commit**: uma tag reescrita por um atacante
  (como no caso Trivy acima, ou no `tj-actions/changed-files` em 2025) não
  muda o que o pipeline executa.
- Imagens Docker (base e ferramentas como gitleaks e actionlint) fixadas por
  **digest**.
- `.npmrc` com `ignore-scripts=true`: nenhuma dependência roda script de
  instalação, que é o vetor usado por worms do npm. Antes de ligar, foi
  verificado que só o `fsevents` (macOS) declarava um.
- `npm ci` com lockfile versionado; **SBOM CycloneDX** gerado a cada build e
  anexado às releases.
- **Atestados de proveniência** (SLSA, assinados via Sigstore) para o zip da
  release e para a imagem Docker. Para conferir:
  `gh attestation verify rende-mais-v1.0.0.zip -R julianotoriani/rende-mais`.

**Secrets e variáveis:**

- Nenhuma credencial no código: o Gitleaks varre todo o histórico a cada
  execução.
- O único segredo usado pelo pipeline é o `GITHUB_TOKEN` automático, de vida
  curta, com permissões mínimas por job. O deploy no Pages usa **OIDC**
  (`id-token: write`), sem token guardado.
- **Variáveis do repositório** (não secretas): `APP_URL` (URL monitorada) e
  `VITE_BCB_API_URL` (base da API, vazia = oficial).
- **Segredo opcional** `ALERT_WEBHOOK_URL`: se configurado, o monitoramento
  envia um alerta (ex.: tópico do [ntfy.sh](https://ntfy.sh)). Ele fica em
  _Settings → Secrets_, nunca no código, e o GitHub o mascara nos logs.

**Na aplicação:** Content-Security-Policy no build de produção (scripts e
estilos só do próprio site, rede só para `api.bcb.gov.br`). No container, o
nginx ainda envia `X-Frame-Options`, `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy` e `frame-ancestors 'none'`.

**O que as ferramentas encontraram de verdade neste projeto:**

| Onde                                                           | Ferramenta                   | Achado                                                                                                                          | Resultado                                                                                 |
| -------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [PR #4](https://github.com/julianotoriani/rende-mais/pull/4)   | Oxlint + TypeScript estritos | ~40 problemas no código existente                                                                                               | corrigidos no mesmo PR                                                                    |
| [PR #6](https://github.com/julianotoriani/rende-mais/pull/6)   | CodeQL                       | o health check gravava dados vindos da rede (`version.json`) em `$GITHUB_OUTPUT`, o que permitiria injetar saídas falsas no job | merge bloqueado até a correção: o arquivo passou a ser validado e só `healthy=` é gravado |
| [PR #10](https://github.com/julianotoriani/rende-mais/pull/10) | Grype                        | 1ª execução: pacotes do Alpine desatualizados na imagem base (busybox, libxml2, openssl)                                        | `apk upgrade` no build                                                                    |
| [PR #10](https://github.com/julianotoriani/rende-mais/pull/10) | Grype                        | 2ª execução: CVEs críticas no próprio nginx 1.30.6 da imagem `nginx-unprivileged`                                               | troca para o nginx 1.30.8 do Alpine 3.24; a imagem caiu de 60 MB para 18 MB               |
| [PR #14](https://github.com/julianotoriani/rende-mais/pull/14) | revisão dos artefatos        | o SBOM era gerado sem nenhum componente (`npm sbom --omit dev` no npm 11) e o build passava                                     | SBOM filtrado a partir do completo e o build reprova se ele vier vazio                    |

Política de reporte de vulnerabilidades: [`SECURITY.md`](SECURITY.md).

## 11. Build e artefatos

**Como o build é feito.** `npm run build` executa o Vite, que compila o
TypeScript/React, gera os bundles com hash no nome e injeta no `index.html` a
Content-Security-Policy. Um plugin próprio grava o `version.json` com a
versão e o commit.

**O artefato (`dist/`):**

```
dist/
├── index.html              # entrada da SPA (com CSP)
├── assets/index-<hash>.js  # todo o JavaScript (React + app), ~75 kB gzip
├── assets/index-<hash>.css # estilos, ~3 kB gzip
├── version.json            # { version, commit, builtAt }: qual versão está no ar
├── favicon.svg
└── robots.txt
```

**Em que etapa ele é produzido.** No job `Build`, que só roda depois que
testes, qualidade e segurança passaram. O mesmo job confere o orçamento de
tamanho e gera o **SBOM** (`sbom.cdx.json`, CycloneDX) com as dependências que
vão dentro do bundle: `react`, `react-dom` e `scheduler`, com versão, licença
e hash. Os dois sobem como artefatos do GitHub Actions (`rende-mais-dist` e
`sbom`).

**Como ele é usado na publicação.** O artefato é gerado **uma vez**. Os jobs
`Testes E2E` e `Lighthouse` baixam esse mesmo `rende-mais-dist` e o testam.
O job `Deploy` baixa o mesmo arquivo e o publica. O que foi testado é
exatamente o que vai para produção.

**Releases versionadas.** Uma tag `vX.Y.Z` roda o pipeline inteiro e, no fim,
o job `Release` publica em
[Releases](https://github.com/julianotoriani/rende-mais/releases):

- `rende-mais-vX.Y.Z.zip`: o `dist/` pronto para qualquer servidor estático;
- `rende-mais-vX.Y.Z.sbom.cdx.json`: o SBOM;
- `SHA256SUMS.txt`: os checksums;
- o atestado de proveniência do zip, assinado.

## 12. Deploy

- **Onde:** GitHub Pages, em https://julianotoriani.github.io/rende-mais/.
- **Quando:** a cada push na `main` (ou seja, a cada PR mesclado), depois que
  todo o pipeline passou.
- **Como:** o job `Deploy` usa o ambiente `github-pages`, que só aceita
  deploys vindos da `main`. Ele baixa o artefato testado, empacota com
  `actions/upload-pages-artifact` e publica com `actions/deploy-pages`,
  autenticado por OIDC. A URL do deploy aparece na execução e em
  _Environments_.
- **Verificação pós-deploy:** o job seguinte consulta o `version.json`
  publicado até ele mostrar **o commit que acabou de ser implantado**, o que
  absorve o atraso da CDN do Pages. Depois confere página, conteúdo e bundle e
  roda os testes `@smoke` do Playwright no site público, com a API real do
  Banco Central.
- **Rollback:** reverter o PR (`git revert` + novo PR) publica a versão
  anterior pelo mesmo caminho. Em emergência, _Re-run_ no deploy de uma
  execução anterior da `main` republica aquele artefato.

## 13. Monitoramento e observabilidade

Arquivo: [`.github/workflows/monitor.yml`](.github/workflows/monitor.yml).

O **CI/CD** responde "esta versão nova pode ser entregue?". O
**monitoramento** responde "a versão que já está no ar continua funcionando?".

```mermaid
flowchart LR
  cron([a cada 30 min<br/>ou manual]) --> health & synth
  health[Health check HTTP<br/>3 tentativas] --> app[(Aplicação publicada)]
  synth[Teste sintético<br/>Playwright @smoke] --> app
  health & synth --> decision{passou?}
  decision -- sim --> ok[🟢 execução verde<br/>fecha incidente aberto]
  decision -- não --> fail[🔴 execução vermelha<br/>abre ou atualiza issue 'incidente'<br/>alerta opcional]
```

**Como ele decide se a aplicação está disponível**
(`scripts/health-check.mjs`):

| Verificação          | Considerada falha quando                                              |
| -------------------- | --------------------------------------------------------------------- |
| Página responde      | status diferente de 200, timeout de 10 s ou erro de rede/DNS/TLS      |
| Conteúdo esperado    | HTML sem `<title>Rende Mais` ou sem a raiz da SPA                     |
| Bundle JavaScript    | o `.js` referenciado no HTML não carrega (a página ficaria em branco) |
| Versão publicada     | `version.json` ausente ou inválido                                    |
| API do Banco Central | **não crítica**: só aviso, porque o app tem fallback                  |

São três tentativas com 20 s de intervalo, para uma oscilação de rede não
virar incidente. Em paralelo, o **teste sintético** abre o site num Chromium
de verdade, espera o cálculo aparecer e navega pelas páginas. Ele pega o que
um `curl` não vê, como erro de JavaScript ou bloqueio pela CSP.

**Registro e alerta:**

- Cada execução fica no histórico do Actions (verde ou vermelha), com uma
  tabela no resumo e o resultado em JSON como artefato.
- Na primeira falha, o workflow abre uma issue com o label **`incidente`**.
  Falhas seguintes comentam na mesma issue, e a primeira verificação bem
  sucedida comenta a recuperação e fecha a issue sozinha.
- O badge "Monitoramento" no topo deste README mostra o estado da última
  verificação.
- Opcional: alerta push pelo segredo `ALERT_WEBHOOK_URL`.

**Para demonstrar uma queda:** _Actions → Monitoramento → Run workflow_,
informando uma URL que não existe (ex.:
`https://julianotoriani.github.io/rende-mais-fora-do-ar/`).

> O GitHub desativa workflows agendados de repositórios públicos depois de 60
> dias sem atividade; basta reativar em _Actions_.

## 14. Docker (bônus)

**Imagem:** `ghcr.io/julianotoriani/rende-mais` (tags `latest`, `sha-<commit>`
e a versão semântica nas releases).

```bash
docker run --rm -p 8080:8080 ghcr.io/julianotoriani/rende-mais:latest
# abra http://localhost:8080
```

Para construir localmente: `docker build -t rende-mais .`

**[`Dockerfile`](Dockerfile), em dois estágios:**

1. `node:26-alpine`: `npm ci` (camada em cache enquanto o lockfile não muda)
   e `npm run build`.
2. `alpine:3.24` com o pacote `nginx` do próprio Alpine, depois de
   `apk upgrade`: só o nginx e o `dist/`, cerca de 18 MB. Roda como o
   **usuário `nginx`, não-root**, na porta 8080, com `HEALTHCHECK` em
   `/healthz`, cabeçalhos de segurança, gzip, cache longo para `assets/` e
   fallback da SPA para `index.html`.

A primeira versão usava a imagem `nginxinc/nginx-unprivileged`, mas o Grype
reprovou o build: ela ainda trazia o nginx 1.30.6, com CVEs críticas já
corrigidas no 1.30.7. O pacote do Alpine recebe essas correções antes (seção
10).

As duas imagens base são fixadas por digest, e o Dependabot propõe as
atualizações.

**No pipeline (job `Docker`):**

1. build com cache do GitHub Actions;
2. sobe o container, espera ficar `healthy` e roda o mesmo health check de
   produção, confirmando que não roda como root e que envia a CSP;
3. **Grype** procura CVEs; high/critical com correção disponível reprova, e o
   relatório vai para a aba Security;
4. na `main` e em tags: push para o GHCR com SBOM e proveniência embutidos e
   **atestado assinado** (`gh attestation verify oci://ghcr.io/julianotoriani/rende-mais:latest -R julianotoriani/rende-mais`).

O deploy em produção depende deste job: uma imagem vulnerável também segura a
entrega.

## 15. Evidências

| O quê                                                               | Onde                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Execuções do pipeline                                               | [Actions → CI/CD](https://github.com/julianotoriani/rende-mais/actions/workflows/ci-cd.yml)                                                                                                                                                              |
| Execução completa na `main`, do lint ao deploy (14 jobs)            | [execução 47033177387](https://github.com/julianotoriani/rende-mais/actions/runs/47033177387)                                                                                                                                                            |
| PR bloqueado por teste quebrado                                     | [PR #8](https://github.com/julianotoriani/rende-mais/pull/8) · [execução](https://github.com/julianotoriani/rende-mais/actions/runs/47030779551)                                                                                                         |
| PR bloqueado por dependência vulnerável                             | [PR #9](https://github.com/julianotoriani/rende-mais/pull/9) · [execução](https://github.com/julianotoriani/rende-mais/actions/runs/47030808509)                                                                                                         |
| Merge bloqueado por alerta do CodeQL, corrigido em seguida          | [PR #6](https://github.com/julianotoriani/rende-mais/pull/6)                                                                                                                                                                                             |
| Imagem Docker reprovada pelo Grype duas vezes, corrigida em seguida | [PR #10](https://github.com/julianotoriani/rende-mais/pull/10)                                                                                                                                                                                           |
| Deploys                                                             | [Environments → github-pages](https://github.com/julianotoriani/rende-mais/deployments/github-pages)                                                                                                                                                     |
| Monitoramento                                                       | [Actions → Monitoramento](https://github.com/julianotoriani/rende-mais/actions/workflows/monitor.yml)                                                                                                                                                    |
| Queda simulada → issue aberta → fechada na recuperação              | [issue #11](https://github.com/julianotoriani/rende-mais/issues/11) · [execução com falha](https://github.com/julianotoriani/rende-mais/actions/runs/47031279005) · [recuperação](https://github.com/julianotoriani/rende-mais/actions/runs/47031553800) |
| Release com artefato, SBOM e checksums                              | [Releases](https://github.com/julianotoriani/rende-mais/releases)                                                                                                                                                                                        |
| Imagem Docker                                                       | [Packages](https://github.com/julianotoriani/rende-mais/pkgs/container/rende-mais)                                                                                                                                                                       |
| Histórico de PRs                                                    | [Pull requests](https://github.com/julianotoriani/rende-mais/pulls?q=is%3Apr)                                                                                                                                                                            |
| Scorecard                                                           | [scorecard.dev](https://scorecard.dev/viewer/?uri=github.com/julianotoriani/rende-mais)                                                                                                                                                                  |

**PR com teste quebrado** ([#8](https://github.com/julianotoriani/rende-mais/pull/8)): `Testes` falha, e build, E2E, deploy e verificação nem rodam.

<p align="center"><img src="docs/img/pr-teste-quebrado.png" alt="Execução do PR #8: Testes falhou e as etapas seguintes foram puladas" width="900"></p>

**PR com dependência vulnerável** ([#9](https://github.com/julianotoriani/rende-mais/pull/9)): `Dependências` e `Revisão de dependências` falham, e o resto é pulado.

<p align="center"><img src="docs/img/pr-dependencia-vulneravel.png" alt="Execução do PR #9: Dependências e Revisão de dependências falharam" width="900"></p>

**Incidente simulado** ([#11](https://github.com/julianotoriani/rende-mais/issues/11)): aberto pelo monitoramento e fechado sozinho na recuperação.

<p align="center"><img src="docs/img/incidente.png" alt="Issue #11 aberta pelo monitoramento e fechada na recuperação" width="700"></p>

---

## Rodando localmente

Requisitos: Node.js 26 (`.nvmrc`) e, para o bônus, Docker.

```bash
npm ci
npm run dev            # servidor de desenvolvimento
npm run verify         # o mesmo que o CI: lint, formato, tipos, testes, build, orçamento
npm run test:e2e       # Playwright (após npm run build; npx playwright install chromium na 1ª vez)
npm run lighthouse     # Lighthouse CI sobre o dist/
node scripts/health-check.mjs https://julianotoriani.github.io/rende-mais/
```

## Licença

[MIT](LICENSE)
