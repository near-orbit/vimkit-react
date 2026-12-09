import { steps } from './keymap';
import type { Binding, Keymap, Keys } from './types';

const UNSECTIONED = 'Other';

export interface Row {
  keys: string;
  help: string;
}
export interface Section {
  title: string;
  rows: Row[];
}

export const keyLabel = (keys: Keys): string =>
  steps(keys)
    .map((s) => (s === 'escape' ? 'Esc' : s))
    .join(' ');

export interface RowOptions {
  view?: string; // undefined lists every view
  vim?: boolean; // default true
}

export const bindingLabel = (b: Binding<any>): string =>
  [b.keys, ...(b.alt ?? [])].map(keyLabel).join(' / ');

export const modeLabel = (km: Keymap<any>, mode: string, typing = false): string =>
  typing ? 'INSERT' : (km.modes[mode]?.label ?? mode).toUpperCase();

function isLive(b: Binding<any>, { view, vim = true }: RowOptions): boolean {
  if (view && b.views && !b.views.includes(view)) return false;
  const when = b.when ?? 'vim';
  return when === 'always' || (when === 'vim') === vim;
}

export function whichKeyRows(km: Keymap<any>, mode: string, opts: RowOptions = {}): Row[] {
  const rows = km.bindings
    .filter((b) => b.modes.includes(mode) && isLive(b, opts))
    .map((b) => ({ keys: bindingLabel(b), help: b.help }));
  if (mode !== km.home) return [...rows, { keys: 'Esc', help: km.home }];
  if (opts.vim === false) return rows;
  const enters = Object.entries(km.modes)
    .filter(([, d]) => d.enter)
    .map(([name, d]) => ({ keys: keyLabel(d.enter!), help: d.label ?? name }));
  return [...rows, ...enters];
}

export const helpRows = (km: Keymap<any>, opts: RowOptions = {}): Section[] =>
  Object.keys(km.modes).map((mode) => ({
    title: modeLabel(km, mode),
    rows: whichKeyRows(km, mode, opts),
  }));

/** Live bindings of every mode grouped by `Binding.section`; unsectioned ones come last as 'Other'. */
export function helpSections(km: Keymap<any>, opts: RowOptions = {}): Section[] {
  const bySection = new Map<string, Row[]>();
  for (const b of km.bindings) {
    if (!isLive(b, opts)) continue;
    const title = b.section ?? UNSECTIONED;
    bySection.set(title, [
      ...(bySection.get(title) ?? []),
      { keys: bindingLabel(b), help: b.help },
    ]);
  }
  const other = bySection.get(UNSECTIONED);
  bySection.delete(UNSECTIONED);
  const sections = [...bySection].map(([title, rows]) => ({ title, rows }));
  return other ? [...sections, { title: UNSECTIONED, rows: other }] : sections;
}
