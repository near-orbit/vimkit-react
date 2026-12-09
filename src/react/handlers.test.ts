import { describe, expect, it } from 'vitest';
import { handlerOf } from './handlers';

const run = () => {};
const other = () => {};
const base = { keys: 'j', modes: ['normal'], help: 'x' };

describe('handlerOf', () => {
  it('prefers run', () => {
    expect(handlerOf({ ...base, run }, { go: other })).toBe(run);
  });
  it('resolves a command to its handler', () => {
    expect(handlerOf({ ...base, command: 'go' }, { go: other })).toBe(other);
  });
  it('gives undefined for a help-only binding or a missing handler', () => {
    expect(handlerOf(base, { go: other })).toBeUndefined();
    expect(handlerOf({ ...base, command: 'go' }, {})).toBeUndefined();
    expect(handlerOf({ ...base, command: 'go' })).toBeUndefined();
  });
});
