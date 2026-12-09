import { describe, expect, it } from 'vitest';
import { defineKeymap } from './keymap';
import { helpRows, keyLabel, modeLabel, whichKeyRows } from './rows';

const run = () => {};
const km = defineKeymap({
  modes: { normal: {}, edit: { enter: 'E', label: 'Edit' } },
  bindings: [
    { keys: 'J', modes: ['normal'], help: 'next', run },
    { keys: ['G', 'G'], modes: ['normal'], help: 'top', run },
    { keys: 'Enter', modes: ['edit'], help: 'type', run },
  ],
});

describe('rows', () => {
  it('labels keys', () => {
    expect(keyLabel(['G', 'G'])).toBe('g g');
    expect(keyLabel('Escape')).toBe('Esc');
  });
  it('labels a mode', () => {
    expect(modeLabel(km, 'normal')).toBe('NORMAL');
    expect(modeLabel(km, 'edit')).toBe('EDIT');
  });
  it('lists the home mode with the keys that enter other modes', () => {
    expect(whichKeyRows(km, 'normal')).toEqual([
      { keys: 'j', help: 'next' },
      { keys: 'g g', help: 'top' },
      { keys: 'e', help: 'Edit' },
    ]);
  });
  it('lists another mode with Esc to go home', () => {
    expect(whichKeyRows(km, 'edit')).toEqual([
      { keys: 'enter', help: 'type' },
      { keys: 'Esc', help: 'normal' },
    ]);
  });
  it('lists every mode for help', () => {
    expect(helpRows(km).map((s) => s.title)).toEqual(['NORMAL', 'EDIT']);
  });
});
