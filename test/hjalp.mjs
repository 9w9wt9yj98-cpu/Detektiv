// Gemensamma hjälpfunktioner för Playwright-testerna.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
export { assert };
// Testerna ritar alltid utan grafikkort (se ARGS). Den verkliga stilen laddar då ett rum på 10–20 s, så tidsgränserna är tre
// gånger längre i den. TIDSFAKTOR=6 förlänger dem ytterligare på en långsam dator.
export const TID = Math.max(1, +(process.env.TIDSFAKTOR || (process.env.STIL === 'vanlig' ? 1 : 3)));
export const BAS = (process.env.BAS || 'http://localhost:18431/').replace(/\/?$/, '/');
export const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
export const fel = [];
export const vanta = (ms) => new Promise((r) => setTimeout(r, ms));
export const startaWebblasare = () => chromium.launch({ args: ARGS });

export async function nySida(browser, mobil, namn, { guideKlar = true } = {}) {
  const ctx = await browser.newContext(mobil
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' }
    : { viewport: { width: 1280, height: 800 } });
  // Testerna körs i spelets standardstil (verklig, js/tre/stil.js). STIL=vanlig kör dem i den enkla stilen.
  if (process.env.STIL) await ctx.addInitScript((stil) => localStorage.setItem('detektiv:stil', stil), process.env.STIL);
  if (guideKlar) await ctx.addInitScript(() => { if (!localStorage.getItem('detektiv:v1')) localStorage.setItem('detektiv:v1', JSON.stringify({ fall: {}, installningar: { autofyll: true, handledningKlar: true, settBokBanner: true } })); });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000 * TID);
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fel.push(`[${namn}] ${m.type()}: ${m.text()}`); });
  p.on('response', (r) => { if (r.status() >= 400) fel.push(`[${namn}] HTTP ${r.status()}: ${r.url()}`); });
  p.on('pageerror', (e) => fel.push(`[${namn}] pageerror: ${e.message}`));
  p.mobil = mobil;
  return p;
}
export async function bild(p, namn, fullPage = false) {
  if (process.env.UTAN_BILDER) return;
  const varKor = await p.evaluate(() => {
    const m = window.__detektiv?.motor;
    if (!m) return false;
    const k = !!m.kor;
    if (k) m.pausa();
    return k;
  }).catch(() => false);
  if (varKor) await vanta(60);
  await p.evaluate(() => {
    const m = window.__detektiv?.motor;
    if (!m) return;
    if (m.scen && m.kamera) {
      m.renderer.domElement.style.transition = 'none';
      m.renderer.domElement.style.opacity = '1';
      m._dold = false;
      m.rita(); // samma väg som i spelet, med filmbilden
    }
    m.renderer.getContext()?.finish?.();
  }).catch(() => {});
  try {
    await p.screenshot({ path: `shots/${namn}.png`, fullPage, animations: 'disabled' });
  } finally {
    if (varKor) await p.evaluate(() => window.__detektiv?.motor?.starta()).catch(() => {});
  }
}

/** Ställ dig vid (x,z), titta på föremålet och tryck på det på riktigt (raycast). */
export async function undersok(p, id, x, z, { viaKnapp = false } = {}) {
  await p.evaluate(([id, x, z]) => { const m = window.__detektiv.motor; if (x !== null) m.flyttaTill(x, z); m.tittaPa(id); }, [id, x ?? null, z ?? null]);
  await vanta(350);
  if (viaKnapp) {
    await p.locator('[data-fokus]:not([hidden])').waitFor({ timeout: 3000 * TID });
    await p.locator('[data-fokus]').click();
  } else {
    // Kameran uppdateras först i nästa bildruta – under hög belastning kan det dröja, så vänta tills föremålet syns.
    let pos = null;
    for (let i = 0; i < 20 * TID && !pos?.synlig; i++) {
      if (i) await vanta(150);
      pos = await p.evaluate((id) => window.__detektiv.motor.projicera(id), id);
    }
    assert.ok(pos?.synlig, `${id} syns inte`);
    const kort = p.locator('.modal-bakgrund.oppen, .bok-bakgrund.oppen').first();
    for (let forsok = 0; forsok < 3; forsok++) {
      await vanta(150);
      pos = await p.evaluate((id) => window.__detektiv.motor.projicera(id), id);
      const r = await p.locator('.rum3d-canvas').boundingBox();
      const px = r.x + pos.x * r.width, py = r.y + pos.y * r.height;
      if (p.mobil) await p.touchscreen.tap(px, py); else await p.mouse.click(px, py);
      try { await kort.waitFor({ timeout: (forsok < 2 ? 1500 : 4000) * TID }); break; }
      catch (e) { if (forsok === 2) throw e; }
    }
  }
  if (viaKnapp) await p.locator('.modal-bakgrund.oppen, .bok-bakgrund.oppen').first().waitFor({ timeout: 4000 * TID });
  await vanta(200);
}
/** Snabbare: undersök via testkroken (används för att gå igenom många föremål). */
export async function inspektera(p, id) {
  await p.evaluate((id) => window.__detektiv.inspektera(id), id);
  await p.locator('.modal-bakgrund.oppen').first().waitFor({ timeout: 4000 * TID });
  await vanta(150);
}
/** Förhör en person i rummet: ställer alla frågor som går att ställa (även de som öppnas under samtalet) och lämnar kortet öppet. */
export async function forhor(p, id, { redanOppet = false } = {}) {
  if (!redanOppet) await inspektera(p, id);
  let antal = 0;
  for (; antal < 12 && await p.locator('.fh-fraga').count(); antal++) { await p.locator('.fh-fraga').first().click(); await vanta(120); }
  return antal;
}
/** Invänd i ett öppet förhör: utsagan `uid` mot fyndet eller utsagan `mot`. Returnerar texten i den senaste posten. */
export async function invandForhor(p, uid, mot) {
  await p.locator(`[data-invand="${uid}"]`).click(); await vanta(120);
  await p.locator(`[data-mot="${mot}"]`).click(); await vanta(250);
  return p.locator('.fh-post').last().innerText();
}
export async function stangKort(p) { await p.locator('.modal-bakgrund.oppen [data-stang]').last().click(); await vanta(250); }
export async function gaTill(p, dorrId, rumId) {
  const statusFore = await p.evaluate((id) => window.__detektiv.motor.dorrStatus?.(id) || null, dorrId);
  if (!statusFore) {
    await inspektera(p, dorrId);
    await p.locator('[data-ga]').click(); await vanta(700);
    assert.equal(await p.evaluate(() => window.__detektiv.rum()), rumId);
    return;
  }
  if (!statusFore.oppen) {
    await p.evaluate((id) => window.__detektiv.inspektera(id), dorrId);
    await vanta(250);
    if (await p.locator('.modal-bakgrund.oppen [data-ga]').count()) {
      await p.locator('.modal-bakgrund.oppen [data-ga]').click();
      await vanta(300);
    }
  }
  const oppen = await p.evaluate((id) => window.__detektiv.motor.dorrStatus?.(id)?.oppen, dorrId);
  assert.equal(oppen, true, `dörren ${dorrId} borde vara öppen`);
  await p.evaluate((rid) => window.__detektiv.byt(rid), rumId);
  await vanta(500);
  assert.equal(await p.evaluate(() => window.__detektiv.rum()), rumId);
}
export async function startaFall(p, id, { nollstall = true } = {}) {
  await p.goto(BAS + '?nosw#/fall/' + id);
  if (nollstall) await p.evaluate((id) => { const d = JSON.parse(localStorage.getItem('detektiv:v1')); if (!d) return; delete d.fall[id]; localStorage.setItem('detektiv:v1', JSON.stringify(d)); }, id);
  await p.goto(BAS + '?nosw#/fall/' + id);
  await p.reload();
  await p.locator('#start').click();
  await p.locator('.rum3d-canvas').waitFor();
  await vanta(1200);
}
export async function oppnaBok(p, flik) {
  await p.locator('[data-bok]').click(); await p.locator('.bok').waitFor(); await vanta(250);
  if (flik) { await p.locator(`[data-flik="${flik}"]`).click(); await vanta(200); }
}
export async function stangBok(p) { await p.locator('.bok [data-stang]').click(); await vanta(300); }
/** Besvarar alla slutsatsfrågor som är redo: först ett fel alternativ (om det finns), sedan rätt. */
export async function besvaraSlutsatser(p, { provaFel = true } = {}) {
  const f = await p.evaluate(() => window.__detektiv.f.slutsatser || []);
  let antal = 0;
  for (let varv = 0; varv < 20; varv++) {
    const redo = p.locator('.slutsats.redo').first();
    if (!(await redo.count())) break;
    const sid = await redo.getAttribute('data-s');
    const s = f.find((x) => x.id === sid);
    const ratt = s.alternativ.findIndex((a) => a.ratt);
    if (provaFel && antal === 0) {
      const felJ = s.alternativ.findIndex((a) => !a.ratt);
      const fore = await p.evaluate(() => JSON.stringify(window.__detektiv.st.felsvar));
      await redo.locator(`.alt[data-j="${felJ}"]`).click(); await vanta(100);
      assert.equal(await p.evaluate(() => JSON.stringify(window.__detektiv.st.felsvar)), fore, 'att markera ett svar fick inte räknas som en gissning');
      await redo.locator('[data-svara]').click(); await vanta(150);
      assert.ok(await p.locator('.sfel').count(), 'fel svar gav ingen återkoppling');
      assert.deepEqual(await p.evaluate((sid) => window.__detektiv.st.felsvar[sid], sid), [String(felJ)], 'felgissningen räknades inte');
      assert.ok(await redo.locator(`.alt[data-j="${felJ}"]`).isDisabled(), 'ett prövat svar ska inte gå att välja igen');
    }
    await p.locator(`.slutsats.redo[data-s="${sid}"] .alt[data-j="${ratt}"]`).click(); await vanta(100);
    await p.locator('[data-svara]').click(); await vanta(200);
    antal++;
  }
  return antal;
}
/** Prövar en person på tidslinjen: öppna bedömningen och svara ”hann” (mojlig) eller ”hann inte” (omojlig). */
export async function prova(p, pid, svar) {
  await p.locator(`[data-prova="${pid}"]`).click(); await vanta(150);
  await p.locator(`[data-bedom="${svar}"]`).click(); await vanta(250);
}
export async function anklaga(p, vem, { hur, bevis = [], fran = 'hud' } = {}) {
  if (fran === 'hud') await p.locator('.hud-botten [data-anklaga]').click(); else await p.locator('.bok [data-anklaga]').click();
  await vanta(300);
  await p.locator(`.valkort:has(input[value="${vem}"])`).click();
  if (hur) await p.locator(`input[name=hur][value="${hur}"]`).check();
  for (const b of bevis) await p.locator(`input[name=bevis][value="${b}"]`).check();
  await p.locator('.anklagelse [data-anklaga]').click(); await vanta(350);
}
export async function upplosning(p, namn) {
  await p.waitForFunction(() => location.hash.includes('upplosning')); await vanta(300);
  for (let i = 0; i < 25 && await p.locator('#nasta').isVisible(); i++) { await p.locator('#nasta').click(); await vanta(100); }
  if (namn) await bild(p, namn, true);
  return p.locator('.upplosning').innerText();
}
export async function raknare(p) { return p.locator('[data-platser]').innerText(); }
export function rapporteraFel() {
  const verkliga = fel.filter((x) => !/GPU stall|swiftshader|WebGL|GL_|Automatic fallback to software/i.test(x));
  console.log(verkliga.length ? 'KONSOLFEL:\n' + verkliga.join('\n') : 'Inga konsolfel ✓');
  return verkliga.length;
}
