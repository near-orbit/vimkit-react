import { isLive, liveWhen } from '@website_psychiatrist/vimkit-react';

liveWhen('plain', false); // true
isLive({ keys: 'j', modes: ['normal'], views: ['list'], help: 'next' }, { view: 'detail' }); // false
