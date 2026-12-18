import Spinner from '@/components/svg/Spinner';
import { GlobalContext } from '@/state/providers/global-provider';
import { useIIIFSessionStore } from '@/state/zustand/iiif-session-store';
import OpenSeadragon from 'openseadragon';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PiArrowClockwiseBold, PiCaretLeftFill, PiCaretRightFill, PiCornersOutBold, PiMagnifyingGlassMinusBold, PiMagnifyingGlassPlusBold, PiXBold } from 'react-icons/pi';
import ErrorMessage from '@/components/ui/notifications/error-message';
import { RoundIconButton } from '../ui/clickable/round-icon-button';
import IconButton from '../ui/icon-button';

const IIIF_ORIGIN = 'https://iiif.spraksamlingane.no';
const IIIF_IMAGE_PATH_PREFIX = '/iiif/image/stadnamn/';

function assertAllowedIiifUrl(url: URL) {
  if (url.origin !== IIIF_ORIGIN) throw new Error(`Disallowed IIIF origin: ${url.origin}`);
  if (!url.pathname.startsWith(IIIF_IMAGE_PATH_PREFIX)) {
    throw new Error(`Disallowed IIIF path: ${url.pathname}`);
  }
}

const norwegian = {
  loading: 'Lastar inn bilde', error: 'Kunne ikke laste bildet',
  zoomOut: 'Zoom ut', zoomIn: 'Zoom inn', reset: 'Nullstill zoom',
  full: 'Fullskjerm', exit: 'Lukk fullskjerm', prev: 'Forrige side', next: 'Neste side',
}

const labels = {
  nb: { ...norwegian, loading: 'Laster inn bilde' },
  nn: { ...norwegian, loading: 'Lastar inn bilete', error: 'Kunne ikkje laste biletet', prev: 'Førre side' },
  en: {
    loading: 'Loading image', error: 'Could not load the image',
    zoomOut: 'Zoom out', zoomIn: 'Zoom in', reset: 'Reset zoom',
    full: 'Full screen', exit: 'Exit full screen', prev: 'Previous page', next: 'Next page',
  },
}

type ViewerProps = {
  images: Record<string, any>[]
  manifestDataset: string
  manifestId: string
  lang?: keyof typeof labels
}

const DynamicImageViewer = ({ images, manifestDataset, manifestId, lang }: ViewerProps) => {
  const t = lang ? labels[lang] : norwegian
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const viewer = useRef<OpenSeadragon.Viewer | null>(null);
  const [numberOfPages, setNumberOfPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [error, setError] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pendingLoadRef = useRef(false);
  const expectedPageRef = useRef<number | null>(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const currentPosition = useIIIFSessionStore((s) => s.currentPosition)
  const snappedPosition = useIIIFSessionStore((s) => s.snappedPosition)
  const drawerOpen = useIIIFSessionStore((s) => s.drawerOpen)
  const navOpen = useIIIFSessionStore((s) => s.navOpen)
  const { isMobile } = useContext(GlobalContext)

  const beginLoading = useCallback((expectedPage?: number) => {
    pendingLoadRef.current = true;
    if (typeof expectedPage === 'number') {
      expectedPageRef.current = expectedPage;
    }
    setIsLoading(true);
    setError(null);
  }, []);

  const finishLoading = useCallback(() => {
    if (!pendingLoadRef.current) return;
    pendingLoadRef.current = false;
    setIsLoading(false);
  }, []);

  // Clean up OpenSeadragon on unmount to avoid leaking WebGL contexts.
  useEffect(() => {
    return () => {
      try {
        viewer.current?.destroy();
      } catch {
        // ignore cleanup errors
      } finally {
        viewer.current = null;
      }
    };
  }, []);

  useEffect(() => {

    // TODO: create api route that generates manifest from elasticsearch index  
    beginLoading(0);
    setCurrentPage(0)

    try {
      const dataset = manifestDataset.toUpperCase();
      const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!/^[A-Z0-9_-]+$/.test(dataset)) throw new Error(`Invalid dataset: ${manifestDataset}`);

      const tileSources = images.map((image: any) => {
        const uuid = String(image.uuid || '');
        if (!uuidRe.test(uuid)) throw new Error(`Invalid image uuid: ${uuid}`);

        const iiifId = new URL(`/iiif/image/stadnamn/${dataset}/${uuid}`, 'https://iiif.spraksamlingane.no');
        assertAllowedIiifUrl(iiifId);

        return {
          "@context": "http://iiif.io/api/image/2/context.json",
          "@id": iiifId.toString(),
          "height": image.height,
          "width": image.width,
          "profile": ["http://iiif.io/api/image/2/level2.json"],
          "protocol": "http://iiif.io/api/image"
        };
      });

      setNumberOfPages(tileSources.length);

      if (!viewer.current) {
        viewer.current = OpenSeadragon({
          id: "openseadragon-viewer",
          prefixUrl: "path/to/openseadragon/images/",
          maxZoomPixelRatio: 3.0,
          showNavigationControl: false,
          showSequenceControl: false,
          sequenceMode: true,
          // Helps WebGL/canvas use the tiles safely *if* the IIIF server sends CORS headers.
          crossOriginPolicy: 'Anonymous',
          tileSources: tileSources as any
        });

        viewer.current.addHandler('tile-load-failed', function () {
          setError("TILE_LOAD_FAILED")
          pendingLoadRef.current = false;
          setIsLoading(false);

          //setError({message: event.message, tile: event.tile, code: event.});

          // Optional: Handle the error, e.g., by displaying a custom error message to the user
          // or attempting to load a placeholder image.
        });

        viewer.current.addHandler('page', function (event: { page: number; }) {
          beginLoading(event.page);
          setCurrentPage(event.page);
        });

        // WebGLDrawer doesn't raise `tile-drawn`; use first `tile-loaded` for the requested page instead.
        viewer.current.addHandler('tile-loaded', function () {
          const expectedPage = expectedPageRef.current;
          const current = (viewer.current as any)?.currentPage?.();

          if (typeof expectedPage === 'number' && typeof current === 'number' && expectedPage !== current) {
            return;
          }

          finishLoading();
        });

      } else {
        beginLoading(0);
        viewer.current.open(tileSources.map(tileSource => ({ tileSource })));
        viewer.current.viewport.goHome();
      }
    } catch (e: any) {
      setError(e?.message || 'INVALID_IIIF_SOURCE');
      pendingLoadRef.current = false;
      setIsLoading(false);
    }

  }, [beginLoading, finishLoading, images, manifestDataset, manifestId]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isInFullScreen = !!document.fullscreenElement;
      setIsFullScreen(isInFullScreen);

      // Sync OpenSeadragon's state with browser fullscreen state
      if (!isInFullScreen && viewer.current?.isFullPage()) {
        viewer.current.setFullPage(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && viewer.current?.isFullPage()) {
        viewer.current.setFullPage(false);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(console.error);
        }
        setIsFullScreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleFullScreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setIsFullScreen(true);
    } else {
      document.exitFullscreen().catch((err) => {
        console.error(`Error attempting to exit fullscreen: ${err.message}`);
      });
      setIsFullScreen(false);
    }
  }, []);

  // Update the handleFullscreenClick function
  const handleFullscreenClick = () => {
    if (viewer.current) {
      handleFullScreen();
      viewer.current.setFullPage(!viewer.current.isFullPage());
    }
  };

  const handleGoToPage = (page: number) => {
    if (!viewer.current) return;
    beginLoading(page);
    viewer.current.goToPage(page);
  };


  return (
    <div className='w-full h-full relative'>
      {error ? (
        <div className="pt-10"><ErrorMessage error={{ error }} message={t.error} /></div>
      ) : isLoading ? (
        <div className='absolute top-0 left-0 w-full h-full text-white bg-neutral-950/40 flex items-center justify-center z-[1000]'>
          <Spinner status={t.loading} className='w-20 h-20' />
        </div>
      ) : null}
      {(!isMobile || snappedPosition != 'middle') && <div className={`absolute right-0 flex z-[1000] gap-2 p-2 text-white`}>
        {!isMobile && <>
          <RoundIconButton
            onClick={() => viewer.current?.viewport.zoomBy(0.5)}
            label={t.zoomOut}>
            <PiMagnifyingGlassMinusBold className='text-xl xl:text-base' />
          </RoundIconButton>
          <RoundIconButton
          onClick={() => viewer.current?.viewport.zoomBy(1.5)}
          label={t.zoomIn}>
          <PiMagnifyingGlassPlusBold className='text-xl xl:text-base' />
        </RoundIconButton>
          </>}
        {(!isMobile || !navOpen) && (
          <RoundIconButton
            onClick={() => viewer.current?.viewport.goHome()}
            label={t.reset}>
            <PiArrowClockwiseBold className='text-xl xl:text-base' />
          </RoundIconButton>
        )}
        {(!isMobile || !navOpen) && (
          <RoundIconButton
            onClick={handleFullscreenClick}
            label={t.full}>
            <PiCornersOutBold className='text-xl xl:text-base' />
          </RoundIconButton>
        )}
      </div>}

      {numberOfPages > 1 && <div
        className="absolute right-4 xl:right-1/2 xl:translate-x-1/2 flex z-[1000] font-semibold bg-neutral-950/70 items-center text-white rounded-full backdrop-blur-sm"
        style={{ bottom: (isMobile ? `${drawerOpen ? currentPosition : 4.5}rem` : '1rem') }}
      >

        <IconButton
          className="p-3"
          onClick={() => handleGoToPage(currentPage - 1)}
          label={t.prev}>
          <PiCaretLeftFill aria-hidden="true" />
        </IconButton>
        <span className='text-base'>{`${currentPage + 1}/${numberOfPages}`}</span>
        <IconButton
          className="p-3"
          onClick={() => handleGoToPage(currentPage + 1)}
          label={t.next}>
          <PiCaretRightFill aria-hidden="true" />
        </IconButton>

      </div>}

      <div id="openseadragon-viewer" ref={viewerRef} style={{ width: '100%', height: '100%' }}>
        {isFullScreen && isMobile && (
          <div className='fixed top-4 right-4 z-[9999] text-xl text-white flex gap-2'>
            <RoundIconButton
              onClick={handleFullscreenClick}

              label={t.exit}>
              <PiXBold aria-hidden="true" />
            </RoundIconButton>
          </div>
        )}
      </div>

    </div>
  );
};

export default DynamicImageViewer;

