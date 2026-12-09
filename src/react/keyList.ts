import type { Machine, VimState } from '../core/machine';
import type { Binding, Keymap } from '../core/types';
import type { KeyBinding } from './adapter';
import { digitBindings } from './digits';
import type { Commands } from './handlers';
import { registerWithExtra } from './registrations';
import { isField, isTyping } from './typing';

type Guard = (run: (event: KeyboardEvent) => void) => (event: KeyboardEvent) => void;

export interface KeyListInput<H> {
  machine: Machine;
  state: VimState;
  keymap: Keymap<H>;
  extra: readonly Binding<H>[];
  view?: string;
  vim: boolean;
  commands?: Commands<H>;
  guard: Guard;
}

/**
 * Every key to register for the current mode and view. Bindings for typing in a field and for everything else are both
 * registered, and each checks the focused element when the key arrives, so a field that left the page cannot leave
 * the keys stuck.
 */
export function keyList<H>(p: KeyListInput<H>): KeyBinding[] {
  const { machine, state, guard } = p;
  const out: KeyBinding[] = [];
  const whenTyping = (typing: boolean, run: (event: KeyboardEvent) => void) =>
    guard((event) => {
      if (isTyping() === typing) run(event);
    });

  for (const typing of [false, true]) {
    const registry = registerWithExtra(p.keymap, p.extra, { ...p, mode: state.mode, typing });
    for (const { trigger, binding, handler } of registry.regs)
      out.push({
        keys: trigger,
        late: binding.late,
        run: whenTyping(typing, (event) => {
          if (machine.fire({ ...binding, run: handler }, event.key)) event.preventDefault();
        }),
      });
    out.push(
      ...digitBindings({
        machine,
        registry,
        guard: (run) => whenTyping(typing, run),
        count: state.count,
      }),
    );
  }

  if (p.vim && state.mode === p.keymap.home)
    for (const [name, def] of Object.entries(p.keymap.modes))
      if (def.enter)
        out.push({
          keys: def.enter,
          run: whenTyping(false, (event) => {
            event.preventDefault();
            machine.enter(name);
          }),
        });

  out.push({ keys: 'Escape', run: guard((event) => escape(event, machine)) });
  return out;
}

function escape(event: KeyboardEvent, machine: Machine): void {
  event.preventDefault();
  const el = document.activeElement;
  if (isField(el)) return void (el as HTMLElement).blur();
  machine.escape();
}
