// The one Vite feature the docs test uses; vitest provides it at run time.
interface ImportMeta {
  glob(
    pattern: string | string[],
    options: { query: '?raw'; import: 'default'; eager: true },
  ): Record<string, string>;
}
