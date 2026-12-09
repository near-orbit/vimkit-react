import { checkKeymap } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/typing';

// Each conflict names its cell: view, mode, vim and typing. The typing cell has mode ''.
checkKeymap(keymap).filter((conflict) => conflict.typing); // []
