// Fall 1 – Halsbandet på Ekbacka: handledning, räknare, slutsatser, ledtrådar, två fel → full upplösning, sedan rätt.
import { assert, vanta, nySida, bild, undersok, inspektera, stangKort, gaTill, startaFall, oppnaBok, stangBok, besvaraSlutsatser, anklaga, upplosning, raknare } from '../hjalp.mjs';

const ID = 'halsbandet-pa-ekbacka';
async function dra(p, fran, till, ms = 700) {
  await p.evaluate(([fx, fy, tx, ty, ms]) => new Promise((klar) => {
    const c = document.querySelector('.rum3d-canvas');
    const ev = (t, x, y, mal = window) => mal.dispatchEvent(new PointerEvent(t, { pointerId: 9, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
    ev('pointerdown', fx, fy, c);
    const steg = 12; let i = 0;
    const t = setInterval(() => { i++; ev('pointermove', fx + ((tx - fx) * i) / steg, fy + ((ty - fy) * i) / steg); if (i >= steg) { clearInterval(t); setTimeout(() => { ev('pointerup', tx, ty); klar(); }, ms); } }, 30);
  }), [...fran, ...till, ms]);
}

export async function handledning(browser) {
  const p = await nySida(browser, true, 'f1-guide', { guideKlar: false });
  await startaFall(p, ID);
  await p.locator('.coach').waitFor();
  await bild(p, 'f1-guide-1-ga');
  // Guiden går vidare efter 0,7 m. På en hårt belastad dator blir det få bilder per sekund, så dra igen vid behov.
  for (let n = 0; n < 4; n++) {
    await dra(p, [90, 650], [90, 560], 900);
    if (await p.evaluate(() => /Se dig omkring/.test(document.querySelector('.coach-text')?.textContent || ''))) break;
  }
  await p.waitForFunction(() => /Se dig omkring/.test(document.querySelector('.coach-text')?.textContent || ''));
  await bild(p, 'f1-guide-2-titta');
  await dra(p, [330, 500], [180, 500], 100);
  await p.waitForFunction(() => /Undersök/.test(document.querySelector('.coach-text')?.textContent || ''));
  await vanta(300);
  await bild(p, 'f1-guide-3-pil');
  await undersok(p, 'fonster', 1.2, -0.9, { viaKnapp: true });
  await stangKort(p);
  await p.waitForFunction(() => /anteckningsbok/.test(document.querySelector('.coach-text')?.textContent || ''));
  await bild(p, 'f1-guide-4-bok');
  await oppnaBok(p);
  assert.ok(await p.locator('.bok-banner').count(), 'boken visade ingen introduktion');
  await bild(p, 'f1-guide-5-bokbanner');
  await stangBok(p);
  await p.locator('.coach [data-nasta]').click(); await vanta(200);
  assert.equal(await p.locator('.coach').count(), 0);
  await p.context().close();
  console.log('Fall 1: handledningen går att följa steg för steg ✓');
}

const SOVRUM = ['fonster', 'smyckeskrin', 'askkopp', 'vas', 'fotspar', 'bokhylla', 'dorr'];
const GANG = ['nyckelskap', 'pulpet', 'krokar'];
const SAL = ['gastlistan', 'vinflaskan', 'kallardorr'];

async function hittaAllt(p, { riktigt = false } = {}) {
  for (const o of SOVRUM) { if (riktigt && o === 'smyckeskrin') { await undersok(p, o, -0.6, -1.0); } else await inspektera(p, o); await stangKort(p); }
  // Dörrarna öppnas i stället för att teleportera: öppna sovrumsdörren och gå nerför trappan till köksgången.
  await p.evaluate(() => window.__detektiv.inspektera('dorr'));
  await vanta(350);
  const dorrOppen = await p.evaluate(() => window.__detektiv.motor.dorrStatus('sovrummet:dorr')?.oppen);
  assert.equal(dorrOppen, true, 'sovrumsdörren borde öppnas');
  const yUppe = await p.evaluate(() => window.__detektiv.motor.kamera.position.y);
  // Verifiera att trapp-rampen är öppen och sänker kamerans höjd hela vägen till köksgången
  const gCheck = await p.evaluate(() => {
    const m = window.__detektiv.motor;
    m.oppnaDorr('koksgangen:trappdorr', { tvinga: true });
    const mid = m.golvPunkt(-1.6, 4.9);
    const inne = m.golvPunkt(-1.6, 7.6);
    const fore = m.kolliderar(-0.52, 11.86);
    return { mid, inne, fore };
  });
  assert.ok(gCheck.mid && gCheck.mid.y < 1.0 && gCheck.mid.y > 0.4, 'trappans mittpunkt ska ligga mellan våningsplanen');
  assert.equal(gCheck.inne?.rumId, 'koksgangen', 'nedre dörren ska leda in i köksgången');
  assert.ok(yUppe > 3.0, 'sovrummet ska ligga på övre planet (~3.2 m ögonhöjd)');
  await p.evaluate(() => {
    const m = window.__detektiv.motor;
    m.flyttaTill(-0.3, 2.3, 0, 'koksgangen');
    m.aktiveraRum('koksgangen');
  });
  await vanta(300);
  assert.equal(await p.evaluate(() => window.__detektiv.rum()), 'koksgangen');
  // Kontrollera att serveringsdörren är låst före nyckelskåpet och blockerar genomgång
  await inspektera(p, 'saldorr');
  assert.match(await p.locator('.modal-bakgrund.oppen').innerText(), /nyckel till sovrummet/);
  await stangKort(p);
  assert.equal(await p.evaluate(() => window.__detektiv.motor.dorrStatus('koksgangen:saldorr')?.oppen), false, 'serveringsdörren ska förbli låst före nyckelskåpet');
  for (const o of GANG) { await inspektera(p, o); await stangKort(p); }
  // Nu är salen upplåst – öppna serveringsdörren och gå in i Stora salen
  await p.evaluate(() => window.__detektiv.inspektera('saldorr'));
  await vanta(350);
  assert.equal(await p.evaluate(() => window.__detektiv.motor.dorrStatus('koksgangen:saldorr')?.oppen), true, 'serveringsdörren borde öppnas');
  const salCheck = await p.evaluate(() => {
    const m = window.__detektiv.motor;
    return m.golvPunkt(-0.52, 11.86);
  });
  assert.ok(salCheck, 'dörröppningen mellan köksgången och stora salen ska vara gåbar när dörren är öppen');
  await p.evaluate(() => {
    const m = window.__detektiv.motor;
    m.flyttaTill(-2.0, 2.2, -15, 'matsalen');
    m.aktiveraRum('matsalen');
  });
  await vanta(300);
  assert.equal(await p.evaluate(() => window.__detektiv.rum()), 'matsalen');
  for (const o of SAL) { await inspektera(p, o); await stangKort(p); }
}

export async function fel(browser) {
  const p = await nySida(browser, true, 'f1-fel');
  await startaFall(p, ID);
  await bild(p, 'f1-start');
  assert.match(await raknare(p), /Fynd 0\/14/);
  // Fastnat: utan framsteg pulserar lampan och ett meddelande pekar på det gratis tipset (tiden förkortas här).
  await p.evaluate(() => { window.__detektiv.fastnatEfter = 2; });
  await p.waitForFunction(() => /Fastnat\?/.test(document.getElementById('toast')?.textContent || '') && document.querySelector('[data-ledtrad]').classList.contains('fastnat'));
  // Hjälpen i lampan: först ett gratis tips om nästa steg, och kortet ”Så löser du ett fall”
  await p.locator('[data-ledtrad]').click();
  assert.match(await p.locator('.ledtradar .nasta-steg').innerText(), /Det finns mer att hitta här i sovrummet/);
  assert.equal(await p.locator('[data-ledtrad]').evaluate((b) => b.classList.contains('fastnat')), false, 'lampan ska sluta pulsera när hjälpen öppnas');
  await p.locator('[data-saloserdu]').click();
  await p.locator('.sa-loser-du').waitFor();
  assert.match(await p.locator('.sa-loser-du').innerText(), /Undersök[\s\S]*Läs fynden[\s\S]*Koppla ihop i boken[\s\S]*Anklaga/);
  await bild(p, 'f1-sa-loser-du');
  await p.locator('.sa-loser-du [data-stang]').click(); await vanta(300);
  await p.evaluate(() => { window.__detektiv.fastnatEfter = 240; });
  // Ledtråd 1 innan något är hittat → pekar på fönstret
  await p.locator('[data-ta]').click(); await p.locator('[data-ja]').click(); await vanta(300);
  const lt = await p.locator('.ledtradlista').innerText();
  assert.match(lt, /Gå till sovrummet och undersök fönstret/, 'ledtråden pekar inte på fönstret: ' + lt);
  await bild(p, 'f1-ledtrad-pekare');
  await p.locator('.ledtradar [data-stang]').last().click(); await vanta(300);
  await hittaAllt(p);
  assert.match(await raknare(p), /Fynd 14\/14/);
  // Allt i rummen är hittat: tipset pekar vidare (frågor under Slutsatser eller anklagelsen)
  await p.locator('[data-ledtrad]').click();
  assert.match(await p.locator('.ledtradar .nasta-steg').innerText(), /Slutsatser|anklaga/);
  await p.locator('.ledtradar [data-stang]').last().click(); await vanta(300);
  await oppnaBok(p, 'platser');
  assert.match(await p.locator('.platser').innerText(), /Allt hittat/);
  await bild(p, 'f1-platser');
  // Två fel anklagelser
  await stangBok(p);
  await anklaga(p, 'gustav');
  assert.match(await p.locator('.reaktion').innerText(), /Gustav rodnar/);
  await bild(p, 'f1-fel-1');
  await p.locator('[data-ok]').click(); await vanta(300);
  await anklaga(p, 'elsa');
  await p.locator('[data-ok]').click();
  const txt = await upplosning(p, 'f1-upplosning-misslyckad');
  assert.match(txt, /Den skyldige: Holm/);
  assert.match(txt, /Varför de andra kan uteslutas/);
  assert.match(txt, /Holm är skyldig/);
  await p.context().close();
  console.log('Fall 1: räknare 14/14, ledtråd pekar rätt, två fel → full förklaring ✓');
}

export async function ratt(browser, mobil = true) {
  const p = await nySida(browser, mobil, 'f1-ratt');
  await startaFall(p, ID);
  await hittaAllt(p, { riktigt: true });
  await oppnaBok(p, 'slutsatser');
  const n = await besvaraSlutsatser(p);
  assert.equal(n, 5);
  await bild(p, 'f1-slutsatser');
  await stangBok(p);
  await anklaga(p, 'holm', { hur: 'nyckel-2030', bevis: ['f-nycklar', 'f-vinflaskan'] });
  const txt = await upplosning(p, 'f1-upplosning-ratt');
  assert.match(txt, /Fallet är löst/);
  assert.match(txt, /3 av 3/);
  assert.match(txt, /100 av 100/); // övningsfall: felgissningen räknas men kostar inget
  assert.match(txt, /1 \(övningsfall, inget avdrag\)/);
  await p.context().close();
  console.log('Fall 1: rätt lösning med slutsatser → 3 förstoringsglas ✓');
}
