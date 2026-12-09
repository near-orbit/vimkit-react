import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { useVim } from './context';
import { VimKeys } from './VimKeys';

const km = defineKeymap({
  views: ['gallery', 'image'],
  modes: { normal: {} },
  bindings: [
    { keys: 'j', modes: ['normal'], views: ['gallery'], help: 'down', command: 'down' },
    { keys: 'k', modes: ['normal'], views: ['image'], help: 'up', command: 'up' },
    { keys: 'Enter', modes: ['normal'], when: 'always', help: 'open', command: 'open' },
    { keys: '1', modes: ['normal'], when: 'plain', help: 'rate', command: 'rate' },
    { keys: 'x', modes: ['normal'], help: 'help only entry' },
  ],
});
const handlers = () => ({ down: vi.fn(), up: vi.fn(), open: vi.fn(), rate: vi.fn() });
const ui = (over: object = {}) => {
  const commands = handlers();
  return {
    commands,
    el: <VimKeys keymap={km} host={{}} view="gallery" commands={commands} {...over} />,
  };
};
const watchPrevented = () => {
  const seen: boolean[] = [];
  document.addEventListener('keydown', (e) => seen.push(e.defaultPrevented), { once: true });
  return seen;
};

describe('VimKeys view, vim and commands', () => {
  it('runs the handler of a command in the current view', async () => {
    const { commands, el } = ui();
    const user = userEvent.setup();
    render(el);
    await user.keyboard('j');
    expect(commands.down).toHaveBeenCalledTimes(1);
  });
  it('ignores a binding of another view', async () => {
    const { commands, el } = ui({ view: 'image' });
    const user = userEvent.setup();
    render(el);
    await user.keyboard('j');
    await user.keyboard('k');
    expect(commands.down).not.toHaveBeenCalled();
    expect(commands.up).toHaveBeenCalledTimes(1);
  });
  it('keeps always keys and plain keys with vim off, and drops vim keys', async () => {
    const { commands, el } = ui({ vim: false });
    const user = userEvent.setup();
    render(el);
    await user.keyboard('j');
    await user.keyboard('1');
    await user.keyboard('{Enter}');
    expect(commands.down).not.toHaveBeenCalled();
    expect(commands.rate).toHaveBeenCalledTimes(1);
    expect(commands.open).toHaveBeenCalledTimes(1);
  });
  it('leaves the key to the browser when the command has no handler', async () => {
    const { el } = ui({ commands: {} });
    const user = userEvent.setup();
    render(el);
    const seen = watchPrevented();
    await user.keyboard('j');
    expect(seen).toEqual([false]);
  });
  it('registers nothing for a help-only binding', async () => {
    const { el } = ui();
    const user = userEvent.setup();
    render(el);
    const seen = watchPrevented();
    await user.keyboard('x');
    expect(seen).toEqual([false]);
  });
  it('does not let a handlerless sequence swallow the first key of a shorter binding', async () => {
    const seq = defineKeymap({
      modes: { normal: {} },
      bindings: [
        { keys: 'g g', modes: ['normal'], help: 'top', command: 'top' },
        { keys: 'g', modes: ['normal'], help: 'g alone', command: 'g' },
      ],
    });
    const g = vi.fn();
    const user = userEvent.setup();
    render(<VimKeys keymap={seq} host={{}} commands={{ g }} />);
    await user.keyboard('g');
    expect(g).toHaveBeenCalledTimes(1);
  });
  it('passes the pressed alternate as ctx.key', async () => {
    const key = vi.fn();
    const alt = defineKeymap({
      modes: { normal: {} },
      bindings: [
        { keys: 'h', alt: ['ArrowLeft'], modes: ['normal'], help: 'left', run: (c) => key(c.key) },
      ],
    });
    const user = userEvent.setup();
    render(<VimKeys keymap={alt} host={{}} />);
    await user.keyboard('h{ArrowLeft}');
    expect(key.mock.calls).toEqual([['h'], ['ArrowLeft']]);
  });
  it('shows the view rows and the mode label through useVim', () => {
    function Probe() {
      const v = useVim();
      return (
        <output aria-label="rows">
          {v.label}|{v.rows.map((r) => r.help).join(',')}
        </output>
      );
    }
    const { commands } = ui();
    render(
      <VimKeys keymap={km} host={{}} view="gallery" commands={commands}>
        <Probe />
      </VimKeys>,
    );
    expect(screen.getByLabelText('rows').textContent).toBe('NORMAL|down,open,help only entry');
  });
});
