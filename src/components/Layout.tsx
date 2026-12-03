import type { ReactNode } from 'react'
import { type Route, hrefFor } from '../hooks/useHashRoute'

const NAV_LINKS = [
  { route: 'simulador', label: 'Simulador' },
  { route: 'como-calculamos', label: 'Como calculamos' },
  { route: 'sobre', label: 'Sobre' },
] as const

export function Header({ current }: { current: Route }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href={hrefFor('simulador')}>
          <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="14" />
            <path d="M14 44l12-12 8 8 16-18M40 22h10v10" />
          </svg>
          <span>
            Rende <strong>Mais</strong>
          </span>
        </a>
        <nav aria-label="Principal">
          <ul className="nav-list">
            {NAV_LINKS.map(({ route, label }) => (
              <li key={route}>
                <a href={hrefFor(route)} aria-current={current === route ? 'page' : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p>
          Simulação educativa: não é recomendação de investimento. Taxas: Banco Central do Brasil
          (SGS).
        </p>
        <p className="version" data-testid="app-version">
          v{__APP_VERSION__} · {__COMMIT_SHA__}
        </p>
      </div>
    </footer>
  )
}

type AdFormat = 'banner' | 'retangulo'

const AD_SIZES: Record<AdFormat, string> = { banner: '728 × 90', retangulo: '300 × 250' }

/** Espaço reservado para anúncio (monetização prevista, não implementada). */
export function AdSlot({ format, slot }: { format: AdFormat; slot: string }) {
  return (
    <aside className={`ad-slot ad-${format}`} aria-label="Publicidade" data-ad-slot={slot}>
      <span className="ad-label">Publicidade</span>
      <span>Espaço para anúncio · {AD_SIZES[format]}</span>
    </aside>
  )
}

export function SponsoredCard() {
  return (
    <aside className="sponsored" aria-label="Conteúdo patrocinado">
      <span className="ad-label">Patrocinado</span>
      <p>
        <strong>Sua instituição aqui.</strong> Apresente seu CDB ou sua LCI para quem está
        comparando investimentos agora.
      </p>
      <a href={hrefFor('sobre')}>Quero anunciar</a>
    </aside>
  )
}

export function Card({
  title,
  children,
  className = '',
}: {
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`card ${className}`} aria-label={title}>
      {title && <h2 className="card-title">{title}</h2>}
      {children}
    </section>
  )
}
