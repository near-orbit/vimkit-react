import { describe, expect, it } from 'vitest';
import { isLive, liveWhen } from './live';

const b = (over: object) => ({ keys: 'j', modes: ['normal'], help: 'x', ...over }) as never;

describe('liveWhen', () => {
  it.each([
    [undefined, true, true],
    [undefined, false, false],
    ['vim', true, true],
    ['vim', false, false],
    ['plain', true, false],
    ['plain', false, true],
    ['always', true, true],
    ['always', false, true],
  ])('when %s with vim %s is %s', (when, vim, expected) => {
    expect(liveWhen(when as never, vim as boolean)).toBe(expected);
  });
});

describe('isLive', () => {
  it('ignores the view when none is given', () => {
    expect(isLive(b({ views: ['a'] }), {})).toBe(true);
    expect(isLive(b({ views: ['a'] }), { view: null })).toBe(true);
  });
  it('needs the view to be listed', () => {
    expect(isLive(b({ views: ['a'] }), { view: 'b' })).toBe(false);
    expect(isLive(b({ views: ['a'] }), { view: 'a' })).toBe(true);
    expect(isLive(b({}), { view: 'b' })).toBe(true);
  });
  it('applies when with vim on by default', () => {
    expect(isLive(b({ when: 'plain' }), {})).toBe(false);
    expect(isLive(b({ when: 'plain' }), { vim: false })).toBe(true);
  });
});
