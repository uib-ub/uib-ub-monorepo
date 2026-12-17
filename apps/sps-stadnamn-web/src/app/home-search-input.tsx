'use client'
import { useRef } from 'react'
import Form from 'next/form'
import Link from 'next/link'
import { PiMagnifyingGlass, PiMapTrifold } from 'react-icons/pi'
import VirtualKeyboard from '@/components/form/virtual-keyboard'

export default function HomeSearchInput() {
    const inputRef = useRef<HTMLInputElement>(null)
    const actionClass = 'flex min-h-12 items-center justify-center gap-2 rounded-md px-2 font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 sm:min-h-14 sm:px-4 sm:text-lg lg:px-6'

    return (
        <Form suppressHydrationWarning={true} id="search-form" className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]" action="search">
            <label htmlFor="search_input" className="sr-only">Søk i alle stadnamn</label>
            <div className="relative col-span-2 flex min-w-0 items-center bg-white sm:col-span-1 rounded-md border border-neutral-500 h-12 sm:h-14 focus-within:ring-2 focus-within:ring-primary-600 focus-within:border-transparent transition-all pr-1">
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
            <button className={`${actionClass} bg-primary-700 hover:bg-primary-800`} type="submit">
                <PiMagnifyingGlass className="text-xl sm:text-2xl" aria-hidden="true" />
                Søk
            </button>
            <Link className={`${actionClass} bg-neutral-900 no-underline hover:bg-neutral-950`} href="/search">
                <PiMapTrifold className="text-xl sm:text-2xl" aria-hidden="true" />
                Opne kartet
            </Link>
        </Form>
    )
}
