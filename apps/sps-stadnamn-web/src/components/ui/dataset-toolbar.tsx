import { datasetPresentation, datasetTitles, featureNames } from "@/config/metadata-config";
import { contentSettings, treeSettings } from "@/config/server-config";
import Link from "next/link";
import { ReactElement } from "react";
import { PiArchive, PiCaretRight, PiMagnifyingGlass, PiNotebook, PiTreeView, PiWall } from "react-icons/pi";

const icons: { [key: string]: ReactElement } = {
    base: <PiWall aria-hidden="true" />,
};

function searchHref(dataset: string) {
    const params = new URLSearchParams({ dataset, sourceView: 'on' })
    if (contentSettings[dataset]?.display === 'table') params.set('mode', 'table')
    return `/search?${params}`
}

export default function DatasetToolbar({ itemDataset, detail = false }: { itemDataset: string, detail?: boolean }) {
    const { archiveUuid, subindices } = datasetPresentation[itemDataset]
    const listButton = 'btn btn-outline min-h-11 gap-1.5 px-3 text-base shadow-none sm:min-h-10'
    const detailButton = 'btn min-h-12 gap-2 px-5 py-3 text-base font-semibold [overflow-wrap:anywhere] [&>svg]:shrink-0 [&>svg]:text-xl'
    const searchButton = detail ? `${detailButton} bg-primary-700 hover:bg-primary-800` : listButton
    const button = detail ? `${detailButton} bg-neutral-900 hover:bg-neutral-950` : listButton

    return <nav className={detail ? "flex flex-col gap-3 sm:flex-row sm:flex-wrap" : "flex flex-wrap gap-2 lg:justify-end"} aria-label={datasetTitles[itemDataset]}>
        <Link href={searchHref(itemDataset)} className={searchButton} aria-label={detail ? undefined : `Vis i søket – ${datasetTitles[itemDataset]}`}>
            <PiMagnifyingGlass aria-hidden="true" />Vis i søket
        </Link>
        {Object.entries(subindices ?? {}).map(([key, value]) => (
            <Link key={key} href={searchHref(key)} className={button}>
                {icons[value.icon]}{featureNames[value.icon] ?? datasetTitles[key]}
            </Link>
        ))}
        {archiveUuid && <Link href={`/iiif/${archiveUuid}`} className={button} aria-label={detail ? undefined : `Utforsk arkivet – ${datasetTitles[itemDataset]}`}>
            <PiArchive aria-hidden="true" />Utforsk arkivet
        </Link>}
        {itemDataset === 'etym' && <Link href="/etymologi" className={button}>
            <PiNotebook aria-hidden="true" />{detail ? 'Søk i heile Etymologiregisteret' : datasetTitles.etym}
        </Link>}
        {treeSettings[itemDataset] && <Link href={`/search?tree=${itemDataset}`} className={button}>
            <PiTreeView aria-hidden="true" />Register
        </Link>}
        {!detail && <Link href={`/info/datasets/${itemDataset}`} aria-label={`Les meir om ${datasetTitles[itemDataset]}`}
            className="inline-flex min-h-11 items-center gap-1 px-2 font-medium text-neutral-950 no-underline hover:underline focus-visible:underline sm:min-h-10 lg:pr-0">
            Les meir<PiCaretRight className="text-primary-700" aria-hidden="true" />
        </Link>}
    </nav>
}
