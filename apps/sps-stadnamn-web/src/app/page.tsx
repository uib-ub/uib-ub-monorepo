import UiBLogo from '@/components/svg/UiBLogo'
import Link from 'next/link'
import Footer from '@/components/layout/footer'
import SkipLink from '@/components/layout/skip-link'
import HomeDatasets from './home-datasets'
import HomeNav, { HomeHelpNav } from './home-nav'
import { listedDatasets } from '@/config/metadata-config'
import { mapCount } from './innsamlingskart/catalogue'
import { fetchStats } from './api/_utils/stats'
import HomeSearchInput from './home-search-input'
import styles from './home.module.css'

export default async function Home() {
  const [{ iiifStats, totalHits, groupCount }, maps] = await Promise.all([fetchStats(), mapCount()])

  return (
    <>
      <SkipLink href="#home-content" label="Hopp over søk og navigasjon" />
      <main id="main" tabIndex={-1} className="grow bg-white text-neutral-950">
        <div className={`carta-marina border-b border-neutral-300 ${styles.hero}`}>
          <div className="mx-auto w-[89%] max-w-[74rem] pb-6 pt-10 md:w-[88%] md:pb-10 md:pt-15">
            <h1 className="font-serif text-[clamp(2.3125rem,12.4vw,3.75rem)] leading-[1.09] tracking-[-0.052em] md:text-[clamp(3.5rem,6vw,5.3125rem)]">stadnamn.no</h1>
            <HomeSearchInput />
            <div className="mt-3 flex max-w-[52.625rem] flex-wrap items-center justify-between gap-x-5 gap-y-1">
              {(groupCount != null || totalHits != null) && (
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-800 md:gap-x-4 md:text-base">
                  {groupCount != null && <span><strong className="font-semibold">{groupCount.toLocaleString('nb-NO')}</strong> namnegrupper</span>}
                  {groupCount != null && totalHits != null && <span aria-hidden="true" className="hidden size-[3px] rounded-full bg-neutral-500 min-[400px]:block" />}
                  {totalHits != null && <span><strong className="font-semibold">{totalHits.toLocaleString('nb-NO')}</strong> kjeldepostar</span>}
                </p>
              )}
              <HomeHelpNav />
            </div>
            <HomeNav
              datasetCount={listedDatasets.length}
              mapCount={maps}
              archiveCount={iiifStats && iiifStats.images + iiifStats.audio}
            />
          </div>
        </div>

        <HomeDatasets />

        <div className="flex w-full flex-col items-center justify-center gap-12 bg-neutral-900 py-16 text-white lg:flex-row">
          <div className="flex flex-col items-center gap-6 md:flex-row">
            <UiBLogo />
            <div className="flex flex-col gap-1 text-center md:text-left">
              <h2 className="font-serif uppercase tracking-widest">Universitetet i Bergen</h2>
              <em className="font-serif">Universitetsbiblioteket</em>
            </div>
          </div>
          <div className="flex flex-col gap-6 text-center md:flex-row">
            <div className="flex flex-col">
              <span className="font-semibold">Språksamlingane</span>
              <Link href="https://spraksamlingane.no" className="text-sm">spraksamlingane.no</Link>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold">Digital utvikling</span>
              <Link href="https://uib.no/digitalutvikling" className="text-sm">uib.no/digitalutvikling</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
