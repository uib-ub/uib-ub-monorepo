import SkipLink from "@/components/layout/skip-link";
import Link from "next/link";
import { PiChatCircleText } from "react-icons/pi";
import IconLink from "@/components/ui/icon-link";
import ReturnLink from "./back-to-search";
import Menu from "./menu";

function HeaderActions() {
    return (
        <div className="ml-auto mr-2 flex shrink-0 gap-2">
            <IconLink href="https://dialog.uib.no/UIB-61" label="Tilbakemelding" className="btn btn-outline size-10 rounded-full p-0">
                <PiChatCircleText className="text-2xl" aria-hidden="true" />
            </IconLink>
            <ReturnLink />
        </div>
    )
}

export default function Header({ name, route }: { name?: string, route?: string }) {

    return (
        <header className="shadow-lg top-0 left-0 bg-neutral-50 w-full flex h-14 flex-none items-center overscroll-none">
            <SkipLink />
            <Menu />
            <div className="mr-2 flex min-w-0 flex-col min-[420px]:flex-row min-[420px]:items-center">
                <Link href="/" className="shrink-0 text-xl leading-tight no-underline">stadnamn.no</Link>
                {name && (
                    <>
                        <div className="mx-3 hidden h-6 w-px shrink-0 bg-black min-[420px]:block" />
                        {route
                            ? <Link href={route} className="truncate text-sm no-underline min-[420px]:text-lg">{name}</Link>
                            : <span className="truncate text-sm min-[420px]:text-lg">{name}</span>}
                    </>
                )}
            </div>
            <HeaderActions />
        </header>
    )
}