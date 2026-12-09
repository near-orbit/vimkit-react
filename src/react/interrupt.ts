import { useEffect, useRef } from 'react';
import type { Machine } from '../core/machine';
import { forgetSequence } from './adapter';
import { isTypedKey } from './letters';

/** A count and a half-typed sequence both belong to the keys typed so far; an interruption forgets them. */
export function useInterruptions(machine: Machine, blocked: (() => boolean) | undefined): void {
  const blockedRef = useRef(blocked);
  blockedRef.current = blocked;
  useEffect(() => {
    const forget = () => {
      machine.clearCount();
      forgetSequence();
    };
    const onKey = (e: KeyboardEvent) => {
      if (blockedRef.current?.() && isTypedKey(e.key)) forget();
    };
    document.addEventListener('pointerdown', forget, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', forget, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [machine]);
}
