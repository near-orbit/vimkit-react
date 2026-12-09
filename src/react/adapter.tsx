import { useHotkey } from '@tanstack/react-hotkeys';
import { parseKeys } from '../core/parse';
import type { Keys } from '../core/types';
import { useEffect, useRef } from 'react';

/** Long enough to type two keys of a sequence, short enough to feel prompt. */
export const SEQUENCE_MS = 1000;

/**
 * One TanStack registration. TanStack's own `ignoreInputs` is off because VimKeys decides from its typing state
 * which bindings are live (and TanStack would also skip Enter and Space on buttons, which `yieldTo` owns). The browser
 * keeps the key unless `run` calls `preventDefault`, so a key a binding does not act on stays the browser's.
 */
export function Bind(props: {
  keys: Keys;
  enabled: boolean;
  run: (event: KeyboardEvent) => void;
}) {
  const chords = parseKeys(props.keys);
  const keys = (chords.length === 1 ? chords[0] : chords) as never;
  useHotkey(keys, props.run, {
    enabled: props.enabled,
    ignoreInputs: false,
    preventDefault: false,
    ...(chords.length > 1 ? { timeout: SEQUENCE_MS } : {}),
  } as never);
  return null;
}

/** While `on`, consume every key except Ctrl, Meta and Alt chords; Enter and Escape answer the prompt. */
export function Swallow(props: {
  on: boolean;
  blocked?: () => boolean;
  onEnter: () => void;
  onEscape: () => void;
}) {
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
  return null;
}
