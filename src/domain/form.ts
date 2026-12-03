import { DEFAULT_PARAMS } from './products'
import type { ProductParams, SimulationInput } from './types'

/** Tudo o que o usuário preenche no formulário. */
export type FormValues = SimulationInput & ProductParams
export type FieldName = keyof FormValues
export type FieldErrors = Partial<Record<FieldName, string>>
/** Conteúdo bruto dos campos, como o usuário digitou. */
export type Drafts = Record<FieldName, string>

export const FIELD_NAMES: readonly FieldName[] = [
  'initialAmount',
  'monthlyContribution',
  'months',
  'cdbPercentOfCdi',
  'lciPercentOfCdi',
  'ipcaRealRate',
]

export const DEFAULT_VALUES: FormValues = {
  initialAmount: 10_000,
  monthlyContribution: 500,
  months: 24,
  ...DEFAULT_PARAMS,
}

export const LIMITS = {
  maxAmount: 1_000_000_000,
  maxMonths: 600,
  maxPercentOfCdi: 300,
  maxRealRate: 30,
} as const

function checkRange(value: number, min: number, max: number, label: string): string | undefined {
  if (!Number.isFinite(value)) return `Informe ${label}.`
  if (value < min) return `${capitalize(label)} não pode ser menor que ${min}.`
  if (value > max)
    return `${capitalize(label)} não pode ser maior que ${max.toLocaleString('pt-BR')}.`
  return undefined
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Valida o formulário; devolve um objeto vazio quando está tudo certo. */
export function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {}
  const set = (field: FieldName, message: string | undefined) => {
    if (message) errors[field] = message
  }

  set('initialAmount', checkRange(values.initialAmount, 0, LIMITS.maxAmount, 'o valor inicial'))
  set(
    'monthlyContribution',
    checkRange(values.monthlyContribution, 0, LIMITS.maxAmount, 'o aporte mensal'),
  )
  set('months', checkRange(values.months, 1, LIMITS.maxMonths, 'o prazo'))
  if (!errors.months && !Number.isInteger(values.months)) {
    errors.months = 'O prazo deve ser um número inteiro de meses.'
  }
  set(
    'cdbPercentOfCdi',
    checkRange(values.cdbPercentOfCdi, 0, LIMITS.maxPercentOfCdi, 'o percentual do CDB'),
  )
  set(
    'lciPercentOfCdi',
    checkRange(values.lciPercentOfCdi, 0, LIMITS.maxPercentOfCdi, 'o percentual da LCI/LCA'),
  )
  set('ipcaRealRate', checkRange(values.ipcaRealRate, 0, LIMITS.maxRealRate, 'a taxa real'))

  if (
    !errors.initialAmount &&
    !errors.monthlyContribution &&
    values.initialAmount === 0 &&
    values.monthlyContribution === 0
  ) {
    errors.initialAmount = 'Informe um valor inicial ou um aporte mensal.'
  }
  return errors
}

/** Parâmetros curtos usados no link compartilhável. */
const QUERY_KEYS: Record<FieldName, string> = {
  initialAmount: 'v',
  monthlyContribution: 'a',
  months: 'm',
  cdbPercentOfCdi: 'cdb',
  lciPercentOfCdi: 'lci',
  ipcaRealRate: 'ipca',
}

/** Serializa o formulário numa query string, para compartilhar a simulação. */
export function toQueryString(values: FormValues): string {
  const params = new URLSearchParams()
  for (const field of FIELD_NAMES) {
    params.set(QUERY_KEYS[field], String(values[field]))
  }
  return params.toString()
}

/**
 * Lê uma query string de simulação compartilhada. Campos ausentes ou
 * inválidos ficam com o valor padrão.
 */
export function fromQueryString(query: string, defaults: FormValues = DEFAULT_VALUES): FormValues {
  const params = new URLSearchParams(query)
  const values = { ...defaults }
  for (const field of FIELD_NAMES) {
    const raw = params.get(QUERY_KEYS[field])
    if (raw === null || raw.trim() === '') continue
    const parsed = Number(raw)
    if (Number.isFinite(parsed)) values[field] = parsed
  }
  return values
}

const DRAFT_TEMPLATE: Drafts = {
  initialAmount: '',
  monthlyContribution: '',
  months: '',
  cdbPercentOfCdi: '',
  lciPercentOfCdi: '',
  ipcaRealRate: '',
}

export function toDrafts(values: FormValues): Drafts {
  const drafts = { ...DRAFT_TEMPLATE }
  for (const field of FIELD_NAMES) drafts[field] = String(values[field])
  return drafts
}

/** Converte os campos digitados; campo vazio vira NaN para a validação acusar. */
export function parseDrafts(drafts: Drafts): FormValues {
  const values = { ...DEFAULT_VALUES }
  for (const field of FIELD_NAMES) {
    const raw = drafts[field].trim().replace(',', '.')
    values[field] = raw === '' ? Number.NaN : Number(raw)
  }
  return values
}
