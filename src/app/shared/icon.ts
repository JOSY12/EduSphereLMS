import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
const PATHS: Record<string, string> = {
  plus: 'M12 5v14M5 12h14',
  home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  book: 'M12 5C8 2 4 3 2 4v16c3-2 7-1 10 1 3-2 7-3 10-1V4c-3-2-7-1-10 1Zm0 0v16',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  chart: 'M4 3v17h17M8 16v-5m5 5V7m5 9V4',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  note: 'M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h5',
  settings:
    'm9 3-1 3-3 1-2 3 2 3 1 4 3 1 3 3 3-3 4-1 1-4 2-3-2-3-4-1-1-3zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  diagonal: 'M5 19 19 5M5 5h14v14',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  check: 'm5 12 4 4L20 5',
  close: 'm6 6 12 12M6 18 18 6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  play: 'm8 4 12 8-12 8z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6l4 2',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  upload: 'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18',
  target:
    'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  chevron: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7',
  award: 'M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0M8 12 6 22l6-3 6 3-2-10',
  github:
    'M9 19c-5 1-5-2-7-3m14 6v-4a4 4 0 0 0-1-3c4-.5 6-2 6-6a5 5 0 0 0-1.5-3.5 5 5 0 0 0-.1-3.5S18 1.5 15 3a14 14 0 0 0-6 0C6 1.5 4.5 2 4.5 2A5 5 0 0 0 4.4 5.5 5 5 0 0 0 3 9c0 4 2 5.5 6 6a4 4 0 0 0-1 3v4',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v6m0-10h.01',
};
@Component({
  selector: 'ui-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template:
    '<svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="path()"/></svg>',
  styles:
    ':host{display:inline-flex;align-items:center;flex-shrink:0;line-height:1}svg{display:block}',
})
export class Icon {
  readonly name = input('book');
  readonly size = input(20);
  readonly path = computed(() => PATHS[this.name()] || PATHS['book']);
}
