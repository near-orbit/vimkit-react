import { defineKeymap } from '@website_psychiatrist/vimkit-react';

interface Host {
  approve(): void;
}

export const keymap = defineKeymap<Host>({
  modes: { normal: {}, decide: { enter: 'd', label: 'decide' } },
  bindings: [{ keys: 'a', modes: ['decide'], help: 'approve', run: (ctx) => ctx.host.approve() }],
});
