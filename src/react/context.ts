import { createContext, useContext } from 'react';
import type { Machine, VimState } from '../core/machine';
import type { VimKeysApi } from './useVimKeys';

export const VimCtx = createContext<VimKeysApi | null>(null);

/** The state plus what a which-key panel or a mode badge needs. */
export function useVim(): VimKeysApi {
  const api = useContext(VimCtx);
  if (!api) throw new Error('vimkit hooks must be used inside <VimKeys>');
  return api;
}

export const useVimMachine = (): Machine => useVim().machine;

export const useVimState = (): VimState => useVim().state;
