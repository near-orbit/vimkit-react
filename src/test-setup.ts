import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library only auto-cleans when vitest globals are on; without it each test leaks its registrations.
afterEach(cleanup);

// jsdom does not implement isContentEditable, which TanStack and VimKeys both read in real browsers.
if (!('isContentEditable' in HTMLElement.prototype)) {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', {
    get() {
      return (
        (this as HTMLElement).closest('[contenteditable]:not([contenteditable="false"])') !== null
      );
    },
  });
}
