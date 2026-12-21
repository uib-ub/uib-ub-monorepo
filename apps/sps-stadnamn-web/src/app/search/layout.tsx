import SkipLink from "@/components/layout/skip-link";
import SearchForm from "@/components/form/search-form";
import GlobalProvider from "@/state/providers/global-provider";
import { fetchVocab } from "../api/_utils/actions";
import { isMobileRequest } from "../device-layout";

export default async function SearchLayout({ children }: { children: React.ReactNode }) {
    const [isMobile, vocab] = await Promise.all([isMobileRequest(), fetchVocab()])
    return (
        <GlobalProvider isMobile={isMobile} coordinateVocab={vocab.coordinateVocab ?? {}} sosiVocab={vocab.sosiVocab ?? {}}>
            <SkipLink />
            <SearchForm />
            {children}
        </GlobalProvider>
    )
}