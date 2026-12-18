import { datasetPresentation, datasetTitles, featureNames } from "@/config/metadata-config";
import { contentSettings, treeSettings } from "@/config/server-config";
import Link from "next/link";
import { ReactElement } from "react";
import { PiArchive, PiMagnifyingGlass, PiNotebook, PiTreeView, PiWall } from "react-icons/pi";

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
    const listButton = 'btn btn-outline min-h-11 flex-1 whitespace-nowrap min-[480px]:flex-none gap-2 border-neutral-400 px-3 text-base shadow-none sm:min-h-10 [&>svg]:shrink-0 [&>svg]:text-lg [&>svg]:text-primary-700'
    const detailButton = 'btn min-h-12 gap-2 px-5 py-3 text-base font-semibold [overflow-wrap:anywhere] [&>svg]:shrink-0 [&>svg]:text-xl'
    const searchButton = detail ? `${detailButton} bg-primary-700 hover:bg-primary-800` : listButton
    const button = detail ? `${detailButton} bg-neutral-900 hover:bg-neutral-950` : listButton

    // The list repeats these labels on every row, so name the dataset for screen readers.
    const label = (text: string) => detail ? undefined : `${text} – ${datasetTitles[itemDataset]}`

    return <nav className={detail ? "flex flex-col gap-3 sm:flex-row sm:flex-wrap" : "flex flex-wrap gap-2"} aria-label={datasetTitles[itemDataset]}>
        <Link href={searchHref(itemDataset)} className={searchButton} aria-label={label('Vis i søket')}>
            <PiMagnifyingGlass aria-hidden="true" />Vis i søket
        </Link>
        {Object.entries(subindices ?? {}).map(([key, value]) => (
            <Link key={key} href={searchHref(key)} className={button} aria-label={label(featureNames[value.icon] ?? datasetTitles[key])}>
                {icons[value.icon]}{featureNames[value.icon] ?? datasetTitles[key]}
            </Link>
        ))}
        {archiveUuid && <Link href={`/iiif/${archiveUuid}`} className={button} aria-label={label('Utforsk arkivet')}>
            <PiArchive aria-hidden="true" />Utforsk arkivet
        </Link>}
        {itemDataset === 'etym' && <Link href="/etymologi" className={button}>
            <PiNotebook aria-hidden="true" />Søk i heile Etymologiregisteret
        </Link>}
        {treeSettings[itemDataset] && <Link href={`/search?tree=${itemDataset}`} className={button} aria-label={label('Register')}>
            <PiTreeView aria-hidden="true" />Register
        </Link>}
    </nav>
}
