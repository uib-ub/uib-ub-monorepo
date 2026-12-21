'use client'
import { facetConfig } from '@/config/search-config';
import { usePerspective, useSourceViewOn } from '@/lib/param-hooks';
import { syncReturnTarget } from '@/state/zustand/return-navigation';
import { usePathname, useSearchParams } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState } from 'react';

interface FacetOption {
  sort: 'doc_count' | 'asc' | 'desc';
  pinningActive: boolean;
}

export const GlobalContext = createContext({
  parentSearchUrl: { current: null as string | null },
  isMobile: false,
  facetOptions: {} as Record<string, Record<string, Partial<FacetOption>>>,
  updateFacetOption: (facetName: string, options: Partial<FacetOption>) => { },
  coordinateVocab: {} as Record<string, any>,
  sosiVocab: {} as Record<string, any>,
  preferredTabs: {} as Record<string, string>,
  setPreferredTab: (dataset: string, tab: string) => { },
  visibleColumns: {} as Record<string, string[]>,
  setVisibleColumns: (dataset: string, columns: string[]) => { },
  inputValue: { current: '' as string },
  initialUrl: { current: null as string | null },
  highlightedGroup: { current: null as string | null },
  mapFunctionRef: { current: null as any },
  scrollableContentRef: { current: null as HTMLDivElement | null },
  scrollToBrukRef: { current: null as ((activePoint: string) => void) | null },
});

// Keep the return path across route transitions without reading request headers
// or search parameters while rendering public pages.
export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const parentSearchUrl = useRef<string | null>(null)
  const defaults = useContext(GlobalContext)
  useEffect(() => {
    syncReturnTarget()
    if (pathname === '/') parentSearchUrl.current = null
  }, [pathname])

  return <GlobalContext.Provider value={{ ...defaults, parentSearchUrl }}>{children}</GlobalContext.Provider>
}

export function DeviceProvider({ children, isMobile }: { children: React.ReactNode, isMobile: boolean }) {
  const context = useContext(GlobalContext)
  return <GlobalContext.Provider value={{ ...context, isMobile }}>{children}</GlobalContext.Provider>
}

export default function GlobalProvider({ children, isMobile, sosiVocab, coordinateVocab }: { children: React.ReactNode, isMobile: boolean, sosiVocab: Record<string, any>, coordinateVocab: Record<string, any> }) {
  const { parentSearchUrl: parentSearchUrlRef } = useContext(GlobalContext)
  const sourceViewOn = useSourceViewOn()
  const [facetOptions, setFacetOptions] = useState<Record<string, Record<string, Partial<FacetOption>>>>({});
  const perspective = usePerspective()
  const [preferredTabs, setPreferredTabs] = useState<Record<string, string>>({});
  const [visibleColumns, setVisibleColumns] = useState<Record<string, string[]>>({
    [perspective]: ['adm', ...facetConfig[perspective].filter(item => item.table).map(facet => facet.key)]
  });
  const searchParams = useSearchParams()
  const inputValue = useRef<string>('');
  const initialUrl = useRef<string | null>(null);
  const highlightedGroup = useRef<string | null>(null);
  const allSearchParamsString = searchParams.toString()
  const pathname = usePathname()
  const mapFunctionRef = useRef<any>(null)
  const scrollableContentRef = useRef<HTMLDivElement | null>(null)
  const scrollToBrukRef = useRef<((activePoint: string) => void) | null>(null)



  // Load facet options from localStorage on mount
  useEffect(() => {
    const storedOptions = localStorage.getItem('facetOptions');
    if (storedOptions) {
      console.log("Loading facet options from localStorage")
      setFacetOptions(JSON.parse(storedOptions));
    }

    const storedPreferredTabs = localStorage.getItem('preferredTabs');
    if (storedPreferredTabs) {
      setPreferredTabs(JSON.parse(storedPreferredTabs));
    }
  }, []);


  // Load visible columns from localStorage for current perspective
  useEffect(() => {
    try {
      const storedVisibleColumns = localStorage.getItem(`visibleColumns_${perspective}`);
      if (!storedVisibleColumns) return;

      const parsed = JSON.parse(storedVisibleColumns);

      let columns: string[] | undefined;
      if (Array.isArray(parsed)) {
        columns = parsed;
      } else if (parsed && typeof parsed === 'object') {
        const maybe = (parsed as Record<string, string[]>)[perspective];
        if (Array.isArray(maybe)) {
          columns = maybe;
        }
      }

      if (columns && columns.length) {
        setVisibleColumns(prev => ({
          ...prev,
          [perspective]: columns,
        }));
      }
    } catch {
      // Ignore storage errors
    }
  }, [perspective]);


  useEffect(() => {
    syncReturnTarget()
    if (pathname === '/search' && !searchParams.get('group') && !sourceViewOn) {
      parentSearchUrlRef.current = allSearchParamsString ? `/search?${allSearchParamsString}` : '/search'
    }
  }, [pathname, searchParams, allSearchParamsString, sourceViewOn, parentSearchUrlRef])

  // Update localStorage when facet options change
  useEffect(() => {
    localStorage.setItem('facetOptions', JSON.stringify(facetOptions));
  }, [facetOptions]);


  useEffect(() => {
    localStorage.setItem('preferredTabs', JSON.stringify(preferredTabs));
  }, [preferredTabs]);

  useEffect(() => {
    localStorage.setItem(`visibleColumns_${perspective}`, JSON.stringify(visibleColumns));
  }, [visibleColumns]);

  const updateFacetOption = (facetName: string, options: Partial<FacetOption>) => {
    setFacetOptions(prev => ({
      ...prev,
      [perspective]: {
        ...prev[perspective] || {},
        [facetName]: {
          ...(prev[perspective]?.[facetName] || {
            sort: facetConfig[perspective].find(item => item.key == facetName)?.sort || 'doc_count',
            pinningActive: false,
          }),
          ...options
        }
      }
    }));
  };

  const setPreferredTab = (perspective: string, tab: string) => {
    setPreferredTabs(prev => ({
      ...prev,
      [perspective]: tab
    }));
  };

  const setVisibleColumnsHandler = (perspective: string, columns: string[]) => {
    setVisibleColumns(prev => ({
      ...prev,
      [perspective]: columns
    }));
  };

  return (
    <GlobalContext.Provider
      value={{
        parentSearchUrl: parentSearchUrlRef,
        mapFunctionRef,
        scrollableContentRef,
        scrollToBrukRef,
        isMobile,
        facetOptions,
        updateFacetOption,
        sosiVocab,
        coordinateVocab,
        preferredTabs,
        setPreferredTab,
        visibleColumns,
        setVisibleColumns: setVisibleColumnsHandler,
        inputValue,
        initialUrl,
        highlightedGroup,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
}

