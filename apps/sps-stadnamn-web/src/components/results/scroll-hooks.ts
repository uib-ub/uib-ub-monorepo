import { GlobalContext } from "@/state/providers/global-provider";
import { syncReturnTarget } from "@/state/zustand/return-navigation";
import { useSessionStore } from "@/state/zustand/session-store";
import { useSearchParams } from "next/navigation";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

function parseStrictNonNegativeInt(value: string | null): number | null {
  if (!value) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const i = Math.trunc(n);
  if (i < 0) return null;
  if (String(i) !== String(value).trim()) return null;
  return i;
}

export function useScrollIndexParam(paramName: string = "scroll") {
  const searchParams = useSearchParams();
  const raw = searchParams.get(paramName);

  return useMemo(() => parseStrictNonNegativeInt(raw), [raw]);
}

export function replaceScrollParamInHistory(opts: {
  scrollIndex: number | null | undefined;
  basePathname?: string;
  searchParams?: URLSearchParams;
}) {
  if (typeof window === "undefined") return;
  const basePathname = opts.basePathname ?? window.location.pathname;
  const params = new URLSearchParams(
    opts.searchParams ?? (window.location.search || "")
  );

  if (opts.scrollIndex == null) {
    params.delete("scroll");
  } else {
    params.set("scroll", String(opts.scrollIndex));
  }

  const next = params.toString();
  const nextUrl = `${basePathname}${next ? `?${next}` : ""}`;
  window.history.replaceState(window.history.state, "", nextUrl);
  syncReturnTarget();
}

type ResultsScrollRestoreArgs = {
  scrollIndex: number | null;
  sourceViewOn: boolean;
  initOn: boolean;
  scrollableContentRef?: React.RefObject<HTMLDivElement | null> | null;
};

/**
 * Scroll-restore for results list:
 * - Uses index-based `scroll` param
 * - Does NOT use querySelector (caller attaches refs)
 * - Only auto-scrolls on initial page load OR when returning from sourceView->list
 * - Gated by card load completion only on hard reload
 */
export function useResultsScrollRestore({
  scrollIndex,
  sourceViewOn,
  initOn,
  scrollableContentRef,
}: ResultsScrollRestoreArgs) {
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const loadingByIndexRef = useRef<Array<boolean | undefined>>([]);
  const onLoadingChangeByIndexRef = useRef<
    Array<((loading: boolean) => void) | undefined>
  >([]);

  const [loadingTick, setLoadingTick] = useState(0);
  const didAutoScrollRef = useRef<number | null>(null);
  const initialScrollIndexRef = useRef<number | null>(null);
  const prevSourceViewOnRef = useRef<boolean>(false);
  const prevInitOnRef = useRef<boolean>(false);
  const didHistoryNavRef = useRef<boolean>(false);
  const { isMobile } = useContext(GlobalContext);
  const snappedPosition = useSessionStore((s) => s.snappedPosition);
  const shouldDelayRestore = isMobile && snappedPosition === "bottom";

  // Mark browser back/forward within the same route (e.g. toggling init on/off via history).
  useEffect(() => {
    const onPopState = () => {
      didHistoryNavRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const isHardReload = useMemo(() => {
    try {
      const nav = performance.getEntriesByType?.("navigation")?.[0] as any;
      return nav?.type === "reload";
    } catch {
      return false;
    }
  }, []);

  // Capture the initial scroll index seen on first mount.
  useEffect(() => {
    if (initialScrollIndexRef.current != null) return;
    if (scrollIndex == null) return;
    initialScrollIndexRef.current = scrollIndex;
  }, [scrollIndex]);

  // Re-arm when returning from Underpostar (same /search route).
  useEffect(() => {
    const prev = prevSourceViewOnRef.current;
    prevSourceViewOnRef.current = Boolean(sourceViewOn);
    if (!prev || sourceViewOn) return;
    if (scrollIndex == null) return;
    initialScrollIndexRef.current = scrollIndex;
    didAutoScrollRef.current = null;
    didHistoryNavRef.current = false;
    setLoadingTick((t) => t + 1);
  }, [sourceViewOn, scrollIndex]);

  // Re-arm when init is removed due to history navigation (Vel som startpunkt -> back).
  // We intentionally do not re-arm on the click that ADDS init.
  useEffect(() => {
    const prev = prevInitOnRef.current;
    prevInitOnRef.current = Boolean(initOn);
    if (!prev || initOn) return;
    if (!didHistoryNavRef.current) return;
    if (scrollIndex == null) return;
    initialScrollIndexRef.current = scrollIndex;
    didAutoScrollRef.current = null;
    didHistoryNavRef.current = false;
    setLoadingTick((t) => t + 1);
  }, [initOn, scrollIndex]);

  // Re-arm when page is restored from bfcache.
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      initialScrollIndexRef.current = scrollIndex;
      didAutoScrollRef.current = null;
      setLoadingTick((t) => t + 1);
    };
    window.addEventListener("pageshow", onPageShow as any);
    return () => window.removeEventListener("pageshow", onPageShow as any);
  }, [scrollIndex]);

  useEffect(() => {
    if (shouldDelayRestore) return;
    const targetIndex = initialScrollIndexRef.current;
    if (targetIndex == null) return;
    if (didAutoScrollRef.current === targetIndex) return;

    const targetEl = rowRefs.current[targetIndex] ?? null;
    if (!targetEl) return;

    if (isHardReload) {
      for (let i = 0; i <= targetIndex; i++) {
        const loading = loadingByIndexRef.current[i];
        if (loading === undefined) return;
        if (loading === true) return;
      }
    }

    const container = scrollableContentRef?.current ?? null;
    const targetRect = targetEl.getBoundingClientRect();
    const containerRect = container ? container.getBoundingClientRect() : null;

    const isFullyVisible = containerRect
      ? targetRect.top >= containerRect.top && targetRect.bottom <= containerRect.bottom
      : targetRect.top >= 0 && targetRect.bottom <= window.innerHeight;

    if (!isFullyVisible) {
      try {
        targetEl.scrollIntoView({ block: "center", inline: "nearest" });
      } catch {
        targetEl.scrollIntoView();
      }
    }

    didAutoScrollRef.current = targetIndex;
  }, [isHardReload, loadingTick, scrollableContentRef, shouldDelayRestore]);

  const setRowRef = useCallback((index: number) => {
    return (el: HTMLDivElement | null) => {
      rowRefs.current[index] = el;
    };
  }, []);

  const onLoadingChangeForIndex = useCallback((index: number) => {
    return (onLoadingChangeByIndexRef.current[index] ??=
      (loading: boolean) => {
        const next = Boolean(loading);
        const prev = loadingByIndexRef.current[index];
        if (prev === next) return;
        loadingByIndexRef.current[index] = next;
        setLoadingTick((t) => t + 1);
      });
  }, []);

  return { setRowRef, onLoadingChangeForIndex };
}

