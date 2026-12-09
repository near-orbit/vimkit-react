import { isField, SEQUENCE_MS } from '@website_psychiatrist/vimkit-react';

isField(document.activeElement); // true in an input, textarea, select or contenteditable
SEQUENCE_MS; // 1000: how long a half-typed sequence waits
