import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useHotkey } from '@tanstack/react-hotkeys';
import { describe, expect, it, vi } from 'vitest';

function Both({ one, two }: { one: () => void; two: () => void }) {
  useHotkey('G', one);
  useHotkey(['G', 'G'], two, { timeout: 1000 });
  return null;
}

describe('TanStack 0.35.0: a chord and a sequence that starts with it', () => {
  it('records what fires when g is typed once, then twice', async () => {
    const one = vi.fn();
    const two = vi.fn();
    const user = userEvent.setup();
    render(<Both one={one} two={two} />);
    await user.keyboard('g');
    const afterOne = { one: one.mock.calls.length, two: two.mock.calls.length };
    await user.keyboard('g');
    const afterTwo = { one: one.mock.calls.length, two: two.mock.calls.length };
    // The chord fires at once on the first g; the second g completes the sequence and does not fire the chord again.
    expect({ afterOne, afterTwo }).toEqual({
      afterOne: { one: 1, two: 0 },
      afterTwo: { one: 1, two: 1 },
    });
  });
});
