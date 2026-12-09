import { validateBinding } from '@website_psychiatrist/vimkit-react';

const def = { views: ['list'], modes: { normal: {} } };
validateBinding(def, { keys: 'j', modes: ['normal'], help: 'next' }); // returns nothing
