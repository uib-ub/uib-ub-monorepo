import UiBLogo from '@/components/svg/UiBLogo'
import Link from 'next/link'
import Footer from '@/components/layout/footer'
import HomeDatasets from './home-datasets'
import HomeNav from './home-nav'
import { fetchStats } from './api/_utils/stats'
import Header from './header'
import HomeSearchInput from './home-search-input'

export default async function Home() {
  const { iiifStats, datasets, totalHits, groupCount } = await fetchStats()

  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="grow bg-white text-neutral-950">
        <div className="carta-marina border-b border-neutral-300">
          <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-8 sm:pt-10">
            <h1 className="font-serif text-[clamp(2rem,6vw,3.3rem)] leading-tight">Stadnamnsøk</h1>
            <div className="mt-5 max-w-2xl md:w-2/3 lg:w-3/5">
              <HomeSearchInput />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-900 sm:text-base">
              {groupCount != null && <span><strong>{groupCount.toLocaleString('nb-NO')}</strong> namnegrupper</span>}
              {totalHits != null && <span><strong>{totalHits.toLocaleString('nb-NO')}</strong> kjeldepostar</span>}
            </div>
            <HomeNav
              datasetCount={datasets && Object.keys(datasets).length}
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
