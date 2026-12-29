// Går in i varje rum i den verkliga stilen och kontrollerar att bilden går att se: inga ogiltiga värden (NaN) i rummets
// reflektionssond eller i bilden, och inte nästan helt svart. Sparar en bild per rum i shots/rum-<fall>-<rum>.png.
// Kör: node test/rumsbilder.mjs [fall-id …]   DATOR=1 ger skrivbordsvy i stället för mobil.
import { startaWebblasare, nySida, startaFall, vanta, BAS, TID, rapporteraFel } from './hjalp.mjs';
import { sakerstallServer } from './server.mjs';

const MAX_SVART = 0.6; // andel nästan svarta punkter
const stoppa = await sakerstallServer(BAS);
const index = await (await fetch(BAS + 'fall/index.json')).json();
const alla = index.kapitel.flatMap((k) => k.fall.map((f) => f.id)), valda = process.argv.slice(2);
const b = await startaWebblasare();
let daliga = 0;
for (const id of alla.filter((x) => !valda.length || valda.includes(x))) {
  const p = await nySida(b, !process.env.DATOR, id);
  try {
    await startaFall(p, id);
    const klart = (rid) => p.waitForFunction((rid) => { const d = window.__detektiv; return d?.motor && d.motor._dold === false && (!rid || d.rum() === rid); }, rid, { timeout: 60000 * TID, polling: 250 });
    await klart(null);
    // Lås upp allt, så att även låsta rum går att öppna.
    const rum = await p.evaluate(() => { const { f, st } = window.__detektiv; for (const m of f.moment) for (const x of m.last_upp_av || []) if (!st.fynd.includes(x)) st.material.push(x); return f.moment.filter((m) => m.payload?.visning === '3d').map((m) => m.id); });
    for (const rid of rum) {
      await p.evaluate((rid) => {
        const d = window.__detektiv, m = d.motor, s = d.f.moment.find((x) => x.id === rid).payload.rum.start;
        if (m.husRum.has(rid)) m.flyttaTill(s.pos[0], s.pos[1], s.titta || 0, rid, { lutning: s.lutning }); else if (d.rum() !== rid) d.byt(rid);
      }, rid);
      await vanta(300); await klart(rid); await vanta(700);
      const r = await p.evaluate(() => {
        const m = window.__detektiv.motor, R = m.renderer, F = m.film; m.pausa();
        const ogiltiga = (rt) => { const a = new Uint16Array(rt.width * rt.height * 4); R.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, a); let n = 0; for (const h of a) if ((h & 0x7c00) === 0x7c00 && (h & 0x3ff)) n++; return n; };
        if (F) F.nollstall = true;
        m.rita();
        const c = document.createElement('canvas'); c.width = 60; c.height = 100;
        const g = c.getContext('2d'); g.drawImage(R.domElement, 0, 0, 60, 100);
        const px = g.getImageData(0, 0, 60, 100).data; let svarta = 0;
        for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] < 12) svarta++;
        const ut = { film: !!F, svart: svarta / 6000, sond: 0, bild: F ? ogiltiga(F.hdr) : 0 };
        for (const s of m._sonder.values()) ut.sond += ogiltiga(s);
        return ut;
      });
      await p.locator('#toast').evaluate((e) => { e.style.display = 'none'; }).catch(() => {});
      await p.screenshot({ path: `shots/rum-${id}-${rid}${process.env.DATOR ? '-dator' : ''}.png` });
      await p.evaluate(() => window.__detektiv.motor.starta());
      const ok = !r.sond && !r.bild && r.svart < MAX_SVART;
      if (!ok) daliga++;
      console.log(`${ok ? '✓' : '✗'} ${id}/${rid}: ${Math.round(r.svart * 100)} % svart, ogiltiga värden: sond ${r.sond}, bild ${r.bild}${r.film ? '' : ' (utan filmbild)'}`);
    }
  } catch (e) { daliga++; console.log(`✗ ${id}: ${e.message.split('\n')[0]}`); }
  await p.context().close();
}
await b.close(); await stoppa();
const n = rapporteraFel();
process.exit(daliga || n ? 1 : 0);
