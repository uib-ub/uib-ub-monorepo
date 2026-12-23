import { ImageConfigContext } from 'next/dist/shared/lib/image-config-context.shared-runtime'
import { imageConfigDefault } from 'next/dist/shared/lib/image-config'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import nextConfig from '../../next.config.mjs'

// Standalone React tests run without the Next.js bundler injecting the image config.
export function renderWithImages(children: ReactNode) {
  const config = { ...imageConfigDefault, ...nextConfig.images }
  return renderToStaticMarkup(<ImageConfigContext.Provider value={config}>{children}</ImageConfigContext.Provider>)
}
