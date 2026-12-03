import type { Drafts, FieldErrors, FieldName } from '../domain/form'

interface FieldSpec {
  name: FieldName
  label: string
  prefix?: string
  suffix?: string
  step: string
  hint?: string
}

const MAIN_FIELDS: FieldSpec[] = [
  { name: 'initialAmount', label: 'Valor inicial', prefix: 'R$', step: '100' },
  { name: 'monthlyContribution', label: 'Aporte mensal', prefix: 'R$', step: '50' },
  { name: 'months', label: 'Prazo', suffix: 'meses', step: '1' },
]

const PRODUCT_FIELDS: FieldSpec[] = [
  {
    name: 'cdbPercentOfCdi',
    label: 'CDB',
    suffix: '% do CDI',
    step: '1',
    hint: 'Bancos médios pagam 100% a 120%.',
  },
  {
    name: 'lciPercentOfCdi',
    label: 'LCI/LCA',
    suffix: '% do CDI',
    step: '1',
    hint: 'Costuma ficar entre 85% e 95%.',
  },
  {
    name: 'ipcaRealRate',
    label: 'Tesouro IPCA+',
    suffix: '% a.a. + IPCA',
    step: '0.1',
    hint: 'Taxa real oferecida no Tesouro Direto.',
  },
]

const TERM_PRESETS = [6, 12, 24, 60]

interface Props {
  drafts: Drafts
  errors: FieldErrors
  onChange: (field: FieldName, value: string) => void
}

function Field({
  spec,
  value,
  error,
  onChange,
}: {
  spec: FieldSpec
  value: string
  error: string | undefined
  onChange: Props['onChange']
}) {
  const id = `campo-${spec.name}`
  const describedBy = [error ? `${id}-erro` : null, spec.hint ? `${id}-dica` : null]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={`field ${error ? 'field-invalid' : ''}`}>
      <label htmlFor={id}>{spec.label}</label>
      <div className="input-group">
        {spec.prefix && <span className="affix">{spec.prefix}</span>}
        <input
          id={id}
          name={spec.name}
          type="number"
          inputMode="decimal"
          min="0"
          step={spec.step}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => onChange(spec.name, event.target.value)}
        />
        {spec.suffix && <span className="affix">{spec.suffix}</span>}
      </div>
      {spec.hint && (
        <p className="hint" id={`${id}-dica`}>
          {spec.hint}
        </p>
      )}
      {error && (
        <p className="error" id={`${id}-erro`}>
          {error}
        </p>
      )}
    </div>
  )
}

export function SimulatorForm({ drafts, errors, onChange }: Props) {
  return (
    <form
      className="simulator-form"
      noValidate
      onSubmit={(event) => event.preventDefault()}
      aria-label="Dados da simulação"
    >
      {MAIN_FIELDS.map((spec) => (
        <Field
          key={spec.name}
          spec={spec}
          value={drafts[spec.name]}
          error={errors[spec.name]}
          onChange={onChange}
        />
      ))}
      <fieldset className="presets">
        <legend className="visually-hidden">Prazos sugeridos</legend>
        {TERM_PRESETS.map((months) => (
          <button
            key={months}
            type="button"
            className="chip"
            aria-pressed={drafts.months === String(months)}
            onClick={() => onChange('months', String(months))}
          >
            {months < 12 ? `${months} meses` : `${months / 12} ${months === 12 ? 'ano' : 'anos'}`}
          </button>
        ))}
      </fieldset>
      <fieldset className="product-fields">
        <legend>Condições oferecidas</legend>
        {PRODUCT_FIELDS.map((spec) => (
          <Field
            key={spec.name}
            spec={spec}
            value={drafts[spec.name]}
            error={errors[spec.name]}
            onChange={onChange}
          />
        ))}
      </fieldset>
    </form>
  )
}
