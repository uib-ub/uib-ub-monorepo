import Image from 'next/image'
import { datasetPresentation } from '@/config/metadata-config'

export default function DatasetImage({ dataset, thumbnailSizes }: { dataset: string, thumbnailSizes?: string }) {
  const { img, alt, partnerLogo, imagePosition, imageSize } = datasetPresentation[dataset]

  if (partnerLogo) {
    return (
      <div role={thumbnailSizes ? undefined : 'img'} aria-label={thumbnailSizes ? undefined : alt}
        className={`flex flex-col items-center justify-evenly ${thumbnailSizes ? 'absolute inset-0' : 'mx-auto aspect-3/2 w-full max-w-sm'}`}>
        <Image src={img} alt="" width={144} height={144} className="h-[50%] w-full object-contain" />
        <Image src={partnerLogo} alt="" width={400} height={80} className="h-[24%] w-[85%] object-contain" />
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
