'use client';

import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';

const Canvas = dynamic(() => import('@nulib/clover/canvas').then((mod) => mod.Canvas), {
  ssr: false,
  loading: () => <div className="w-full aspect-video bg-gray-100 animate-pulse" />,
});

/**
 * In Clover 3.x these were `openSeadragonConfig` toggles. Clover 4 has one
 * control bar on the Canvas: `navigator` for the overview, and `controls`
 * for the view controls (zoom, full page and the home/reset control are
 * on by default; rotation is left off, as before).
 */
const canvasControls = { rotation: false } as const;

export const IIIFImage = ({ src, className }: { src: string, className?: string }) => {
  return (
    <div className={cn('iiif-image-wrapper block w-full h-96', className)}>
      <Canvas
        src={src}
        navigator
        controls={canvasControls}
      />
    </div>
  );
};
