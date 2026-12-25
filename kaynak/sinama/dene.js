#!/usr/bin/env node
'use strict';
/* Fen Atölyesi deneme takımı. Dersleri görünmeyen bir tarayıcıda kendi kendine oynatır, raporu ve özet resimleri cikti/ klasörüne yazar.

   node dene.js <ders ...> | hepsi | sayfalar | belge
     --hizli               iki ekran boyu, tek kumanda hızı; rastgele dokunuş, hız ölçümü ve yerinde resmi yok
     --webkit --firefox    öteki motorlar (varsa)          --internet   dış bağlantılar açılıyor mu
     --yalniz=a,b          yalnız bu denetimler: yerlesim kumanda secenek tutamak rastgele karo yerinde hiz
     --http                dosyadan değil, yayındaki gibi bir sunucudan aç
     --tohum=7             rastgele dokunuşun başlangıcı   --sure       her denetimin süresini yaz
     --sekme=2             aynı anda açık sekme sayısı (yavaş ya da meşgul bilgisayarda azalt; SEKME ortam değişkeni de olur)
   Ortam: TARAYICI, FIREFOX (tarayıcının yeri), CIKTI (çıktı klasörü)
   Çıkış kodu: 0 sorun yok, 1 sorun var, 2 takım çalışamadı. Kullanım: BENIOKU.txt */
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { pathToFileURL } = require('url');
if (+process.versions.node.split('.')[0] < 22) { console.error('Node 22 ya da yenisi gerekiyor, bu sürüm: ' + process.version); process.exit(2); }
const T = require('./tarayici.js'), D = require('./denetimler.js'), { belge, internet, oku } = require('./belge.js');

const K = path.resolve(__dirname, '..'), KOK = path.resolve(K, '..');                                  // kaynak klasörü ve sayfaların durduğu kök
const CIKTI = path.resolve(process.env.CIKTI || path.join(__dirname, 'cikti')), CEKIRDEK = os.availableParallelism();

/* ---- bulgu türleri: [başlık, ne yapmalı]. BAK olanlar sorun sayılmaz, bir göz atılır ---- */
const TUR = {
  hata: ['Hata', 'JavaScript hatası ya da açılmayan dosya. İlk satır ötekilerin nedeni olabilir, önce onu düzelt.'],
  dondu: ['Dondu', 'Sayfa yanıt vermedi. Bitmeyen döngü ya da çok ağır bir çizim ara.'],
  tasma: ['Yerleşim', 'Bir şey ekrandan taşıyor ya da başka bir şeyin üstüne biniyor. Önce cümleyi kısalt, yetmezse dersin yerles() ölçüsünü düzelt. Telefonda alt alta iki düğme varsa adımda iki: true gerekir.'],
  sonuc: ['Sonuç yok', 'this.ileri etkinliği sonuna kadar oynatmalı, sonunda S.devam() ya da S.bitir() çağrılmalı.'],
  atladi: ['Atlanıyor', 'Sonuç cümlesi görünmeden geçilmemeli: this.ileri bitmediyse true döndürsün, adımı S.devam() bitirsin.'],
  kumanda: ['Kumanda', 'Yalnız ileri tuşuna basan öğretmen dersi bitirebilmeli. Sonuç beklenirken gelen basış gösteriyi baştan başlatmasın (mesgul bayrağı).'],
  secenek: ['Seçenek', 'Her tahmin, yanlış olan da, dersi sonuca götürmeli.'],
  tutamak: ['Tutamak', 'Turuncu şey parmakla tutulabilmeli: başka bir öğenin altında kalmasın, ekranda olsun.'],
  cikmaz: ['Çıkmaz', 'Öğrenci her şeyi karıştırmış olsa da this.ileri dersi bitirebilmeli.'],
  yazi: ['Küçük yazı', 'Yazı bilgisayarda en az 15, telefonda en az 12,5 piksel olmalı.'],
  sozcuk: ['Çok söz', 'Ekranda en çok 27 sözcük (ileri pakette 33). Cümleyi kısalt, ikinci satırı at.'],
  yavas: ['Yavaş', 'Değişmeyen arka planı bir kez ayrı tuvale çiz, shadowBlur ve filter kullanma, çizilen parça sayısını azalt.'],
  yavasbak: ['Bak: hız', 'Sınırda. Bilgisayar boşken yeniden ölç: dene.js AD --yalniz=hiz. Yine sınırdaysa bu derse yeni bir çizim ekleme.'],
  baglanti: ['Ölü bağlantı', 'Dosya adını ya da adresi düzelt.'],
  tire: ['Uzun tire', 'Bu projede uzun tire kullanılmaz: virgül, iki nokta ya da yeni cümle.'],
  emoji: ['Emoji', 'Bu projede emoji kullanılmaz.'],
  yertutucu: ['Dolmamış yer', 'derle.py bu yeri doldurmamış.'],
  kisisel: ['Kişisel bilgi', 'Yayınlanan dosyada klasör yolu ya da e-posta kalmasın.'],
  harf: ['Eksik harf', 'Gömülü yazı tipinde bu harf yok, başka yazı tipiyle görünür. Başka bir harf seç ya da yazı tipini genişlet.'],
  derleme: ['Derlenmemiş', 'python3 -B kaynak/derle.py çalıştır. Ders adı vermezsen giriş, notlar ve zip de yenilenir.'],
  eksik: ['Eksik parça', 'Her dersin başlığı, karosu, dersler.py satırı ve öğretmen notu olur.'],
  yarida: ['Yarım kaldı', 'Deneme tamamlanamadı. Yeniden çalıştır; yine olursa dersin kendisine bak.'],
  tasmabak: ['Bak: yerleşim', 'Resme bak: Cümle rahat okunuyorsa sorun değil.'],
  secenekbak: ['Bak: seçenek', 'Dik telefonda düğmeler alt alta düşer. iki: true iki satır, iki: 3 üç satır yer ayırır; en iyisi iki satıra sığan kısa sözcükler.'],
  tutamakbak: ['Bak: tutamak', 'Basılı tutulan ya da yolun sonunda duran tutamakta olağandır.'],
  karobak: ['Bak: karo', 'ciz(0) ile ciz(sure) aynı resmi vermeli.'],
  ikinokta: ['Bak: iki nokta', 'İki noktadan sonra tam cümle geliyorsa büyük harfle başlar; ad, sözcük ya da liste geliyorsa küçük kalır.'],
  harfbak: ['Bak: yazı tipi', ''], eksikbak: ['Bak: denetlenmedi', ''],
  baglantibak: ['Bak: dış bağlantı', 'Bazı siteler robotları geri çevirir, elle aç.']
};
const BAK = t => /bak$/.test(t) || t === 'ikinokta';

/* ---- komut satırı ---- */
const arg = process.argv.slice(2), sec = {}, adlar = [];
for (const a of arg) if (a.startsWith('--')) { const [k, v] = a.slice(2).split('='); sec[k] = v === undefined ? true : v; } else adlar.push(a.replace(/^.*[\\/]/, '').replace(/^ders-|\.(js|html)$/g, ''));
const DERSLER = fs.readdirSync(K).map(f => (/^ders-(.+)\.js$/.exec(f) || [])[1]).filter(Boolean).sort();
const hepsi = adlar.includes('hepsi'), yalnizBelge = adlar.includes('belge'), sayfalar = hepsi || adlar.includes('sayfalar');
const dersler = hepsi || yalnizBelge ? DERSLER : adlar.filter(a => a !== 'sayfalar'), yok = dersler.filter(d => !DERSLER.includes(d));
if (!adlar.length || yok.length) {
  console.error((yok.length ? 'Böyle ders yok: ' + yok.join(', ') : 'Kullanım: node dene.js <ders ...> | hepsi | sayfalar | belge   [--hizli] [--webkit] [--firefox] [--internet]') + '\nDersler: ' + DERSLER.join(' '));
  process.exit(2);
}
const olsun = is => !yalnizBelge && (sec.yalniz ? sec.yalniz.split(',').includes(is) : !(sec.hizli && /rastgele|hiz|yerinde/.test(is)));

/* ---- bulgular ---- */
const bulgu = [], olcu = { sozcuk: {}, hiz: {} }, t0 = Date.now();
const sure = () => { const s = Math.round((Date.now() - t0) / 1000); return s < 90 ? s + ' saniye' : (s / 60).toFixed(1).replace('.', ',') + ' dakika'; };
const yaz = (dosya, veri) => fs.writeFileSync(path.join(CIKTI, dosya), veri), varMi = d => fs.existsSync(path.join(KOK, d + '.html'));
function ekle(kim, tur, yer, ne) {
  ne = kaynakSatiri(ne); if (!bulgu.some(b => b.kim === kim && b.tur === tur && b.yer === yer && b.ne === ne)) bulgu.push({ kim, tur, yer, ne });
}
/* "x.html?hiz=5:351:45" yerine "ders-x.js:15": üretilmiş sayfadaki satırı kaynak dosyanın satırına çevirir */
const parca = {};
function kaynakSatiri(ne) {
  return ne.replace(/(?:file|https?):\/\/\S*?([\w-]+)\.html\S*?:(\d+):\d+/g, (_, d, satir) => {
    if (!parca[d]) {
      const h = varMi(d) ? oku(path.join(KOK, d + '.html')) : '', say = s => s.split('\n').length;
      parca[d] = [`ders-${d}.js`, 'arac.js', 'cekirdek.js'].filter(f => fs.existsSync(path.join(K, f))).map(f => { const s = oku(path.join(K, f)).trim(), i = h.indexOf(s); return { f, bas: i < 0 ? 1 / 0 : say(h.slice(0, i)), son: say(h.slice(0, i + s.length)) }; });
    }
    const p = parca[d].find(p => +satir >= p.bas && +satir <= p.son); return p ? `${p.f}:${satir - p.bas + 1}` : `${d}.html:${satir}`;
  });
}

/* ---- çıktı klasörü: her çalıştırmada yenilenir; içinde başkasının dosyası varsa dokunulmaz ---- */
function klasor() {
  fs.mkdirSync(CIKTI, { recursive: true });
  const benim = /^(rapor\.txt|[\w-]+-(sozler\.txt|(bilgisayar|telefon|yan|tablet|karo|yerinde|sayfa|iphone-webkit|telefon-firefox|bilgisayar-firefox)\.jpg))$/, icinde = fs.readdirSync(CIKTI), yabanci = icinde.filter(f => !benim.test(f));
  if (yabanci.length) { console.error(`${CIKTI} içinde bana ait olmayan dosyalar var (${yabanci.slice(0, 3).join(', ')}). Boş bir klasör ver: CIKTI=...`); process.exit(2); }
  icinde.forEach(f => fs.unlinkSync(path.join(CIKTI, f)));
}

/* ---- sayfalar normalde dosyadan açılır (çift tıklama gibi). Kapalı kutudaki tarayıcı (snap) dosyayı göremezse bu küçük sunucudan ---- */
let sunucu = null;
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };
async function sunucuAc() {
  if (!sunucu) sunucu = await new Promise(ok => {
    const s = http.createServer((istek, c) => {
      const y = path.join(KOK, decodeURIComponent(new URL(istek.url, 'http://x').pathname)), icerde = y.startsWith(KOK + path.sep) && fs.existsSync(y) && fs.statSync(y).isFile();
      if (!icerde) { c.writeHead(istek.url === '/favicon.ico' ? 204 : 404); return c.end(); }
      c.writeHead(200, { 'content-type': TIP[path.extname(y)] || 'application/octet-stream' }); fs.createReadStream(y).pipe(c);
    }).listen(0, '127.0.0.1', () => ok(s));
  });
  return `http://127.0.0.1:${sunucu.address().port}/`;
}
async function tabanBul(M) {
  if (sec.http) return sunucuAc();
  const dosya = pathToFileURL(KOK + path.sep).href; let b = null;
  try { b = await M.sekme(dosya + encodeURIComponent((DERSLER.find(varMi) || 'index') + '.html')); return await b.ev('location.protocol === "file:" && document.body.children.length > 0') ? dosya : await sunucuAc(); }
  catch (e) { return sunucuAc(); } finally { if (b) await b.kapat(); }
}
/* bir ders ve bir motor için denetimlerin istediği ortam */
async function ortam(M, kim, etiket = '') {
  if (!M.taban) M.taban = await tabanBul(M);
  return { M, oku: f => oku(path.join(K, f)), ekle: (tur, yer, ne) => ekle(kim, tur, yer + etiket, ne), adres: (d, h) => M.taban + encodeURIComponent(d + '.html') + (h ? `?hiz=${h}#1` : '') };
}

/* ---- iş kuyruğu: aynı anda en çok n sekme ---- */
async function havuz(isler, n) {
  const kalan = {}; isler.forEach(i => { kalan[i.kim] = (kalan[i.kim] || 0) + 1; }); const toplam = Object.keys(kalan).length; let biten = 0;
  await Promise.all(Array.from({ length: Math.min(n, isler.length) }, async () => {
    while (isler.length) {
      const i = isler.shift(), t = Date.now();
      try { await i.is(); } catch (e) { ekle(i.kim, e.dondu ? 'dondu' : 'yarida', i.ne, e.message); }
      if (sec.sure) console.log(`   ${i.kim}, ${i.ne}: ${((Date.now() - t) / 1000).toFixed(1)} s`);
      if (--kalan[i.kim]) continue; const G = grupla(i.kim).filter(g => !BAK(g.tur));
      console.log([`[${++biten}/${toplam}] ${i.kim}: ${G.length ? G.length + ' sorun' : 'tamam'} (${sure()})`, ...G.slice(0, 6).map(g => g.satir)].join('\n'));
    }
  }));
}

/* ---- özet resim: açılışlar ve sonuçları, dik ekranda alt alta iki sıra, ötekilerde yan yana ---- */
const SUTUN = { bilgisayar: [780, 780], telefon: [300, 300, 300, 300, 300], yan: [740, 740], tablet: [480, 480, 480, 480], iphone: [300, 300, 300, 300, 300] };
async function ozet(M, dosya, ekran, kareler) {
  const L = [], bul = (i, an) => kareler.find(k => k.ad === `${i}. adım, ${an}`) || { ad: `${i}. adım: ayrı bir ${an} yok` }, adim = [1, 2, 3, 4, 5];
  if (SUTUN[ekran].length === 5) for (const an of ['açılış', 'sonuç']) adim.forEach(i => L.push(bul(i, an))); else adim.forEach(i => L.push(bul(i, 'açılış'), bul(i, 'sonuç')));
  yaz(dosya, await D.tablo(M, L, ...SUTUN[ekran]));
}

/* ---- işler ---- */
async function chrome(M, n, dosyalar) {
  const isler = [], is = (kim, ne, f) => isler.push({ kim, ne, is: f }), font = fs.readFileSync(path.join(K, 'lexend.woff2')).toString('base64');
  for (const d of dersler.filter(varMi)) {
    const O = await ortam(M, d), kaynak = O.oku(`ders-${d}.js`), ileri = /^\/\/ *paket: *ileri/m.test(kaynak), soru = (/^\/\/ *başlık: *(.+)$/m.exec(kaynak) || [])[1] || d;
    if (olsun('yerlesim')) for (const e of sec.hizli ? ['bilgisayar', 'telefon'] : ['bilgisayar', 'telefon', 'yan', 'tablet']) is(d, 'yerleşim, ' + e, async () => {
      const r = await D.yerlesim(O, d, e); await ozet(M, `${d}-${e}.jpg`, e, r.kareler); if (e !== 'bilgisayar') return;
      olcu.sozcuk[d] = r.sozcuk; for (const x of r.sozcuk) if (x.n > (ileri ? 33 : 27)) ekle(d, 'sozcuk', `${x.i}. adım, ${x.an}`, `ekranda ${x.n} sözcük var`);
    });
    if (olsun('kumanda')) for (const [aralik, azHareket] of sec.hizli ? [[700]] : [[300], [700], [1100, true]]) is(d, 'kumanda', () => D.kumanda(O, d, aralik, azHareket));
    if (olsun('secenek')) is(d, 'seçenekler', async () => yaz(d + '-sozler.txt', (await D.secenek(O, d)).join('\n') + '\n'));
    if (olsun('tutamak')) is(d, 'tutamaklar', () => D.tutamak(O, d));
    if (olsun('rastgele')) for (const e of ['bilgisayar', 'telefon']) is(d, 'rastgele dokunuş', () => D.rastgele(O, d, e, +sec.tohum || 7));
    if (olsun('karo') && ['svg', 'js'].every(u => fs.existsSync(path.join(K, 'karo', `${d}.${u}`)))) is(d, 'karo', async () => { const L = await D.karo(O, d, soru, font); if (L.length) yaz(d + '-karo.jpg', await D.tablo(M, L, 300, 300, 300, 300, 300)); });
    if (olsun('yerinde') && varMi('index') && varMi('ogretmen')) is(d, 'yerinde', async () => { const L = await D.yerinde(O, d, ileri); if (L.length) yaz(d + '-yerinde.jpg', await D.tablo(M, L, 1200, 760)); });
  }
  if (sayfalar) for (const f of dosyalar.map(x => x.slice(0, -5)).filter(x => !DERSLER.includes(x))) {
    const O = await ortam(M, f); is(f, 'sayfa', async () => { const L = []; for (const e of ['bilgisayar', 'telefon', 'yan', 'tablet']) L.push(await D.duzSayfa(O, f, e)); yaz(f + '-sayfa.jpg', await D.tablo(M, L, 900, 300, 460, 460)); });
  }
  await havuz(isler, n);
}
async function baskaMotor(M, W, ad, ekranlar, n) {                 // aynı yerleşim ve kumanda denetimi Firefox'ta ya da WebKit'te
  const isler = [];
  for (const d of dersler.filter(varMi)) {
    const O = await ortam(W, d, ', ' + ad);
    for (const e of ekranlar) isler.push({ kim: d, ne: 'yerleşim, ' + ad, is: async () => ozet(M, `${d}-${e}-${ad}.jpg`, e, (await D.yerlesim(O, d, e)).kareler) });
    isler.push({ kim: d, ne: 'kumanda, ' + ad, is: () => D.kumanda(O, d, 700) });
  }
  await havuz(isler, n);
}
async function hizlar(M) {                                         // başka sekme çalışmazken ölçülür
  console.log('Hız ölçülüyor…');
  for (const d of dersler.filter(varMi)) {
    const O = await ortam(M, d); olcu.hiz[d] = {};
    const olc = async t => { try { olcu.hiz[d][t] = await D.hiz(O, d, t); } catch (e) { ekle(d, e.dondu ? 'dondu' : 'yarida', 'hız, ' + t, e.message); } };
    if (CEKIRDEK > 7) await Promise.all([olc('telefon'), olc('bilgisayar')]); else { await olc('telefon'); await olc('bilgisayar'); }
  }
}

/* ---- rapor ---- */
function grupla(kim) {                                             // aynı bulgu birkaç ekranda çıktıysa tek satır: ... [telefon, yan]
  const L = bulgu.filter(b => b.kim === kim).sort((a, b) => BAK(a.tur) - BAK(b.tur) || a.yer.localeCompare(b.yer, 'tr')), grup = new Map();
  for (const b of L) {
    const m = b.tur === 'hata' ? [0, '', b.yer.replace(/^(rastgele dokunuş),.*/, '$1')] : /^(.*?)(?:, )?((?:bilgisayar|telefon|yan|tablet|iphone)(?:, (?:webkit|firefox))?)$/.exec(b.yer) || [0, b.yer, ''], a = [b.tur, m[1], b.ne].join('|');
    if (!grup.has(a)) grup.set(a, { ...b, yer: m[1], ekran: new Set() }); if (m[2]) grup.get(a).ekran.add(m[2]);
  }
  return [...grup.values()].map(g => ({ tur: g.tur, satir: `   ${TUR[g.tur][0]}: ${g.yer ? g.yer + ': ' : ''}${g.ne}${g.ekran.size ? ` [${[...g.ekran].join(', ')}]` : ''}` }));
}
function rapor(notlar) {
  const s = [], kim = [...new Set([...dersler, ...bulgu.map(b => b.kim)])], sorunlu = new Set(bulgu.filter(b => !BAK(b.tur)).map(b => b.kim));
  s.push(`Fen Atölyesi deneme raporu, ${new Date().toLocaleString('tr-TR')}`, `${dersler.length} ders, ${notlar.concat(sure()).join(', ')}`, sorunlu.size ? `${sorunlu.size} DERS YA DA SAYFADA SORUN VAR` : 'SORUN YOK', '');
  for (const k of kim) {
    const G = grupla(k), n = G.filter(g => !BAK(g.tur)).length;
    s.push(`${k.padEnd(18)}${n ? n + ' sorun' : 'tamam'}${G.length > n ? `, ${G.length - n} bak` : ''}`, ...G.map(g => g.satir));
  }
  const care = [...new Set(bulgu.map(b => b.tur))].filter(t => TUR[t][1]); if (care.length) s.push('', 'NE YAPMALI', ...care.map(t => `${TUR[t][0]}: ${TUR[t][1]}`));
  const S = Object.entries(olcu.sozcuk).flatMap(([d, L]) => L.map(x => ({ d, ...x }))).sort((a, b) => a.n - b.n);
  if (S.length) s.push('', `SÖZCÜK (bir ekranda): ortanca ${S[S.length >> 1].n}, en çok ${S.slice(-4).reverse().map(x => `${x.n} (${x.d} ${x.i}. adım, ${x.an})`).join(', ')}`);
  const H = Object.entries(olcu.hiz), hizYaz = (h, t) => h[t] ? `   ${t} ${h[t].sonuc.map(x => x.orta.toFixed(0).padStart(4)).join('')}` : '';
  if (H.length) s.push('', 'HIZ: bir karenin ortanca süresi, ms, 1-5. adım (ucuz telefon en çok 33, okul bilgisayarı en çok 16; benzetim, tahmin sayılır)', ...H.map(([d, h]) => `   ${d.padEnd(14)}${hizYaz(h, 'telefon')}${hizYaz(h, 'bilgisayar')}`));
  const resim = fs.readdirSync(CIKTI).filter(f => f.endsWith('.jpg')); if (resim.length) s.push('', 'RESİMLER (hepsine bak, makine güzelliği ölçemez): ' + CIKTI, '   ' + resim.join('  '));
  return { metin: s.join('\n') + '\n', kod: sorunlu.size ? 1 : 0 };
}

(async () => {
  klasor();
  const B = belge({ KOK, K, dersler, hepsi: yalnizBelge || sayfalar, ekle }), notlar = [], motorlar = [];
  for (const [sinyal, kod] of [['SIGINT', 130], ['SIGTERM', 143]]) process.on(sinyal, () => { motorlar.forEach(m => { try { m.oldur(); } catch (e) {} }); process.exit(kod); });
  if (sec.internet) notlar.push(`${await internet(B.dis, ekle)}/${B.dis.length} dış bağlantı açıldı`);
  if (!yalnizBelge) {
    const n = +sec.sekme || +process.env.SEKME || Math.max(2, Math.min(8, CEKIRDEK >> 1)), M = await T.krom({ kodu: D.KODU }); motorlar.push(M); notlar.push(M.ad);
    await chrome(M, n, B.dosyalar);
    for (const [ad, ekranlar] of [['webkit', ['iphone']], ['firefox', ['bilgisayar', 'telefon']]]) if (sec[ad]) {
      let W = null; try { W = await T[ad]({ kodu: D.KODU }); } catch (e) { notlar.push(`${ad} açılamadı (${e.message})`); continue; }
      if (!W) { notlar.push(`${ad} bu bilgisayarda yok, atlandı`); continue; }
      motorlar.push(W); notlar.push(W.ad); console.log(W.ad); await baskaMotor(M, W, ad, ekranlar, Math.max(2, n >> 1)); await W.kapat();
    }
    if (olsun('hiz')) await hizlar(M);
    await M.kapat(); if (sunucu) sunucu.close();
  }
  const r = rapor(notlar); yaz('rapor.txt', r.metin); console.log('\n' + r.metin); process.exit(r.kod);
})().catch(e => { console.error('Takım çalışamadı: ' + e.message); process.exit(2); });
