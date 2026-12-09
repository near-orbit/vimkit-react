import { steps } from '../core/keymap';
import { isLive } from '../core/live';
import type { Binding, Handler, Keymap, Keys } from '../core/types';
import { handlerOf, type Commands } from './handlers';

export interface Registration<H> {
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
  km.bindings.forEach((binding) => {
    const handler = handlerOf(binding, at.commands);
    if (!handler || !isLive(binding, at)) return;
    // Typing in a field hands the keyboard to the bindings made for it, in any mode.
    if (at.typing ? !binding.inFields : binding.inFields || !binding.modes.includes(at.mode))
      return;
    if (binding.count) out.countedLive = true;
    [binding.keys, ...(binding.alt ?? [])].forEach((trigger) => {
      const reg = { trigger, binding, handler };
      if (isDigit(trigger)) out.digits.set(steps(trigger)[0]!, reg);
      else out.regs.push(reg);
    });
  });
  return out;
}

type At<H> = Parameters<typeof register<H>>[1];

const keyOf = (trigger: Keys): string => steps(trigger).join(' ');

/**
 * The keymap's registrations plus the host's extra ones. Where the keymap has a live binding on the same key in this
 * view, mode and vim state, the keymap's wins and the extra one is left out; everywhere else the extra one works.
 */
export function registerWithExtra<H>(
  km: Keymap<H>,
  extra: readonly Binding<H>[],
  at: At<H>,
): Registry<H> {
  const base = register(km, at);
  if (extra.length === 0) return base;
  const added = register({ ...km, bindings: extra }, at);
  const taken = new Set([...base.regs.map((r) => keyOf(r.trigger)), ...base.digits.keys()]);
  if (at.vim && !at.typing && at.mode === km.home)
    for (const def of Object.values(km.modes)) if (def.enter) taken.add(keyOf(def.enter));
  const digits = new Map(base.digits);
  for (const [digit, reg] of added.digits) if (!digits.has(digit)) digits.set(digit, reg);
  return {
    regs: [...base.regs, ...added.regs.filter((r) => !taken.has(keyOf(r.trigger)))],
    digits,
    countedLive: base.countedLive || added.countedLive,
  };
}
