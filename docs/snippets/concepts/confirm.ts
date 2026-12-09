import { defineKeymap } from '@website_psychiatrist/vimkit-react';

interface Host {
  remove(): void;
}

export const keymap = defineKeymap<Host>({
  modes: { normal: {}, decide: { enter: 'd' } },
  bindings: [
    {
      keys: 'x',
      modes: ['decide'],
      help: 'delete',
      confirm: { prompt: 'Delete the selected rows?' },
      run: (c) => c.host.remove(),
    },
  ],
});
