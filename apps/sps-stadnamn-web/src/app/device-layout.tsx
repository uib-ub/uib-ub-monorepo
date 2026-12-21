import { headers } from 'next/headers'
import { userAgent } from 'next/server'
import { DeviceProvider } from '@/state/providers/global-provider'

export async function isMobileRequest() {
  const { device } = userAgent({ headers: await headers() })
  return device.type === 'mobile' || device.type === 'tablet'
}

export default async function DeviceLayout({ children }: { children: React.ReactNode }) {
  return <DeviceProvider isMobile={await isMobileRequest()}>{children}</DeviceProvider>
}
