import { describe, expect, it } from 'vitest'
import {
  DEFAULT_VALUES,
  type FormValues,
  fromQueryString,
  parseDrafts,
  toDrafts,
  toQueryString,
  validate,
} from './form'

const valid: FormValues = { ...DEFAULT_VALUES }

describe('validate', () => {
  it('aceita os valores padrão', () => {
    expect(validate(valid)).toEqual({})
  })

  it('recusa valor inicial negativo', () => {
    expect(validate({ ...valid, initialAmount: -1 }).initialAmount).toMatch(/não pode ser menor/)
  })

  it('pede o campo quando ele está vazio (NaN)', () => {
    expect(validate({ ...valid, monthlyContribution: Number.NaN }).monthlyContribution).toBe(
      'Informe o aporte mensal.',
    )
  })

  it('recusa valores acima do limite', () => {
    expect(validate({ ...valid, initialAmount: 2_000_000_000 }).initialAmount).toMatch(
      /não pode ser maior que 1\.000\.000\.000/,
    )
  })

  it.each([0, 601])('recusa prazo de %i meses', (months) => {
    expect(validate({ ...valid, months }).months).toBeDefined()
  })

  it('exige prazo inteiro', () => {
    expect(validate({ ...valid, months: 1.5 }).months).toBe(
      'O prazo deve ser um número inteiro de meses.',
    )
  })

  it('exige algum dinheiro: inicial ou mensal', () => {
    const errors = validate({ ...valid, initialAmount: 0, monthlyContribution: 0 })
    expect(errors.initialAmount).toBe('Informe um valor inicial ou um aporte mensal.')
  })

  it('aceita só aporte mensal, sem valor inicial', () => {
    expect(validate({ ...valid, initialAmount: 0 })).toEqual({})
  })

  it('limita percentual do CDI e taxa real', () => {
    const errors = validate({
      ...valid,
      cdbPercentOfCdi: 301,
      lciPercentOfCdi: -5,
      ipcaRealRate: 31,
    })
    expect(Object.keys(errors).toSorted()).toEqual([
      'cdbPercentOfCdi',
      'ipcaRealRate',
      'lciPercentOfCdi',
    ])
  })
})

describe('link compartilhável', () => {
  it('ida e volta preserva todos os campos', () => {
    const values: FormValues = {
      initialAmount: 1234.56,
      monthlyContribution: 0,
      months: 60,
      cdbPercentOfCdi: 120,
      lciPercentOfCdi: 95,
      ipcaRealRate: 6.5,
    }
    expect(fromQueryString(toQueryString(values))).toEqual(values)
  })

  it('usa chaves curtas', () => {
    expect(toQueryString(valid)).toBe('v=10000&a=500&m=24&cdb=110&lci=92&ipca=7')
  })

  it('campos ausentes, vazios ou inválidos ficam com o padrão', () => {
    expect(fromQueryString('v=abc&a=&m=36&foo=1')).toEqual({ ...DEFAULT_VALUES, months: 36 })
  })

  it('query vazia devolve os padrões', () => {
    expect(fromQueryString('')).toEqual(DEFAULT_VALUES)
  })
})

describe('campos digitados', () => {
  it('converte valores em texto e de volta', () => {
    expect(parseDrafts(toDrafts(DEFAULT_VALUES))).toEqual(DEFAULT_VALUES)
  })

  it('campo vazio vira NaN e a validação pede o valor', () => {
    const values = parseDrafts({ ...toDrafts(DEFAULT_VALUES), months: '  ' })
    expect(values.months).toBeNaN()
    expect(validate(values).months).toBe('Informe o prazo.')
  })

  it('aceita vírgula decimal', () => {
    expect(parseDrafts({ ...toDrafts(DEFAULT_VALUES), ipcaRealRate: '6,5' }).ipcaRealRate).toBe(6.5)
  })
})
