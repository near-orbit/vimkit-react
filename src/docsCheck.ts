const SNIPPET_MARKER = /^<!-- snippet: (\S+) -->$/;
const NO_SNIPPET_MARKER = /^<!-- no-snippet: .+ -->$/;
const FENCE = /^```(\w*)\s*$/;
const FENCE_END = '```';
const TYPED_LANGUAGES = ['ts', 'tsx'];

/** Looks a snippet up by its path under docs/snippets; undefined when the file does not exist. */
export type ReadSnippet = (name: string) => string | undefined;

/**
 * Every ts or tsx block of a markdown page must be a copy of a file in docs/snippets, so the type
 * check of those files covers the page. Returns one message per block that is not.
 */
export function checkMarkdown(markdown: string, readSnippet: ReadSnippet): string[] {
  const lines = markdown.split('\n');
  const problems: string[] = [];
  let marker = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fence = FENCE.exec(line);
    if (!fence) {
      if (line.trim() !== '') marker = isMarker(line) ? line : '';
      continue;
    }
    const end = lines.indexOf(FENCE_END, i + 1);
    const body = lines.slice(i + 1, end).join('\n') + '\n';
    const at = `line ${i + 1}`;
    const name = SNIPPET_MARKER.exec(marker)?.[1];
    if (name) {
      const file = readSnippet(name);
      if (file === undefined) problems.push(`${at}: snippet file ${name} does not exist`);
      else if (file !== body) problems.push(`${at}: the block differs from snippet file ${name}`);
    } else if (!marker && TYPED_LANGUAGES.includes(fence[1]!)) {
      problems.push(`${at}: a ${fence[1]} block needs a snippet marker or a no-snippet reason`);
    }
    marker = '';
    i = end;
  }
  return problems;
}

const isMarker = (line: string): boolean =>
  SNIPPET_MARKER.test(line) || NO_SNIPPET_MARKER.test(line);
