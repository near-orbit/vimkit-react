import { useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { extendKeymap } from '../core/extend';
import { createMachine } from '../core/machine';
import type { Binding, Keymap } from '../core/types';
import { Bind, Swallow } from './adapter';
import { VimCtx } from './context';
import { DigitBinds } from './digits';
import { makeGuard } from './guard';
import type { Commands } from './handlers';
import { register } from './registrations';
import { isField, useTyping } from './typing';

export interface VimKeysProps<H> {
  keymap: Keymap<H>;
  host: H;
  enabled?: boolean; // false suspends every binding
  view?: string;
  vim?: boolean; // the vim keys setting; default true
  commands?: Commands<H>;
  extra?: readonly Binding<H>[]; // bindings the host builds each render
  blocked?: () => boolean; // true while a dialog or a picker owns the keyboard
  yieldTo?: string; // selector of elements that keep Enter and Space
  children?: ReactNode;
}

const NO_EXTRA: readonly never[] = [];

const inProduction = (): boolean =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV ===
  'production';

export function VimKeys<H>({
  keymap,
  host,
  enabled = true,
  view,
  vim = true,
  commands,
  extra = NO_EXTRA,
  blocked,
  yieldTo,
  children,
}: VimKeysProps<H>) {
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
    if (!enabled) machine.reset();
  }, [enabled, machine]);

  const guard = makeGuard(machine, { blocked, yieldTo });
  const active = enabled && !state.pending;
  const registry = register(effective, { mode: state.mode, typing: state.typing, view, vim, commands });
  const onEscape = (event: KeyboardEvent) => {
    event.preventDefault();
    const el = document.activeElement;
    if (isField(el)) return void (el as HTMLElement).blur();
    machine.escape();
  };

  return (
    <VimCtx.Provider value={{ machine, keymap: effective, view, vim }}>
      {registry.regs.map(({ id, trigger, binding, handler }) => (
        <Bind
          key={id}
          keys={trigger}
          inFields={binding.inFields}
          enabled={active}
          run={guard((event) => {
            event.preventDefault();
            machine.fire({ ...binding, run: handler }, event.key);
          })}
        />
      ))}
      {vim &&
        Object.entries(keymap.modes).map(([name, def]) =>
          def.enter ? (
            <Bind
              key={`enter-${name}`}
              keys={def.enter}
              enabled={active && !state.typing && state.mode === keymap.home}
              run={guard((event) => {
                event.preventDefault();
                machine.enter(name);
              })}
            />
          ) : null,
        )}
      <DigitBinds
        machine={machine}
        registry={registry}
        active={active}
        guard={guard}
        count={state.count}
      />
      <Bind keys="Escape" enabled={enabled && !state.pending} inFields run={guard(onEscape)} />
      <Swallow
        on={enabled && !!state.pending}
        blocked={blocked}
        onEnter={() => machine.accept()}
        onEscape={() => machine.cancel()}
      />
      {children}
    </VimCtx.Provider>
  );
}
