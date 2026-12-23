import Image from 'next/image'
import { datasetPresentation } from '@/config/metadata-config'

export default function DatasetImage({ dataset, thumbnailSizes }: { dataset: string, thumbnailSizes?: string }) {
  const { img, alt, partnerLogo, imagePosition, imageSize } = datasetPresentation[dataset]

  if (partnerLogo) {
    return (
      <div role={thumbnailSizes ? undefined : 'img'} aria-label={thumbnailSizes ? undefined : alt}
        className={`isolate grid grid-cols-[27%_65%] items-center justify-between overflow-hidden rounded-md bg-neutral-50 px-[7%] ${thumbnailSizes ? 'absolute inset-0' : 'relative aspect-video w-full'}`}>
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[url('/Carta_Marina_compressed.webp')] bg-cover bg-center opacity-15 [mask-image:linear-gradient(black,transparent_35%,transparent_65%,black)]" />
        <Image src={img} alt="" width={144} height={144} className="h-auto w-full" />
        <Image src={partnerLogo} alt="" width={400} height={80} className="h-auto w-full" />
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
