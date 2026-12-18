import { datasetPresentation } from '@/config/metadata-config'

export default function DatasetImageCredit({ dataset, thumbnail = false }: { dataset: string, thumbnail?: boolean }) {
  const { imageAttribution, imageUrl, imageLicense } = datasetPresentation[dataset]

  return (
    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-neutral-700">
      <span>{imageAttribution}{thumbnail && imageLicense && ' (utsnitt)'}</span>
      {imageUrl && <a className="relative" href={imageUrl.url}>{imageUrl.name}</a>}
      {imageLicense && <a className="relative" href={imageLicense.url}>{imageLicense.name}</a>}
    </span>
  )
}
