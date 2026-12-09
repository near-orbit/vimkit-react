import { defineKeymap, useVim, VimKeys } from '@website_psychiatrist/vimkit-react';

interface Host {
  move(by: number): void;
  merge(): void;
}

const keymap = defineKeymap<Host>({
  views: ['list'],
  modes: { normal: {}, decide: { enter: 'd' } },
  bindings: [
    {
      keys: 'j',
      alt: ['ArrowDown'],
      modes: ['normal'],
      count: true,
      help: 'next',
      run: (c) => c.host.move(c.count),
    },
    {
      keys: 'm',
      modes: ['decide'],
      help: 'merge',
      confirm: { prompt: 'Merge?' },
      run: (c) => c.host.merge(),
    },
  ],
});

const Chip = () => <b>{useVim().label}</b>;

export const App = ({ host }: { host: Host }) => (
  <VimKeys keymap={keymap} host={host} view="list">
    <Chip />
  </VimKeys>
);
