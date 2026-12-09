import { useSyncExternalStore } from 'react'

export const VIM_SETTING_KEY = 'vimkit-dashboard:vim'

const listeners = new Set<() => void>()

const read = (): boolean => localStorage.getItem(VIM_SETTING_KEY) !== 'false'

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function write(on: boolean) {
  localStorage.setItem(VIM_SETTING_KEY, String(on))
  listeners.forEach((listener) => listener())
}

/** The vim keys setting, on by default and kept in localStorage; every caller sees a change at once. */
export function useVimSetting(): [boolean, (on: boolean) => void] {
  return [useSyncExternalStore(subscribe, read), write]
}
