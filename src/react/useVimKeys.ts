import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { extendKeymap } from '../core/extend';
import { createMachine, type Machine, type VimState } from '../core/machine';
import { modeLabel, whichKeyRows, type Row } from '../core/rows';
import type { Binding, Keymap } from '../core/types';
import { forgetSequence, useKeyBindings, useSwallow, type KeyBinding } from './adapter';
import { digitBindings } from './digits';
import { makeGuard } from './guard';
import type { Commands } from './handlers';
import { register } from './registrations';
import { useInterruptions } from './interrupt';
import { isField, useTyping } from './typing';

export interface VimKeysSettings<H> {
  keymap: Keymap<H>;
  host: H;
  enabled?: boolean; // false suspends every binding
  view?: string;
  vim?: boolean; // the vim keys setting; default true
  commands?: Commands<H>;
  extra?: readonly Binding<H>[]; // bindings the host builds each render
  blocked?: () => boolean; // true while a dialog or a picker owns the keyboard
  yieldTo?: string; // selector of elements that keep Enter and Space
}

export interface VimKeysApi {
  machine: Machine;
  state: VimState;
  keymap: Keymap<any>;
  view?: string;
  vim: boolean;
  label: string;
  rows: Row[];
}

const NO_EXTRA: readonly never[] = [];

const inProduction = (): boolean =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV ===
  'production';

/** Registers the keymap's keys and returns the state a mode badge or a which-key panel needs. Needs no provider. */
export function useVimKeys<H>({
  keymap,
  host,
  enabled = true,
  view,
  vim = true,
  commands,
  extra = NO_EXTRA,
  blocked,
  yieldTo,
}: VimKeysSettings<H>): VimKeysApi {
  const hostRef = useRef(host);
  hostRef.current = host;
  // The machine follows the keymap, not `extra`, which changes every render and must not reset the mode.
  const machine = useMemo(() => createMachine(keymap, () => hostRef.current), [keymap]);
  const state = useSyncExternalStore(machine.subscribe, machine.state, machine.state);
  const { keymap: effective, dropped } = extendKeymap(keymap, extra);
  const warned = useRef(new Set<string>());
  useEffect(() => {
    if (inProduction()) return;
    for (const b of dropped) {
      const keys = [b.keys].flat().join(' ');
      if (warned.current.has(keys)) continue;
      warned.current.add(keys);
      console.warn(`vimkit: extra binding "${keys}" repeats a key of the keymap and was dropped`);
    }
  });

  useTyping(machine.setTyping);
  useEffect(() => {
    if (enabled) return;
    machine.reset();
    forgetSequence();
  }, [enabled, machine]);
  useInterruptions(machine, blocked);

  const guard = makeGuard({ blocked, yieldTo });
  const registry = register(effective, {
    mode: state.mode,
    typing: state.typing,
    view,
    vim,
    commands,
  });
  const onEscape = (event: KeyboardEvent) => {
    event.preventDefault();
    const el = document.activeElement;
    if (isField(el)) return void (el as HTMLElement).blur();
    machine.escape();
  };

  const bindings: KeyBinding[] = [];
  if (enabled && !state.pending) {
    for (const { trigger, binding, handler } of registry.regs)
      bindings.push({
        keys: trigger,
        late: binding.late,
        run: guard((event) => {
          event.preventDefault();
          machine.fire({ ...binding, run: handler }, event.key);
        }),
      });
    if (vim && !state.typing && state.mode === keymap.home)
      for (const [name, def] of Object.entries(keymap.modes))
        if (def.enter)
          bindings.push({
            keys: def.enter,
            run: guard((event) => {
              event.preventDefault();
              machine.enter(name);
            }),
          });
    bindings.push(...digitBindings({ machine, registry, guard, count: state.count }));
    bindings.push({ keys: 'Escape', run: guard(onEscape) });
  }
  useKeyBindings(bindings);
  useSwallow({
    on: enabled && !!state.pending,
    blocked,
    onEnter: () => machine.accept(),
    onEscape: () => machine.cancel(),
  });

  return {
    machine,
    state,
    keymap: effective,
    view,
    vim,
    label: modeLabel(effective, state.mode, state.typing),
    rows: whichKeyRows(effective, state.mode, { view, vim }),
  };
}
