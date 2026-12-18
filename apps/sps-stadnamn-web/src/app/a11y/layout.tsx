import ContentLayout from '@/components/layout/content-layout'

export const metadata = { title: 'Tilgjengelegheit' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ContentLayout name="Tilgjengelegheit" route="/a11y">{children}</ContentLayout>
}