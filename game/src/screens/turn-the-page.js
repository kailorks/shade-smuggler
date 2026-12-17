// Puts a page over the square and takes it away again.
import { titlePage } from './title-page.js';
import { drawMap, mapPage } from './map-of-the-squares.js';
import { drawReport, reportPage } from './report-at-the-end-of-a-day.js';
import { drawWatch, watchPage } from './know-the-watch.js';
import { pausePage } from './pause-page.js';

const PAGES = { title: [titlePage], map: [mapPage, drawMap], report: [reportPage, drawReport], watch: [watchPage, drawWatch], pause: [pausePage] };
const root = document.querySelector('#page');

export function showPage(name, about) {
  const [write, draw] = PAGES[name];
  root.innerHTML = write(about);
  root.className = `on-${name}`;
  root.hidden = false;
  draw?.(root, about);
  root.querySelector('.main')?.focus({ preventScroll: true });
}

export function hidePage() {
  root.hidden = true;
  root.innerHTML = '';
}
