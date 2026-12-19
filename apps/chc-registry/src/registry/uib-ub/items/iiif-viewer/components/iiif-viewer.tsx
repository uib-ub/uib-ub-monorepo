'use client';

import dynamic from 'next/dynamic';

const Viewer = dynamic(() => import('@nulib/clover'), {
  ssr: false,
  loading: () => (
    <div className='absolute inset-0 flex items-center justify-center'>
      <div className='flex items-center justify-center w-full h-full animate-pulse text-muted-foreground'>
        Loading...
      </div>
    </div>
  ),
});

/**
 * Clover 4 themes through CSS custom properties (see
 * https://clover.iiif.library.northwestern.edu/docs/styling), mapped to the UIB
 * palette. These win over `@nulib/clover/styles.css` because the `clover` layer
 * sits after Tailwind's in the `@layer` order of globals.css.
 */
const cloverTheme = {
  '--clover-color-primary': 'var(--color-bg-6)',
  '--clover-color-primary-muted': 'var(--color-bg-4)',
  '--clover-color-primary-alt': 'var(--color-bg-5)',
  '--clover-color-accent': 'var(--color-fg-4)',
  '--clover-color-accent-muted': 'var(--color-fg-2)',
  '--clover-color-accent-alt': 'var(--color-fg-3)',
  '--clover-color-secondary': 'var(--color-neutral-50)',
  '--clover-color-secondary-muted': 'var(--color-neutral-200)',
  '--clover-color-secondary-alt': 'var(--color-neutral-300)',
  '--clover-font-sans': "'Myriad Pro', 'Open Sans', sans-serif",
  '--clover-font-display': "'EB Garamond', Georgia, serif",
  /* `canvasHeight: 'auto'` in Clover 3.x */
  '--clover-body-height': 'auto',
} as const;

export const IIIFViewer = ({ iiifContent }: { iiifContent: string }) => {
  return (
    <div
      className='relative h-[70vh] w-full z-0'
      style={cloverTheme}
    >
      <Viewer iiifContent={iiifContent} fill />
    </div>
  );
};
