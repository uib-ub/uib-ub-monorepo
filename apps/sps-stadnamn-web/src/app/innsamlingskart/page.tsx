import Form from 'next/form'
import Image from 'next/image'
import Link from 'next/link'
import { PiArrowDown, PiArrowUp, PiArrowsDownUp, PiCaretLeft, PiCaretRight, PiMagnifyingGlass } from 'react-icons/pi'
import Footer from '@/components/layout/footer'
import Header from '../header'
import { catalogue, choices, href, imageUrl, options, pageSizes, param, search, type Field, type Params, type Sheet } from './catalogue'
import { labelsFor, type Labels } from './language'
import LanguageLinks from './language-links'
import MapFocus from './map-focus'

type Props = { searchParams: Promise<Params> }
type SectionProps = { params: Params, rows: Sheet[], t: Labels }

export async function generateMetadata({ searchParams }: Props) {
  return { title: (await labelsFor(await searchParams)).title }
}

function SearchForm({ params, rows, t }: SectionProps) {
  const inputs: Field[] = ['kartnamn', 'fylke', 'herad', 'id', 'arkiv', 'karttype', 'kommentar']
  return <Form action="/innsamlingskart#resultat" prefetch={false} role="search" aria-label={t.title} aria-describedby="wildcards"
    className="grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-5 sm:gap-y-4 lg:grid-cols-4">
    <input type="hidden" name="lang" value={t.lang}/>
    {['tal', 'sort'].map(key => param(params, key) &&
      <input key={key} type="hidden" name={key} value={param(params, key)}/>)}
    {inputs.map(field => {
      const list = choices.find(key => key === field)
      return <label key={field} className={'flex min-w-0 flex-col gap-1' + (field === 'kommentar' ? ' max-sm:col-span-full' : '')}>
        <span className="font-semibold">{t[field]}</span>
        <input name={field} list={list} defaultValue={param(params, field)} maxLength={160}
          inputMode={field === 'id' ? 'numeric' : 'text'}
          className="h-11 w-full rounded-md border border-neutral-500 bg-white px-3 focus:outline-2 focus:outline-offset-1 focus:outline-accent-700"/>
        {list && <datalist id={list}>{options(rows, list).map(value => <option key={value} value={value}/>)}</datalist>}
      </label>
    })}
    <div className="flex items-center justify-end gap-5 self-end max-sm:col-span-full">
      <Link href={href({}, { lang: t.lang })} prefetch={false} className="py-2">{t.reset}</Link>
      <button type="submit" className="btn btn-primary min-h-11 gap-2 !px-6 !text-base">
        <PiMagnifyingGlass aria-hidden className="text-xl"/>{t.search}
      </button>
    </div>
    <p id="wildcards" className="col-span-full text-sm text-neutral-800">{t.pattern}</p>
  </Form>
}

function ResultList({ params, rows, t }: SectionProps) {
  const { hits, start, size, page, pages, sort, descending } = search(rows, params)
  if (!hits.length) return <p id="resultat" tabIndex={-1} className="mt-8" role="status">{t.empty}</p>
  const columns = ['kartnamn', 'fylke', 'herad', 'arkiv', 'karttype'] as const
  function sortLink(field: Field) {
    const active = field === sort
    const Icon = active ? (descending ? PiArrowDown : PiArrowUp) : PiArrowsDownUp
    return <Link href={href(params, { sort: active && !descending ? '-' + field : field, side: undefined }) + '#resultat'}
      className="inline-flex items-center gap-1 py-2 no-underline hover:underline" prefetch={false}>
      {t[field]}<Icon aria-hidden/>
    </Link>
  }
  const pager = <nav aria-label={t.results} className="flex flex-wrap gap-2">
    {page > 1 && <Link rel="prev" prefetch={false} href={href(params, { side: page - 1 }) + '#resultat'} className="btn btn-outline gap-1">
      <PiCaretLeft aria-hidden/>{t.prev}
    </Link>}
    {page < pages && <Link rel="next" prefetch={false} href={href(params, { side: page + 1 }) + '#resultat'} className="btn btn-outline gap-1">
      {t.next}<PiCaretRight aria-hidden/>
    </Link>}
  </nav>
  return <section aria-labelledby="resultat" className="mt-6 border-t border-neutral-200 pt-6">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 id="resultat" tabIndex={-1} className="scroll-mt-4 font-serif text-xl sm:text-2xl">
        {t.from} {start + 1} {t.to} {Math.min(start + size, hits.length)} {t.of} {hits.length}
      </h2>
      {pager}
    </div>
    <nav aria-label={t.sort} className="mb-2 flex flex-wrap gap-x-4 text-sm font-semibold lg:hidden">
      {columns.map(field => <span key={field}>{sortLink(field)}</span>)}
    </nav>
    <table className="block w-full rounded-lg border border-neutral-200 text-left lg:table lg:table-fixed lg:border-separate lg:border-spacing-0">
      <caption className="sr-only">{t.results}</caption>
      <thead className="hidden bg-neutral-100 lg:table-header-group">
        <tr>{columns.map(field => <th key={field} scope="col" className={field === 'kartnamn' ? 'w-1/3 px-4 py-1' : 'px-3 py-1'}
          aria-sort={sort === field ? (descending ? 'descending' : 'ascending') : undefined}>{sortLink(field)}</th>)}</tr>
      </thead>
      <tbody className="block lg:table-row-group">
        {hits.slice(start, start + size).map(row => <tr key={row.id}
          className="relative block border-t border-neutral-200 p-4 hover:bg-accent-50 focus-within:bg-accent-50 lg:table-row lg:border-0">
          <td className="block pb-2 lg:table-cell lg:border-t lg:border-neutral-200 lg:p-4">
            <Link id={'treff-' + row.id} href={href(params, {}, row.id)} prefetch={false}
              className="flex scroll-mt-8 items-center gap-4 no-underline after:absolute after:inset-0 focus-visible:outline-offset-4">
              <Image unoptimized width={104} height={72} alt="" src={imageUrl(row, '240,')}
                className="h-[4.5rem] w-[6.5rem] shrink-0 rounded border border-neutral-200 bg-neutral-100 object-cover"/>
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="font-semibold underline decoration-primary-600 decoration-2 underline-offset-4">{row.kartnamn}</span>
                <span className="mt-1 block text-sm text-neutral-700">{t.id} {row.id}</span>
              </span>
            </Link>
            {row.kommentar && <p className="mt-2 text-sm">{t.kommentar} · {row.kommentar}</p>}
          </td>
          {columns.slice(1).map(field => <td key={field} className="block [overflow-wrap:anywhere] lg:table-cell lg:border-t lg:border-neutral-200 lg:p-3">
            <span className="mr-2 text-sm font-semibold text-neutral-800 lg:hidden">{t[field]}</span>{row[field]}
          </td>)}
        </tr>)}
      </tbody>
    </table>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <nav aria-label={t.size} className="flex items-center gap-3 text-sm">
        {t.size}
        {pageSizes.map(n => <Link key={n} href={href(params, { side: undefined, tal: n }) + '#resultat'} prefetch={false}
          aria-current={n === size ? 'true' : undefined} className="py-2 aria-current:font-bold aria-current:no-underline">{n}</Link>)}
      </nav>
      {pager}
    </div>
  </section>
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams
  const t = await labelsFor(params)
  const rows = await catalogue()
  return <>
    <Header/>
    <MapFocus/>
    <main id="main" lang={t.tag} tabIndex={-1} className="grow bg-white text-neutral-950">
      <div className="carta-marina border-b border-neutral-300">
        <div className="mx-auto flex max-w-7xl flex-col-reverse gap-4 px-4 py-6 sm:px-8 sm:py-9 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="font-serif text-[clamp(1.8rem,6vw,3.3rem)] leading-tight">{t.title}</h1>
          <LanguageLinks params={params} t={t}/>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {rows ? <>
          <SearchForm key={href(params)} params={params} rows={rows} t={t}/>
          <ResultList params={params} rows={rows} t={t}/>
        </> : <p role="alert">{t.unavailable}</p>}
      </div>
    </main>
    <Footer/>
  </>
}
