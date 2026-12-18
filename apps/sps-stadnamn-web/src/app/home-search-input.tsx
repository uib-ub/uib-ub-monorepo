'use client'
import { useRef } from 'react'
import Form from 'next/form'
import Link from 'next/link'
import { PiMagnifyingGlass, PiMapPin } from 'react-icons/pi'
import VirtualKeyboard from '@/components/form/virtual-keyboard'

export default function HomeSearchInput() {
    const inputRef = useRef<HTMLInputElement>(null)
    const label = 'Søk i alle stadnamn'
    const actionClass = 'flex shrink-0 items-center justify-center gap-2 font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800'

    return (
        <Form suppressHydrationWarning={true} id="search-form" action="/search" role="search"
            className="mt-6 grid max-w-[52.625rem] gap-2.5 md:mt-8 md:grid-cols-[minmax(0,1fr)_auto] md:gap-3.5">
            <label htmlFor="search_input" className="sr-only">{label}</label>
            <div className="relative flex min-h-15 min-w-0 items-center gap-1 rounded-xl border border-neutral-500 bg-white p-1.5 focus-within:border-transparent focus-within:ring-2 focus-within:ring-primary-600 md:min-h-17 md:gap-2.5">
                <input
                    suppressHydrationWarning={true}
                    ref={inputRef}
                    id="search_input"
                    className="min-w-0 flex-1 self-stretch bg-transparent pl-2 text-base placeholder:text-neutral-700 focus:outline-none md:pl-4 md:text-[1.1875rem]"
                    placeholder={label}
                    name="q"
                    type="text"
                />
                <VirtualKeyboard inputRef={inputRef} />
                <button className={`${actionClass} cursor-pointer self-stretch rounded-md bg-primary-700 px-3 hover:bg-primary-800 md:px-6 md:text-lg`} type="submit">
                    <PiMagnifyingGlass className="hidden text-xl min-[360px]:block md:text-2xl" aria-hidden="true" />
                    Søk
                </button>
            </div>
            <Link className={`${actionClass} min-h-12 rounded-xl bg-neutral-900 px-4 no-underline hover:bg-neutral-950 lg:px-5.5 lg:text-lg`} href="/search">
                <PiMapPin className="text-2xl" aria-hidden="true" />
                Opne kartet
            </Link>
        </Form>
    )
}
