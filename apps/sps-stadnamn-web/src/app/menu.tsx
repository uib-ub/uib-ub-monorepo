'use client'
import { helpLinks, legalLinks, mediaArchiveLabel } from "@/config/navigation";
import Clickable from "@/components/ui/clickable/clickable";
import { useCenterParam, useTreeParam, useZoomParam, useQParam, useMode } from "@/lib/param-hooks";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext, useEffect, useRef } from "react";
import { PiArchive, PiDatabase, PiHouseFill, PiList, PiMapPin, PiMapTrifold, PiX } from 'react-icons/pi';
import { GlobalContext } from "../state/providers/global-provider";
import { useSessionStore } from "../state/zustand/session-store";

const item = 'px-4 py-2.5 no-underline transition-colors hover:bg-accent-100 text-neutral-900 aria-[current=page]:bg-accent-800 aria-[current=page]:text-white aria-[current=page]:font-semibold'

const row = `${item} flex items-center gap-2`

const collectionLinks = [
    { href: '/info/datasets', label: 'Datasett', icon: PiDatabase },
    { href: '/innsamlingskart', label: 'Innsamlingskart', icon: PiMapPin },
    { href: '/iiif', label: mediaArchiveLabel, icon: PiArchive },
]

const menuGroups = [
    { name: 'Hjelp og informasjon', links: helpLinks },
    { name: 'Samlingar', links: collectionLinks },
]

// Match specific routes such as /info/datasets before /info.
const menuLinks = [...legalLinks, ...collectionLinks, ...helpLinks]

// The closed menu sits within Next.js's prefetch margin. Load its links only on navigation.
function SearchViews({ close }: { close: () => void }) {
    const q = useQParam()
    const setMenuOpen = useSessionStore((s) => s.setMenuOpen)
    useEffect(() => { setMenuOpen(false) }, [q, setMenuOpen])
    const mode = useMode()
    const tree = useTreeParam()
    const zoom = useZoomParam()
    const center = useCenterParam()

    return (
        <>
            <Clickable link prefetch={false} href="/search" onClick={close} only={{ zoom, center }}
                aria-current={!tree && mode === 'map' ? 'page' : undefined} className={row}>
                <PiMapTrifold aria-hidden="true" />Stadnamnsøk
            </Clickable>
            <ul className="text-lg">
                <li>
                    <Clickable link prefetch={false} href="/search" onClick={close} only={{ tree: 'root', zoom, center }}
                        aria-current={tree ? 'page' : undefined} className={`${row} pl-11`}>
                        Hierarkisk vising
                    </Clickable>
                </li>
                <li>
                    <Clickable link prefetch={false} href="/search" onClick={close}
                        remove={['tree', 'activePoint', 'group', 'init']} add={{ mode: 'table' }}
                        aria-current={!tree && mode === 'table' ? 'page' : undefined} className={`${row} pl-11`}>
                        Tabellvising
                    </Clickable>
                </li>
            </ul>
        </>
    )
}

export default function Menu({ shadow, autocompleteShowing }: { shadow?: boolean, autocompleteShowing?: boolean }) {
    const menuOpen = useSessionStore((s) => s.menuOpen)
    const setMenuOpen = useSessionStore((s) => s.setMenuOpen)
    const menuRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();
    const { isMobile } = useContext(GlobalContext)
    const isSearch = pathname === '/search'
    const activeHref = menuLinks.find(({ href }) => pathname === href || pathname.startsWith(href + '/'))?.href
    const current = (href: string) => activeHref === href ? 'page' : undefined
    const close = () => setMenuOpen(false)

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
                menuRef.current?.querySelector('button')?.focus();
            }
        };

        const handleClickOutside = (event: MouseEvent | TouchEvent) => {
            if (menuRef.current && menuOpen && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };

        if (menuOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('touchstart', handleClickOutside);
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [menuOpen, setMenuOpen]);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname, setMenuOpen]);

    return (
        <div ref={menuRef} className="flex h-full items-center justify-center z-[10000]"
            onBlur={event => {
                if (menuOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close()
            }}>
            <button id="menu-button" aria-controls="menu_navbar"
                aria-label="Meny"
                aria-expanded={menuOpen}
                className={`items-center justify-center flex aspect-square bg-neutral-50 z-[6000] ${menuOpen ? 'fixed top-0 left-0 w-14 h-14' : `h-full w-full ${!isMobile && (autocompleteShowing ? 'rounded-tl-md' : 'rounded-l-md')}`}${(shadow && !menuOpen) ? ' shadow-lg border-r border-neutral-200' : ''}`}
                onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <PiX className="text-3xl xl:text-2xl" aria-hidden="true" /> : <PiList className="text-3xl xl:text-2xl" aria-hidden="true" />}</button>

            <div
                id="menu_navbar"
                inert={!menuOpen}
                className={`bg-neutral-50 w-[calc(100svw-3rem)] max-w-sm xl:w-[calc(25svw-0.5rem)] xl:rounded-r-md shadow-lg overscroll-none h-[100svh] overflow-y-auto scroll-pt-14 fixed top-0 bottom-0 left-0 transition-transform duration-300 ease-in-out ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>

                <nav id="top" aria-label="Hovudmeny" className="flex min-h-full flex-col text-xl">
                    <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-end bg-neutral-50 pl-14 pr-5">
                        <Link prefetch={false} onClick={close} href="/" className="flex items-center gap-3 no-underline">
                            stadnamn.no<PiHouseFill className="text-neutral-800" aria-hidden="true" />
                        </Link>
                    </div>

                    <ul className="pb-2">
                        <li>
                            {isSearch ? (
                                <SearchViews close={close} />
                            ) : (
                                <Link prefetch={false} onClick={close} href="/search" className={row}>
                                    <PiMapTrifold aria-hidden="true" />Stadnamnsøk
                                </Link>
                            )}
                        </li>
                    </ul>

                    {menuGroups.map(({ name, links }) => (
                        <ul key={name} aria-label={name} className="border-t border-neutral-200 py-2">
                            {links.map(({ href, label, icon: Icon }) => (
                                <li key={href}>
                                    <Link prefetch={false} onClick={close} href={href} aria-current={current(href)}
                                        className={href.startsWith('https:') ? `${row} external-link` : row}>
                                        <Icon aria-hidden="true" />{label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ))}

                    <ul className="mt-auto border-t border-neutral-200 py-3 text-base">
                        {legalLinks.map(({ href, label }) => (
                            <li key={href}>
                                <Link prefetch={false} onClick={close} href={href} aria-current={current(href)}
                                    className={`${item} block [overflow-wrap:anywhere] ${href.startsWith('https:') ? 'external-link' : ''}`}>
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </div>
    )
}
