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
    expect(whichKeyRows(km, 'normal').map(({ keys, help }) => ({ keys, help }))).toEqual([
      { keys: 'j', help: 'next' },
      { keys: 'g g', help: 'top' },
      { keys: 'e', help: 'Edit' },
    ]);
  });
  it('lists another mode with Esc to go home', () => {
    expect(whichKeyRows(km, 'edit').map(({ keys, help }) => ({ keys, help }))).toEqual([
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
    expect(whichKeyRows(viewKeymap, 'normal', { view: 'gallery' })[0]).toMatchObject({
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

const asWritten = defineKeymap({
  modes: { normal: {}, edit: { enter: 'e', label: 'Edit' } },
  bindings: [
    { keys: 'ctrl+d', alt: ['ArrowLeft'], modes: ['normal'], when: 'always', help: 'down', run },
    { keys: 'g g', modes: ['normal'], help: 'top', run },
    { keys: 'Enter', modes: ['edit'], inFields: true, help: 'save', run },
    { keys: 'j', modes: ['edit'], help: 'next', run },
  ],
});

describe('rows for a help screen', () => {
  it('keep every trigger as written, keys first then alternates', () => {
    const [down, top] = whichKeyRows(asWritten, 'normal');
    expect(down?.triggers).toEqual(['ctrl+d', 'ArrowLeft']);
    expect(top?.triggers).toEqual(['g g']);
  });
  it('carry when and the binding', () => {
    const [down, top] = whichKeyRows(asWritten, 'normal');
    expect(down?.when).toBe('always');
    expect(top?.when).toBe('vim');
    expect(down?.binding).toBe(asWritten.bindings[0]);
  });
  it('run each trigger through format before joining', () => {
    const capitalise = (w: string) => w.replace(/^ctrl\+/, 'Ctrl-').replace(/^arrow/i, 'Arrow');
    const [down] = whichKeyRows(asWritten, 'normal', { format: capitalise });
    expect(down?.keys).toBe('Ctrl-d / ArrowLeft');
    expect(down?.triggers).toEqual(['ctrl+d', 'ArrowLeft']);
  });
  it('leave out the Esc row on request', () => {
    expect(whichKeyRows(asWritten, 'edit').map((r) => r.help)).toEqual(['next', 'normal']);
    expect(whichKeyRows(asWritten, 'edit', { esc: false }).map((r) => r.help)).toEqual(['next']);
  });
  it('list the inFields bindings of a mode only when typing is true', () => {
    expect(whichKeyRows(asWritten, 'edit', { typing: true }).map((r) => r.help)).toEqual(['save']);
    expect(whichKeyRows(asWritten, 'edit', { typing: false }).map((r) => r.help)).toEqual([
      'next',
      'normal',
    ]);
  });
  it('list an inFields binding while typing whatever its modes say', () => {
    const km = defineKeymap({
      modes: { normal: {}, edit: { enter: 'e' } },
      bindings: [
        { keys: 'Escape', modes: [], inFields: true, help: 'blur', run },
        { keys: 'Enter', modes: ['normal'], inFields: true, help: 'save', run },
        { keys: 'j', modes: ['normal'], help: 'next', run },
      ],
    });
    for (const mode of ['normal', 'edit'])
      expect(whichKeyRows(km, mode, { typing: true }).map((r) => r.help)).toEqual(['blur', 'save']);
    expect(whichKeyRows(km, 'normal').map((r) => r.help)).toEqual(['next', 'edit']);
  });
  it('pass the options through helpSections and carry when on each row', () => {
    const upper = (w: string) => w.toUpperCase();
    const rows = helpSections(asWritten, { format: upper }).flatMap((s) => s.rows);
    expect(rows.map((r) => r.keys)).toEqual(['CTRL+D / ARROWLEFT', 'G G', 'J']);
    expect(rows.map((r) => r.when)).toEqual(['always', 'vim', 'vim']);
    expect(
      helpSections(asWritten, { typing: true }).flatMap((s) => s.rows.map((r) => r.help)),
    ).toEqual(['save']);
  });
});
