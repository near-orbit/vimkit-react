import { isLive, liveWhen } from '@vimkit/react';

liveWhen('plain', false); // true
isLive({ keys: 'j', modes: ['normal'], views: ['list'], help: 'next' }, { view: 'detail' }); // false
