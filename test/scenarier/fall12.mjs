// Fall 12 – Klockan i observatoriet: fyra sammanhängande rum (kupolen, räknekammaren, instrumentverkstaden,
// portvaktsstugan), båda mekanikerna (dokument med stjärntidsomräkning + förfalskad loggrad och tidslinje med
// gångtider, motsägelser och prövning), sju slutsatser, ledtråd, fel och rätt anklagelse.
import { assert, vanta, nySida, bild, undersok, inspektera, stangKort, gaTill, startaFall, oppnaBok, stangBok, besvaraSlutsatser, prova, anklaga, upplosning, raknare } from '../hjalp.mjs';
const ID = 'klockan-i-observatoriet';

async function hittaAllt(p) {
  await undersok(p, 'kroppen', -1.1, -0.3); await bild(p, 'f12-kroppen'); await stangKort(p);
  for (const o of ['motvikt', 'teleskop', 'stjarnur', 'kronograf', 'pulpet', 'instruktion', 'hallberg']) {
    await inspektera(p, o); await stangKort(p);
  }
  await gaTill(p, 'trappdorr', 'raknekammaren');
  await vanta(400); await bild(p, 'f12-raknekammaren');
  for (const o of ['kva_brev', 'skiss', 'avhandling', 'penna', 'mikroskop', 'klara_brev', 'nystrom', 'klara', 'normalur']) {
    await inspektera(p, o); await stangKort(p);
  }
  await gaTill(p, 'verkdorr', 'verkstaden');
  await vanta(400); await bild(p, 'f12-verkstaden');
  for (const o of ['svarv', 'kvitto', 'ekstrom']) {
    await inspektera(p, o); await stangKort(p);
  }
  await gaTill(p, 'rakdorr', 'raknekammaren');
  await gaTill(p, 'portdorr', 'portstugan');
  await vanta(500); await bild(p, 'f12-portstugan');
  for (const o of ['portlogg', 'blom', 'rydberg', 'astrom']) {
    await inspektera(p, o); await stangKort(p);
  }
}

async function valj(p, id) {
  const dok = await p.evaluate((id) => {
    const m = window.__detektiv.f.moment.find((x) => x.id === 'dokumenten');
    return m.payload.dokument.find((d) => d.stycken.some((s) => s.id === id))?.id || null;
  }, id);
  if (dok) { await p.locator(`[data-dok="${dok}"]`).click(); await vanta(120); }
  const b = p.locator(`.jf-post[data-id="${id}"]`);
  if (!(await b.isVisible())) await p.locator('.jf-fynd summary').click();
  await b.click(); await vanta(120);
}
async function invandDok(p, a, b) {
  await valj(p, a); await valj(p, b);
  await p.locator('[data-invand]').click(); await vanta(300);
  return p.locator('.jf-besked').innerText();
}
const tlBesked = (p) => p.locator('.tidslinje .bj-besked-ruta').innerText();
async function lagg(p, kort, person) {
  await p.locator(`[data-kort="${kort}"]`).click(); await vanta(120);
  await p.locator(`[data-lagg="${person}"]`).click(); await vanta(160);
  return tlBesked(p);
}

export async function ratt(browser, mobil = true) {
  const p = await nySida(browser, mobil, 'f12-ratt');
  await startaFall(p, ID);
  await bild(p, 'f12-kupolen');
  // Räknekammaren är låst tills mordvapnet (motvikten) är undersökt
  await inspektera(p, 'trappdorr');
  assert.match(await p.locator('.modal-bakgrund.oppen').innerText(), /Undersök mordvapnet/);
  await stangKort(p);
  await hittaAllt(p);
  const [, a, b] = (await raknare(p)).match(/(\d+)\/(\d+)/);
  assert.equal(a, b, 'allt borde vara hittat: ' + a + '/' + b);

  // Mekanik 1: Dokumenten (stjärntid, kronograf, förfalskad loggrad + extra invändning)
  await oppnaBok(p, 'mek:dokumenten');
  await p.locator('.jamfor.dok').waitFor();
  assert.match(await p.locator('.jf-status').innerText(), /0 av 5/);
  await valj(p, 'j-falsk'); await p.locator('[data-markera]').click(); await vanta(150);
  assert.ok(await p.locator('.jf-post.markerad[data-id="j-falsk"]').count(), 'markering syns inte');
  await p.locator('[data-rensa]').click(); await vanta(100);
  assert.match(await invandDok(p, 'i-stjarntid', 'la-slag'), /kan mycket väl stämma/);
  await p.locator('[data-rensa]').click(); await vanta(100);
  assert.match(await invandDok(p, 'i-kronograf', 'kr-stopp'), /01\.46/);
  assert.match(await invandDok(p, 'i-stjarntid', 'kr-stopp'), /22\.16/);
  assert.match(await invandDok(p, 'j-falsk', 'kr-stopp'), /förfalskad/);
  assert.match(await invandDok(p, 'j-falsk', 'av-penna'), /blågröna/);
  assert.ok(await p.locator('[data-dok="dok-nystrom2"]').count(), 'Nyströms följdfråga låstes inte upp');
  assert.match(await invandDok(p, 'ny-moln', 'f-forfalskad-rad'), /molnfri/);
  assert.match(await p.locator('.jf-status').innerText(), /5 av 5/);
  assert.match(await invandDok(p, 'ny-penna', 'f-forfalskad-rad'), /lånar ingen penna/);
  assert.match(await p.locator('.jf-status').innerText(), /5 av 5.*\+1 extra/);
  await p.locator('[data-dok="dok-journal"]').click(); await vanta(150);
  await bild(p, 'f12-dokumenten');

  // Slutsatser del 1: fastställ brottstiden 22.16 (plus väg, förfalskning och motiv)
  await p.locator('[data-flik="slutsatser"]').click(); await vanta(200);
  assert.equal(await besvaraSlutsatser(p), 4);

  // Mekanik 2: Tidslinjen (17 kort, 2 motsägelser, 4 prövningar)
  await p.locator('[data-flik="mek:tidslinjen"]').click(); await vanta(250);
  await p.locator('.tidslinje').waitFor();
  assert.match(await p.locator('.tl-brottrad').innerText(), /22\.15–22\.17/);
  assert.match(await lagg(p, 'k-klara-port1', 'nystrom'), /handlar inte om Docent Erik Nyström/);
  await p.locator('[data-kort="k-klara-port1"]').click(); await vanta(100);
  const plan = [
    ['k-rydberg-pass', 'rydberg'], ['k-rydberg-port', 'rydberg'], ['k-rydberg-pav', 'rydberg'], ['k-rydberg-pastar', 'rydberg'],
    ['k-klara-rak1', 'klara'], ['k-klara-port1', 'klara'], ['k-klara-pav', 'klara'], ['k-klara-port2', 'klara'], ['k-klara-pastar', 'klara'],
    ['k-ekstrom-verk1', 'ekstrom'], ['k-ekstrom-pastar', 'ekstrom'], ['k-ekstrom-port1', 'ekstrom'], ['k-ekstrom-pav', 'ekstrom'],
    ['k-nystrom-rak', 'nystrom'], ['k-nystrom-pastar', 'nystrom'], ['k-nystrom-port', 'nystrom'], ['k-nystrom-fynd', 'nystrom'],
  ];
  for (const [k, pid] of plan) assert.match(await lagg(p, k, pid), /Lagt på/);
  const nystromBana = await p.locator('[data-bana="nystrom"]').innerText();
  assert.match(nystromBana, /oförklarade/, 'Nyströms lucka syns inte: ' + nystromBana);
  await p.locator('[data-invand="m-ekstrom"]').click(); await vanta(250);
  assert.match(await tlBesked(p), /22\.12/);
  await p.locator('[data-invand="m-nystrom"]').click(); await vanta(250);
  assert.match(await tlBesked(p), /22\.28/);
  for (const [pid, re] of [
    ['rydberg', /schack/],
    ['klara', /refraktionstabellen/],
    ['ekstrom', /tidigast 22\.18/],
    ['nystrom', /går ihop/],
  ]) {
    // Rydberg bedöms fel med flit: −10 poäng, men resultatet och fyndet kommer ändå.
    await prova(p, pid, pid === 'nystrom' || pid === 'rydberg' ? 'mojlig' : 'omojlig');
    assert.match(await tlBesked(p), re);
    assert.match(await tlBesked(p), pid === 'rydberg' ? /Fel bedömning\. −10 poäng/ : /Rätt räknat/);
  }
  assert.match(await p.locator('[data-bana="rydberg"] .tl-miss').innerText(), /−10 poäng/);
  assert.equal(await p.locator('.tl-miss').count(), 1);
  assert.match(await p.locator('.tidslinje .jf-status').innerText(), /6 av 6/);
  await p.locator('[data-bana="nystrom"]').scrollIntoViewIfNeeded();
  await bild(p, 'f12-tidslinjen');

  // Slutsatser del 2: de tre alibislutsatserna
  await p.locator('[data-flik="slutsatser"]').click(); await vanta(200);
  assert.equal(await besvaraSlutsatser(p, { provaFel: false }), 3);
  await stangBok(p);

  // Fel → rätt anklagelse
  await anklaga(p, 'ekstrom');
  assert.match(await p.locator('.reaktion').innerText(), /22\.12/);
  await p.locator('[data-ok]').click(); await vanta(300);
  await anklaga(p, 'nystrom', { hur: 'trappan-klocktrick', bevis: ['f-nystrom-hinner', 'f-blagront-black', 'f-kva'] });
  const txt = await upplosning(p, 'f12-upplosning-ratt');
  assert.match(txt, /Fallet är löst/);
  // En felgissning under Slutsatser, en på tidslinjen och en fel anklagelse: 100 − 10 − 10 − 30
  assert.match(txt, /50 av 100/);
  assert.match(txt, /2 \(−20 poäng\)/);
  await p.context().close();
  console.log('Fall 12: fyra rum, dokument (5+1 motsägelser) + tidslinje (17 kort, 2 motsägelser, 4 prövningar), 7 slutsatser, fel → rätt anklagelse ✓');
}

export async function fel(browser) {
  const p = await nySida(browser, true, 'f12-fel');
  await startaFall(p, ID);
  await p.locator('[data-ledtrad]').click(); await p.locator('[data-ta]').click(); await p.locator('[data-ja]').click(); await vanta(300);
  const lt = await p.locator('.ledtradlista').innerText();
  assert.match(lt, /Dokumenten|stjärntid|normaltid/i, 'ledtråden pekar inte ut källorna: ' + lt);
  await bild(p, 'f12-ledtrad');
  await p.locator('.ledtradar [data-stang]').last().click(); await vanta(300);
  await anklaga(p, 'klara');
  assert.match(await p.locator('.reaktion').innerText(), /paviljongen/);
  await p.locator('[data-ok]').click(); await vanta(300);
  await anklaga(p, 'rydberg');
  await p.locator('[data-ok]').click();
  const txt = await upplosning(p, 'f12-upplosning-misslyckad');
  assert.match(txt, /Den skyldige: Docent Erik Nyström/);
  assert.match(txt, /stjärntid/i);
  assert.match(txt, /kronograf/i);
  await p.context().close();
  console.log('Fall 12: ledtråd pekar rätt, två fel → full förklaring ✓');
}
