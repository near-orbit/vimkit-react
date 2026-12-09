import { describe, expect, it } from 'vitest';
import { checkMarkdown } from './docsCheck';

const pages = import.meta.glob(['../docs/**/*.md', '../README.md'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const snippets = import.meta.glob('../docs/snippets/**/*', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const readSnippet = (name: string) => snippets[`../docs/snippets/${name}`];

const FENCE = '```';
const block = (code: string, marker = '<!-- snippet: hello.tsx -->') =>
  `${marker}\n${FENCE}tsx\n${code}${FENCE}\n`;
const fixtures = (name: string) => (name === 'hello.tsx' ? 'const a = 1;\n' : undefined);

describe('checkMarkdown', () => {
  it('accepts an exact copy of the snippet file', () => {
    expect(checkMarkdown(block('const a = 1;\n'), fixtures)).toEqual([]);
  });
  it('rejects a block edited by hand', () => {
    expect(checkMarkdown(block('const a = 2;\n'), fixtures)).toEqual([
      'line 2: the block differs from snippet file hello.tsx',
    ]);
  });
  it('rejects a marker whose file is missing', () => {
    expect(checkMarkdown(block('x\n', '<!-- snippet: gone.tsx -->'), fixtures)).toEqual([
      'line 2: snippet file gone.tsx does not exist',
    ]);
  });
  it('rejects a tsx block without a marker', () => {
    expect(checkMarkdown(`${FENCE}tsx\nconst a = 1;\n${FENCE}\n`, fixtures)).toEqual([
      'line 1: a tsx block needs a snippet marker or a no-snippet reason',
    ]);
  });
  it('accepts a block marked no-snippet and plain shell blocks', () => {
    const page = `${block('whatever\n', '<!-- no-snippet: shows a broken call on purpose -->')}\n${FENCE}sh\npnpm add x\n${FENCE}\n`;
    expect(checkMarkdown(page, fixtures)).toEqual([]);
  });
});

describe('the real pages', () => {
  it('finds the pages and the snippets', () => {
    expect(Object.keys(pages)).toContain('../README.md');
    expect(Object.keys(snippets).length).toBeGreaterThan(0);
  });
  for (const [path, markdown] of Object.entries(pages))
    it(`${path} has only snippet blocks that match their files`, () => {
      expect(checkMarkdown(markdown, readSnippet)).toEqual([]);
    });
});
