import SkipLink from "@/components/layout/skip-link";
import Link from "next/link";
import ReturnLink from "./back-to-search";
import Menu from "./menu";

export default function Header({ name, route }: { name?: string, route?: string }) {

    return (
        <header className="shadow-lg top-0 left-0 bg-neutral-50 w-full flex h-14 flex-none items-center overscroll-none">
            <SkipLink />
            <Menu />
            <div className="mr-2 flex min-w-0 flex-col min-[420px]:flex-row min-[420px]:items-center">
                <Link href="/" prefetch={false} className="shrink-0 text-xl leading-tight no-underline">stadnamn.no</Link>
                {name && (
                    <>
                        <div className="mx-3 hidden h-6 w-px shrink-0 bg-black min-[420px]:block" />
                        {route
                            ? <Link href={route} prefetch={false} className="truncate text-sm no-underline min-[420px]:text-lg">{name}</Link>
                            : <span className="truncate text-sm min-[420px]:text-lg">{name}</span>}
                    </>
                )}
            </div>
            <div className="ml-auto mr-2 flex shrink-0">
                <ReturnLink />
            </div>
        </header>
    )
}