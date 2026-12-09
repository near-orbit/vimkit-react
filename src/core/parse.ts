import type { Keys } from './types';

/** Modifier names people write, mapped to TanStack's. */
const MODIFIERS: Record<string, string> = {
  ctrl: 'Control',
  control: 'Control',
  cmd: 'Meta',
  meta: 'Meta',
  alt: 'Alt',
  option: 'Alt',
  shift: 'Shift',
  mod: 'Mod',
};
/** Key names people write, mapped to TanStack's. Anything else is passed through as written. */
const NAMED: Record<string, string> = {
  esc: 'Escape',
  escape: 'Escape',
  enter: 'Enter',
  return: 'Enter',
  space: 'Space',
  tab: 'Tab',
  arrowleft: 'ArrowLeft',
  arrowright: 'ArrowRight',
  arrowup: 'ArrowUp',
  arrowdown: 'ArrowDown',
  home: 'Home',
  end: 'End',
  pageup: 'PageUp',
  pagedown: 'PageDown',
  backspace: 'Backspace',
  delete: 'Delete',
};

function parseKey(key: string): { shift: boolean; name: string } {
  if (/^[a-z]$/.test(key)) return { shift: false, name: key.toUpperCase() };
  if (/^[A-Z]$/.test(key)) return { shift: true, name: key };
  return { shift: false, name: NAMED[key.toLowerCase()] ?? key };
}

function parseChord(chord: string): string {
  const parts = chord.split('+');
  const key = parts.pop();
  if (!key) throw new Error(`empty key in "${chord}"`);
  const mods = parts.map((m) => MODIFIERS[m.toLowerCase()] ?? m);
  const { shift, name } = parseKey(key);
  if (shift && !mods.includes('Shift')) mods.push('Shift');
  return [...mods, name].join('+');
}

/** Turns vimkit notation into TanStack chords: `'g g'` is a sequence, `'G'` is Shift+G. */
export function parseKeys(keys: Keys): string[] {
  const chords = Array.isArray(keys) ? [...keys] : String(keys).trim().split(/\s+/);
  if (chords.length === 0 || chords.some((c) => c === '')) throw new Error('empty key string');
  return chords.map(parseChord);
}
