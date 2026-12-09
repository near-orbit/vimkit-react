import type { Machine } from '../core/machine';

export interface GuardProps {
  blocked?: () => boolean;
  yieldTo?: string;
}

const YIELDING_KEYS = ['Enter', ' '];

/**
 * Wraps a key handler: while `blocked` is true nothing runs and a count is dropped (the mode and a pending confirm stay);
 * Enter and Space inside an element matching `yieldTo` are left to that element.
 */
export function makeGuard(machine: Machine, { blocked, yieldTo }: GuardProps) {
  return (run: (event: KeyboardEvent) => void) => (event: KeyboardEvent) => {
    if (blocked?.()) return machine.clearCount();
    const target = event.target;
    if (
      yieldTo &&
      YIELDING_KEYS.includes(event.key) &&
      target instanceof Element &&
      target.closest(yieldTo)
    )
      return;
    run(event);
  };
}
