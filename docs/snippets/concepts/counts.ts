import { defineKeymap } from '@website_psychiatrist/vimkit-react';

interface Host {
  move(delta: number): void;
  toRow(oneBased: number): void;
  toEnd(): void;
}

export const keymap = defineKeymap<Host>({
  modes: { normal: {} },
  bindings: [
    { keys: 'j', modes: ['normal'], count: true, help: 'down', run: (c) => c.host.move(c.count) },
    {
      keys: 'G',
      modes: ['normal'],
      count: true,
      help: 'last row, or row N',
      // 5G and G both reach the handler; ctx.counted tells them apart.
      run: (c) => (c.counted ? c.host.toRow(c.count) : c.host.toEnd()),
    },
  ],
});
