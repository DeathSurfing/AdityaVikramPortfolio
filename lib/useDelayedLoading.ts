'use client';

import { useEffect, useRef, useState } from 'react';

type DelayedLoadingOptions = {
  delayMs?: number;
  minVisibleMs?: number;
  longWaitMs?: number;
};

/**
 * Delays showing a loading indicator so fast responses never blink, keeps an
 * already-revealed indicator visible long enough to avoid jarring flashes, and
 * surfaces a long-wait flag when a request takes noticeably longer than usual.
 */
export function useDelayedLoading(
  isLoading: boolean,
  { delayMs = 400, minVisibleMs = 200, longWaitMs = 3000 }: DelayedLoadingOptions = {},
) {
  const [showIndicator, setShowIndicator] = useState(false);
  const [isLongWait, setIsLongWait] = useState(false);
  const shownAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (isLoading) {
      const showTimer = window.setTimeout(() => {
        shownAtRef.current = Date.now();
        setShowIndicator(true);
      }, delayMs);

      const longTimer = window.setTimeout(() => {
        setIsLongWait(true);
      }, longWaitMs);

      return () => {
        window.clearTimeout(showTimer);
        window.clearTimeout(longTimer);
      };
    }

    const clearLong = window.setTimeout(() => setIsLongWait(false), 0);

    if (shownAtRef.current === null) {
      const hideImmediate = window.setTimeout(() => setShowIndicator(false), 0);
      return () => {
        window.clearTimeout(clearLong);
        window.clearTimeout(hideImmediate);
      };
    }

    const elapsed = Date.now() - shownAtRef.current;
    const remaining = Math.max(0, minVisibleMs - elapsed);
    const hideTimer = window.setTimeout(() => {
      shownAtRef.current = null;
      setShowIndicator(false);
    }, remaining);

    return () => {
      window.clearTimeout(clearLong);
      window.clearTimeout(hideTimer);
    };
  }, [isLoading, delayMs, minVisibleMs, longWaitMs]);

  return { showIndicator, isLongWait };
}
