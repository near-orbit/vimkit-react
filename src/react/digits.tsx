import type { Machine } from '../core/machine';
import { Bind } from './adapter';
import type { Registry } from './registrations';

const DIGITS = '0123456789'.split('');

type Guard = (run: (event: KeyboardEvent) => void) => (event: KeyboardEvent) => void;

/**
 * Digits start a count only when a counted binding is live, and 0 only continues one. A binding on a digit wins when
 * no count has begun. A digit nobody takes is not prevented.
 */
export function DigitBinds<H>(props: {
  machine: Machine;
  registry: Registry<H>;
  active: boolean;
  guard: Guard;
  count: number;
}) {
  const { machine, registry, active, guard, count } = props;
  return DIGITS.map((d) => {
    const owner = registry.digits.get(d);
    const run = (event: KeyboardEvent) => {
      if (owner && machine.state().count === 0) {
        event.preventDefault();
        return machine.fire({ ...owner.binding, run: owner.handler }, event.key);
      }
      if (machine.digit(Number(d), { startsCount: registry.countedLive })) event.preventDefault();
    };
    return (
      <Bind
        key={d}
        keys={d}
        inFields={owner?.binding.inFields}
        enabled={active && (count > 0 || registry.countedLive || !!owner)}
        run={guard(run)}
      />
    );
  });
}
