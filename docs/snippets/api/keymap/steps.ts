import { steps, triggers } from '@website_psychiatrist/vimkit-react';

steps('g G'); // ['g', 'shift+g'], lowercased, one entry per chord
triggers({ keys: 'j', alt: ['ArrowDown'], modes: ['normal'], help: 'next' }); // [['j'], ['arrowdown']]
