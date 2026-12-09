import { getHotkeyManager, useHotkeys } from '@tanstack/react-hotkeys';
import { useEffect, useRef } from 'react';
import { parseKeys } from '../core/parse';
import type { Keys } from '../core/types';
import { isTypedKey, letterVariants, TYPED_KEYS_MAX } from './letters';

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
  const typed = useTypedKeys(list.length > 0);
  useHotkeys(
    list.flatMap(({ keys, run, late }) => {
      const chords = parseKeys(keys);
      const { hotkeys, matchesTyped } = letterVariants(chords);
      const options = {
        ignoreInputs: false,
        preventDefault: false,
        conflictBehavior: 'allow',
        // TanStack already runs after React's handlers, so a prevented default is all `late` needs to see.
        ignoreDefaultPrevented: !!late,
        ...(chords.length > 1 ? { timeout: SEQUENCE_MS } : {}),
      };
      const callback = (event: KeyboardEvent) => {
        if (matchesTyped(typed.current)) run(event);
      };
      return hotkeys.map((hotkey) => ({ hotkey, callback, options }));
    }) as never,
  );
}

/** The last keys pressed, oldest first. Captured before TanStack sees each event, so the current key is included. */
function useTypedKeys(on: boolean) {
  const typed = useRef<string[]>([]);
  useEffect(() => {
    if (!on) return;
    const record = (e: KeyboardEvent) => {
      if (e.repeat || !isTypedKey(e.key)) return;
      typed.current = [...typed.current, e.key].slice(-TYPED_KEYS_MAX);
    };
    document.addEventListener('keydown', record, true);
    return () => document.removeEventListener('keydown', record, true);
  }, [on]);
  return typed;
}

/** Drops the progress of every half-typed sequence. */
export const forgetSequence = (): void => getHotkeyManager().resetSequenceProgress();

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
