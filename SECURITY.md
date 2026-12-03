# Política de segurança

## Versões suportadas

Só a versão publicada em produção (a última da branch `main`) recebe correções.

## Como reportar uma vulnerabilidade

Use **Security → Report a vulnerability** neste repositório (reporte privado
do GitHub). Não abra issue pública para falhas de segurança.

Resposta inicial em até 7 dias.

## O que o pipeline verifica

| Verificação                      | Ferramenta                                                                   | Quando                                 |
| -------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| SAST (código e workflows)        | CodeQL (`security-extended`)                                                 | todo PR, push na `main` e semanalmente |
| Segredos no histórico            | Gitleaks + secret scanning/push protection do GitHub                         | todo PR e push                         |
| Vulnerabilidades em dependências | `npm audit`, Dependency Review, Dependabot                                   | todo PR e push; Dependabot semanal     |
| Integridade dos pacotes          | `npm audit signatures` (assinaturas e provenance do registry)                | todo PR e push                         |
| Cadeia de suprimentos            | Actions fixadas por SHA, `ignore-scripts`, SBOM CycloneDX, OpenSSF Scorecard | todo push                              |
