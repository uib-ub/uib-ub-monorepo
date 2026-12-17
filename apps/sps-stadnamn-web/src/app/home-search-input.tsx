'use client'
import { useRef } from 'react'
import Form from 'next/form'
import { PiMagnifyingGlass } from 'react-icons/pi'
import VirtualKeyboard from '@/components/form/virtual-keyboard'

export default function HomeSearchInput() {
    const inputRef = useRef<HTMLInputElement>(null)

    return (
        <Form suppressHydrationWarning={true} id="search-form" className="flex items-center justify-center gap-2 w-full" action="search">
            <label htmlFor="search_input" className="sr-only">Søk i alle stadnamn</label>
            <div className="relative flex min-w-0 flex-1 items-center bg-white rounded-md border border-neutral-500 h-12 sm:h-14 focus-within:ring-2 focus-within:ring-primary-600 focus-within:border-transparent transition-all pr-1">
                <input
                    suppressHydrationWarning={true}
                    ref={inputRef}
                    id="search_input"
                    className="min-w-0 flex-1 bg-transparent text-lg px-4 focus:outline-none h-full"
                    name="q"
                    type="text"
                />
                <VirtualKeyboard inputRef={inputRef} />
            </div>
            <button
                className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-primary-700 px-3 text-lg font-semibold text-white transition-colors hover:bg-primary-800 sm:h-14 sm:px-6"
                type="submit"
                aria-label="Søk"
            >
                <PiMagnifyingGlass className="text-2xl" aria-hidden="true" />
                <span className="hidden sm:inline">Søk</span>
            </button>
        </Form>
    )
}
