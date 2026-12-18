import SkipLink from "@/components/layout/skip-link";
import SearchForm from "@/components/form/search-form";

export default function SearchLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <SkipLink />
            <SearchForm />
            {children}
        </>
    )
}