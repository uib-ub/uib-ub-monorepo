import { datasetPresentation, datasetPageTitles, featureNames } from "@/config/metadata-config";
import { registrationSearchHref } from "@/lib/registration-search"
import { contentSettings, treeSettings } from "@/config/server-config";
import Link from "next/link";
import { ReactElement } from "react";
import { PiArchive, PiMagnifyingGlass, PiNotebook, PiTreeView, PiWall } from "react-icons/pi";

const icons: { [key: string]: ReactElement } = {
    base: <PiWall aria-hidden="true" />,
};

function searchHref(dataset: string) {
    if (dataset === 'snor') return registrationSearchHref()
    const params = new URLSearchParams({ dataset, sourceView: 'on' })
    if (contentSettings[dataset]?.display === 'table') params.set('mode', 'table')
    return `/search?${params}`
}

export default function DatasetToolbar({ itemDataset }: { itemDataset: string }) {
    const { archiveUuid, subindices } = datasetPresentation[itemDataset]
    const baseButton = 'btn min-h-12 gap-2 px-5 py-3 text-base font-semibold [overflow-wrap:anywhere] [&>svg]:shrink-0 [&>svg]:text-xl'
    const searchButton = `${baseButton} bg-primary-700 hover:bg-primary-800`
    const button = `${baseButton} bg-neutral-900 hover:bg-neutral-950`

    return <nav className="flex flex-col gap-3 sm:flex-row sm:flex-wrap" aria-label={datasetPageTitles[itemDataset]}>
        <Link href={searchHref(itemDataset)} className={searchButton}>
            <PiMagnifyingGlass aria-hidden="true" />Vis i søket
        </Link>
        {Object.entries(subindices ?? {}).map(([key, value]) => (
            <Link key={key} href={searchHref(key)} className={button}>
                {icons[value.icon]}{featureNames[value.icon] ?? datasetPageTitles[key]}
            </Link>
        ))}
        {archiveUuid && <Link href={`/iiif/${archiveUuid}`} className={button}>
            <PiArchive aria-hidden="true" />Utforsk arkivet
        </Link>}
        {itemDataset === 'reg' && <Link href="/info/datasets/snor" className={button}>
            {datasetPageTitles.snor}
        </Link>}
        {itemDataset === 'snor' && <Link href="/info/datasets/reg" className={button}>
            Alle lokale innsamlingar
        </Link>}
        {itemDataset === 'etym' && <Link href="/etymologi" className={button}>
            <PiNotebook aria-hidden="true" />Søk i heile Etymologiregisteret
        </Link>}
        {treeSettings[itemDataset] && <Link href={`/search?tree=${itemDataset}`} className={button}>
            <PiTreeView aria-hidden="true" />Register
        </Link>}
    </nav>
}
