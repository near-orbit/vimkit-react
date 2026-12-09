import { describe, expect, it } from 'vitest';
import * as api from './index';

const apiPage =
  Object.values(
    import.meta.glob('../docs/api.md', { query: '?raw', import: 'default', eager: true }),
  )[0] ?? '';

// A heading may cover several names: `### steps and triggers`.
const headingWords = new Set(
  apiPage
    .split('\n')
    .filter((line) => line.startsWith('#'))
    .flatMap((line) => line.replace(/^#+\s*/, '').split(/[\s,]+/)),
);

describe('docs/api.md', () => {
  for (const name of Object.keys(api))
    it(`has a heading for ${name}`, () => {
      expect(headingWords.has(name)).toBe(true);
    });
});
