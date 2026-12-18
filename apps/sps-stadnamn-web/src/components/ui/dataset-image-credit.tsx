import { datasetPresentation } from '@/config/metadata-config'

export default function DatasetImageCredit({ dataset }: { dataset: string }) {
  const { imageAttribution, imageUrl, imageLicense } = datasetPresentation[dataset]

  return (
    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-neutral-700">
      <span>{imageAttribution}</span>
      {imageUrl && <a href={imageUrl.url}>{imageUrl.name}</a>}
      {imageLicense && <a href={imageLicense.url}>{imageLicense.name}</a>}
    </span>
  )
}
