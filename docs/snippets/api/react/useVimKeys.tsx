import { useVimKeys } from '@vimkit/react';
import { keymap } from '../../concepts/modes';

export function Page() {
  const { label } = useVimKeys({ keymap, host: { approve: () => undefined } });
  return <p>{label}</p>;
}
