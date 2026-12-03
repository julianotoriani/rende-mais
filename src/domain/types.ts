export type ProductId = 'poupanca' | 'tesouro-selic' | 'cdb' | 'lci-lca' | 'tesouro-ipca'

/** Indicadores de mercado usados nas simulações (todas as taxas em %). */
export interface MarketRates {
  /** Meta da taxa Selic definida pelo Copom, % ao ano. */
  selic: number
  /** Taxa Selic over (efetiva), % ao ano — remunera o Tesouro Selic. */
  selicOver: number
  /** Taxa DI (CDI) anualizada, % ao ano. */
  cdi: number
  /** IPCA acumulado nos últimos 12 meses, %. */
  ipca12m: number
  /** Taxa Referencial (TR) mensal, %. */
  tr: number
  /** Data (ISO, yyyy-mm-dd) da observação mais recente do CDI. */
  referenceDate: string
}

/** O que o usuário quer investir. */
export interface SimulationInput {
  /** Aporte inicial, em reais. */
  initialAmount: number
  /** Aporte feito ao fim de cada mês, em reais. */
  monthlyContribution: number
  /** Prazo da aplicação, em meses. */
  months: number
}

/** Condições dos produtos que variam de banco para banco. */
export interface ProductParams {
  /** Rentabilidade do CDB, em % do CDI (ex.: 110). */
  cdbPercentOfCdi: number
  /** Rentabilidade da LCI/LCA, em % do CDI (ex.: 92). */
  lciPercentOfCdi: number
  /** Taxa real do Tesouro IPCA+, % ao ano acima da inflação. */
  ipcaRealRate: number
}

export interface SimulationResult {
  productId: ProductId
  /** Taxa bruta efetiva anual usada na simulação, %. */
  annualRate: number
  totalInvested: number
  grossBalance: number
  grossYield: number
  incomeTax: number
  netBalance: number
  netYield: number
  /** Rendimento líquido sobre o total investido, %. */
  netReturnPercent: number
  /** Saldo líquido se resgatado ao fim de cada mês (índice 0 = mês 0). */
  netTimeline: number[]
}
