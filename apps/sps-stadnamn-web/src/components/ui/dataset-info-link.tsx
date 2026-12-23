import { datasetPresentation, datasetTitles } from '@/config/metadata-config'
import Link from 'next/link'

/** The dataset title, linked to its info page. Subsets such as rygh_g share the page of the main dataset. */
export default function DatasetInfoLink({ dataset }: { dataset: string }) {
  const title = datasetTitles[dataset] || dataset
  const page = [dataset, dataset.split('_')[0]].find(code => Object.hasOwn(datasetPresentation, code))
  return page ? <Link href={`/info/datasets/${page}`} className="no-underline hover:underline">{title}</Link> : <>{title}</>
}
