import { validateBinding } from './keymap';
import type { Binding, Keymap } from './types';

/** Appends host bindings to a keymap. Which of two bindings on the same key acts is decided at key time. */
export function extendKeymap<H>(
  km: Keymap<H>,
  extra: readonly Binding<H>[],
): { keymap: Keymap<H> } {
  for (const b of extra) validateBinding(km, b);
  return { keymap: { ...km, bindings: [...km.bindings, ...extra] } };
}
