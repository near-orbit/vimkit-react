import { useHotkey } from '@tanstack/react-hotkeys';
import { useEffect, useRef } from 'react';

/** Long enough to type two keys of a sequence, short enough to feel prompt. */
export const SEQUENCE_MS = 1000;

/** One TanStack registration. `inFields` lets a key such as Escape fire inside a field. */
export function Bind(props: {
  keys: string | readonly string[];
  enabled: boolean;
  inFields?: boolean;
  run: () => void;
}) {
  const keys = (Array.isArray(props.keys) ? [...props.keys] : props.keys) as never;
  useHotkey(keys, props.run, {
    enabled: props.enabled,
    ignoreInputs: props.inFields ? false : 'auto',
    ...(Array.isArray(props.keys) ? { timeout: SEQUENCE_MS } : {}),
  } as never);
  return null;
}

/** While `on`, consume every key except Ctrl, Meta and Alt chords; Enter and Escape answer the prompt. */
export function Swallow(props: { on: boolean; onEnter: () => void; onEscape: () => void }) {
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => {
    if (!props.on) return;
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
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
