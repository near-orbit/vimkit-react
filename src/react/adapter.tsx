import { useHotkeys } from '@tanstack/react-hotkeys';
import { useEffect, useRef } from 'react';
import { parseKeys } from '../core/parse';
import type { Keys } from '../core/types';

/** Long enough to type two keys of a sequence, short enough to feel prompt. */
export const SEQUENCE_MS = 1000;

export interface KeyBinding {
  keys: Keys;
  run: (event: KeyboardEvent) => void;
  late?: boolean;
}

/**
 * Registers the whole list with one TanStack call, so its length may change between renders. TanStack's own
 * `ignoreInputs` is off because VimKeys decides from its typing state which bindings are live (and TanStack would also
 * skip Enter and Space on buttons, which `yieldTo` owns). The browser keeps the key unless `run` calls
 * `preventDefault`, so a key a binding does not act on stays the browser's. Two mounted hooks may list the same key
 * (the same digit, or Escape), hence `conflictBehavior: 'allow'`.
 */
export function useKeyBindings(list: readonly KeyBinding[]): void {
  useHotkeys(
    list.map(({ keys, run, late }) => {
      const chords = parseKeys(keys);
      return {
        hotkey: chords.length === 1 ? chords[0] : chords,
        callback: run,
        options: {
          ignoreInputs: false,
          preventDefault: false,
          conflictBehavior: 'allow',
          // TanStack already runs after React's handlers, so a prevented default is all `late` needs to see.
          ignoreDefaultPrevented: !!late,
          ...(chords.length > 1 ? { timeout: SEQUENCE_MS } : {}),
        },
      };
    }) as never,
  );
}

/** While `on`, consume every key except Ctrl, Meta and Alt chords; Enter and Escape answer the prompt. */
export function useSwallow(props: {
  on: boolean;
  blocked?: () => boolean;
  onEnter: () => void;
  onEscape: () => void;
}): void {
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => {
    if (!props.on) return;
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || latest.current.blocked?.()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      if (e.key === 'Enter') latest.current.onEnter();
      else if (e.key === 'Escape') latest.current.onEscape();
    };
    document.addEventListener('keydown', handler, true);
    return () => document.removeEventListener('keydown', handler, true);
  }, [props.on]);
}
