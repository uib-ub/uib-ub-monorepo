import type { Metadata } from 'next';

import Breadcrumbs from '@/components/layout/breadcrumbs';
import DatasetBrowser from './dataset-browser';

export const metadata: Metadata = {
  title: 'Datasett',
  description: 'Finn søkevisningar tilpassa dei einskilde datasetta',
}


export default function Datasets() {
  return (
    <div className="-mx-4 -mt-12 text-neutral-950 lg:-mx-16">
      <div className="carta-marina border-b border-neutral-300">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-8 sm:py-9">
          <Breadcrumbs parentUrl="/info" parentName="Informasjon" currentName="Datasett" />
          <h1 className="mt-1.5 py-0 sm:mt-3 font-serif text-[clamp(1.8rem,6vw,3.3rem)] leading-tight">Datasett</h1>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-8 sm:pt-8">
        <DatasetBrowser />
      </div>
    </div>
  )
}
