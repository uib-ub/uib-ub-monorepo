import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PiArchive, PiArrowLeft, PiCaretLeft, PiCaretRight, PiCornersOut } from 'react-icons/pi'
import Header from '../../header'
import { DynamicImageViewer } from '../../iiif/[[...slug]]/image-viewer'
import { catalogue, href, imageUrl, navigation, type Params } from '../catalogue'
import { labelsFor } from '../language'
import MapFocus from '../map-focus'

type Props = { params: Promise<{ id: string }>, searchParams: Promise<Params> }

export async function generateMetadata({ params, searchParams }: Props) {
  const { id } = await params
  const t = await labelsFor(await searchParams)
  return { title: `${t.title} · ${t.id} ${id}` }
}

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params
  if (!/^\d+$/.test(id)) notFound()
  const query = await searchParams
  const t = await labelsFor(query)
  const rows = await catalogue()
  const header = <Header name={t.title} route={href({}, { lang: t.lang })}/>
  if (!rows) return <>{header}<main id="main" lang={t.tag} tabIndex={-1} className="grow bg-white p-6"><p role="alert">{t.unavailable}</p></main></>
  const result = navigation(rows, query, id)
  if (!result) notFound()
  const { row, back, prev, next } = result
  return <>
    {header}
    <MapFocus id={id}/>
    <main id="main" lang={t.tag} tabIndex={-1} className="flex h-[calc(100svh-3.5rem)] min-h-[35rem] flex-col bg-white text-neutral-950">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <nav aria-label={t.results} className="flex w-full items-center gap-3">
          <Link href={back} prefetch={false} className="mr-auto flex items-center gap-2 py-2 font-semibold">
            <PiArrowLeft aria-hidden/>{t.results}
          </Link>
          {([['prev', prev, t.prev], ['next', next, t.next]] as const).map(([rel, url, label]) =>
            url && <Link key={rel} href={url} rel={rel} prefetch={false} replace
              className="btn btn-outline min-h-10 min-w-10 gap-1">
              {rel === 'prev' && <PiCaretLeft aria-hidden/>}
              <span className="sr-only sm:not-sr-only">{label}</span>
              {rel === 'next' && <PiCaretRight aria-hidden/>}
            </Link>
          )}
        </nav>
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h1 id="kartnamn" tabIndex={-1} className="font-serif text-2xl sm:text-3xl">{row.kartnamn}</h1>
          <p className="mt-1 text-neutral-800">{row.herad}, {row.fylke} · {row.karttype} · {row.arkiv} · {t.id} {row.id}</p>
          {row.kommentar && <p>{row.kommentar}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="btn btn-outline gap-2" href={`/iiif/${row.uuid}`} prefetch={false}>
            <PiArchive aria-hidden/>{t.archive}
          </Link>
          <a className="btn btn-outline gap-2" href={imageUrl(row, 'max')}>
            <PiCornersOut aria-hidden/>{t.full}
          </a>
        </div>
      </div>
      <div className="min-h-0 flex-1 bg-neutral-950">
        <DynamicImageViewer key={row.uuid} lang={t.tag} images={[row.image]} manifestDataset="KART" manifestId={row.uuid}/>
      </div>
    </main>
  </>
}
