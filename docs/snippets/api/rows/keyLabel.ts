import { bindingLabel, keyLabel } from '@website_psychiatrist/vimkit-react';

keyLabel('Escape'); // 'Esc'
bindingLabel({ keys: 'j', alt: ['ArrowDown'], modes: ['normal'], help: 'next' }); // 'j / arrowdown'
