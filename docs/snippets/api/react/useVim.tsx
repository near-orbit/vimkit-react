import { useVim, useVimMachine, useVimState, VimCtx } from '@website_psychiatrist/vimkit-react';

export function Badge() {
  const { label, rows } = useVim();
  const { pending } = useVimState();
  const machine = useVimMachine();
  return (
    <button onClick={() => machine.escape()}>
      {label} {rows.length} {pending?.prompt}
    </button>
  );
}

export { VimCtx };
