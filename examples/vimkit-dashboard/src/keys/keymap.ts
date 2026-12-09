import { defineKeymap, type Binding } from '@website_psychiatrist/vimkit-react'
import type { KeysHost } from './host'

const TABLES = ['tasks', 'users']
const LISTING = ['normal', 'edit', 'decide']

const SECTION = { move: 'Move', go: 'Go to', act: 'Act', app: 'App' }

const goTo = (
  letter: string,
  command: string,
  help: string
): Binding<KeysHost> => ({
  keys: `g ${letter}`,
  modes: ['normal'],
  help,
  section: SECTION.go,
  command,
})

/** One table feeds the key handling, the which-key panel, the help sheet and the mode chip. */
export const keymap = defineKeymap<KeysHost>({
  views: ['dashboard', 'tasks', 'users', 'chats', 'apps'],
  modes: {
    normal: {},
    edit: { enter: 'e', label: 'edit' },
    decide: { enter: 'd', label: 'decide' },
  },
  bindings: [
    {
      keys: 'j',
      alt: ['ArrowDown'],
      modes: LISTING,
      views: TABLES,
      count: true,
      help: 'next row',
      section: SECTION.move,
      command: 'down',
    },
    {
      keys: 'k',
      alt: ['ArrowUp'],
      modes: LISTING,
      views: TABLES,
      count: true,
      help: 'previous row',
      section: SECTION.move,
      command: 'up',
    },
    // With vim keys off the arrows stay, as plain bindings.
    {
      keys: 'ArrowDown',
      modes: LISTING,
      views: TABLES,
      when: 'plain',
      help: 'next row',
      section: SECTION.move,
      command: 'down',
    },
    {
      keys: 'ArrowUp',
      modes: LISTING,
      views: TABLES,
      when: 'plain',
      help: 'previous row',
      section: SECTION.move,
      command: 'up',
    },
    {
      keys: 'g g',
      modes: LISTING,
      views: TABLES,
      help: 'first row',
      section: SECTION.move,
      command: 'top',
    },
    {
      keys: 'G',
      modes: LISTING,
      views: TABLES,
      count: true,
      help: 'last row, or row N',
      section: SECTION.move,
      command: 'bottom',
    },
    {
      keys: 'Enter',
      modes: ['normal'],
      views: TABLES,
      when: 'always',
      help: 'open the row',
      section: SECTION.act,
      command: 'open',
    },
    {
      keys: 'x',
      modes: ['normal'],
      views: TABLES,
      help: 'select the row',
      section: SECTION.act,
      command: 'select',
    },
    {
      keys: 'Enter',
      modes: ['edit'],
      views: TABLES,
      when: 'always',
      help: 'edit the row',
      section: SECTION.act,
      command: 'open',
    },
    {
      keys: 'n',
      modes: ['edit'],
      views: TABLES,
      help: 'new row',
      section: SECTION.act,
      command: 'create',
    },
    {
      keys: 'a',
      modes: ['decide'],
      views: TABLES,
      help: 'approve',
      section: SECTION.act,
      command: 'approve',
    },
    {
      keys: 'x',
      modes: ['decide'],
      views: TABLES,
      help: 'delete',
      section: SECTION.act,
      confirm: { prompt: 'Delete the selected tasks?' },
      command: 'remove',
    },
    goTo('d', 'goDashboard', 'dashboard'),
    goTo('t', 'goTasks', 'tasks'),
    goTo('u', 'goUsers', 'users'),
    goTo('c', 'goChats', 'chats'),
    {
      keys: '/',
      modes: ['normal'],
      help: 'search',
      section: SECTION.app,
      command: 'search',
    },
    {
      keys: '?',
      modes: ['normal'],
      when: 'always',
      help: 'help',
      section: SECTION.app,
      command: 'help',
    },
  ],
})
