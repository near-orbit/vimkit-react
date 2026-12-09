import { describe, expect, it } from 'vitest';
import { parseKeys } from './parse';

describe('parseKeys', () => {
  it.each([
    ['j', ['J']],
    ['G', ['Shift+G']],
    ['g g', ['G', 'G']],
    [
      ['g', 'g'],
      ['G', 'G'],
    ],
    ['ctrl+d', ['Control+D']],
    ['Ctrl+Shift+k', ['Control+Shift+K']],
    ['cmd+s', ['Meta+S']],
    ['mod+s', ['Mod+S']],
    ['Enter', ['Enter']],
    ['esc', ['Escape']],
    ['Escape', ['Escape']],
    ['space', ['Space']],
    ['ArrowLeft', ['ArrowLeft']],
    ['?', ['?']],
    ['/', ['/']],
    ['3', ['3']],
    ['[', ['[']],
  ])('parses %j', (input, expected) => {
    expect(parseKeys(input as never)).toEqual(expected);
  });
  it('treats extra spaces as one separator', () => {
    expect(parseKeys('g   g')).toEqual(['G', 'G']);
  });
  it('rejects an empty key string', () => {
    expect(() => parseKeys('')).toThrow();
  });
});
