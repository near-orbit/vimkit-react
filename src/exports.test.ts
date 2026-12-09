import { describe, expect, it } from 'vitest';
import {
  extendKeymap,
  isField,
  isLive,
  liveWhen,
  parseKeys,
  useVimKeys,
  type Commands,
  type Handler,
} from './index';

describe('the package entry', () => {
  it('exports what a host needs to write its own adapter and checks', () => {
    for (const fn of [extendKeymap, isField, isLive, liveWhen, parseKeys, useVimKeys])
      expect(fn).toBeTypeOf('function');
  });
  it('exports the Commands and Handler types', () => {
    const open: Handler<object> = () => false;
    const commands: Commands<object> = { open };
    expect(Object.keys(commands)).toEqual(['open']);
  });
});
