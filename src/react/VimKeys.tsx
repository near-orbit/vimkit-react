import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createMachine, type Machine, type VimState } from '../core/machine';
import type { Keymap } from '../core/types';
import { Bind, Swallow } from './adapter';

export interface VimKeysProps<H> {
  keymap: Keymap<H>;
  host: H;
  enabled?: boolean;
  children?: ReactNode;
}

const Ctx = createContext<Machine | null>(null);
export { SEQUENCE_MS } from './adapter';

export function useVimMachine(): Machine {
  const m = useContext(Ctx);
  if (!m) throw new Error('useVimState must be used inside <VimKeys>');
  return m;
}

export function useVimState(): VimState {
  const m = useVimMachine();
  return useSyncExternalStore(m.subscribe, m.state, m.state);
}

const isField = (el: Element | null): boolean =>
  !!el && (el.matches('input, textarea, select') || (el as HTMLElement).isContentEditable);

export function VimKeys<H>({ keymap, host, enabled = true, children }: VimKeysProps<H>) {
  const hostRef = useRef(host);
  hostRef.current = host;
  const machine = useMemo(() => createMachine(keymap, () => hostRef.current), [keymap]);
  const state = useSyncExternalStore(machine.subscribe, machine.state, machine.state);

  useEffect(() => {
    if (!enabled) machine.reset();
  }, [enabled, machine]);

  const active = enabled && !state.pending;
  const countedBindingLive = keymap.bindings.some((b) => b.count && b.modes.includes(state.mode));
  const onEscape = () => {
    const el = document.activeElement;
    if (isField(el)) return void (el as HTMLElement).blur();
    machine.escape();
  };

  return (
    <Ctx.Provider value={machine}>
      {keymap.bindings.map((b, i) => (
        <Bind
          key={i}
          keys={b.keys}
          enabled={active && b.modes.includes(state.mode)}
          run={() => machine.fire(b)}
        />
      ))}
      {Object.entries(keymap.modes).map(([name, def]) =>
        def.enter ? (
          <Bind
            key={`enter-${name}`}
            keys={def.enter}
            enabled={active && state.mode === keymap.home}
            run={() => machine.enter(name)}
          />
        ) : null,
      )}
      {'0123456789'.split('').map((d) => (
        <Bind
          key={`digit-${d}`}
          keys={d}
          enabled={active && state.mode === keymap.home}
          run={() => machine.digit(Number(d), { startsCount: countedBindingLive })}
        />
      ))}
      <Bind keys="Escape" enabled={enabled && !state.pending} inFields run={onEscape} />
      <Swallow
        on={enabled && !!state.pending}
        onEnter={() => machine.accept()}
        onEscape={() => machine.cancel()}
      />
      {children}
    </Ctx.Provider>
  );
}
