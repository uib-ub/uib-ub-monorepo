import Breadcrumbs from '@/components/layout/breadcrumbs'

export const metadata = { title: 'Opphavsrett' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Breadcrumbs parentName="Informasjon" parentUrl="/info" currentName={metadata.title} />
      {children}
    </>
  )
}
