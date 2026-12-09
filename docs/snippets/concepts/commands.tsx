import { defineKeymap, VimKeys, type Commands } from '@website_psychiatrist/vimkit-react';

interface Host {
  rows: string[];
}

const keymap = defineKeymap<Host>({
  modes: { normal: {} },
  bindings: [{ keys: 'Enter', modes: ['normal'], when: 'always', help: 'open', command: 'open' }],
});

// Without a handler for `open` the binding registers nothing and Enter stays the browser's.
const commands: Commands<Host> = {
  open: (ctx) => (ctx.host.rows.length ? undefined : false),
};

export const Page = () => <VimKeys keymap={keymap} host={{ rows: [] }} commands={commands} />;
