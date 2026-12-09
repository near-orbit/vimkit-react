import type { Machine } from '../core/machine';
import type { KeyBinding } from './adapter';
import type { Registry } from './registrations';

const DIGITS = '0123456789'.split('');

type Guard = (run: (event: KeyboardEvent) => void) => (event: KeyboardEvent) => void;

/**
 * Digits start a count only when a counted binding is live, and 0 only continues one. A binding on a digit wins when
 * no count has begun. A digit nobody takes is not prevented.
 */
export function digitBindings<H>(props: {
  machine: Machine;
  registry: Registry<H>;
  guard: Guard;
  count: number;
}): KeyBinding[] {
  const { machine, registry, guard, count } = props;
  return DIGITS.flatMap((d) => {
    const owner = registry.digits.get(d);
    if (!(count > 0 || registry.countedLive || owner)) return [];
    const run = (event: KeyboardEvent) => {
      if (owner && machine.state().count === 0) {
        if (machine.fire({ ...owner.binding, run: owner.handler }, event.key))
          event.preventDefault();
        return;
      }
      if (machine.digit(Number(d), { startsCount: registry.countedLive })) event.preventDefault();
    };
    return [{ keys: d, run: guard(run) }];
  });
}
