# Changelog

Todas as mudanças relevantes do projeto. O formato segue o
[Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto usa
[versionamento semântico](https://semver.org/lang/pt-BR/).

## [1.0.0] — 2026-12-03

Primeira versão pública.

### Aplicação

- Simulador de renda fixa: Poupança, Tesouro Selic, CDB, LCI/LCA e Tesouro
  IPCA+, ranqueados pelo valor líquido no resgate.
- Taxas do dia (Selic, CDI, IPCA 12 meses, TR) da API SGS do Banco Central,
  com taxas de referência embutidas como fallback.
- IR regressivo calculado por aporte; gráfico do rendimento líquido mês a mês;
  link compartilhável; páginas "Como calculamos" e "Sobre".
- Espaços reservados para anúncios e conteúdo patrocinado.

### Processo de entrega

- Pipeline CI/CD no GitHub Actions: dependências, lint, typecheck, testes com
  cobertura mínima, SAST, secret scanning, revisão de dependências, build com
  SBOM e orçamento de tamanho, testes E2E e Lighthouse sobre o artefato,
  imagem Docker escaneada, deploy no GitHub Pages e verificação pós-deploy.
- Monitoramento agendado com health check, teste sintético e issues de
  incidente abertas e fechadas automaticamente.
- Releases a partir de tags `vX.Y.Z`, com zip do artefato, SBOM, checksums e
  atestado de proveniência.

### Corrigido antes da release

- O `version.json` lido pelo health check passou a ser validado antes de ir
  para as saídas do job (achado do CodeQL no #6).
- A imagem Docker passou a usar o nginx do Alpine 3.24, com as atualizações de
  segurança aplicadas no build (achados do Grype no #10).
- A tabela de resultados cabe no card no desktop e no celular, inclusive com
  fontes de sistema mais largas (#12).
- O SBOM do build saía sem nenhum componente; agora lista as dependências de
  produção, e um SBOM vazio reprova o build (#14).

[1.0.0]: https://github.com/julianotoriani/rende-mais/releases/tag/v1.0.0
