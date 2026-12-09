import { useHotkey } from '@tanstack/react-hotkeys';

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
