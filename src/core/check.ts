import { steps, triggers } from './keymap';
import type { Keymap, When } from './types';

export interface Conflict {
  view: string | null;
  mode: string;
  vim: boolean;
  keys: string;
  other: string;
  kind: 'same' | 'prefix' | 'digit' | 'command';
}

const liveWhen = (when: When | undefined, vim: boolean) =>
  (when ?? 'vim') === 'always' || ((when ?? 'vim') === 'vim') === vim;

interface Entry {
  steps: string[];
  counted: boolean;
}

/** Every key live in one cell (view, mode, vim state), alternates included. */
function entries(km: Keymap<any>, view: string | null, mode: string, vim: boolean): Entry[] {
  const out: Entry[] = [];
  for (const b of km.bindings) {
    if (!b.modes.includes(mode) || !liveWhen(b.when, vim)) continue;
    if (view !== null && b.views && !b.views.includes(view)) continue;
    for (const t of triggers(b)) out.push({ steps: t, counted: !!b.count });
  }
  if (mode === km.home && vim)
    for (const d of Object.values(km.modes))
      if (d.enter) out.push({ steps: steps(d.enter), counted: false });
  return out;
}

function clashes(list: Entry[]): { short: string[]; long: string[] }[] {
  const found: { short: string[]; long: string[] }[] = [];
  list.forEach((a, i) =>
    list.slice(i + 1).forEach((b) => {
      const [short, long] = a.steps.length <= b.steps.length ? [a, b] : [b, a];
      if (short.steps.every((s, n) => s === long.steps[n]))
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
  for (const view of views)
    for (const mode of Object.keys(km.modes))
      for (const vim of [true, false]) {
        const list = entries(km, view, mode, vim);
        const at = { view, mode, vim };
        for (const { short, long } of clashes(list))
          found.push({
            ...at,
            keys: short.join(' '),
            other: long.join(' '),
            kind: short.length === long.length ? 'same' : 'prefix',
          });
        if (list.some((e) => e.counted))
          for (const e of list)
            if (e.steps.length === 1 && /^[0-9]$/.test(e.steps[0]!))
              found.push({ ...at, keys: e.steps[0]!, other: 'count', kind: 'digit' });
      }
  if (opts.commands)
    for (const b of km.bindings)
      if (b.command && !opts.commands.includes(b.command))
        found.push({
          view: null,
          mode: '',
          vim: true,
          keys: b.command,
          other: '',
          kind: 'command',
        });
  return found;
}
