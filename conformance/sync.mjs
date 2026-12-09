// Usage: pnpm sync:vectors <vimkit commit>. Replaces vectors.json with the file at that commit, so the pin is explicit.
import { writeFile } from 'node:fs/promises';

const COMMIT = /^[0-9a-f]{40}$/;
const commit = process.argv[2];
if (!commit || !COMMIT.test(commit)) {
  console.error('sync:vectors needs the full 40-character vimkit commit: pnpm sync:vectors <commit>');
  process.exit(1);
}

const url = `https://raw.githubusercontent.com/Website-Psychiatrist/vimkit/${commit}/vectors/vectors.json`;
const response = await fetch(url);
if (!response.ok) {
  console.error(`could not fetch ${url}: ${response.status}`);
  process.exit(1);
}
const body = await response.text();
JSON.parse(body);
await writeFile(new URL('./vectors.json', import.meta.url), body);
console.log(`vectors.json is now from vimkit ${commit}; update the pin in conformance/README.md`);
