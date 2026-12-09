import type { Binding, Keymap, Keys, ModeDef } from './types';

export class KeymapError extends Error {}

import { parseKeys } from './parse';

export const steps = (keys: Keys): string[] => parseKeys(keys).map((s) => s.toLowerCase());
export const triggers = (b: Binding<any>): string[][] => [
  steps(b.keys),
  ...(b.alt ?? []).map(steps),
];

const WHEN = ['vim', 'always', 'plain'];

function stepsOrThrow(keys: Keys, name: string): string[] {
  try {
    return steps(keys);
  } catch (e) {
    throw new KeymapError(`binding "${name}" has a bad key: ${(e as Error).message}`);
  }
}

const bindingName = (b: Binding<any>): string => stepsOrThrow(b.keys, String(b.keys)).join(' ');

/** Throws KeymapError unless the binding names only known modes and views and has valid keys. */
export function validateBinding(
  def: { views: readonly string[]; modes: Readonly<Record<string, ModeDef>> },
  b: Binding<any>,
): void {
  const name = bindingName(b);
  for (const m of b.modes)
    if (!(m in def.modes)) throw new KeymapError(`binding "${name}" names unknown mode "${m}"`);
  for (const v of b.views ?? [])
    if (!def.views.includes(v))
      throw new KeymapError(`binding "${name}" names unknown view "${v}"`);
  if (b.when && !WHEN.includes(b.when))
    throw new KeymapError(`binding "${name}" has unknown when "${b.when}"`);
  if (b.run && b.command) throw new KeymapError(`binding "${name}" has both run and command`);
  if (b.after && steps(b.keys).length < 2)
    throw new KeymapError(`binding "${name}" has after but is not a sequence`);
  for (const a of b.alt ?? []) stepsOrThrow(a, name);
}

export function defineKeymap<H>(def: {
  home?: string;
  views?: string[];
  modes: Record<string, ModeDef>;
  bindings: Binding<H>[];
}): Keymap<H> {
  const home = def.home ?? 'normal';
  if (!(home in def.modes)) throw new KeymapError(`home mode "${home}" is not defined`);
  const views = def.views ?? [];
  for (const b of def.bindings) validateBinding({ views, modes: def.modes }, b);
  return { home, views, modes: def.modes, bindings: def.bindings };
}
