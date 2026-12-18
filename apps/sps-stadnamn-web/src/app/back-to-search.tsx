'use client'

import IconLink from '@/components/ui/icon-link'
import { useReturnHref } from '@/state/zustand/return-navigation'
import { PiArrowLeftBold } from 'react-icons/pi'

export default function ReturnLink() {
    const href = useReturnHref()
    const label = href === '/' ? 'Tilbake til framsida' : 'Tilbake til Stadnamnsøk'

    return (
        <IconLink href={href} label={label} prefetch={false}
            className="btn btn-outline size-10 rounded-full p-0">
            <PiArrowLeftBold className="text-xl" aria-hidden="true" />
        </IconLink>
    )
}
