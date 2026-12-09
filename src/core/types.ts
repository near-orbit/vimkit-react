export type Chord = string; // vimkit notation: 'j', 'G' (Shift+G), 'ctrl+d', 'Enter', '?'
export type Keys = Chord | readonly Chord[]; // a chord, a space-separated sequence, or an array of chords

export type When = 'vim' | 'always' | 'plain';

export interface Ctx<H> {
  host: H;
  count: number; // 1 when none was typed
  counted: boolean; // a count was typed: `1G` against `G`
  mode: string;
  key: string;
}

/** Returning `false` means the key was not handled, so it stays the browser's. */
export type Handler<H> = (ctx: Ctx<H>) => void | false;

export interface Binding<H = unknown> {
  keys: Keys;
  alt?: readonly Keys[];
  modes: readonly string[];
  views?: readonly string[];
  when?: When; // default 'vim'
  help: string;
  section?: string;
  count?: boolean; // default false
  confirm?: { prompt: string };
  inFields?: boolean;
  late?: boolean; // runs after other handlers had the key, and not at all if one prevented its default
  after?: boolean; // a sequence whose first key already acted through a shorter binding
  command?: string;
  run?: Handler<H>; // neither run nor command: a help-only row
}

export interface ModeDef {
  enter?: Chord;
  label?: string;
}

export interface Keymap<H = unknown> {
  home: string;
  views: readonly string[];
  modes: Readonly<Record<string, ModeDef>>;
  bindings: readonly Binding<H>[];
}
