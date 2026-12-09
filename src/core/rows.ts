import { steps } from './keymap';
import type { Keymap, Keys } from './types';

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

export const modeLabel = (km: Keymap<any>, mode: string): string =>
  (km.modes[mode]?.label ?? mode).toUpperCase();

export function whichKeyRows(km: Keymap<any>, mode: string): Row[] {
  const rows = km.bindings
    .filter((b) => b.modes.includes(mode))
    .map((b) => ({ keys: keyLabel(b.keys), help: b.help }));
  if (mode !== km.home) return [...rows, { keys: 'Esc', help: km.home }];
  const enters = Object.entries(km.modes)
    .filter(([, d]) => d.enter)
    .map(([name, d]) => ({ keys: keyLabel(d.enter!), help: d.label ?? name }));
  return [...rows, ...enters];
}

export const helpRows = (km: Keymap<any>): Section[] =>
  Object.keys(km.modes).map((mode) => ({
    title: modeLabel(km, mode),
    rows: whichKeyRows(km, mode),
  }));
