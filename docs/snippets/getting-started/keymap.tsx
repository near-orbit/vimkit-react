import { defineKeymap, VimKeys } from '@website_psychiatrist/vimkit-react';

interface Host {
  hello(): void;
}

const keymap = defineKeymap<Host>({
  modes: { normal: {} },
  bindings: [{ keys: 'j', modes: ['normal'], help: 'say hello', run: (ctx) => ctx.host.hello() }],
});

const host: Host = { hello: () => alert('hello') };

export function App() {
  return (
    <VimKeys keymap={keymap} host={host}>
      <p>Press j.</p>
    </VimKeys>
  );
}
