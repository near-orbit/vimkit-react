import { act, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import vectorFile from '../conformance/vectors.json';
import { defineKeymap, VimKeys, useVim, type Commands, type Keymap } from './index';

interface Fired {
  command: string;
  count: number;
  counted?: boolean;
}
interface Expected {
  mode: string;
  count: number;
  pending: string | null;
  fired: Fired[];
  consumed?: boolean;
}
type Step = { expect: Expected } & (
  | { key: string }
  | { wait: number }
  | { typing: boolean }
  | { enabled: boolean }
  | { view: string }
  | { vim: boolean }
);
const vectors = vectorFile as unknown as {
  keymap: Parameters<typeof defineKeymap>[0] & { bindings: { command: string }[] };
  cases: { name: string; steps: Step[] }[];
};

/** How user-event spells the named keys of the notation; any other key is typed as written. */
const NAMED_KEYS: Record<string, string> = {
  escape: '{Escape}',
  enter: '{Enter}',
  tab: '{Tab}',
  space: ' ',
  arrowleft: '{ArrowLeft}',
  arrowright: '{ArrowRight}',
  arrowup: '{ArrowUp}',
  arrowdown: '{ArrowDown}',
};
const MODIFIERS: Record<string, string> = {
  ctrl: 'Control',
  shift: 'Shift',
  alt: 'Alt',
  meta: 'Meta',
};

/** `ctrl+f` becomes `{Control>}f{/Control}`; `shift+g` types the capital, as a keyboard would. */
function typedChord(chord: string): string {
  const parts = chord.split('+');
  const key = parts.pop() ?? '';
  const mods = parts.map((m) => MODIFIERS[m] ?? m);
  const text = NAMED_KEYS[key] ?? (mods.includes('Shift') ? key.toUpperCase() : key);
  return mods.reduce((typed, m) => `{${m}>}${typed}{/${m}}`, text);
}

const MODIFIER_KEYS = ['Control', 'Shift', 'Alt', 'Meta'];

/** The real `defaultPrevented` of the last non-modifier keydown, read where the event is dispatched. */
function watchConsumed() {
  const dispatch = EventTarget.prototype.dispatchEvent;
  let consumed: boolean | undefined;
  const spy = vi.spyOn(EventTarget.prototype, 'dispatchEvent').mockImplementation(function (
    this: EventTarget,
    event: Event,
  ) {
    const result = dispatch.call(this, event);
    if (event.type === 'keydown' && !MODIFIER_KEYS.includes((event as KeyboardEvent).key))
      consumed = event.defaultPrevented;
    return result;
  });
  return {
    last: () => consumed,
    reset: () => (consumed = undefined),
    stop: () => spy.mockRestore(),
  };
}

function runCase(steps: Step[]) {
  const fired: Fired[] = [];
  const keymap = defineKeymap(vectors.keymap) as Keymap<unknown>;
  const commands: Commands<unknown> = Object.fromEntries(
    vectors.keymap.bindings.map(({ command }) => [
      command,
      (ctx) => void fired.push({ command, count: ctx.count, counted: ctx.counted }),
    ]),
  );
  const seen: { mode: string; count: number; pending: string | null }[] = [];
  const Probe = () => {
    const { state } = useVim();
    seen.push({ mode: state.mode, count: state.count, pending: state.pending?.prompt ?? null });
    return null;
  };
  const settings = { enabled: true, view: undefined as string | undefined, vim: true };
  const ui = () => (
    <VimKeys keymap={keymap} host={{}} commands={commands} {...settings}>
      <Probe />
    </VimKeys>
  );
  const view = render(ui());
  const field = document.body.appendChild(document.createElement('input'));
  const user = userEvent.setup({ delay: null, advanceTimers: vi.advanceTimersByTime });
  const consumed = watchConsumed();

  const apply = async (step: Step) => {
    if ('key' in step) {
      for (const chord of step.key.split(' ')) await user.keyboard(typedChord(chord));
      return;
    }
    act(() => {
      if ('wait' in step) vi.advanceTimersByTime(step.wait);
      else if ('typing' in step) {
        if (step.typing) field.focus();
        else field.blur();
      } else {
        if ('enabled' in step) settings.enabled = step.enabled;
        if ('view' in step) settings.view = step.view;
        if ('vim' in step) settings.vim = step.vim;
        view.rerender(ui());
      }
    });
  };

  return {
    async run(step: Step, label: string) {
      fired.length = 0;
      consumed.reset();
      await apply(step);
      const { fired: want, consumed: wantConsumed, ...state } = step.expect;
      expect(seen.at(-1), `${label}: state`).toEqual(state);
      expect(fired, `${label}: fired`).toEqual(want);
      if (wantConsumed !== undefined)
        expect(consumed.last(), `${label}: consumed`).toBe(wantConsumed);
    },
    done: () => {
      consumed.stop();
      field.remove();
    },
  };
}

describe('shared conformance vectors', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Testing Library waits on a real timer after each user-event call unless it sees a `jest` with fake timers.
    vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('has the cases the pinned vimkit commit ships', () => {
    expect(vectors.cases).toHaveLength(30);
  });

  it.each(vectors.cases.map((c) => [c.name, c.steps] as const))('%s', async (_name, steps) => {
    const session = runCase(steps);
    try {
      for (const [i, step] of steps.entries()) await session.run(step, `step ${i + 1}`);
    } finally {
      session.done();
    }
  });
});
