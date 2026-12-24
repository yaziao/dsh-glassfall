import { Overlay } from './overlay.js';
import { SettingsPage } from './settings-page.js';

export const name = 'dsh-glassfall';
export const inject = ['slots'];

export function apply(ctx) {
  console.log('[dsh-glassfall] loaded');
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'dsh-glassfall',
  }, Overlay));
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'glassfall',
    order: 40,
    label: () => '窗玻璃',
  }, SettingsPage));
}
