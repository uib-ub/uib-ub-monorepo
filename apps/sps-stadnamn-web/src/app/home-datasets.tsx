import Image from 'next/image'
import Link from 'next/link'
import { PiCaretRight } from 'react-icons/pi'
import { datasetPresentation, datasetShortDescriptions, datasetTitles, publishDates } from '@/config/metadata-config'

const newest = Object.keys(publishDates)
  .filter(code => datasetPresentation[code])
  .sort((a, b) => publishDates[b].localeCompare(publishDates[a]))
  .slice(0, 2)

function SchoolchildrenNews() {
  const { img, alt, imageAttribution } = datasetPresentation.skul
  return (
    <article aria-labelledby="skul-news" className="grid items-center gap-5 md:grid-cols-[32%_minmax(0,1fr)] md:gap-9 lg:gap-14">
      <figure>
        <Image src={img} alt={alt} loading="eager" width={768} height={542} sizes="(min-width: 1280px) 390px, (min-width: 768px) 32vw, 100vw"
          className="w-full rounded-sm" />
        <figcaption className="mt-2 text-xs text-neutral-700">{imageAttribution}</figcaption>
      </figure>
      <div className="flex min-w-0 flex-col gap-4 md:pb-5">
        <h2 id="skul-news" className="max-w-2xl text-balance font-serif text-xl leading-tight min-[360px]:text-2xl lg:text-3xl xl:text-4xl">
          Skulebarnsoppskriftene er tekne opp i Noregs dokumentarv
        </h2>
        <p className="max-w-xl text-neutral-900 sm:text-lg">
          Mellom 35 000 og 40 000 skuleborn samla inn om lag éin million stadnamn frå heimstadene sine.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1">
          <a href="https://www.pahoyden.no/arkiv-forskningsarkiv-norges-dokumentarv/nasjonal-anerkjennelse-til-historiske-arkiv-ved-universitetsbiblioteket/143251" className="inline-flex items-center gap-1">
            Les saka i På Høyden
          </a>
          <Link className="btn btn-outline gap-1" href="/info/datasets/skul">
            Om {datasetTitles.skul} <PiCaretRight aria-hidden="true" className="text-primary-700" />
          </Link>
        </div>
      </div>
    </article>
  )
}

function DatasetSection({ id, title, codes }: { id: string, title: string, codes: string[] }) {
  return (
    <section data-nosnippet className="border-t border-neutral-300 pt-7 sm:pt-9" aria-labelledby={id}>
      <h2 id={id} className="font-serif text-2xl sm:text-3xl">{title}</h2>
      <ul className="mt-6 grid gap-y-8 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-10">
        {codes.map(code => {
          const { img, imagePosition, imageAttribution, imageLicense } = datasetPresentation[code]
          const isLogo = img.endsWith('.svg')
          return (
            <li key={code}>
              <Link href={`/info/datasets/${code}`} aria-labelledby={`${id}-${code}`}
                className="group flex h-full flex-col gap-4 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-800 sm:flex-row sm:gap-5">
                <div className="relative aspect-video shrink-0 overflow-hidden rounded-sm bg-neutral-100 sm:aspect-auto sm:min-h-40 sm:w-[30%]">
                  <Image src={img} alt="" fill sizes="(min-width: 1024px) 176px, (min-width: 640px) 30vw, 100vw"
                    style={{ objectPosition: imagePosition }}
                    className={isLogo ? 'object-contain p-4' : 'object-cover'} />
                </div>
                <div className="flex min-w-0 flex-col gap-2 sm:py-1">
                  <h3 id={`${id}-${code}`} className="text-xl font-semibold leading-tight decoration-primary-600 sm:text-2xl decoration-2 underline-offset-4 group-hover:underline group-focus-visible:underline">
                    {datasetTitles[code]}<PiCaretRight aria-hidden="true" className="ml-1 inline text-base text-primary-700" />
                  </h3>
                  <p className="text-neutral-900">{datasetShortDescriptions[code]}</p>
                  <span className="mt-auto pt-2 text-xs text-neutral-700">
                    {imageAttribution}{imageLicense && ` (utsnitt) · ${imageLicense.name}`}
                  </span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function HomeDatasets() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 sm:gap-12 sm:px-8 sm:py-12 lg:pb-16">
      <SchoolchildrenNews />
      <DatasetSection id="recently_added" title="Sist lagt til" codes={newest} />
      <DatasetSection id="dataset_showcase" title="Utvalde datasett" codes={['bsn', 'hord', 'rygh', 'leks']} />
    </div>
  )
}
