# Reduz o SBOM completo do `npm sbom` às dependências de produção, as únicas
# que vão para o bundle. O npm marca as de desenvolvimento com a propriedade
# cdx:npm:package:development; elas saem dos componentes e do grafo.
#
# Uso: npm sbom --sbom-format cyclonedx | jq -f scripts/sbom-runtime.jq
[
  .components[]
  | select(any(.properties[]?; .name == "cdx:npm:package:development" and .value == "true"))
  | .["bom-ref"]
] as $dev
| .components |= map(select(.["bom-ref"] | IN($dev[]) | not))
| .dependencies |= map(
    select(.ref | IN($dev[]) | not)
    | .dependsOn |= map(select(IN($dev[]) | not))
  )
