import { defineKeymap, VimKeys } from '@website_psychiatrist/vimkit-react';

interface Host {
  next(): void;
}

// After: one table. The which-key hint and the help read the same rows.
const keymap = defineKeymap<Host>({
  modes: { normal: {} },
  bindings: [{ keys: 'j', modes: ['normal'], help: 'next', run: (ctx) => ctx.host.next() }],
});

export const Page = ({ host }: { host: Host }) => <VimKeys keymap={keymap} host={host} />;
