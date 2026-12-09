import type { ReactNode } from 'react';
import { VimCtx } from './context';
import { useVimKeys, type VimKeysSettings } from './useVimKeys';

export type VimKeysProps<H> = VimKeysSettings<H> & { children?: ReactNode };

/** `useVimKeys` plus a provider, so descendants can call `useVim` and friends. */
export function VimKeys<H>(props: VimKeysProps<H>) {
  const api = useVimKeys(props);
  return <VimCtx.Provider value={api}>{props.children}</VimCtx.Provider>;
}
