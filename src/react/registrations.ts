import { steps } from '../core/keymap';
import { isLive } from '../core/live';
import type { Binding, Keymap, Keys } from '../core/types';
import { handlerOf, type Commands, type Handler } from './handlers';

export interface Registration<H> {
  id: string;
  trigger: Keys;
  binding: Binding<H>;
  handler: Handler<H>;
}

export interface Registry<H> {
  regs: Registration<H>[];
  /** Bindings on a lone digit key; the digit handler owns them so a count can take the digit first. */
  digits: Map<string, Registration<H>>;
  countedLive: boolean;
}

const isDigit = (trigger: Keys): boolean => {
  const s = steps(trigger);
  return s.length === 1 && /^[0-9]$/.test(s[0]!);
};

/** The triggers to register now: live in this view, mode and vim state, and with something to run. */
export function register<H>(
  km: Keymap<H>,
  at: { mode: string; typing: boolean; view?: string; vim: boolean; commands?: Commands<H> },
): Registry<H> {
  const out: Registry<H> = { regs: [], digits: new Map(), countedLive: false };
  km.bindings.forEach((binding, i) => {
    const handler = handlerOf(binding, at.commands);
    if (!handler || !isLive(binding, at)) return;
    // Typing in a field hands the keyboard to the bindings made for it, in any mode.
    if (at.typing ? !binding.inFields : binding.inFields || !binding.modes.includes(at.mode))
      return;
    if (binding.count) out.countedLive = true;
    [binding.keys, ...(binding.alt ?? [])].forEach((trigger, j) => {
      const reg = { id: `${i}-${j}`, trigger, binding, handler };
      if (isDigit(trigger)) out.digits.set(steps(trigger)[0]!, reg);
      else out.regs.push(reg);
    });
  });
  return out;
}
