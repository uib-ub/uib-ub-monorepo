import Link from 'next/link'
import { PiArrowDownBold, PiArrowUpBold, PiArrowsDownUp, PiCaretLeftBold, PiCaretRightBold } from 'react-icons/pi'
import { redirect } from 'next/navigation'
import RegisterFrame from './register-frame'
import { results, Search } from './results'
import SearchForm from './search-form'
import { dates, Field, formatDate, Hit, href, param, Params, prepare, resetPage, Row, slipQuery } from './query'
import { display, fieldLabel, language, Language } from './language'

type PageProps = { searchParams: Promise<Params> }

export async function generateMetadata({ searchParams }: PageProps) {
  const params = await searchParams
  const t = display(language(param(params, 'lang')))
  return { title: param(params, 'vis') === 'litteratur' ? t.literature : t.register }
}

function format(row: Row, key: Field) {
  const value = row[key]
  if (dates.has(key) && typeof value === 'string') return formatDate(value)
  if (typeof value === 'boolean') return value ? '1' : ''
  return value ?? ''
}

function cell(row: Row, field: Field, wide: boolean, params: Params, index: number, lang: Language) {
  if (!row.setelId && row.biblId && row.setlar && (field === 'biblId' || field === 'tittel' || (field === 'verk' && !row.tittel))) {
    return <Link href={href({}, { lang, biblId: Number(row.biblId), oppsett: 'kjelder' })} prefetch={false}>
      {format(row, field)}
    </Link>
  }
  if (row.setelId && (field === 'namn' || field === 'setelId')) {
    const primary = wide ? field === 'setelId' : field === 'namn'
    return <Link id={primary ? 'treff-' + index : undefined} href={href(params, { rad: index }, String(row.setelId))}
      prefetch={false} className="scroll-mt-24 font-semibold">{format(row, field) || (primary ? row.setelId : '')}</Link>
  }
  if (row.setelId && row.biblId && row[field] && (field === 'tittel' || field === 'verk' || field === 'biblId')) {
    return <Link href={href({}, { lang, vis: 'litteratur', biblId: Number(row.biblId) })} prefetch={false}>
      {format(row, field)}
    </Link>
  }
  return format(row, field)
}

function ResultList({ params, search, hits, total, lang }: {
  params: Params, search: Search, hits: Hit[], total: number, lang: Language
}) {
  const t = display(lang)
  const { size, columns, sortField, descending, wide } = search
  const start = hits.length ? search.start : 0
  function resultTitle(field: Field) {
    return fieldLabel(t, field, true)
  }
  const last = start + hits.length
  const prev = start > 0 ? href(params, { ...resetPage, for: JSON.stringify(hits[0].sort), fra: Math.max(0, start-size) }) : ''
  const next = hits.length && last < total ? href(params, { ...resetPage, etter: JSON.stringify(hits.at(-1)?.sort), fra: last }) : ''
  const nav = <nav aria-labelledby="resultat" className="flex flex-wrap gap-2">
    {start > 0 && <Link href={href(params, resetPage)} prefetch={false} className="btn btn-outline no-underline">{t.first}</Link>}
    {prev && <Link href={prev} prefetch={false} className="btn btn-outline gap-1 no-underline"><PiCaretLeftBold aria-hidden/>{t.prev}</Link>}
    {next && <Link href={next} prefetch={false} className="btn btn-outline gap-1 no-underline">{t.next}<PiCaretRightBold aria-hidden/></Link>}
  </nav>
  return <section aria-labelledby={wide ? undefined : "resultat"} className="mt-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 id="resultat" role={hits.length ? undefined : "status"} className="font-serif text-2xl">{t.from} {start + 1} {t.to} {last} {t.of} {total}</h2>
      {nav}
    </div>
    <div className={wide ? "flex gap-4 overflow-x-auto whitespace-nowrap pb-3 text-sm lg:hidden" : "flex flex-wrap gap-2 pb-3 text-sm lg:hidden"}>
      <span className="sr-only">{t.sort}</span>
      {columns.map(f => <Link key={f} prefetch={false} href={href(params, { ...resetPage, sort: f, retning: f === sortField && !descending ? 'ned' : undefined })}>
        {resultTitle(f)}{f === sortField ? descending ? ' ↓' : ' ↑' : ''}
      </Link>)}
    </div>
    <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white shadow-sm"
      tabIndex={wide ? 0 : undefined} role={wide ? 'region' : undefined} aria-labelledby={wide ? 'resultat' : undefined}>
      <table className={wide ? 'block w-full text-left lg:table lg:w-max' : 'block w-full text-left lg:table lg:table-fixed'}>
        <caption className="sr-only">{search.isBook ? t.literature : t.register}</caption>
        <colgroup className="hidden lg:table-column-group">
          {columns.map(f => <col key={f} className={!wide && (f === 'tittel' || f === 'verk') ? 'w-[29%]' : undefined}/>)}
        </colgroup>
        <thead className="hidden lg:table-header-group"><tr className="bg-neutral-200 text-sm">
          {columns.map(f => {
            const sorted = f === sortField
            const Icon = !sorted ? PiArrowsDownUp : descending ? PiArrowDownBold : PiArrowUpBold
            return <th scope="col" key={f} aria-sort={sorted ? descending ? 'descending' : 'ascending' : undefined}>
              <Link href={href(params, { ...resetPage, sort: f, retning: sorted && !descending ? 'ned' : undefined })}
                prefetch={false} className={'flex items-center gap-1 p-3 no-underline hover:underline ' +
                  (wide ? 'whitespace-nowrap' : '[overflow-wrap:anywhere]')}>
                {resultTitle(f)}<Icon className="shrink-0" aria-hidden/>
              </Link>
            </th>
          })}
        </tr></thead>
        <tbody className="block divide-y divide-neutral-200 lg:table-row-group">
          {hits.map(({ _source: row }, i) => <tr key={row.uuid} className="block p-4 align-top even:bg-neutral-50 hover:bg-accent-50 lg:table-row">
            {columns.map((field, j) => <td key={field} className={'block [overflow-wrap:anywhere] lg:table-cell lg:p-3 ' +
              (wide ? 'lg:max-w-xs' : '')}>
              {(row[field] != null || j === 0) && <div className="grid grid-cols-[35%_1fr] gap-3 py-1 lg:block lg:py-0">
                <span className="text-sm font-semibold text-neutral-800 lg:hidden">{resultTitle(field)}</span>
                <span>{cell(row, field, wide, params, i, lang)}</span>
              </div>}
            </td>)}
          </tr>)}
        </tbody>
      </table>
    </div>
    {hits.length > 5 && <div className="mt-4 flex justify-end">{nav}</div>}
  </section>
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams
  const lang = language(param(params, 'lang'))
  const search = prepare(params)
  const { isBook, submitted } = search
  const id = param(params, 'setel')
  if (!isBook && slipQuery(id)) redirect(href(params, { setel: undefined }, id))
  const { hits, total, error } = await results(search, lang)
  return <RegisterFrame params={params} lang={lang} isBook={isBook}>
    <SearchForm key={href(params, { lang: undefined })} lang={lang} params={params} isBook={isBook} hasHits={hits.length > 0}/>
    {error ? <p role="alert" className="mt-6 text-primary-800">{error}</p> : submitted &&
      <ResultList lang={lang} params={params} search={search} hits={hits} total={total}/>}
  </RegisterFrame>
}
