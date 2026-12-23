import Image from 'next/image'
import { datasetPresentation } from '@/config/metadata-config'

export default function DatasetImage({ dataset, thumbnailSizes }: { dataset: string, thumbnailSizes?: string }) {
  const { img, alt, partnerLogo, imagePosition, imageSize } = datasetPresentation[dataset]

  if (partnerLogo) {
    return (
      <div role={thumbnailSizes ? undefined : 'img'} aria-label={thumbnailSizes ? undefined : alt}
        className={`flex flex-col items-center justify-center rounded-md bg-neutral-50 ${thumbnailSizes ? 'absolute inset-0' : 'aspect-video w-full'}`}>
        <Image src={img} alt="" width={556} height={209} className="h-auto w-3/4" />
        <div className="relative mt-[6%] aspect-[4/1] w-[52%]">
          <Image src={partnerLogo} alt="" fill sizes={thumbnailSizes ?? '(min-width: 768px) 230px, 47vw'} className="object-contain" />
        </div>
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
