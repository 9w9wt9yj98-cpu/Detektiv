// Fall 2 – Nattåget mot Narvik: tre rum, förhör ansikte mot ansikte och invändningar (fel → rätt) i samtalet och i boken, slutsatser, ledtrådar, fel och rätt anklagelse.
import { assert, vanta, nySida, bild, undersok, inspektera, forhor, invandForhor, stangKort, gaTill, startaFall, oppnaBok, stangBok, besvaraSlutsatser, anklaga, upplosning, raknare } from '../hjalp.mjs';
const ID = 'nattaget-mot-narvik';

async function hittaAllt(p) {
  await undersok(p, 'kroppen', -0.2, 0.6); await bild(p, 'f2-kroppen'); await stangKort(p);
  for (const o of ['fonster', 'mellandorr', 'vagg4', 'planboken', 'portfolj']) { await inspektera(p, o); await stangKort(p); }
  // Korridordörren undersöktes redan i början av ratt() – i husläge öppnas skjutdörren nu direkt utan modal!
  await p.evaluate(() => window.__detektiv.inspektera('korridordorr'));
  await vanta(500);
  const kupeOppen = await p.evaluate(() => window.__detektiv.motor.dorrStatus('kupe3:korridordorr')?.oppen);
  assert.equal(kupeOppen, true, 'skjutdörren borde öppnas');
  await p.evaluate(() => window.__detektiv.byt('korridoren'));
  await vanta(500);
  assert.equal(await p.evaluate(() => window.__detektiv.rum()), 'korridoren');
  await bild(p, 'f2-korridoren');
  const nyFraga = () => p.evaluate(() => window.__detektiv.motor.hittaInteraktiv('korridoren:ahl').inspekterad === false);
  // Fru Ahl: tre frågor går att ställa direkt, den fjärde först när tidtabellen är läst.
  await undersok(p, 'ahl', 0.1, 0.2); await vanta(900); await bild(p, 'f2-forhor-start');
  assert.equal(await p.locator('.fh-fraga').count(), 3);
  assert.equal(await forhor(p, 'ahl', { redanOppet: true }), 3);
  assert.match(await p.locator('.fh-tomt').innerText(), /Inga fler frågor/);
  // Fel invändning kostar ingenting, fynd utan motsägelse får ett eget svar, och rätt invändning får henne att medge
  assert.match(await invandForhor(p, 'u-ahl-sov', 'f-vagg4'), /Ingen motsägelse/);
  assert.match(await invandForhor(p, 'u-ahl-regel', 'f-mellandorr'), /Min sida var reglad/);
  await p.locator('[data-invand="u-ahl-berg"]').click(); await vanta(150); await bild(p, 'f2-forhor-valj'); await p.locator('[data-avbryt]').click(); await vanta(120);
  assert.match(await invandForhor(p, 'u-ahl-berg', 'f-konkurs'), /Invändning![^]*min mans firma[^]*Fru Ahl ljög om Berg/);
  await bild(p, 'f2-forhor-invandning'); await stangKort(p);
  assert.equal(await nyFraga(), false, 'markören ska släckas när alla frågor är ställda');
  await inspektera(p, 'tidtabell'); await stangKort(p);
  assert.equal(await nyFraga(), true, 'markören ska tändas igen när en ny fråga öppnas');
  assert.equal(await forhor(p, 'ahl'), 1);
  assert.match(await invandForhor(p, 'u-ahl-sov', 'u-ahl-lykta'), /Invändning![^]*vaknade väl till/);
  await stangKort(p);
  assert.equal(await forhor(p, 'nyqvist'), 3); await stangKort(p);
  await inspektera(p, 'fotspar'); await stangKort(p);
  await gaTill(p, 'restdorr', 'restaurangvagnen');
  await bild(p, 'f2-restaurangvagnen');
  await inspektera(p, 'notor'); await stangKort(p);
  assert.equal(await forhor(p, 'olsson'), 2); await stangKort(p);
  assert.equal(await forhor(p, 'sundin'), 2); await vanta(700); await bild(p, 'f2-forhor-sundin'); await stangKort(p);
  assert.equal(await forhor(p, 'lind'), 4);
  // Linds uppgift är sann: motsägelsen gäller Sundin och ska tas upp med honom
  assert.match(await invandForhor(p, 'u-lind-perrong', 'u-sun-kort'), /vem som har fel/);
  await stangKort(p);
}

async function invand(p, a, b) {
  if (await p.locator('[data-rensa]:not([disabled])').count()) { await p.locator('[data-rensa]').click(); await vanta(100); }
  await p.locator(`.jf-post[data-id="${a}"]`).click(); await vanta(120);
  const bb = p.locator(`.jf-post[data-id="${b}"]`);
  if (!(await bb.isVisible())) await p.locator('.jf-fynd summary').click();
  await bb.click(); await vanta(120);
  await p.locator('[data-invand]').click(); await vanta(300);
  return p.locator('.jf-besked').innerText();
}

export async function ratt(browser, mobil = true) {
  const p = await nySida(browser, mobil, 'f2-ratt');
  await startaFall(p, ID);
  await bild(p, 'f2-kupe3');
  // Restaurangvagnen är låst i början (via korridoren): korridoren först
  await inspektera(p, 'korridordorr');
  assert.equal(await p.locator('[data-ga]').count(), 1, 'korridoren borde vara öppen när kedjan undersöks i samma kort');
  await stangKort(p);
  await hittaAllt(p);
  const rk = await raknare(p);
  const [, a, b] = rk.match(/(\d+)\/(\d+)/);
  assert.equal(a, b, 'allt borde vara hittat: ' + rk);
  // Ledtråd 3 kräver fru Ahls lykta som ännu är okänd för spelaren? (den låses upp av tidtabellen) – ta ledtråd 1
  await p.locator('[data-ledtrad]').click(); await p.locator('[data-ta]').click(); await p.locator('[data-ja]').click(); await vanta(300);
  assert.match(await p.locator('.ledtradlista').innerText(), /hakad inifrån/);
  await p.locator('.ledtradar [data-stang]').last().click(); await vanta(300);

  await oppnaBok(p, 'mek:forhoret');
  await p.locator('.jamfor').waitFor();
  assert.match(await invand(p, 'u-ahl-regel', 'u-nyq-korridor'), /kan mycket väl vara sanna/);
  assert.match(await invand(p, 'u-sun-kande', 'f-skuldsedel'), /Invändning!/);
  assert.ok(await p.locator('.jf-post[data-id="u-sun-erkann"]').count(), 'Sundins medgivande låstes inte upp');
  assert.match(await invand(p, 'u-sun-kort', 'u-lind-perrong'), /Invändning!/);
  // De två invändningarna mot fru Ahl gjordes i samtalet och räknas här
  assert.ok(await p.locator('.jf-post[data-id="u-ahl-firman"]').count(), 'medgivandet i samtalet saknas i boken');
  assert.match(await p.locator('.jf-status').innerText(), /4 av 4/);
  await p.locator('.bok-sida').evaluate((e) => (e.scrollTop = 0));
  await bild(p, 'f2-forhor');
  await p.locator('[data-flik="slutsatser"]').click(); await vanta(200);
  assert.equal(await besvaraSlutsatser(p), 6);
  await bild(p, 'f2-slutsatser');
  await stangBok(p);
  // Det Sundin medgav i boken syns i samtalet med honom, och samtalet finns kvar efter omladdning
  await p.reload(); await p.locator('.rum3d-canvas').waitFor(); await vanta(1200);
  await p.evaluate(() => window.__detektiv.byt('restaurangvagnen')); await vanta(400);
  await inspektera(p, 'sundin');
  assert.match(await p.locator('.fh-logg').innerText(), /Var var ni mellan ett och två[^]*trehundra kronor till honom på kortspel/);
  await stangKort(p);
  // Ett fel först
  await anklaga(p, 'sundin');
  assert.match(await p.locator('.reaktion').innerText(), /motiv är inget bevis|servitören/i);
  await p.locator('[data-ok]').click(); await vanta(300);
  await anklaga(p, 'ahl', { hur: 'mellandorr', bevis: ['f-mellandorr', 'f-ahl-vaken', 'f-ahl-kedja'] });
  const txt = await upplosning(p, 'f2-upplosning-ratt');
  assert.match(txt, /Fallet är löst/);
  await p.context().close();
  console.log('Fall 2: tre rum, förhör i samtalet och i boken (fel → 4 motsägelser), 6 slutsatser, fel → rätt anklagelse ✓');
}

export async function fel(browser) {
  const p = await nySida(browser, true, 'f2-fel');
  await startaFall(p, ID);
  // Låst dörr: restaurangvagnen kräver fru Ahls utsaga
  await inspektera(p, 'korridordorr'); await p.locator('[data-ga]').click(); await vanta(500);
  await p.evaluate(() => window.__detektiv.byt('korridoren')); await vanta(400);
  await inspektera(p, 'restdorr');
  assert.match(await p.locator('.modal-bakgrund.oppen').innerText(), /Förhör grannarna/);
  assert.equal(await p.evaluate(() => window.__detektiv.motor.dorrStatus('korridoren:restdorr')?.oppen), false, 'restaurangvagnsdörren ska vara låst');
  await stangKort(p);
  await p.locator('[data-ledtrad]').click(); await p.locator('[data-ta]').click(); await p.locator('[data-ja]').click(); await vanta(300);
  const lt = await p.locator('.ledtradlista').innerText();
  assert.match(lt, /Kupé 3 och undersök fönstret|undersök fönstret/, 'ledtråden pekar fel: ' + lt);
  await p.locator('.ledtradar [data-stang]').last().click(); await vanta(300);
  await anklaga(p, 'lind');
  await p.locator('[data-ok]').click(); await vanta(300);
  await anklaga(p, 'nyqvist');
  await p.locator('[data-ok]').click();
  const txt = await upplosning(p, 'f2-upplosning-misslyckad');
  assert.match(txt, /Den skyldige: Margit Ahl/);
  assert.match(txt, /Fru Ahl är skyldig/);
  await p.context().close();
  console.log('Fall 2: låst vagn, ledtråd pekar rätt, två fel → full förklaring ✓');
}
