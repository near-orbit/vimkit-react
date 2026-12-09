import type { Binding, Keymap, Keys, ModeDef } from './types';

export class KeymapError extends Error {}

import { parseKeys } from './parse';

export const steps = (keys: Keys): string[] => parseKeys(keys).map((s) => s.toLowerCase());
export const triggers = (b: Binding<any>): string[][] => [
  steps(b.keys),
  ...(b.alt ?? []).map(steps),
];

export function defineKeymap<H>(def: {
  home?: string;
  views?: string[];
  modes: Record<string, ModeDef>;
  bindings: Binding<H>[];
}): Keymap<H> {
  const home = def.home ?? 'normal';
  if (!(home in def.modes)) throw new KeymapError(`home mode "${home}" is not defined`);
  for (const b of def.bindings) {
    for (const m of b.modes)
      if (!(m in def.modes))
        throw new KeymapError(`binding "${steps(b.keys).join(' ')}" names unknown mode "${m}"`);
  }
  return { home, views: def.views ?? [], modes: def.modes, bindings: def.bindings };
}

export interface Conflict {
  mode: string;
  keys: string;
  other: string;
  kind: 'same' | 'prefix';
}

/** Every key of a mode: its bindings, plus the enter chords of other modes in the home mode. */
function keysByMode(km: Keymap<any>): Map<string, string[][]> {
  const out = new Map<string, string[][]>();
  const add = (mode: string, s: string[]) => out.set(mode, [...(out.get(mode) ?? []), s]);
  for (const b of km.bindings) for (const m of b.modes) add(m, steps(b.keys));
  for (const def of Object.values(km.modes)) if (def.enter) add(km.home, steps(def.enter));
  return out;
}

export function checkKeymap(km: Keymap<any>): Conflict[] {
  const found: Conflict[] = [];
  for (const [mode, list] of keysByMode(km)) {
    list.forEach((a, i) => {
      list.slice(i + 1).forEach((b) => {
        const [short, long] = a.length <= b.length ? [a, b] : [b, a];
        if (!short.every((s, n) => s === long[n])) return;
        const kind = short.length === long.length ? 'same' : 'prefix';
        found.push({ mode, keys: short.join(' '), other: long.join(' '), kind });
      });
    });
  }
  return found;
}
