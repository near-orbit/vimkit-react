import { cellEntries } from './check';
import { isLive } from './live';
import { triggers, validateBinding } from './keymap';
import type { Binding, Keymap } from './types';

const sameKey = (a: string[], b: string[]) =>
  a.length === b.length && a.every((s, i) => s === b[i]);

/** Whether the binding repeats a key of the keymap in a cell where both are live. */
function repeatsKeymap(km: Keymap<any>, b: Binding<any>): boolean {
  const views: (string | null)[] = km.views.length ? [...km.views] : [null];
  const own = triggers(b);
  for (const view of views)
    for (const mode of b.modes)
      for (const vim of [true, false]) {
        if (!isLive(b, { view, vim })) continue;
        const base = cellEntries(km, view, mode, vim);
        if (own.some((t) => base.some((e) => sameKey(e.steps, t)))) return true;
      }
  return false;
}

/** Appends host bindings to a keymap. The keymap wins: an extra binding on a key it already uses is dropped. */
export function extendKeymap<H>(
  km: Keymap<H>,
  extra: readonly Binding<H>[],
): { keymap: Keymap<H>; dropped: Binding<H>[] } {
  const kept: Binding<H>[] = [];
  const dropped: Binding<H>[] = [];
  for (const b of extra) {
    validateBinding(km, b);
    (repeatsKeymap(km, b) ? dropped : kept).push(b);
  }
  return { keymap: { ...km, bindings: [...km.bindings, ...kept] }, dropped };
}
