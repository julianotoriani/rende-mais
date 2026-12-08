import { Card } from '../components/Layout'
import { formatPercent } from '../domain/format'
import { PRODUCTS } from '../domain/products'
import { hrefFor } from '../hooks/useHashRoute'
import { SGS_SERIES } from '../services/bcb'

const REPOSITORY_URL = 'https://github.com/julianotoriani/rende-mais'

const IR_TABLE = [
  { term: 'Até 180 dias', rate: 22.5 },
  { term: 'De 181 a 360 dias', rate: 20 },
  { term: 'De 361 a 720 dias', rate: 17.5 },
  { term: 'Acima de 720 dias', rate: 15 },
]

const SERIES_LABELS: { key: keyof typeof SGS_SERIES; label: string }[] = [
  { key: 'selic', label: 'Meta Selic (Copom)' },
  { key: 'selicOver', label: 'Taxa Selic over anualizada' },
  { key: 'cdi', label: 'Taxa DI (CDI) anualizada' },
  { key: 'ipca12m', label: 'IPCA acumulado em 12 meses' },
  { key: 'tr', label: 'Taxa Referencial (TR)' },
]

export function MethodologyPage() {
  return (
    <article className="prose">
      <h1>Como calculamos</h1>
      <p>
        O Rende Mais simula a mesma aplicação em cinco investimentos de renda fixa, mês a mês, e
        compara o valor líquido que você teria no resgate.
      </p>

      <Card title="Os produtos">
        <ul className="product-list">
          {PRODUCTS.map((product) => (
            <li key={product.id}>
              <strong>{product.name}:</strong> {product.description} Garantia: {product.guarantee}.
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Imposto de Renda regressivo">
        <p>
          Cada aporte é tratado como um lote separado: o aporte feito no primeiro mês paga a
          alíquota do tempo que ele ficou aplicado, e o do último mês paga a do tempo dele. É assim
          que bancos e corretoras calculam o IR no resgate.
        </p>
        <table className="simple-table">
          <caption>Alíquota sobre o rendimento</caption>
          <thead>
            <tr>
              <th scope="col">Prazo do lote</th>
              <th scope="col">Alíquota</th>
            </tr>
          </thead>
          <tbody>
            {IR_TABLE.map((row) => (
              <tr key={row.term}>
                <td>{row.term}</td>
                <td>{formatPercent(row.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="Fórmulas">
        <ul>
          <li>
            <strong>CDB e LCI/LCA:</strong> o percentual contratado incide sobre a taxa DI diária
            (base 252 dias úteis), que depois é anualizada.
          </li>
          <li>
            <strong>Tesouro IPCA+:</strong> (1 + IPCA) × (1 + taxa real) − 1.
          </li>
          <li>
            <strong>Poupança:</strong> 0,5% ao mês + TR quando a meta Selic está acima de 8,5% ao
            ano; caso contrário, 70% da meta Selic + TR.
          </li>
          <li>
            <strong>Juros compostos mensais:</strong> a taxa anual vira mensal por (1 + taxa)^(1/12)
            − 1. Os aportes mensais entram no fim de cada mês.
          </li>
        </ul>
      </Card>

      <Card title="De onde vêm as taxas">
        <p>
          Direto da API pública do Banco Central (Sistema Gerenciador de Séries Temporais), sempre o
          valor mais recente de cada série. Se a API não responder, o simulador usa taxas de
          referência embutidas e avisa na tela.
        </p>
        <ul>
          {SERIES_LABELS.map(({ key, label }) => (
            <li key={key}>
              {label} — série {SGS_SERIES[key]}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Simplificações">
        <ul>
          <li>As taxas de hoje são mantidas constantes durante todo o prazo.</li>
          <li>Meses de 30 dias; não há IOF porque o prazo mínimo é de um mês.</li>
          <li>Não consideramos taxa de custódia da B3 nem spread de compra e venda do Tesouro.</li>
          <li>LCI/LCA têm carência mínima; confira antes de investir.</li>
        </ul>
      </Card>
    </article>
  )
}

export function AboutPage() {
  return (
    <article className="prose">
      <h1>Sobre o Rende Mais</h1>
      <p>
        Um simulador gratuito para quem quer tirar o dinheiro da poupança e não sabe por onde
        começar. Em poucos segundos ele mostra, com as taxas do dia, quanto cada investimento de
        renda fixa entregaria no bolso.
      </p>

      <Card title="Como o serviço se sustenta">
        <ul>
          <li>Espaços de anúncio (banner no topo e retângulo lateral).</li>
          <li>Conteúdo patrocinado de bancos e corretoras, sempre identificado como tal.</li>
          <li>No futuro, links de afiliado para abrir conta nas instituições comparadas.</li>
        </ul>
        <p id="anuncie">
          Quer anunciar para um público que está decidindo onde investir? Os espaços já estão
          reservados na página do simulador.
        </p>
      </Card>

      <Card title="Projeto acadêmico · UTFPR 2026">
        <p>
          Trabalho final da disciplina de Integração Contínua (UTFPR). O foco é o processo: cada
          mudança passa por um pipeline automatizado de testes, qualidade, segurança, build e
          deploy, e a versão publicada é monitorada continuamente.
        </p>
        <p>
          Código-fonte e documentação do pipeline:{' '}
          <a href={REPOSITORY_URL} rel="noopener noreferrer" target="_blank">
            github.com/julianotoriani/rende-mais
          </a>
          .
        </p>
      </Card>
    </article>
  )
}

export function NotFoundPage() {
  return (
    <article className="prose">
      <h1>Página não encontrada</h1>
      <p>
        Esse endereço não existe. <a href={hrefFor('simulador')}>Voltar para o simulador</a>.
      </p>
    </article>
  )
}
