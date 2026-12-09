import { parseKeys } from '@website_psychiatrist/vimkit-react';

parseKeys('j'); // the key j
parseKeys('G'); // Shift+G
parseKeys('ctrl+d'); // a chord with a modifier
parseKeys('g g'); // a sequence of two chords
parseKeys(['g', 'g']); // the same sequence as an array
parseKeys('enter'); // named keys may be written in lowercase too
parseKeys('arrowdown'); // the same key as 'ArrowDown'
