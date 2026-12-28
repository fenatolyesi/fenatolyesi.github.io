'use strict';
/* Tarayıcı istemeyen denetimler: üretilmiş sayfaların metni, bağlantıları ve harfleri; her dersin eksik parçası. */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { createHash } = require('crypto'), { spawnSync } = require('child_process');

const oku = y => fs.readFileSync(y, 'utf8').replace(/\r\n/g, '\n');                      // Windows'ta satır sonu farklı olabilir
const sade = s => s.replace(/base64,[A-Za-z0-9+/=]+/g, 'base64,X');                      // gömülü yazı tipi ve resimler aramaya karışmasın

/* dersler.py ile notlar.py'yi Python okur, bize JSON verir. Not: [dosya, soru, [[bölüm adı, metni]]] */
const PY = `import json, sys
sys.path.insert(0, '.')
import dersler as d, notlar as n
notu = lambda L: [[x[0], x[2], [[y[0], y[1]] for y in x[4]]] for x in L]
print('@@' + json.dumps(dict(dersler=[list(x) for _, l in d.DERSLER for x in l], giris=[list(x) for x in d.GIRIS], ileri=[list(x) for x in d.ILERI_DERS], ana=notu(n.ANA), ek=notu(n.ILERI), dene=list(n.DENE))))`;
function veri(K) {
  for (const p of process.platform === 'win32' ? ['py', 'python', 'python3'] : ['python3', 'python']) {
    const r = spawnSync(p, ['-B', '-c', PY], { cwd: K, encoding: 'utf8', timeout: 20000 }), m = /@@(\{.*\})/.exec(r.stdout || '');
    if (m) return JSON.parse(m[1]);
    if (r.status && /Error/.test(r.stderr || '')) return { hata: r.stderr.trim().split('\n').pop() };
  }
  return null;
}

/* gömülü yazı tipinde hangi harfler var (harfler.txt) */
function harfler() {
  const s = oku(path.join(__dirname, 'harfler.txt')).split('\n').filter(x => x && x[0] !== '#');
  const A = s.slice(1).join(' ').trim().split(/\s+/).map(x => x.split('-').map(y => parseInt(y, 16)));
  return { sha: s[0].split(' ')[1], var: c => A.some(([a, b]) => c >= a && c <= (b === undefined ? a : b)) };
}

/* zip'in içindekiler bölümü: [[ad, crc32]] */
function zipte(yol) {
  const b = fs.readFileSync(yol), L = []; let i = b.readUInt32LE(b.lastIndexOf('PK\x05\x06', undefined, 'latin1') + 16);
  while (b.readUInt32LE(i) === 0x02014b50) { const n = b.readUInt16LE(i + 28); L.push([b.toString('utf8', i + 46, i + 46 + n), b.readUInt32LE(i + 16)]); i += 46 + n + b.readUInt16LE(i + 30) + b.readUInt16LE(i + 32); }
  return L;
}

const YASAK = [
  ['tire', 'uzun tire', /[\u2013\u2014]/g],
  ['emoji', 'emoji', /\p{Extended_Pictographic}/gu],
  ['yertutucu', 'doldurulmamış yer', /\{\{\w+\}\}|__[A-Z][A-Z_]+[a-z-]*__/g],
  ['kisisel', 'kişisel bilgi olabilir', /\/home\/\w+|\/Users\/\w+|[A-Z]:\\+Users\\+\w+|file:\/\/\/\w|[\w.+-]+@[\w-]+\.[a-z]{2,}/gi]
];

/* hepsi: ders olmayan sayfalara da bakılır.  ekle(ders ya da sayfa, tür, yer, ne) */
function belge({ KOK, K, dersler, ekle, hepsi }) {
  const kokte = fs.readdirSync(KOK), dosyalar = kokte.filter(f => f.endsWith('.html')).sort(), dis = new Set(), kaynak = f => oku(path.join(K, f));
  const okunan = {}, html = f => okunan[f] = okunan[f] || sade(oku(path.join(KOK, f)));
  const H = harfler(), sha = createHash('sha1').update(fs.readFileSync(path.join(K, 'lexend.woff2'))).digest('hex');
  if (sha !== H.sha) ekle('ortak', 'harfbak', 'lexend.woff2', 'yazı tipi değişmiş, harfler.txt eski (dosyanın başındaki komutla yenile)');

  /* ---- üretilmiş sayfalar ---- */
  for (const f of dosyalar.filter(f => hepsi || dersler.includes(f.slice(0, -5)))) {
    const s = html(f), ad = f.slice(0, -5), olu = new Set(), yaz = (tur, ne) => ekle(ad, tur, f, ne);

    for (const m of s.matchAll(/href\s*[:=]\s*(?:"([^"]+)"|'([^']+)')(?!\s*\+)|phet: '([^']+)'|video: '([^']+)'/g)) {
      const h = m[4] ? 'https://www.youtube.com/watch?v=' + m[4] : m[1] || m[2] || m[3];
      if (/^https?:/.test(h)) { dis.add(h.replace(/&amp;/g, '&')); continue; }
      if (/^(data|mailto|javascript):/.test(h) || /[+'{]/.test(h) || h === 'index.html#' + ad) continue;      // kodla kurulan adres; dersin kendi karosu aşağıda
      const [d, k] = h.split('#'), hedef = d || f;
      const duruyor = kokte.includes(hedef) || (hedef.includes('/') && fs.existsSync(path.join(KOK, decodeURIComponent(hedef))));      // büyük küçük harf de tutmalı: yayındaki sunucu ayırır
      if (!duruyor) olu.add(h);
      else if (k && dosyalar.includes(hedef) && !/^\d+$/.test(k) && !html(hedef).includes(`id="${k}"`)) yaz('baglanti', `“${h}” içinde #${k} yok`);
    }
    if (olu.size) yaz('baglanti', `${[...olu].slice(0, 5).map(h => `“${h}”`).join(', ')}${olu.size > 5 ? ` ve ${olu.size - 5} dosya daha` : ''} yok${[...olu].some(h => /\.zip$/.test(h)) ? ' (zip için: python3 -B kaynak/derle.py, ders adı vermeden)' : ''}`);

    for (const [tur, ne, desen] of YASAK) {
      const L = [...s.matchAll(desen)]; if (!L.length) continue; const i = L[0].index;
      yaz(tur, `${L.length} ${ne}: …${s.slice(Math.max(0, i - 28), i + 24).replace(/\s+/g, ' ')}…`);
    }

    const kimlik = [...s.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), cift = [...new Set(kimlik.filter((k, i) => kimlik.indexOf(k) !== i))];
    if (cift.length) yaz('eksik', `aynı kimlik iki yerde: ${cift.slice(0, 5).join(', ')}`);

    let gorunen = s.replace(/^\s*\/\/.*$|([;{}\s])\/\/ .*$|\/\*[\s\S]*?\*\//gm, '$1').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n));      // açıklama satırları ekrana çıkmaz
    if (!fs.existsSync(path.join(K, `ders-${ad}.js`))) gorunen = gorunen.replace(/<script[\s\S]*?<\/script>/g, k => k.replace(/\u0307/g, ''));      // düz sayfanın kodundaki büyük İ düzeltmesi de
    const yok = new Set([...gorunen].filter(c => c.codePointAt(0) > 126 && !H.var(c.codePointAt(0)) && !/[\p{Extended_Pictographic}\u2013\u2014\u00ad\ufeff\ufe0f]/u.test(c)));
    if (yok.size) yaz('harf', [...yok].slice(0, 6).map(c => `${c} (U+${c.codePointAt(0).toString(16).toUpperCase()})`).join(' '));
  }

  /* ---- internetsiz kullanım için dağıtılan zip, sayfaların şimdiki hâlini mi taşıyor ---- */
  const zip = path.join(KOK, 'fen-atolyesi.zip');
  const site = (fs.existsSync(path.join(KOK, 'kaynak/site.txt')) ? oku(path.join(KOK, 'kaynak/site.txt')) : '').trim(), zipHali = f => Buffer.from(fs.readFileSync(path.join(KOK, f), 'latin1').replaceAll('href="sunum/index.html"', `href="${site}sunum/"`).replaceAll('href="fen-atolyesi.zip"', `href="${site}fen-atolyesi.zip"`), 'latin1');          // ders kataloğu zip'te yok, bağlantısı siteyi açar
  if (hepsi && zlib.crc32 && fs.existsSync(zip)) {
    const Z = new Map(zipte(zip).map(([ad, crc]) => [ad.split('/').pop(), crc])), eski = dosyalar.filter(f => Z.has(f) ? zlib.crc32(zipHali(f)) !== Z.get(f) : dersler.includes(f.slice(0, -5)));
    if (eski.length) ekle('fen-atolyesi.zip', 'derleme', '', `eski: ${eski.slice(0, 5).join(', ')}${eski.length > 5 ? ` ve ${eski.length - 5} sayfa daha` : ''} (python3 -B kaynak/derle.py çalıştır, ders adı vermeden)`);
  }

  /* ---- iki noktadan sonra gelen cümle büyük harfle başlar; ad, sözcük ya da liste geliyorsa küçük kalır. Karar okuyanın, o yüzden yalnız "bak" ---- */
  const ikiNokta = (ad, f) => {
    for (const m of kaynak(f).matchAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"/g)) {                 // açıklamalar atlanır, yalnız tırnak içi
      const soz = m[1] || m[2] || '';
      for (const n of soz.matchAll(/\p{L}: (\p{Ll}[^.!?]*)[.!?]/gu)) if (n[1].split(' ').length > 2 && !n[1].includes(',')) ekle(ad, 'ikinokta', f, '“' + soz.slice(Math.max(0, n.index - 24), n.index + 66) + '”');
    }
  };
  for (const d of dersler) ikiNokta(d, `ders-${d}.js`);
  if (hepsi) for (const f of ['notlar.py', 'dersler.py']) ikiNokta('ortak', f);

  /* ---- karolar giriş sayfasında tek belgede durur: aynı kimlik iki karoda olursa hareket yanlış resme gider ---- */
  const kimin = {}, karoK = path.join(K, 'karo');
  for (const f of fs.readdirSync(karoK).filter(f => f.endsWith('.svg'))) for (const m of oku(path.join(karoK, f)).matchAll(/\sid="([^"]+)"/g)) (kimin[m[1]] = kimin[m[1]] || new Set()).add(f.slice(0, -4));
  for (const x of dersler) {
    const ortak = Object.entries(kimin).filter(([, d]) => d.size > 1 && d.has(x)).map(([k, d]) => `${k} (${[...d].filter(y => y !== x).join(', ')})`);
    if (ortak.length) ekle(x, 'eksik', '', `karo: bu kimlikler başka karoda da var: ${ortak.slice(0, 5).join(', ')}. Hepsi “${x}-” ile başlasın`);
  }

  /* ---- her dersin parçaları ---- */
  const V = veri(K), cekirdek = sade(kaynak('cekirdek.js')), arac = sade(kaynak('arac.js'));
  if (!V) ekle('ortak', 'eksikbak', 'python', 'Python 3 bulunamadı: dersler.py ve notlar.py denetlenmedi'); else if (V.hata) ekle('ortak', 'eksik', 'dersler.py ya da notlar.py', 'okunamadı: ' + V.hata);
  for (const d of dersler) {
    const s = kaynak(`ders-${d}.js`), f = d + '.html', ileri = /^\/\/ *paket: *ileri/m.test(s), eksik = ne => ekle(d, 'eksik', '', ne), eski = (sayfa, ne) => ekle(d, 'derleme', sayfa, ne + ' kaynaktan eski, derle.py ders adı vermeden çalıştırılmalı');
    const soru = ((/^\/\/ *başlık: *(.+)$/m.exec(s) || [])[1] || '').trim(); if (!soru) { eksik(`ders-${d}.js dosyasında “// başlık: Soru?” satırı yok`); continue; }

    if (!dosyalar.includes(f)) ekle(d, 'derleme', f, 'hiç derlenmemiş');
    else if (![sade(s), cekirdek, /^\/\/ *araç/m.test(s) ? arac : ''].every(p => html(f).includes(p))) ekle(d, 'derleme', f, 'kaynaktan eski');
    if (!ileri) for (const u of ['svg', 'js']) if (!fs.existsSync(path.join(K, 'karo', `${d}.${u}`))) eksik(`karo/${d}.${u} yok`);
    if (!V || V.hata) continue;

    const satir = (ileri ? V.ileri : V.dersler).find(x => x[ileri ? 4 : 6] === f), not = (ileri ? V.ek : V.ana).find(x => x[0] === f);
    if (!satir) eksik(`dersler.py: ${ileri ? 'ILERI_DERS' : 'DERSLER'} içinde “${f}” yazan satır yok`); else if (satir[0] !== soru) eksik(`dersler.py'deki soru farklı: “${satir[0]}”, derste “${soru}”`);
    if (!not) eksik(`notlar.py: ${ileri ? 'ILERI' : 'ANA'} içinde öğretmen notu yok`);
    else {
      if (not[1] !== soru) eksik(`notlar.py'deki soru farklı: “${not[1]}”, derste “${soru}”`);
      for (const b of ['Akılda kalsın', 'Sık yanılgı', 'Son sorunun cevabı', 'Sadeleştirdik']) if (!not[2].some(y => y[0] === b)) eksik(`öğretmen notunda “${b}” yok`);
      if (dosyalar.includes('ogretmen.html') && !not[2].every(y => html('ogretmen.html').includes(y[1]))) eski('ogretmen.html', 'bu dersin notu');
    }
    if (ileri) continue;
    if (!V.dene.includes(d)) eksik('notlar.py: DENE içinde “Sınıfta dene” cümlesi yok');
    if (!V.giris.some(g => g[g.length - 1].split(' ').includes(d))) eksik('dersler.py: GIRIS gruplarında yok, giriş sayfasında görünmez');
    else if (dosyalar.includes('index.html') && fs.existsSync(path.join(K, 'karo', d + '.svg')) && !html('index.html').includes(sade(kaynak(`karo/${d}.svg`).replace(/^[\s\S]*?(?=<svg)/, '').trim()))) eski('index.html', 'bu dersin karosu');
  }
  return { dis: [...dis].sort(), dosyalar };
}

/* Dış bağlantılar (yalnız --internet ile). PhET ya da video açılmıyorsa sorun; öteki siteler robotları geri çevirebilir, onlar "bak" */
async function internet(dis, ekle) {
  const kuyruk = dis.slice(); let iyi = 0;
  const yokla = async u => {
    const v = /youtube\.com\/watch\?v=([\w-]+)$/.exec(u);          // silinen videonun sayfası da açılır; oEmbed silineni (404) ve gömülemeyeni (401) söyler
    try { return (await fetch(v ? 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(u) : u, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (baglanti denetimi)' } })).status; }
    catch (e) { return e.name === 'TimeoutError' ? 'zaman aşımı' : 'bağlanamadı'; }
  };
  await Promise.all([1, 2, 3, 4].map(async () => {
    while (kuyruk.length) { const u = kuyruk.shift(), d = await yokla(u); if (d === 200) iyi++; else ekle('ortak', /phet\.colorado|youtube\.com\/watch/.test(u) ? 'baglanti' : 'baglantibak', 'internet', `${u} (${d})`); }
  }));
  return iyi;
}

module.exports = { belge, internet, oku };
