'use client'

import { useEffect } from 'react'

export default function MapFocus({ id }: { id?: string }) {
  useEffect(() => {
    const target = id ? 'kartnamn' : window.location.hash.slice(1)
    if (!id && !/^treff-\d+$/.test(target)) return
    const frame = requestAnimationFrame(() => document.getElementById(target)?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [id])
  return null
}
