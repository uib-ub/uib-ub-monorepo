'use client'

import { useEffect } from 'react'

// Next scrolls to the return fragment, but the selected link also needs keyboard focus.
export default function LookupFocus({ id }: { id?: string }) {
  useEffect(() => {
    const target = id ? 'setel-tittel' : window.location.hash.slice(1)
    if (!id && !/^treff-\d+$/.test(target)) return
    const frame = requestAnimationFrame(() => document.getElementById(target)?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [id])
  return null
}
