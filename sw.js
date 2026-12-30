// Service worker: delar upp cachen i en lätt appkärna (uppdateras vid varje release) och en
// långlivad resurscache för 3D-modeller, texturer och bilder (hämtas vid behov och ligger kvar mellan releaser).
const VERSION = 'detektiv-v74';
const RESURSER = 'detektiv-resurser-v2';
const FILER = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/stil.css',
  './js/ljud.js',
  './js/main.js',
  './js/mekaniker/bildjamforelse.js',
  './js/mekaniker/index.js',
  './js/mekaniker/jamfor.js',
  './js/mekaniker/logikrutnat.js',
  './js/mekaniker/tidslinje.js',
  './js/motor/fall.js',
  './js/motor/forhor.js',
  './js/motor/lagring.js',
  './js/motor/losare.js',
  './js/motor/poang.js',
  './js/motor/vagledning.js',
  './js/tre/film.js',
  './js/tre/foremal/belysning.js',
  './js/tre/foremal/byggdelar.js',
  './js/tre/foremal/fjall.js',
  './js/tre/foremal/grund.js',
  './js/tre/foremal/gruva.js',
  './js/tre/foremal/index.js',
  './js/tre/foremal/mobler.js',
  './js/tre/foremal/observatorium.js',
  './js/tre/foremal/personer.js',
  './js/tre/foremal/skepp.js',
  './js/tre/foremal/slott.js',
  './js/tre/foremal/smasaker.js',
  './js/tre/foremal/snickeri.js',
  './js/tre/foremal/teater.js',
  './js/tre/foremal/ute.js',
  './js/tre/hjalp.js',
  './js/tre/hus.js',
  './js/tre/inredning.js',
  './js/tre/kontroller.js',
  './js/tre/lov.js',
  './js/tre/mattor.js',
  './js/tre/modeller.js',
  './js/tre/modelltabell.js',
  './js/tre/motor3d.js',
  './js/tre/natur.js',
  './js/tre/personmodell.js',
  './js/tre/rumsljus.js',
  './js/tre/stamning.js',
  './js/tre/stil.js',
  './js/tre/texturer.js',
  './js/tre/ytor.js',
  './js/version.js',
  './js/vyer/anklagelse.js',
  './js/vyer/anteckningsbok.js',
  './js/vyer/forhor.js',
  './js/vyer/gemensamt.js',
  './js/vyer/handledning.js',
  './js/vyer/meny.js',
  './js/vyer/presentation.js',
  './js/vyer/salosdu.js',
  './js/vyer/slutsatser.js',
  './js/vyer/upplosning.js',
  './js/vyer/utredning.js',
  './vendor/three/three.module.min.js',
  './vendor/three/addons/loaders/GLTFLoader.js',
  './vendor/three/addons/utils/BufferGeometryUtils.js',
  './vendor/three/addons/utils/SkeletonUtils.js',
  './fall/brudskalen.json',
  './fall/fjallgarden-1968.json',
  './fall/fyren-pa-graskar.json',
  './fall/gront-black.json',
  './fall/halsbandet-pa-ekbacka.json',
  './fall/index.json',
  './fall/klockan-i-observatoriet.json',
  './fall/kvart-i-elva.json',
  './fall/lada-sju.json',
  './fall/middagen-pa-solglantan.json',
  './fall/nattaget-mot-narvik.json',
  './fall/nyarsnatten-pa-vitanas.json',
  './fall/sista-akten.json',
  './ikoner/favicon.png',
  './ikoner/ikon-180.png',
  './ikoner/ikon-192.png',
  './ikoner/ikon-512.png',
  './ikoner/ikon-maskable-512.png',
];

const arTungResurs = (pathname) => /\/(modeller|texturer|bilder)\//.test(pathname);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILER)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((n) => n !== VERSION && n !== RESURSER).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Tunga resurser (modeller, texturer, omslagsbilder): cache först i den långlivade resurscachen, så att mobilen
// slipper hämta ~12 MB på nytt efter varje kod- eller textuppdatering.
// Appkärna och fall-JSON: nätet först med 4 s tidsgräns (cache: 'no-cache' hindrar blandning av gamla/nya moduler)
// och sparad kopia som reserv offline.
const VANTA_MS = 4000;
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  if (arTungResurs(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(RESURSER);
      const sparad = await c.match(e.request, { ignoreSearch: true });
      if (sparad) return sparad;
      const svar = await fetch(e.request);
      if (svar.ok) c.put(e.request, svar.clone()).catch(() => {});
      return svar;
    })());
    return;
  }

  e.respondWith((async () => {
    const natet = fetch(e.request, { cache: 'no-cache' }).then((svar) => {
      if (svar.ok) { const kopia = svar.clone(); caches.open(VERSION).then((c) => c.put(e.request, kopia)).catch(() => {}); }
      return svar;
    });
    natet.catch(() => {});
    const tidsgrans = new Promise((r) => setTimeout(r, VANTA_MS, null));
    try {
      const svar = await Promise.race([natet, tidsgrans]);
      if (svar?.ok) return svar;
      const sparad = await caches.match(e.request, { ignoreSearch: true });
      return sparad || svar || natet;
    } catch { /* nätet svarade inte – prova cachen */ }
    const sparad = await caches.match(e.request, { ignoreSearch: true });
    return sparad || natet;
  })());
});
