import { createContext, useContext, useSyncExternalStore } from 'react';
import type { Machine, VimState } from '../core/machine';
import { whichKeyRows, modeLabel, type Row } from '../core/rows';
import type { Keymap } from '../core/types';

export interface VimContext {
  machine: Machine;
  keymap: Keymap<any>;
  view?: string;
  vim: boolean;
}

export const VimCtx = createContext<VimContext | null>(null);

function useVimContext(): VimContext {
  const c = useContext(VimCtx);
  if (!c) throw new Error('vimkit hooks must be used inside <VimKeys>');
  return c;
}

export const useVimMachine = (): Machine => useVimContext().machine;

export function useVimState(): VimState {
  const m = useVimMachine();
  return useSyncExternalStore(m.subscribe, m.state, m.state);
}

/** The state plus what a which-key panel or a mode badge needs. */
export function useVim(): {
  state: VimState;
  keymap: Keymap<any>;
  view?: string;
  vim: boolean;
  label: string;
  rows: Row[];
} {
  const { keymap, view, vim } = useVimContext();
  const state = useVimState();
  return {
    state,
    keymap,
    view,
    vim,
    label: modeLabel(keymap, state.mode, state.typing),
    rows: whichKeyRows(keymap, state.mode, { view, vim }),
  };
}
