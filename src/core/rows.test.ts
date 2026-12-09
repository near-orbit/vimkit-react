import { describe, expect, it } from 'vitest';
import { defineKeymap } from './keymap';
import { helpRows, helpSections, keyLabel, modeLabel, whichKeyRows } from './rows';

const run = () => {};
const km = defineKeymap({
  modes: { normal: {}, edit: { enter: 'e', label: 'Edit' } },
  bindings: [
    { keys: 'j', modes: ['normal'], help: 'next', run },
    { keys: ['g', 'g'], modes: ['normal'], help: 'top', run },
    { keys: 'Enter', modes: ['edit'], help: 'type', run },
  ],
});

describe('rows', () => {
  it('labels keys', () => {
    expect(keyLabel(['g', 'g'])).toBe('g g');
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

const viewKeymap = defineKeymap({
  views: ['gallery', 'image'],
  modes: { normal: {}, edit: { enter: 'e', label: 'Edit' } },
  bindings: [
    {
      keys: 'h',
      alt: ['ArrowLeft'],
      modes: ['normal'],
      views: ['gallery'],
      when: 'vim',
      help: 'left',
      section: 'Move',
      command: 'left',
    },
    {
      keys: 'Enter',
      modes: ['normal'],
      when: 'always',
      help: 'open',
      section: 'Move',
      command: 'open',
    },
    { keys: '1', modes: ['normal'], when: 'plain', help: 'rate 1', command: 'rate' },
    { keys: 'x', modes: ['normal'], views: ['image'], help: 'help only entry' },
    { keys: 'q', modes: ['normal'], help: 'quit', run },
  ],
});

describe('rows by view and vim state', () => {
  it('lists alternates after the first key', () => {
    expect(whichKeyRows(viewKeymap, 'normal', { view: 'gallery' })[0]).toEqual({
      keys: 'h / arrowleft',
      help: 'left',
    });
  });
  it('leaves out a binding of another view', () => {
    const rows = whichKeyRows(viewKeymap, 'normal', { view: 'image' });
    expect(rows.map((r) => r.help)).toEqual(['open', 'help only entry', 'quit', 'Edit']);
  });
  it('keeps always keys and plain keys, and drops vim keys, when vim is off', () => {
    const rows = whichKeyRows(viewKeymap, 'normal', { view: 'gallery', vim: false });
    expect(rows.map((r) => r.help)).toEqual(['open', 'rate 1']);
  });
  it('lists help-only entries', () => {
    expect(
      whichKeyRows(viewKeymap, 'normal', { view: 'image' }).some(
        (r) => r.help === 'help only entry',
      ),
    ).toBe(true);
  });
  it('says INSERT while typing', () => {
    expect(modeLabel(viewKeymap, 'normal', true)).toBe('INSERT');
    expect(modeLabel(viewKeymap, 'edit')).toBe('EDIT');
  });
  it('groups help by section in order of first appearance, unsectioned last', () => {
    const sections = helpSections(viewKeymap, { view: 'gallery' });
    expect(sections.map((s) => s.title)).toEqual(['Move', 'Other']);
  });
});
