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
    ['arrowleft', ['ArrowLeft']],
    ['arrowright', ['ArrowRight']],
    ['arrowup', ['ArrowUp']],
    ['arrowdown', ['ArrowDown']],
    ['home', ['Home']],
    ['end', ['End']],
    ['pageup', ['PageUp']],
    ['pagedown', ['PageDown']],
    ['backspace', ['Backspace']],
    ['delete', ['Delete']],
    ['escape', ['Escape']],
    ['enter', ['Enter']],
    ['tab', ['Tab']],
    ['ctrl+arrowleft', ['Control+ArrowLeft']],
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
