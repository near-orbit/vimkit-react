import { steps } from './keymap';
import type { Binding, Keymap } from './types';

/** Three digits is plenty for "jump 10 items" and keeps a stuck key from queuing thousands. */
export const COUNT_MAX = 999;

export interface Pending {
  prompt: string;
  binding: Binding<any>;
  key: string;
}
export interface VimState {
  mode: string;
  count: number;
  pending: Pending | null;
  typing: boolean; // a text field has focus; the host decides what that means for keys
}
export interface Control {
  mode?: string;
  onModeChange?: (mode: string) => void;
}
export interface Machine {
  state(): VimState;
  subscribe(listener: () => void): () => void;
  digit(d: number, opts: { startsCount: boolean }): boolean; // true when the digit was used as part of a count
  enter(mode: string): void;
  /** Runs it (ctx.key defaults to its last key), or asks first if it has `confirm`. False when the handler declined. */
  fire(binding: Binding<any>, key?: string): boolean;
  /** Called every render: with `mode` set the host owns the mode and `enter` and `escape` only ask via `onModeChange`. */
  control(c: Control): void;
  setTyping(typing: boolean): void;
  clearCount(): void;
  accept(): void; // runs the pending binding once
  cancel(): void;
  escape(): void; // cancels a confirm, else clears the count and returns home
  reset(): void;
}

export function createMachine<H>(km: Keymap<H>, host: () => H): Machine {
  let state: VimState = { mode: km.home, count: 0, pending: null, typing: false };
  const listeners = new Set<() => void>();
  const set = (next: VimState) => {
    state = next;
    listeners.forEach((l) => l());
  };
  let control: Control = {};
  const run = (b: Binding<any>, count: number, key: string): boolean =>
    b.run?.({ host: host(), count: count || 1, counted: count > 0, mode: state.mode, key }) !==
    false;
  const goTo = (mode: string) => {
    control.onModeChange?.(mode);
    if (control.mode === undefined) set({ ...state, mode, count: 0, pending: null });
  };

  return {
    state: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    digit(d, { startsCount }) {
      if (state.pending) return false;
      if (state.count === 0 && (!startsCount || d === 0)) return false;
      set({ ...state, count: Math.min(COUNT_MAX, state.count * 10 + d) });
      return true;
    },
    control(c) {
      control = c;
      // Quiet on purpose: this runs during render, which is already reading the new state.
      if (c.mode !== undefined && c.mode !== state.mode)
        state = { ...state, mode: c.mode, count: 0, pending: null };
    },
    enter(mode) {
      if (mode in km.modes) goTo(mode);
    },
    fire(b, key = steps(b.keys).at(-1) ?? '') {
      const count = b.count ? state.count : 0;
      if (b.confirm) {
        set({ ...state, count: 0, pending: { prompt: b.confirm.prompt, binding: b, key } });
        return true;
      }
      set({ ...state, count: 0 });
      return run(b, count, key);
    },
    accept() {
      const p = state.pending;
      if (!p) return;
      set({ ...state, pending: null });
      run(p.binding, 0, p.key);
    },
    setTyping(typing) {
      if (state.typing !== typing) set({ ...state, typing });
    },
    clearCount() {
      if (state.count) set({ ...state, count: 0 });
    },
    cancel() {
      if (state.pending) set({ ...state, pending: null });
    },
    escape() {
      if (state.pending) return set({ ...state, pending: null });
      goTo(km.home);
    },
    reset() {
      set({
        ...state,
        mode: control.mode === undefined ? km.home : state.mode,
        count: 0,
        pending: null,
      });
    },
  };
}
