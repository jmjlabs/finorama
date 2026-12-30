import { useEffect, useState } from 'react';

export interface ViewportState {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

const MOBILE_QUERY = '(max-width: 767px)';
const TABLET_QUERY = '(min-width: 768px) and (max-width: 1023px)';

function readViewport(): ViewportState {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return { isMobile: false, isTablet: false, isDesktop: true };
  }
  const isMobile = window.matchMedia(MOBILE_QUERY).matches;
  const isTablet = window.matchMedia(TABLET_QUERY).matches;
  return { isMobile, isTablet, isDesktop: !isMobile && !isTablet };
}

export function useViewport(): ViewportState {
  const [state, setState] = useState<ViewportState>(readViewport);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mqMobile = window.matchMedia(MOBILE_QUERY);
    const mqTablet = window.matchMedia(TABLET_QUERY);
    const update = () => setState(readViewport());
    update();
    mqMobile.addEventListener('change', update);
    mqTablet.addEventListener('change', update);
    return () => {
      mqMobile.removeEventListener('change', update);
      mqTablet.removeEventListener('change', update);
    };
  }, []);

  return state;
}
