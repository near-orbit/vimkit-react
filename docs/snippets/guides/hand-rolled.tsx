import { useEffect } from 'react';

// Before: a keydown listener, a mode in state and a separate help table that can drift.
export function useKeys(onNext: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'j') onNext();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onNext]);
}
