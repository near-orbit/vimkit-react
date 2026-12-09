import { useState } from 'react';
import { VimKeys } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../concepts/modes';

export function Page() {
  const [mode, setMode] = useState('normal');
  // A mode key or Esc only calls onModeChange; the mode changes when you update it.
  return (
    <VimKeys
      keymap={keymap}
      host={{ approve: () => undefined }}
      mode={mode}
      onModeChange={setMode}
    />
  );
}
