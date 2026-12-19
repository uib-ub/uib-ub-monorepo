'use client';

import { initCloverI18n } from '@nulib/clover';

let initialized = false;

if (!initialized) {
  initCloverI18n({
    lng: 'nb', // or 'nn' / 'no'
    fallbackLng: ['nb', 'no', 'en'],
  });
  initialized = true;
}

export const CloverI18nProvider = () => null;
