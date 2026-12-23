import Image from 'next/image'
import { datasetPresentation } from '@/config/metadata-config'

export default function DatasetImage({ dataset, thumbnailSizes }: { dataset: string, thumbnailSizes?: string }) {
  const { img, alt, partnerLogo, imagePosition, imageSize } = datasetPresentation[dataset]

  if (partnerLogo) {
    return (
      <div role={thumbnailSizes ? undefined : 'img'} aria-label={thumbnailSizes ? undefined : alt}
        className={`flex flex-col items-center justify-center rounded-md bg-neutral-50 ${thumbnailSizes ? 'absolute inset-0' : 'aspect-video w-full'}`}>
        <Image src={img} alt="" width={556} height={209} className="h-auto w-3/4" />
        <Image src={partnerLogo} alt="" width={400} height={80} className="mt-[6%] h-auto w-[52%]" />
      </div>
    )
  }

  if (thumbnailSizes) {
    return <Image src={img} alt="" fill sizes={thumbnailSizes} style={{ objectPosition: imagePosition }}
      className={img.endsWith('.svg') ? 'object-contain p-2' : 'object-cover'} />
  }

  return imageSize
    ? <Image src={img} alt={alt} {...imageSize} sizes="(min-width: 768px) 33vw, 100vw" className="w-full h-auto rounded-md" />
    : <img src={img} alt={alt} className="w-full h-auto rounded-md" />
}
