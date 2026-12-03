import type { ProductId } from '../domain/types'

/**
 * Cor fixa por produto (a cor segue a entidade, nunca a posição no ranking).
 * Paleta categórica validada para daltonismo (slots 1–5), definida em CSS.
 */
export const PRODUCT_COLORS: Record<ProductId, string> = {
  poupanca: 'var(--series-1)',
  'tesouro-selic': 'var(--series-2)',
  cdb: 'var(--series-3)',
  'lci-lca': 'var(--series-4)',
  'tesouro-ipca': 'var(--series-5)',
}
