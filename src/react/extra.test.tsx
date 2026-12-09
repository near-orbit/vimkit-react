import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Component, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineKeymap, KeymapError, type Binding } from '../core';
import { VimKeys } from './VimKeys';

const setup = () => {
  const next = vi.fn();
  const top1 = vi.fn();
  const top2 = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      { keys: 'j', modes: ['normal'], help: 'next', run: next },
      { keys: 'g', modes: ['normal'], help: 'top', run: top1 },
      { keys: 'g g', modes: ['normal'], help: 'top again', after: true, run: top2 },
    ],
  });
  return { km, next, top1, top2 };
};
const bind = (over: Partial<Binding<unknown>>): Binding<unknown> => ({
  keys: 'q',
  modes: ['normal'],
  help: 'extra',
  run: () => {},
  ...over,
});

class Catcher extends Component<{ onCatch: (error: Error) => void; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  componentDidCatch(error: Error) {
    this.props.onCatch(error);
  }
  render = () => (this.state.failed ? null : this.props.children);
}

afterEach(() => vi.restoreAllMocks());

describe('extra bindings', () => {
  it('runs an extra binding built from host data', async () => {
    const { km } = setup();
    const q = vi.fn();
    const user = userEvent.setup();
    render(<VimKeys keymap={km} host={{}} extra={[bind({ run: q })]} />);
    await user.keyboard('q');
    expect(q).toHaveBeenCalledTimes(1);
  });
  it('lets the keymap win on a key it uses in this view, and warns about nothing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { km, next } = setup();
    const dup = vi.fn();
    const user = userEvent.setup();
    render(<VimKeys keymap={km} host={{}} extra={[bind({ keys: 'j', run: dup })]} />);
    await user.keyboard('jj');
    expect(next).toHaveBeenCalledTimes(2);
    expect(dup).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
  it('runs an extra on a key the keymap uses only in other views', async () => {
    const inA = vi.fn();
    const extra = vi.fn();
    const km = defineKeymap({
      views: ['a', 'b'],
      modes: { normal: {} },
      bindings: [{ keys: 'j', modes: ['normal'], views: ['a'], help: 'next', run: inA }],
    });
    const user = userEvent.setup();
    const ui = (view: string) => (
      <VimKeys keymap={km} host={{}} view={view} extra={[bind({ keys: 'j', run: extra })]} />
    );
    const { rerender } = render(ui('a'));
    await user.keyboard('j');
    expect([inA.mock.calls.length, extra.mock.calls.length]).toEqual([1, 0]);
    rerender(ui('b'));
    await user.keyboard('j');
    expect([inA.mock.calls.length, extra.mock.calls.length]).toEqual([1, 1]);
  });
  it('lets the keymap win on a mode enter key too', async () => {
    const entered = vi.fn();
    const km = defineKeymap({
      modes: { normal: {}, edit: { enter: 'e' } },
      bindings: [],
    });
    const user = userEvent.setup();
    render(<VimKeys keymap={km} host={{}} extra={[bind({ keys: 'e', run: entered })]} />);
    await user.keyboard('e');
    expect(entered).not.toHaveBeenCalled();
  });
  it('follows a change of extra bindings between renders', async () => {
    const { km } = setup();
    const q = vi.fn();
    const w = vi.fn();
    const user = userEvent.setup();
    const view = render(<VimKeys keymap={km} host={{}} extra={[bind({ keys: 'q', run: q })]} />);
    view.rerender(<VimKeys keymap={km} host={{}} extra={[bind({ keys: 'w', run: w })]} />);
    await user.keyboard('qw');
    expect(q).not.toHaveBeenCalled();
    expect(w).toHaveBeenCalledTimes(1);
  });
  it('runs both the short binding and the after sequence', async () => {
    const { km, top1, top2 } = setup();
    const user = userEvent.setup();
    render(<VimKeys keymap={km} host={{}} />);
    await user.keyboard('g');
    expect([top1.mock.calls.length, top2.mock.calls.length]).toEqual([1, 0]);
    await user.keyboard('g');
    expect([top1.mock.calls.length, top2.mock.calls.length]).toEqual([1, 1]);
  });
  it('throws for an extra binding that names an unknown mode', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { km } = setup();
    let caught: unknown;
    render(
      <Catcher onCatch={(error) => (caught = error)}>
        <VimKeys keymap={km} host={{}} extra={[bind({ modes: ['nope'] })]} />
      </Catcher>,
    );
    expect(caught).toBeInstanceOf(KeymapError);
  });
});
