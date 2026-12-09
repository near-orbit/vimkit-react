import { steps } from './keymap';
import { isLive } from './live';
import type { Binding, Keymap, Keys, When } from './types';

const UNSECTIONED = 'Other';

export interface Row {
  keys: string; // for display: the triggers labelled, or run through `format`, joined with ' / '
  help: string;
  triggers: readonly string[]; // each trigger as the author wrote it ('ArrowLeft', 'ctrl+d', 'g g'), keys first then alt
  when: When;
  binding: Binding<any>;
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
  typing?: boolean; // true lists the `inFields` bindings of any mode and no others; default false lists all the others
  esc?: boolean; // default true: a mode other than home ends with an Esc row
  format?: (written: string) => string; // labels each trigger, e.g. 'ctrl+d' as 'Ctrl-d'
}

const written = (keys: Keys): string => (Array.isArray(keys) ? keys.join(' ') : String(keys));

export const bindingLabel = (b: Binding<any>): string =>
  [b.keys, ...(b.alt ?? [])].map(keyLabel).join(' / ');

function rowOf(b: Binding<any>, format?: (written: string) => string): Row {
  const triggers = [b.keys, ...(b.alt ?? [])].map(written);
  return {
    keys: format ? triggers.map(format).join(' / ') : bindingLabel(b),
    help: b.help,
    triggers,
    when: b.when ?? 'vim',
    binding: b,
  };
}

const inTypingState = (b: Binding<any>, typing = false): boolean => !!b.inFields === typing;

/** An `inFields` binding is live while typing in any mode, so its `modes` do not matter. */
const inMode = (b: Binding<any>, mode: string, typing = false): boolean =>
  typing || b.modes.includes(mode);

export const modeLabel = (km: Keymap<any>, mode: string, typing = false): string =>
  typing ? 'INSERT' : (km.modes[mode]?.label ?? mode).toUpperCase();

export function whichKeyRows(km: Keymap<any>, mode: string, opts: RowOptions = {}): Row[] {
  const rows = km.bindings
    .filter((b) => inTypingState(b, opts.typing) && isLive(b, opts) && inMode(b, mode, opts.typing))
    .map((b) => rowOf(b, opts.format));
  if (opts.typing) return rows;
  if (mode !== km.home) {
    if (opts.esc === false) return rows;
    const esc: Binding<any> = { keys: 'Escape', modes: [mode], when: 'always', help: km.home };
    return [...rows, rowOf(esc, opts.format)];
  }
  if (opts.vim === false) return rows;
  const enters = Object.entries(km.modes)
    .filter(([, d]) => d.enter)
    .map(([name, d]) =>
      rowOf({ keys: d.enter!, modes: [km.home], help: d.label ?? name }, opts.format),
    );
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
    if (!isLive(b, opts) || !inTypingState(b, opts.typing)) continue;
    const title = b.section ?? UNSECTIONED;
    bySection.set(title, [...(bySection.get(title) ?? []), rowOf(b, opts.format)]);
  }
  const other = bySection.get(UNSECTIONED);
  bySection.delete(UNSECTIONED);
  const sections = [...bySection].map(([title, rows]) => ({ title, rows }));
  return other ? [...sections, { title: UNSECTIONED, rows: other }] : sections;
}
