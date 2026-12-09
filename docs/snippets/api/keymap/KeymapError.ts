import { defineKeymap, KeymapError } from '@website_psychiatrist/vimkit-react';

try {
  defineKeymap({ modes: { normal: {} }, bindings: [{ keys: 'j', modes: ['gone'], help: 'x' }] });
} catch (error) {
  if (error instanceof KeymapError) console.log(error.message); // names the unknown mode
}
