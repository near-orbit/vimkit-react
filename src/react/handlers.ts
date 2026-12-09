import type { Binding, Ctx } from '../core/types';

export type Handler<H> = (ctx: Ctx<H>) => void;
export type Commands<H> = Record<string, Handler<H>>;

/** What a binding runs: its own `run`, else the host's handler for its `command`. */
export function handlerOf<H>(b: Binding<H>, commands?: Commands<H>): Handler<H> | undefined {
  if (b.run) return b.run;
  return b.command ? commands?.[b.command] : undefined;
}
