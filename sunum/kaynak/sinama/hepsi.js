#!/usr/bin/env node
/* Birkaç sunum dersini birden derler ve sınar.  node sunum/kaynak/sinama/hepsi.js hiz dalga      yalnız bunlar
                                                 node sunum/kaynak/sinama/hepsi.js hepsi          31 dersin hepsi (ortak dosya değiştiyse; boş bilgisayarda yaklaşık 20 dakika, yüklüyse bir saat)
   Ekler: --hizli   yalnız dene.js, motorlar ve ölçüler yok
          --sekme=2 aynı anda kaç ders (yoksa 3). Bilgisayar yavaşsa ya da başka iş varsa küçült
   Sırası: derle.py, her derse dene.js, Firefox ile WebKit (kuruluysa), telefonda düğme yazıları, soru değişince alanın boyu. Raporlar: sinama/cikti/<ad>/rapor.txt
   Saatle beklenen denetimler yüklü bilgisayarda boş yere takılabilir: Takılan ders sonda kendiliğinden bir kez daha, tek başına sınanır.
   İlk SORUN satırları ekrana yazılır; rapor.txt en son denemenin raporudur. */
'use strict';
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process'), K = path.resolve(__dirname, '..'), { krom, uyu } = require(path.resolve(K, '../../kaynak/sinama/tarayici.js'));
const arg = process.argv.slice(2), ek = a => arg.find(x => x.startsWith('--' + a)), sirali = fs.readFileSync(path.join(K, 'sira.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim() && !/^[#?]/.test(l)).map(l => l.split(':')[0].trim());
const adlar = arg.includes('hepsi') ? sirali : arg.filter(a => !a.startsWith('--')), yok = adlar.filter(a => !fs.existsSync(path.join(K, 'ders', a + '.html')));
if (!adlar.length || yok.length) { console.error((yok.length ? 'Böyle ders yok: ' + yok.join(', ') : 'Kullanım: node hepsi.js <ders ...> | hepsi  [--hizli] [--sekme=2]') + '\nDersler: ' + sirali.join(' ')); process.exit(2); }
const KAC = Math.max(1, +((ek('sekme') || '').split('=')[1] || 3)), t0 = Date.now(), sorunlar = [], dakika = () => ((Date.now() - t0) / 60000).toFixed(1).replace('.', ',') + ' dk';
const python = process.platform === 'win32' ? [['py', '-3'], ['python'], ['python3']] : [['python3'], ['python']];
function derle(adlar) { for (const [p, ...on] of python) { const r = spawnSync(p, [...on, '-B', path.join(K, 'derle.py'), ...adlar], { encoding: 'utf8', env: { ...process.env, PYTHONUTF8: '1' } }); if (r.error) continue; if (r.status) { console.error(r.stderr); process.exit(2); } return r.stdout; } console.error('Python 3 bulunamadı.'); process.exit(2); }
const kos = (ad, kip) => new Promise(bitti => { let s = ''; const p = spawn(process.execPath, [path.join(__dirname, 'dene.js'), ad, ...(kip ? [kip] : [])], { stdio: ['ignore', 'pipe', 'pipe'] }); p.stdout.on('data', d => { s += d; if (/sıra bekleniyor/.test(d)) console.log(ad + ': başka sınamalar sürüyor, sıra bekleniyor'); }); p.stderr.on('data', d => { s += d; });
  p.on('close', () => { const y = path.join(__dirname, 'cikti', ad); fs.mkdirSync(y, { recursive: true }); fs.writeFileSync(path.join(y, kip ? `rapor-${kip}.txt` : 'rapor.txt'), s); bitti([/HEPSİ TAMAM/.test(s), s.split('\n').filter(l => l.startsWith('SORUN'))]); }); });
const havuz = async (liste, n, f) => { const L = liste.slice(); await Promise.all(Array.from({ length: n }, async () => { while (L.length) await f(L.shift()); })); };

/* telefonda düğmelerin her hâli tek satıra sığar mı; soru değişince çizim alanı aynı boyda kalır mı */
const DUGME = `(()=>{const L=[],s=[...document.querySelectorAll('#telefon .ayar button')].filter(b=>b.offsetWidth);const bak=()=>{const kutu=document.querySelector('#telefon .ayar');for(const b of s){if(!b.offsetWidth)continue;const f=parseFloat(getComputedStyle(b).fontSize);if(b.scrollWidth>b.clientWidth+1)L.push('düğmeden taşan yazı: '+b.textContent.trim());if([...b.children].some(c=>c.offsetHeight>f*2))L.push('düğmede iki satır: '+b.textContent.trim())}if(kutu.scrollWidth>kutu.clientWidth+1)L.push('düğme satırı taşıyor')};bak();for(const b of s)for(let i=0;i<5;i++){b.click();bak()}return [...new Set(L)]})()`;
const BOY = `(()=>{const t=document.querySelector('#telefon'),n=+t.getAttribute('data-adim'),L=[];if(!Sunum.dene)for(let k=1;k<=n;k++){Sunum.git(Sunum.adla('telefon'),k,true);L.push(t.querySelector('.cizim').clientHeight)}else for(let i=0;i<n;i++){L.push(t.querySelector('.cizim').clientHeight);t.querySelector('.baska').click()}return [...new Set(L)]})()`;
async function olculer(T, ad) {
  const U = require('url').pathToFileURL(path.resolve(K, '..', ad + '.html')).href, o = [];
  for (const [w, h, d] of [[1366, 768, 0], [640, 300, 1], [740, 320, 1], [844, 340, 1], [390, 660, 1], [360, 560, 1], [1024, 700, 1]]) {
    const b = await T.sekme(U + (d ? '?dene' : '') + '#telefon', { w, h, dokunma: !!d }); await uyu(700); const boy = await b.ev(BOY); if (boy.length > 1) o.push(`${w}x${h}: soru değişince alanın boyu değişiyor (${boy.join(', ')})`);
    if (d && w < 1000) (await b.ev(DUGME)).forEach(x => o.push(`${w}x${h}: ${x}`)); await b.kapat();
  } return o;
}
(async () => {
  console.log(derle(adlar).split('\n').filter(l => /yok/.test(l)).join('\n') || adlar.length + ' ders derlendi'); const takilan = [];
  await havuz(adlar, KAC, async ad => { const [iyi, L] = await kos(ad); if (!iyi) takilan.push([ad, '']); console.log([(iyi ? 'tamam  ' : 'takıldı ') + ad + ' ' + dakika(), ...L.map(x => '   ' + x)].join('\n')); });
  if (!ek('hizli')) { await havuz(adlar, Math.max(1, KAC - 1), async ad => { const [iyi, L] = await kos(ad, 'motor'); if (!iyi) { takilan.push([ad, 'motor']); console.log(['takıldı ' + ad + ' motor', ...L.map(x => '   ' + x)].join('\n')); } }); console.log('motorlar bitti', dakika());
    const T = await krom(); try { await havuz(adlar, KAC, async ad => { try { (await olculer(T, ad)).forEach(x => sorunlar.push(ad + ': ' + x)); } catch (e) { sorunlar.push(ad + ': ölçülemedi ' + e.message); } }); } finally { await T.kapat(); } }
  for (const [ad, kip] of takilan) { const [iyi, L] = await kos(ad, kip); console.log('yeniden', ad, kip, iyi ? 'tamam' : 'SORUN'); if (!iyi) sorunlar.push(...(L.length ? L : ['SORUN sınama bitmedi, rapora bak']).map(x => `${ad}${kip ? ' (' + kip + ')' : ''}: ${x}`)); }
  if (adlar.some(a => /\bA\.ses\b/.test(fs.readFileSync(path.join(K, 'ders', a + '.js'), 'utf8')))) console.log('Sesli ders var. Ses değiştiyse bir de: node kaynak/sinama/telefonsesi.js');
  console.log(sorunlar.length ? sorunlar.join('\n') + `\n${sorunlar.length} SORUN` : 'HEPSİ TAMAM', dakika()); process.exit(sorunlar.length ? 1 : 0);
})();
