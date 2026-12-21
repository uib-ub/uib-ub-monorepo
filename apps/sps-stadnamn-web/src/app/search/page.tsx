import { redirect } from "next/navigation";
import { datasetTitles } from "@/config/metadata-config";
import { isMobileRequest } from "../device-layout";
import MapInterface from "./map-interface";
import MapWrapper from "@/components/map/map-wrapper";
import TableExplorerWrapper from "@/components/table/table-explorer-wrapper";
import { MAP_DRAWER_BOTTOM_HEIGHT_REM } from "@/lib/map-utils";


export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams
  const { q } = params

  return {
    title: q || "Søk",
    robots: {
      index: false,
      follow: false
    }
  }
}


export default async function SearchPage({ searchParams }: { searchParams: Promise<{ mode?: string, dataset?: string | string[] }> }) {
  const { mode, dataset = [] } = await searchParams
  const datasets = Array.isArray(dataset) ? dataset : [dataset]
  if (datasets.some(key => !Object.hasOwn(datasetTitles, key))) redirect('/search')
  const isMobile = await isMobileRequest()

  return <main id="main" tabIndex={-1} className="bg-neutral-100 w-full h-full">

    {mode == 'table' && (
      <>
        <MapInterface />
      <div style={{ paddingBottom: isMobile ? `${MAP_DRAWER_BOTTOM_HEIGHT_REM * 2}rem` : '0rem' }} className={`absolute left-0 top-14 lg:top-2 xl:left-[25svw] pt-2 max-h-[calc(100svh-3rem)] xl:max-w-[calc(100svw-25svw-0.5rem)] overflow-auto bg-white xl:rounded-md !m-0 w-full stable-scrollbar`}>
        <TableExplorerWrapper />
      </div>
      </>
    )}

    {(!mode || mode == 'map') && (
      <>
        <MapInterface />
        <MapWrapper />
      </>
    )}
  </main>







}

