import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { PiCaretRight, PiInfo, PiMagnifyingGlass } from 'react-icons/pi'
import { datasetPresentation, datasetShortDescriptions, datasetTitles, publishDates, sprakradetGrantUrl } from '@/config/metadata-config'
import DatasetImage from '@/components/ui/dataset-image'
import { registrationSearchHref } from '@/lib/registration-search'
import HomeNav, { type CollectionCounts } from './home-nav'

const newest = Object.keys(publishDates)
  .filter(code => datasetPresentation[code])
  .sort((a, b) => publishDates[b].localeCompare(publishDates[a]))
  .slice(0, 2)

function NewsHighlight({ dataset, heading, text, children }: {
  dataset: 'skul' | 'reg'
  heading: string
  text: string
  children?: ReactNode
}) {
  const title = datasetTitles[dataset]
  const { img, alt, imageAttribution } = datasetPresentation[dataset]
  const isSchool = dataset === 'skul'
  const href = isSchool ? '/search?dataset=skul&sourceView=on' : registrationSearchHref()
  return (
    <article aria-labelledby={`${dataset}-news`}
      {...isSchool ? { id: 'home-content', tabIndex: -1 } : {}}
      className="grid scroll-mt-6 gap-y-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-800 md:grid-cols-[37%_minmax(0,1fr)] md:gap-x-[5.4%] md:gap-y-0">
      {/* The photo credit occupies its own row below the illustration and actions. */}
      <figure className="md:row-span-2 md:grid md:grid-rows-subgrid">
        <div className="relative overflow-hidden rounded-md bg-neutral-50 before:block before:aspect-[768/542]">
          {isSchool ? (
            <Image src={img} alt={alt} loading="eager" fill sizes="(min-width: 1346px) 438px, (min-width: 768px) 33vw, 89vw"
              className="object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center">
              <DatasetImage dataset={dataset} />
            </div>
          )}
        </div>
        {isSchool && <figcaption className="mt-2.5 text-xs text-neutral-700">{imageAttribution}</figcaption>}
      </figure>
      <div className="flex min-w-0 flex-col gap-3.5 md:col-start-2 md:row-start-1 md:gap-4.5">
        <h2 id={`${dataset}-news`} className="max-w-2xl text-balance font-serif text-[clamp(1.375rem,6.46vw,2rem)] leading-[1.17] tracking-tight [overflow-wrap:anywhere] md:text-[clamp(1.75rem,2.78vw,2.5rem)]">
          {heading}
        </h2>
        <p className="max-w-[35rem] text-[1.0625rem] leading-normal text-neutral-900 md:text-[1.1875rem]">
          {text}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-2 pt-2 font-semibold">
          {children}
          <div className="ml-auto flex min-w-0 justify-end gap-2 sm:gap-3">
            <Link href={`/info/datasets/${dataset}`} prefetch={false} aria-label={`Info om ${title}`}
              className="btn btn-outline min-h-13 gap-2 px-3 text-base font-semibold sm:px-4">
              <PiInfo aria-hidden="true" className="shrink-0 text-xl" /> Info
            </Link>
            <Link href={href} prefetch={false} aria-label={`Søk i datasettet ${title}`}
              className="btn btn-neutral min-h-13 gap-2 px-3 text-center text-base font-semibold sm:px-5">
              <PiMagnifyingGlass aria-hidden="true" className="shrink-0 text-xl" /> Søk i datasettet
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

const sourceLink = 'inline-flex min-h-11 items-center gap-1 underline-offset-[5px] after:mt-0 after:self-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800'

function SchoolchildrenNews() {
  return (
    <NewsHighlight dataset="skul" heading="Skulebarnsoppskriftene er tekne opp i Noregs dokumentarv"
      text="Mellom 35 000 og 40 000 skuleborn samla inn om lag éin million stadnamn frå heimstadene sine.">
      <div className="flex flex-wrap items-center gap-x-6 max-sm:w-full max-sm:justify-evenly">
        <a href="https://www.kulturdirektoratet.no/samlinger/norges-dokumentarv/skulebarnoppskriftene" className={sourceLink}>
          Kulturdirektoratet
        </a>
        <a href="https://www.pahoyden.no/arkiv-forskningsarkiv-norges-dokumentarv/nasjonal-anerkjennelse-til-historiske-arkiv-ved-universitetsbiblioteket/143251" className={sourceLink}>
          På Høyden
        </a>
      </div>
    </NewsHighlight>
  )
}

function DatasetSection({ id, title, codes }: { id: string, title: string, codes: string[] }) {
  return (
    <section data-nosnippet className="border-t border-neutral-300 pt-7 sm:pt-9" aria-labelledby={id}>
      <h2 id={id} className="font-serif text-2xl sm:text-3xl">{title}</h2>
      <ul className="mt-6 grid gap-y-8 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-10">
        {codes.map(code => {
          const { imageAttribution, imageLicense } = datasetPresentation[code]
          return (
            <li key={code}>
              <Link href={`/info/datasets/${code}`} prefetch={false} aria-labelledby={`${id}-${code}`}
                className="group flex h-full flex-col gap-4 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-800 sm:flex-row sm:gap-5">
                <div className="relative aspect-video shrink-0 overflow-hidden rounded-sm bg-neutral-100 sm:aspect-auto sm:min-h-40 sm:w-[30%]">
                  <DatasetImage dataset={code} thumbnailSizes="(min-width: 1024px) 176px, (min-width: 640px) 30vw, 100vw" />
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

export default function HomeDatasets(counts: CollectionCounts) {
  return (
    <div className="mx-auto flex w-[89%] max-w-[74rem] flex-col gap-10 pb-8 pt-7 sm:gap-12 sm:pb-12 md:w-[88%] md:pt-12 lg:pb-16">
      <SchoolchildrenNews />
      <div className="border-t border-neutral-300 pt-7 sm:pt-9">
        <NewsHighlight dataset="reg" heading={datasetTitles.reg}
          text="No kan du søkje i publiserte stadnamn frå Språkrådets registreringsverktøy, som er overtført til eit felles system drifta av Universitetsbiblioteket i Bergen">
          <a href={sprakradetGrantUrl} className={sourceLink}>Tilskottsordninga til Språkrådet</a>
        </NewsHighlight>
      </div>
      <DatasetSection id="recently_added" title="Sist lagt til" codes={newest} />
      <DatasetSection id="dataset_showcase" title="Utvalde datasett" codes={['bsn', 'hord', 'rygh', 'leks']} />
      <HomeNav {...counts} />
    </div>
  )
}
