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
    const button = `btn btn-outline gap-1.5${detail ? '' : ' btn-compact'}`

    return <nav className={detail ? "flex flex-wrap gap-3" : "flex flex-wrap gap-2"} aria-label={datasetTitles[itemDataset]}>
        <Link href={searchHref(itemDataset)} className={button}>
            <PiMagnifyingGlass aria-hidden="true" />{detail ? 'Stadnamnsøk' : 'Søk'}
        </Link>
        {Object.entries(subindices ?? {}).map(([key, value]) => (
            <Link key={key} href={searchHref(key)} className={button}>
                {icons[value.icon]}{detail ? featureNames[value.icon] ?? datasetTitles[key] : datasetTitles[key]}
            </Link>
        ))}
        {archiveUuid && <Link href={`/iiif/${archiveUuid}`} className={button}>
            <PiArchive aria-hidden="true" />Arkiv
        </Link>}
        {itemDataset === 'etym' && <Link href="/etymologi" className={button}>
            <PiNotebook aria-hidden="true" />{detail ? 'Søk i heile Etymologiregisteret' : datasetTitles.etym}
        </Link>}
        {treeSettings[itemDataset] && <Link href={`/search?tree=${itemDataset}`} className={button}>
            <PiTreeView aria-hidden="true" />Register
        </Link>}
        {!detail && <Link href={`/info/datasets/${itemDataset}`} className={button}>
            Les meir<span className="sr-only"> om {datasetTitles[itemDataset]}</span><PiCaretRight className="text-primary-700" aria-hidden="true" />
        </Link>}
    </nav>
}
