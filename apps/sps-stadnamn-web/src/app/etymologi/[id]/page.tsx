import Link from 'next/link'
import { PiArrowLeftBold, PiCaretLeftBold, PiCaretRightBold } from 'react-icons/pi'
import { postQuery } from '../../api/_utils/post'
import { display, language, Language } from '../language'
import { param, Params, prepare, register, slipNavigation, slipQuery } from '../query'
import RegisterFrame from '../register-frame'
import { results } from '../results'
import SlipContents, { Slip } from '../slip-contents'

type PageProps = { params: Promise<{ id: string }>, searchParams: Promise<Params> }

export async function generateMetadata({ params, searchParams }: PageProps) {
  const { id } = await params
  const t = display(language(param(await searchParams, 'lang')))
  return { title: `${t.register} · ${id}` }
}

async function getSlip(id: string, lang: Language): Promise<{ slip?: Slip, error?: string }> {
  const query = slipQuery(id)
  if (!query) return {}
  const [res, status] = await postQuery(register, query)
  if (status !== 200 || !res?.hits || res.timed_out || res._shards?.failed) return { error: display(lang).unavailable }
  return { slip: res?.hits?.hits[0]?._source }
}

export default async function Page({ params, searchParams }: PageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams])
  const lang = language(param(query, 'lang'))
  const t = display(lang)
  const search = prepare(query)
  const hasResults = search.submitted && !search.isBook
  const [{ slip, error }, { hits }] = await Promise.all([
    getSlip(id, lang),
    hasResults ? results(search, lang) : { hits: [] },
  ])
  const { back, prev, next } = slipNavigation(query, id, hits)
  const name = slip?.detaljar.oppslag?.map(n => n.namn).filter(Boolean).join(', ')
  return <RegisterFrame params={query} lang={lang} id={id}>
    <div className="mx-auto max-w-3xl">
      <nav aria-label={t.namn} className="sticky top-0 z-10 -mt-2 mb-3 flex items-center gap-2 bg-neutral-50 py-2">
        <Link href={back} prefetch={false} className="mr-auto flex items-center gap-2 py-2 font-semibold decoration-primary-800">
          <PiArrowLeftBold aria-hidden/>{hasResults ? t.results : t.form}
        </Link>
        {hits.length > 0 && ([['prev', prev, t.prev], ['next', next, t.next]] as const).map(([rel, url, label]) => {
          const button = <>
            {rel === 'prev' && <PiCaretLeftBold aria-hidden/>}
            <span className="sr-only sm:not-sr-only">{label}</span>
            {rel === 'next' && <PiCaretRightBold aria-hidden/>}
          </>
          const style = 'btn btn-outline min-h-10 min-w-10 gap-1 !px-2 sm:min-w-24'
          return url ? <Link key={rel} rel={rel} href={url} replace prefetch={false} className={style}>{button}</Link>
            : <button key={rel} type="button" disabled className={style}>{button}</button>
        })}
      </nav>
      <article aria-labelledby="setel-tittel" className="rounded-lg border border-neutral-200 bg-white shadow-sm [overflow-wrap:anywhere]">
        <h2 id="setel-tittel" tabIndex={-1} className="rounded-t-lg border-b border-neutral-200 px-5 py-4 font-serif text-3xl focus-visible:outline-2 focus-visible:outline-accent-800 sm:px-7">
          {name || slip?.setelId || t.namn}
        </h2>
        <div className="p-5 sm:p-7">
          {slip ? <SlipContents slip={slip} lang={lang}/> : <p role="alert">{error || t.missing}</p>}
        </div>
      </article>
    </div>
  </RegisterFrame>
}
