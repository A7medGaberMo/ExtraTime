'use client';

import { useSyncExternalStore, useCallback } from 'react';

function subscribe(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  window.addEventListener('extratime_guestName_change', cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener('extratime_guestName_change', cb);
  };
}

function getSnapshot() {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem('extratime_guestName') || '';
  } catch {
    return '';
  }
}

function getServerSnapshot() {
  return '';
}

/**
 * Hydration-safe guest nickname state synced across all tabs and components
 * via localStorage + custom `extratime_guestName_change` event.
 */
export function useGuestNickname(defaultFallback = 'Guest') {
  const storedName = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const nickname = storedName || defaultFallback;

  const setNickname = useCallback((name: string) => {
    const cleaned = name.trimStart().slice(0, 18);
    try {
      localStorage.setItem('extratime_guestName', cleaned);
      window.dispatchEvent(new Event('extratime_guestName_change'));
      window.dispatchEvent(new Event('storage'));
    } catch {}
  }, []);

  return [nickname, setNickname] as const;
}
