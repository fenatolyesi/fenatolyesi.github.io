#!/usr/bin/env node
/* Öğretmenin "nasıl yapılır" belgeleri.  node kaynak/nasil/yap.js           HTML ve PDF
                                         node kaynak/nasil/yap.js --resim   önce ekran resimlerini yeniden çeker (derslerin görünüşü değiştiyse)
   Metin: 0-basla.html ... 7-ders-listesi.html. İlk satır: <!-- başlık: ... | dosya: ... | sayfa: yazdırınca en çok kaç sayfa -->. Kalıp: kalip.html
   [[resim ad | açıklama | 1:x,y; 2:x,y]]  resim/ad.jpg, üstünde numaralar (yüzde olarak yerleri)      [[liste]]  konu derslerinin listesi (sunum/kaynak içinden)      data-qr="yol"  sitenin o sayfasının karekodu
   Çıktı: nasil/cikti/ (BURADAN-BASLAYIN kökte, ötekiler kilavuzlar/ içinde). Pakete paketle.py koyar. */
'use strict';
const fs = require('fs'), path = require('path'), KOK = path.resolve(__dirname, '../..'), SK = path.join(KOK, 'sunum/kaynak'), C = path.join(__dirname, 'cikti'), { krom, uyu } = require('../sinama/tarayici.js');
const oku = y => fs.readFileSync(y, 'utf8').replace(/\r\n/g, '\n'), SITE = oku(path.join(KOK, 'kaynak/site.txt')).trim(), b64 = y => fs.readFileSync(y).toString('base64');
const font = oku(path.join(SK, 'fontlar.txt')).split('\n').filter(l => l.trim()).map(l => l.split('|')).map(([d, ad, w]) => `@font-face{font-family:"${ad}";src:url(data:font/woff2;base64,${b64(path.join(SK, d))}) format("woff2");font-weight:${w}}`).join('\n');
const kume = []; for (const l of oku(path.join(SK, 'sira.txt')).split('\n')) { if (l.startsWith('#')) kume.push([l.slice(1).trim(), []]); else if (l.trim() && !l.startsWith('?')) { const [ad, kisa] = l.split(':').map(x => x.trim()); kume[kume.length - 1][1].push([ad, kisa.split(/\s+/).filter(Boolean)]); } }
const baslik = f => /<title>(.*?)(?: · .*)?<\/title>/.exec(oku(path.join(KOK, f + '.html')))[1];
function liste() {
  return '<div class="liste">' + kume.map(([k, L]) => `<h2>${k}</h2><table><thead><tr><th>Konu</th><th>Kapaktaki soru</th><th>Dakika</th><th>Kısa sorular</th></tr></thead><tbody>` + L.map(([ad, kisa]) => { const h = oku(path.join(SK, 'ders', ad + '.html')), n = oku(path.join(SK, 'ders', ad + '-not.txt'));
    return `<tr><td><a href="${SITE}sunum/${ad}.html">${/<!-- *başlık: *(.+?) *-->/.exec(h)[1]}</a></td><td>${/id="kapak"[\s\S]*?<p>(.*?)<\/p>/.exec(h)[1].replace(/<br>/g, ' ')}</td><td>${/\*(\d+) dakika\*/.exec(n)[1]}</td><td>${kisa.map(baslik).join('<br>')}</td></tr>`; }).join('') + '</tbody></table>').join('') + '</div>';
}
const resim = (ad, soz, isaret) => `<figure><img alt="${soz.trim()}" src="data:image/jpeg;base64,${b64(path.join(__dirname, 'resim', ad.trim() + '.jpg'))}">` + isaret.split(';').filter(x => x.trim()).map(x => { const [n, xy] = x.split(':'), [a, b] = xy.split(','); return `<i style="left:${+a}%;top:${+b}%">${n.trim()}</i>`; }).join('') + '</figure>';
/* sayfadaki kareyi kaynak/qr.js çizer; PDF de aynı sayfadan basılır */
const qr = `<script>${oku(path.join(KOK, 'kaynak/qr.js')).replace('__SITE__', SITE)}</script><script>document.querySelectorAll('[data-qr]').forEach(function(e){e.innerHTML=QR.svg(${JSON.stringify(SITE)}+e.getAttribute('data-qr'))})</script>`;
async function cek(T) {
  const D = path.join(__dirname, 'resim'), S = a => (require('url').pathToFileURL(path.join(KOK, 'sunum') + path.sep).href + a), yaz = async (ad, b) => { fs.writeFileSync(path.join(D, ad + '.jpg'), Buffer.from(await b.resim(1), 'base64')); await b.kapat(); };
  let b = await T.sekme(S('hiz.html#yon'), { w: 1366, h: 768 }); await uyu(900); await b.ev('Sunum.ileri()'); await uyu(3400); await yaz('ekran', b);
  b = await T.sekme(S('hiz.html#telefon'), { w: 1366, h: 768 }); await uyu(1200); await yaz('telefon0', b);
  b = await T.sekme(S('hiz.html#telefon'), { w: 1366, h: 768 }); await uyu(900); await b.ev(`document.querySelector('#qrd').click()`); await uyu(700); await yaz('paylas', b);
}
(async () => {
  const T = await krom(); try {
    if (process.argv.includes('--resim')) await cek(T); fs.rmSync(C, { recursive: true, force: true }); fs.mkdirSync(path.join(C, 'kilavuzlar'), { recursive: true });
    const sunum = kume.reduce((a, k) => a + k[1].length, 0), kisa = fs.readdirSync(path.join(KOK, 'kaynak')).filter(f => /^ders-.+\.js$/.test(f)).length;
    for (const f of fs.readdirSync(__dirname).filter(f => /^\d-.+\.html$/.test(f)).sort()) {
      const s = oku(path.join(__dirname, f)), [, bas, dosya, sayfa] = /<!-- başlık: (.+?) \| dosya: (.+?) \| sayfa: (\d) -->/.exec(s), ust = f[0] === '0' ? '' : 'kilavuzlar/', y = path.join(C, ust + dosya); let h = s.replace(/^<!--.*?-->\n/, '').replace(/\[\[resim (.+?)\|(.*?)\|(.*?)\]\]/g, (_, a, b, c) => resim(a, b, c)).replace('[[liste]]', liste);
      if (/data-qr/.test(h)) h += qr; h = oku(path.join(__dirname, 'kalip.html')).replace('__FONT__', () => font).replace('__ICERIK__', () => h).replace('__BASLIK__', bas).replace('__RESIMEN__', '112mm').replace('__ALT__', '__SITE__').replace(/__SITE__/g, SITE).replace(/__SUNUM__/g, sunum).replace(/__KISA__/g, kisa);
      if (/__[A-Z]+__|\[\[(?:resim|liste)/.test(h.replace(/base64,[A-Za-z0-9+/=]+/g, ''))) throw new Error('doldurulmamış yer: ' + f); if (/[\u2013\u2014]/.test(s)) throw new Error('uzun tire: ' + f);
      fs.writeFileSync(y + '.html', h); const b = await T.sekme(require('url').pathToFileURL(y + '.html').href, { w: 900, h: 1200 }); await uyu(500); let v, n, o = 1; for (; ; o -= .02) { v = Buffer.from((await b.yolla('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, scale: o })).data, 'base64'); n = (v.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; if (n <= +sayfa || o < .87) break; }          // sayfaya sığsın diye biraz küçülür, okunmaz olacak kadar değil
      fs.writeFileSync(y + '.pdf', v); if (b.kayit.length) console.log('SORUN', f, b.kayit.join('; ')); await b.kapat();
      console.log(ust + dosya, n, 'sayfa, ölçek', o.toFixed(2), n > +sayfa ? 'SIĞMADI: metni kısalt' : '');
    }
  } finally { await T.kapat(); } process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
