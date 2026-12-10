import { bindingLabel, keyLabel } from '@vimkit/react';

keyLabel('Escape'); // 'Esc'
bindingLabel({ keys: 'j', alt: ['ArrowDown'], modes: ['normal'], help: 'next' }); // 'j / arrowdown'
