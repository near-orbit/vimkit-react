export type Chord = string; // TanStack hotkey string: 'J', 'Shift+G', 'Escape', '?'
export type Keys = Chord | readonly Chord[]; // a chord, or a sequence of chords

export interface Ctx<H> {
  host: H;
  count: number;
  mode: string;
}

export interface Binding<H = unknown> {
  keys: Keys;
  modes: readonly string[];
  help: string;
  section?: string;
  count?: boolean; // default true; false ignores and clears the count
  confirm?: { prompt: string };
  run: (ctx: Ctx<H>) => void;
}

export interface ModeDef {
  enter?: Chord;
  label?: string;
}

export interface Keymap<H = unknown> {
  home: string;
  modes: Readonly<Record<string, ModeDef>>;
  bindings: readonly Binding<H>[];
}
