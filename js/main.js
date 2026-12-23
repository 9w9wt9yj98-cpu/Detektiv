// Detektiv – startpunkt och enkel hash-router.
import { visaMeny } from './vyer/meny.js';
import { visaPresentation } from './vyer/presentation.js';
import { visaUtredning } from './vyer/utredning.js';
import { visaUpplosning } from './vyer/upplosning.js';
import { stangAllaModaler, esc } from './vyer/gemensamt.js';

const app = document.getElementById('app');
let aktiv = null; // aktuell vy med ev. städfunktion
let routeId = 0;

async function route() {
  const nr = ++routeId;
  const avbruten = () => nr !== routeId;
  const delar = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  try { aktiv?.(); } catch (e) { console.error(e); }
  aktiv = null;
  stangAllaModaler();
  window.scrollTo(0, 0);
  try {
    let ny = null;
    if (delar[0] === 'fall' && delar[1]) {
      const id = decodeURIComponent(delar[1]);
      if (delar[2] === 'utred') ny = await visaUtredning(app, id, { avbruten });
      else if (delar[2] === 'upplosning') ny = await visaUpplosning(app, id);
      else ny = await visaPresentation(app, id);
    } else ny = await visaMeny(app);
    if (avbruten()) { try { ny?.(); } catch (e) { console.error(e); } return; }
    aktiv = ny;
  } catch (e) {
    if (avbruten()) return;
    console.error(e);
    app.innerHTML = `<div class="sida"><div class="papperskort"><h2>Akten kunde inte öppnas</h2><p>${esc(e.message)}</p><a class="knapp massing" href="#/">Till fallmenyn</a></div></div>`;
  } finally {
    if (!avbruten()) window.__detektivStartad = true; // stänger av reserven i index.html
  }
}
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:' && !/[?&]nosw/.test(location.search)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('SW', e)));
}
