import type { Binding, When } from './types';

export interface Cell {
  view?: string | null;
  vim?: boolean;
}

/** Whether a binding is live with vim keys on or off. */
export const liveWhen = (when: When | undefined, vim: boolean): boolean => {
  const w = when ?? 'vim';
  return w === 'always' || (w === 'vim') === vim;
};

/** Whether a binding is live in a view with vim keys on or off. The mode is checked by the caller. */
export function isLive(b: Binding<any>, { view, vim = true }: Cell): boolean {
  if (view && b.views && !b.views.includes(view)) return false;
  return liveWhen(b.when, vim);
}
