import { create } from 'zustand'

const key = 'stadnamn:return-search'
const useTarget = create<{ href: string | null }>(() => ({ href: null }))

export function useReturnHref() {
  return useTarget(state => state.href ?? '/')
}

// Only the welcome page and Stadnamnsøk set the destination. The archive and
// registers can have any number of intermediate pages and their own searches.
export function syncReturnTarget() {
  const { pathname, search } = window.location
  const previous = useTarget.getState().href
  if (pathname !== '/' && pathname !== '/search') {
    if (previous !== null) return
    let saved: string | null = null
    try {
      saved = sessionStorage.getItem(key)
    } catch {
      // Storage may be disabled.
    }
    const href = saved === '/search' || saved?.startsWith('/search?') ? saved : '/'
    useTarget.setState({ href })
    return
  }

  const href = pathname === '/' ? '/' : pathname + search
  if (href === previous) return
  useTarget.setState({ href })
  try {
    if (href === '/') sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, href)
  } catch {
    // Keep the in-memory destination even when the browser blocks storage.
  }
}
