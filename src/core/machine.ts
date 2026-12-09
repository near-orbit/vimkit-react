import { steps } from './keymap';
import type { Binding, Keymap } from './types';

/** Three digits is plenty for "jump 10 items" and keeps a stuck key from queuing thousands. */
export const COUNT_MAX = 999;

export interface Pending {
  prompt: string;
  binding: Binding<any>;
}
export interface VimState {
  mode: string;
  count: number;
  pending: Pending | null;
}
export interface Machine {
  state(): VimState;
  subscribe(listener: () => void): () => void;
  digit(d: number): void; // 0 to 9, counts only in the home mode
  enter(mode: string): void;
  fire(binding: Binding<any>): void; // runs it, or asks first if it has `confirm`
  accept(): void; // runs the pending binding once
  cancel(): void;
  escape(): void; // cancels a confirm, else clears the count and returns home
  reset(): void;
}

export function createMachine<H>(km: Keymap<H>, host: () => H): Machine {
  let state: VimState = { mode: km.home, count: 0, pending: null };
  const listeners = new Set<() => void>();
  const set = (next: VimState) => {
    state = next;
    listeners.forEach((l) => l());
  };
  const run = (b: Binding<any>, count: number) =>
    b.run?.({ host: host(), count: count || 1, mode: state.mode, key: steps(b.keys).at(-1) ?? '' });

  return {
    state: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    digit(d) {
      if (state.mode !== km.home || state.pending) return;
      if (d === 0 && state.count === 0) return;
      set({ ...state, count: Math.min(COUNT_MAX, state.count * 10 + d) });
    },
    enter(mode) {
      if (!(mode in km.modes)) return;
      set({ mode, count: 0, pending: null });
    },
    fire(b) {
      const count = b.count === false ? 0 : state.count;
      if (b.confirm)
        return set({ ...state, count: 0, pending: { prompt: b.confirm.prompt, binding: b } });
      set({ ...state, count: 0 });
      run(b, count);
    },
    accept() {
      const p = state.pending;
      if (!p) return;
      set({ ...state, pending: null });
      run(p.binding, 0);
    },
    cancel() {
      if (state.pending) set({ ...state, pending: null });
    },
    escape() {
      if (state.pending) return set({ ...state, pending: null });
      set({ mode: km.home, count: 0, pending: null });
    },
    reset() {
      set({ mode: km.home, count: 0, pending: null });
    },
  };
}
