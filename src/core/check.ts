import { steps, triggers } from './keymap';
import { isLive } from './live';
import type { Keymap } from './types';

export interface Conflict {
  view: string | null;
  mode: string; // '' while typing: an `inFields` binding belongs to no mode
  typing: boolean; // the clash is among `inFields` bindings, which are live only while a field has focus
  vim: boolean;
  keys: string;
  other: string;
  kind: 'same' | 'prefix' | 'command';
}

export interface Entry {
  steps: string[];
  after: boolean;
}

/**
 * Every key live in one cell (view, mode, vim state), alternates included. While typing only the `inFields` bindings
 * are live, in any mode; otherwise they are not.
 */
export function cellEntries(
  km: Keymap<any>,
  view: string | null,
  mode: string,
  vim: boolean,
  typing = false,
): Entry[] {
  const out: Entry[] = [];
  for (const b of km.bindings) {
    if (!!b.inFields !== typing || !isLive(b, { view, vim })) continue;
    if (!typing && !b.modes.includes(mode)) continue;
    for (const t of triggers(b)) out.push({ steps: t, after: !!b.after });
  }
  if (!typing && mode === km.home && vim)
    for (const d of Object.values(km.modes))
      if (d.enter) out.push({ steps: steps(d.enter), after: false });
  return out;
}

function clashes(list: Entry[]): { short: string[]; long: string[] }[] {
  const found: { short: string[]; long: string[] }[] = [];
  list.forEach((a, i) =>
    list.slice(i + 1).forEach((b) => {
      const [short, long] = a.steps.length <= b.steps.length ? [a, b] : [b, a];
      const exempt = long.after && short.steps.length < long.steps.length;
      if (!exempt && short.steps.every((s, n) => s === long.steps[n]))
        found.push({ short: short.steps, long: long.steps });
    }),
  );
  return found;
}

export function checkKeymap(
  km: Keymap<any>,
  opts: { commands?: readonly string[] } = {},
): Conflict[] {
  const found: Conflict[] = [];
  const views: (string | null)[] = km.views.length ? [...km.views] : [null];
  const cells = [
    ...Object.keys(km.modes).map((mode) => ({ mode, typing: false })),
    { mode: '', typing: true },
  ];
  for (const view of views)
    for (const { mode, typing } of cells)
      for (const vim of [true, false]) {
        const list = cellEntries(km, view, mode, vim, typing);
        const at = { view, mode, typing, vim };
        for (const { short, long } of clashes(list))
          found.push({
            ...at,
            keys: short.join(' '),
            other: long.join(' '),
            kind: short.length === long.length ? 'same' : 'prefix',
          });
      }
  if (opts.commands)
    for (const b of km.bindings)
      if (b.command && !opts.commands.includes(b.command))
        found.push({
          view: null,
          mode: '',
          typing: false,
          vim: true,
          keys: b.command,
          other: '',
          kind: 'command',
        });
  return found;
}
