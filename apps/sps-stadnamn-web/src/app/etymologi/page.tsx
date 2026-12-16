import Link from 'next/link'
import { PiArrowDownBold, PiArrowUpBold, PiArrowsDownUp, PiBooks, PiNotebook, PiCaretLeftBold, PiCaretRightBold } from 'react-icons/pi'
import Footer from '@/components/layout/footer'
import Header from '../header'
import { postQuery } from '../api/_utils/post'
import SearchForm from './search-form'
import SlipDialog, { Slip } from './slip-dialog'
import { dates, Field, formatDate, Hit, href, param, Params, prepare, register, resetPage, Row, slipQuery } from './query'
import { display, fieldLabel, language, languages, Language } from './language'

type PageProps = { searchParams: Promise<Params> }

export async function generateMetadata({ searchParams }: PageProps) {
  const params = await searchParams
  const t = display(language(param(params, 'lang')))
  return { title: param(params, 'vis') === 'litteratur' ? t.literature : t.register }
}

type Search = ReturnType<typeof prepare>

async function results(search: Search, lang: Language) {
  if (!search.submitted || search.invalid) return { hits: [], total: 0, error: search.invalid ? display(lang).invalid : '' }
  const [res, status] = await postQuery(search.index, search.query)
  if (status !== 200 || !res?.hits || res.timed_out || res._shards?.failed) {
    return { hits: [], total: 0, error: display(lang).unavailable }
  }
  const hits: Hit[] = res.hits.hits
  return { hits: search.reverse ? hits.reverse() : hits, total: Number(res.hits.total.value), error: '' }
}

async function getSlip(id: string, lang: Language): Promise<{ slip?: Slip, error?: string }> {
  const query = slipQuery(id)
  if (!query) return {}
  const [res, status] = await postQuery(register, query)
  if (status !== 200 || !res?.hits || res.timed_out || res._shards?.failed) return { error: display(lang).unavailable }
  return { slip: res?.hits?.hits[0]?._source }
}

function navLink(active: boolean) {
  return 'flex items-center gap-2 border-b-4 px-3 py-3 font-semibold no-underline sm:px-5 ' +
    (active ? 'border-primary-800 text-primary-900' : 'border-transparent text-neutral-900 hover:border-neutral-500')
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
    return <Link id={primary ? 'treff-' + index : undefined} href={href(params, { setel: Number(row.setelId), rad: index })}
      prefetch={false} scroll={false} className="font-semibold">{format(row, field) || (primary ? row.setelId : '')}</Link>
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
  const t = display(lang)
  const search = prepare(params)
  const { isBook, submitted } = search
  const id = isBook ? '' : param(params, 'setel')
  const [{ hits, total, error }, detail] = await Promise.all([results(search, lang), getSlip(id, lang)])
  const row = Number(param(params, 'rad'))
  const selected = String(hits[row]?._source.setelId) === id
  function adjacent(direction: number) {
    if (!selected) return
    let i = row + direction
    while (hits[i] && String(hits[i]._source.setelId) === id) i += direction
    if (hits[i]) return href(params, { setel: Number(hits[i]._source.setelId), rad: i })
  }
  return <>
    <Header/>
    <main id="main" lang={languages[lang].tag} tabIndex={-1} className="grow bg-neutral-50 text-neutral-950">
      <div className="relative border-b border-neutral-300 bg-neutral-100">
        <div aria-hidden className="absolute inset-0 bg-[url('/Carta_Marina_compressed.webp')] bg-cover bg-[center_42%] opacity-50"/>
        <div className="relative bg-linear-to-r from-neutral-50 via-neutral-50/95 to-neutral-50/40">
          <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-8 sm:pt-9">
            <div className="flex flex-col-reverse gap-4 lg:flex-row lg:items-center lg:justify-between">
              <h1 className="font-serif text-[clamp(1.55rem,6vw,3.3rem)] leading-tight">{t.register}</h1>
              <nav aria-label={t.language} className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {Object.entries(languages).map(([code, { name, tag }]) =>
                  <Link key={code} lang={tag} hrefLang={tag} href={href(params, { lang: code })} scroll={false} prefetch={false}
                    aria-current={lang === code ? 'true' : undefined}
                    className={lang === code ? 'py-1 font-bold text-neutral-950 no-underline' : 'py-1'}>{name}</Link>)}
              </nav>
            </div>
            <nav aria-label={t.register} className="mt-5 flex flex-wrap gap-2">
              <Link className={navLink(!isBook)} aria-current={!isBook ? 'page' : undefined} href={href({}, { lang })}>
                <PiNotebook aria-hidden className="text-xl"/>{t.namn}
              </Link>
              <Link className={navLink(isBook)} aria-current={isBook ? 'page' : undefined} href={href({}, { lang, vis: 'litteratur' })}>
                <PiBooks aria-hidden className="text-xl"/>{t.literature}
              </Link>
            </nav>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        <SearchForm key={href(params, { setel: undefined, rad: undefined, lang: undefined })}
          lang={lang} params={params} isBook={isBook} hasHits={hits.length > 0}/>
        {error ? <p role="alert" className="mt-6 text-primary-800">{error}</p> : submitted &&
          <ResultList lang={lang} params={params} search={search} hits={hits} total={total}/>}
        {id && <SlipDialog {...detail} lang={lang} close={href(params, { setel: undefined, rad: undefined })}
          returnId={'treff-' + row} prev={adjacent(-1)} next={adjacent(1)}/>}
      </div>
    </main>
    <Footer/>
  </>
}
