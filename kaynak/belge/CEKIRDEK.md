# Çekirdek başvurusu

`kaynak/` içindeki ortak kodun sözlüğü: `cekirdek.js`, `cekirdek.css`, `arac.js`, `qr.js`, `derle.py`, karolar, `dersler.py` ve `notlar.py`. Kurallar ile nedenleri [AGENTS.md](../../AGENTS.md) dosyasında, her dersin kendi incelikleri [DERSLER.md](DERSLER.md) dosyasındadır. Bu belge kodla çelişirse kod doğrudur: Belgeyi düzelt.

Var olan bir dersi değiştirmek için 1-6. bölümler yeter. Yeni ders yapacaksan 13, 14 ve 15. bölümleri de oku; 15. bölümde çalışan, tam bir örnek var.

1. Bir ders dosyası
2. Adımın yaşam döngüsü
3. Ekran ölçüleri
4. Söz, düğme, seçenek
5. Zaman ve sunum kumandası
6. Tutulan ve basılan şeyler
7. Çizim araçları
8. Ders sonu, PhET ve video
9. arac.js: insanlar, büyüteç, tanecikler
10. Ses
11. QR
12. derle.py: kaynaktan sayfaya
13. Karo: giriş sayfasındaki resim
14. dersler.py ve notlar.py
15. Örnek: en küçük tam ders

## 1. Bir ders dosyası

Her ders `kaynak/ders-AD.js` adlı tek dosyadır. `derle.py` onu şablona, çekirdeğe ve yazı tipine gömer, `AD.html` çıkar. `AD` küçük harfli, Türkçe harfsiz tek sözcüktür. Adres de, QR kartı da bu addan oluşur, bu yüzden sonradan değişmez.

```js
// başlık: Gölge neden uzayıp kısalır?
// araç
(function () {
  'use strict';
  var KAGIT = '#D6E6B9', INK = '#24331A';      // renkler
  var G = {};                                  // ekrana göre hesaplanan ölçüler

  function yerles() { /* G içindeki ölçüleri S.w, S.h, S.ust, S.altta'dan hesapla */ }
  function ciz(g, dt) { /* hesabı dt saniye ilerlet, sonra bütün sahneyi baştan çiz */ }
  function sifirla() { /* sahne değişkenlerini başa al */ }

  var adimlar = [ { gir: function () { sifirla(); S.de('...'); } } /* , ... beş adım */ ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G };                       // yalnız denemeler için, isteğe bağlı
})();
```

Baştaki yorum satırlarını `derle.py` okur, her biri satır başında durmalıdır:

| Satır | Anlamı |
|---|---|
| `// başlık: SORU` | Zorunlu. Sayfanın adı ve giriş sayfasındaki soru buradan gelir. |
| `// araç` | `arac.js` de eklenir (9. ve 10. bölüm). Yazılmazsa o işlevler yoktur. |
| `// paket: ileri` | İleri paket dersi. Geri oku giriş sayfasına değil `ileri.html` sayfasına döner. |

`S.kur(d)` dersi başlatır, dosyanın sonunda bir kez çağrılır:

| Alan | Anlamı |
|---|---|
| `kagit` | Dersin kâğıt rengi. Tuvali çekirdek boyamaz: `ciz` her karede önce bütün ekranı kendisi boyamalı. |
| `yazi` | Cümlenin, geri okunun ve adım noktalarının rengi. |
| `altyazi` | Ders sonundaki çerçeveli düğmelerin rengi. Yazılmazsa beyaz olur, açık renkli zeminde görünmez. |
| `odak` | Klavyeyle gezerken seçili öğenin çevresindeki çizginin rengi. |
| `sutun: true` | Geniş ekranda cümle sol sütunda kalır (ekranın yüzde 36'sı), sahne sağa yerleşir. |
| `yerles()` | Ekran ölçüsü ya da düğme sayısı değişince ve her adımın başında çağrılır. Yalnız ölçü hesaplar, sahneyi sıfırlamaz. |
| `ciz(g, dt)` | Saniyede yaklaşık 60 kez. `g` tuvalin çizim nesnesi, `dt` geçen süre (en çok 0,1 saniye). |
| `adimlar` | Adım nesnelerinin listesi (2. bölüm). |

Kod alışkanlığı: `var` ve `function` kullanılır; `let`, `const`, `=>`, modül, dış kitaplık, `fetch` yoktur. Dersler çift tıkla da (`file://`) ve okul tahtalarındaki eski tarayıcılarda da açılabilsin diye. Hesap küçük zaman dilimlerine bölünür, böylece yavaş bilgisayarda sonuç değişmez:

```js
var n = Math.max(1, Math.ceil(dt / .004)), h = dt / n;
while (n--) { v += a * h; s += v * h; }
```

## 2. Adımın yaşam döngüsü

Bir adım en çok beş alanı olan bir nesnedir:

| Alan | Anlamı |
|---|---|
| `gir()` | Zorunlu. Adımı sıfırdan kurar: sahne, cümle, tutamak, kumanda. |
| `ileri` | Sunum kumandasının bu adımda yapacağı iş. Nesnenin içine değil, `gir` içinde `this.ileri = ...` diye yazılır. |
| `cik()` | İsteğe bağlı. Adımdan çıkarken geri alınması gereken şey (örneğin değiştirilmiş yazı rengi). |
| `iki` | Telefonda alt alta düşecek düğme sayısı: `true` iki, `3` üç. Sahne ona göre küçülür. |
| `son: true` | Son adım. Telefonda iki düğmelik yer ayrılır. |

`S.git(i)` bir adıma geçerken sırayla şunları yapar:

1. Eski adımın `cik` işlevini çağırır.
2. Bekleyen bütün zamanlayıcıları iptal eder; tutamakları, basma alanlarını, düğmeleri kaldırır.
3. `S.altta` değerini yeni adıma göre hesaplar, `yerles()` çağırır.
4. Adresin sonuna `#3` gibi adım numarasını yazar.
5. Yeni adımın `gir` işlevini çağırır.

Bundan dört kural çıkar:

- Her adım sıfırdan kurulmalı. Öğretmen noktalara basarak, QR okutan çocuk `AD.html#3` adresiyle doğrudan üçüncü adıma girebilir. Ders zaten açıkken adresin sonu değişirse de o adıma geçer.
- `yerles` eski adımın değişkenleriyle çalışır, çünkü `gir`den önce çağrılır. Ölçüler sahneye bağlıysa `gir` içinde değişkenleri kurduktan sonra bir kez daha `yerles()` çağır.
- Eski tutamağı tutan değişkeni `sifirla` içinde `null` yap, yoksa silinmiş tutamak çizilmeyi sürdürür.
- `this.ileri` her `gir` çağrısında yeniden kurulmalı, çünkü çekirdek onu kullanınca siler.

Adımın gövdesi hep aynı kalıptadır:

```js
{ gir: function () {
    sifirla(); var bitti = false;
    S.de('Ne yapılacağını söyleyen cümle.', 'Gerekirse kısa yardım.');
    kaydir(function () {                                       // öğrenci tutamağı oynattıkça
      if (bitti || !basardi()) return; bitti = true;
      S.sonra(450, function () { S.de('Ne olduğunu söyleyen cümle.'); S.devam(); });
    });
    this.ileri = function () { if (!bitti) S.yuru(topuz.k, 1, 1300, topuz.koy); return true; };
  } }
```

## 3. Ekran ölçüleri

Bütün ölçüler CSS pikselidir, `yerles` içinde okunur.

| Değişken | Anlamı |
|---|---|
| `S.w`, `S.h` | Ekranın eni ve boyu. |
| `S.dik` | Dik tutulan telefon (en, boyun 1,05 katından küçük). Cümle üstte, düğmeler altta, sahne ortada. |
| `S.kisa` | Yan tutulan telefon (dik değil, boy 540'tan küçük). |
| `S.ust` | Yazının bittiği yer. Dik ekranda sahne bunun altında başlar. Ölçülmez, `cekirdek.js` içinde bir orandır: `#soz` yazısı büyürse onu da büyüt. |
| `S.altta` | Alttaki düğmelerin kapladığı boy. Dik ekranda sahne `S.h - S.altta` çizgisinin üstünde biter. |
| `S.sol` | Yazının sol kenarı. |
| `S.b` | Çizim ölçeği (0,55 ile 1,6 arası). Çizgi kalınlığı ve yazı boyu bununla çarpılır. |

Denediğimiz ekranlarda değerler:

| Ekran | dik | kisa | ust | altta (1, 2, 3 düğme) | sol | b |
|---|---|---|---|---|---|---|
| 1920x1080 | hayır | hayır | 275 | 98 | 76 | 1,47 |
| 1366x650 (projektör) | hayır | hayır | 166 | 98 | 68 | 0,89 |
| 1024x768 (tablet) | hayır | hayır | 196 | 98 | 51 | 0,93 |
| 740x360 (yan telefon) | hayır | evet | 128 | 76 | 37 | 0,55 |
| 375x740 (dik telefon) | evet | hayır | 226 | 98, 186, 267 | 22 | 0,55 |

`yerles` bu üç durumu ayrı ayrı düşünür. Geniş ekranda sahnenin ortası çoğu derste `S.w * .7` dolayındadır, çünkü sol sütunda yazı ve düğmeler durur:

```js
function yerles() {
  var ust = S.dik ? S.ust + 10 : S.kisa ? 40 : S.h * .16, alt = S.h - (S.dik ? S.altta + 16 : 34);
  G.x = S.w * (S.dik ? .5 : .7);
  G.r = Math.min((alt - ust) / 2, S.w * (S.dik ? .42 : .24));
  G.y = (ust + alt) / 2;
  if (topuz) topuz.duzelt();                                   // tutamaklar yeni yerlerine gitsin
}
```

Yazı boyunu, düğmeleri ve köşeleri `cekirdek.css` belirler: `#soz` cümle (23 ile 42 piksel arası, ekranla büyür), `#yan` yardım satırı (cümlenin 0,63 katı), `.dugme`, `#nok` adım noktaları, `#geri` geri oku. Yan telefon için ayrı kurallar dosyanın sonundadır. `S.dik` ve `S.kisa` sınırları CSS'teki `21/20` ve `539px` sınırlarıyla aynıdır; birini değiştiren ötekini de değiştirir.

## 4. Söz, düğme, seçenek

**`S.de(ana, yan)`** Ekrandaki cümleyi yazar, eskisi yumuşakça söner. `ana` tek cümledir. `yan` altındaki küçük yardım satırıdır, gerekmiyorsa yazılmaz. Aynı söz üst üste verilirse hiçbir şey olmaz. `ana` düz metindir; `yan` içinde HTML çalışır, bu yüzden `<` ve `&` işaretleri orada yazılmaz.

```js
S.de('Fareyi fenere yaklaştır.', 'Turuncu halkayı sürükle.');
S.de('Topun içi hep dolu.', '<b style="background:#FFC93C"></b>hareket  <b style="background:#2F86DC"></b>yükseklik');   // renkli küçük nokta: açıklama işareti
```

**`S.dugme(ad, is)`** Ekrandaki tek düğme. `S.dugme(null)` gizler. Aynı anda ikinci bir düğme olmaz.

```js
S.dugme('Bırak', function () { S.dugme(null); basla(); });
```

**`S.secenek([ad, ad, ad], is(i))`** İki ya da üç yazılı seçenek, çoğunlukla ilk adımdaki tahmin için. Basılınca düğmeler kaybolur, `is` seçilenin sırasını alır (0, 1, 2). Dik telefonda düğmelerin kaç sıra tuttuğuna bak: İki sıraysa adıma `iki: true`, üç sıraysa `iki: 3` yaz.

**`S.resimli([[anahtar, ad, ciz(g, x, y, r)], ...], is(anahtar))`** Aynı iş, turuncu yuvarlaklar içinde küçük resimlerle. `ad` ekranda görünmez, ekran okuyucu içindir. `S.resimsil()` seçenekleri kaldırır.

```js
S.resimli([['fare', 'Fare', fareCiz], ['kedi', 'Kedi', kediCiz]], function (k) { tahmin = k; });
```

**`S.devam(ad)`** Adımın bittiğini bildirir: "Devam" düğmesini koyar. Artık düğme de kumanda da sonraki adıma geçirir. Sonuç cümlesiyle birlikte çağrılır, sonuca ulaşan her yol buradan geçmelidir. Kumanda ilk 0,8 saniye bekler, yeni gelen cümle yanlışlıkla atlanmasın.

**`S.dugmeSayisi(n)`** Telefonda düğmelerin tutacağı sıra sayısı değişti, sahne yeniden yerleşsin. Seçeneklerden biri seçilince `S.dugmeSayisi(1)`.

**`S.sutun(true | false)`** Geniş ekranda cümleyi dar sütuna alır ya da ekranın üstüne yayar. **`S.yaziRengi(renk, alt)`** Sahne kararınca ya da aydınlanınca yazının rengini değiştirir; `cik` içinde geri alınır.

## 5. Zaman ve sunum kumandası

**`S.t`** Dersin saati (saniye). **`S.sonra(ms, is)`** Bir işi geciktirir; adım değişince kendiliğinden iptal olur. `setTimeout` kullanma: Eski adımın sözü yeni adımın üstüne düşer.

**`S.az`** Öğrenci cihazında "hareketi azalt" ayarını açmışsa `true` olur. Süs hareketleri durur, ama ders yine sonuca varmalıdır.

**`S.hiz`** Adrese `?hiz=3` yazılınca dersin saati üç kat hızlanır. Yalnız denemeler içindir.

**`S.yuru(a, b, ms, is(v), bitince)`** Öğrencinin eliyle yapacağı hareketi yumuşakça oynatır: `v` değeri `a`dan `b`ye gider. Kumandanın temel aracıdır; hareket bitene dek kumanda beklemede kalır.

```js
this.ileri = function () { if (!bitti) S.yuru(topuz.k, 1, 1300, topuz.koy, bak); return true; };
```

**`S.ileri()`** Sağ ok ya da kumandanın ileri tuşu (PageDown) basılınca çekirdeğin çağırdığı iş. Sırası şudur:

1. Bir gösteri sürüyorsa (`S.t < S._yol`) hiçbir şey yapmaz.
2. Düğme görünüyorsa ona basar.
3. Yoksa adımın `ileri` işlevini çağırır. İşlev `true` döndürürse sonraki basışta yine o çağrılır; bu, `S.devam` gelene kadar sürer.
4. `ileri` de yoksa, son işten 11 saniye geçmişse sonraki adıma geçer. Son adımda durur.

Sol ok ve PageUp bir önceki adıma döner. `S.git(S.i)` bulunduğun adımı baştan kurar. Kumandayla ilgili üç yardımcı daha var:

- `S._yol = S.t + 5` Kumanda beş saniye beklesin. Süresi belli bir gösteri başlatınca yaz.
- `S._bas === S.t` Düğmeye kumandayla basıldığını anlatır (düğmenin işlevi içinde bakılır). Görev adımında, sahnede eli olmayan sunucu için doğru ayarı kendin oynatırsın.
- `mesgul` adlı kendi bayrağın: Gösterinin başından sonuç cümlesine kadar `true` kalır, o sırada gelen basış gösteriyi yeniden başlatmaz.

Alt çizgiyle başlayan öteki adlar (`S._n`, `S._surek`, `S._bitti`, `S._res`, `S._soz`) çekirdeğin iç işidir, derste kullanılmaz.

`ileri` yazarken tek ölçüt: Öğrenci sahneyi ne hâle getirmiş olursa olsun, kumandaya art arda basınca adım sonuca varmalı. "Topuz başta duruyor" gibi bir varsayım yapma, `topuz.k` nerede ise oradan yürü.

## 6. Tutulan ve basılan şeyler

Tutamaklar ekranda görünmeyen düğmelerdir, resmini tuval çizer. Böylece fare, parmak, klavye ve ekran okuyucu aynı şeyi kullanır. İlk dokunuşa kadar çevresinde turuncu bir halka yayılır: "Beni tut." Hepsi adım değişince silinir.

**`S.topuz(o)`** En çok kullanılan tutamak: Bir çizgi boyunca kayan tek ayar.

| Alan | Anlamı |
|---|---|
| `ad` | Ekran okuyucunun söylediği ad. |
| `yer()` | Çizginin iki ucu: `[x0, y0, x1, y1]`. Her çağrıda yeniden okunur, ekran değişince kendini düzeltir. |
| `k`, `en`, `cok` | Başlangıç, en küçük, en büyük değer (varsayılan 0, 0, 1). |
| `deg(k)` | Değer her değişince çağrılır. |
| `basla()`, `birak(k)` | Tutunca ve bırakınca. |
| `adim` | Klavye okunun bir basışta götürdüğü pay (varsayılan 0,04). |
| `ink`, `ok`, `ray`, `sonuk` | Çizgi rengi, düğmedeki okların rengi, rayın rengi (`false` ise ray çizilmez), kapalıyken görünen küçük noktanın rengi. |

Döner: `{ k, tut, koy(k), duzelt(), ciz(g) }`. `koy` değeri elle değiştirir (kumanda için), `duzelt` yerini yeniler (`yerles` içinde), `ciz` çizer (`ciz` içinde), `tut.goster(false)` kapatır.

```js
topuz = S.topuz({ ad: 'Rampayı kaldır', k: .2, ink: INK, yer: function () { return [G.x0, G.y, G.x1, G.y]; },
  deg: function (k) { aci = S.ara(0, 45, k); } });
```

**`S.tut(o)`** Serbestçe sürüklenen şey. `{ ad, cap, basla(), cek(x, y), birak(), tus(dx, dy), gir() }`: `cap` dokunma alanının çapı (varsayılan 68; derslerde çoğunlukla 84 ile 104 arası, 56'dan küçüğü yok), `cek` parmağın yerini verir, `tus` klavye oklarını, `gir` Enter ve boşluk tuşunu. `tus` yazılmazsa tutamak klavyeyle oynatılamaz, üstelik ok tuşu dersi sonraki adıma geçirir. Döner: `T.yer(x, y)` yerini koyar, `T.goster(b)` açar kapatır, `T.davet(b)` turuncu halkayı açar kapatır, `T.sil()`, `T.x`, `T.y`, `T.tutuldu`, `T.acik`.

```js
kol = S.tut({ ad: 'Fare kuklası', cap: 90, cek: function (x, y) { koy(x); }, tus: function (dx) { koy(kol.x + dx * 16); } });
kol.yer(G.x, G.y);
```

**`S.sec(ad, is)`** Basılacak görünmez alan (sahnedeki bir nesneye basmak için). Döner: `yer(x, y, w, h)` sol üst köşe ve boyut, `sil()`, `el`.

**`S.temizle()`** Bütün tutamakları ve alanları siler. Adım değişince çekirdek çağırır, sahne aynı adım içinde baştan kuruluyorsa sen de çağırabilirsin.

Uzun basınca açılan sağ tık menüsü tuvalde, tutamakta, alanda ve düğmede kapalıdır. Sahneye yeni türde bir HTML öğesi eklersen `cekirdek.js` içindeki `contextmenu` listesine onu da yaz.

## 7. Çizim araçları

`g` tuvalin çizim nesnesidir. Hepsi `cekirdek.js` içindedir, her derste vardır.

| İşlev | Ne yapar |
|---|---|
| `S.sinir(v, a, b)` | `v` değerini `a` ile `b` arasında tutar. |
| `S.ara(a, b, k)` | `a` ile `b` arasında `k` kadar yol (0 ile 1). |
| `S.yumusak(k)` | 0'dan 1'e yumuşak geçiş: Yavaş başlar, yavaş biter. |
| `S.rasgele(tohum)` | Her açılışta aynı diziyi veren rasgele sayı üreteci. Süs yerleri için `Math.random` yerine bunu kullan, resimler tekrarlanabilir olsun. |
| `S.yaz(g, s, x, y, boy, hiza, renk)` | Sahneye yazı. En küçük boy bilgisayarda 15, telefonda 12,5 piksel. |
| `S.daire(g, x, y, r, dolgu, cizgi, kalin)` | Daire. Dolgu ya da çizgi istenmiyorsa `null`. |
| `S.ok(g, x1, y1, x2, y2, renk, kalin)` | Kuvvet ya da yön oku. |
| `S.bayrak(g, x, y, b, yon, ink)` | Beyaz üçgen bayrak: Öğrencinin tahmini. `(x, y)` direğin dibi, `b` boyu, `yon` 1 ya da -1. |
| `S.pankart(g, x, y, b, ne, ink, yon)` | Dikdörtgen kumaşlı aynı beyaz bayrak. `ne` bir sözcük ya da küçük resim çizen `ne(g, x, y, r)`. Yazısı `b * .3` boyundadır: Bilgisayarda `b` en az 50, telefonda en az 42. |
| `S.esit(ink)` | `S.pankart` ve `S.resimli` için "=" çizen işlev döndürür. |

```js
if (tahmin !== null) S.bayrak(g, G.x0 + tahmin * G.L, G.y, 60 * S.b, 1, INK);
S.pankart(g, G.x, G.y, Math.max(60, 92 * S.b), 'yarısı', INK);
```

## 8. Ders sonu, PhET ve video

**`S.bitir({ devam: [...] })`** Son adımda çağrılır. "Başka bir soru seç" düğmesini her zaman koyar; `devam` içindeki her öğe için önüne bir düğme ekler. Öğe `{ ad, baslik }` ile şunlardan birini taşır:

- `phet`: PhET adresi. Dersin üstünde bir katmanda açılır, "Derse dön" ile kapanır. Altına PhET'in istediği atıf satırını çekirdek yazar; onu kaldırma, simülasyonun kendi logosunu örtme.
- `video`: YouTube videosunun kimliği. İnternetten açılan sayfada katmanda oynar; çift tıkla açılan dosyada YouTube izin vermediği için yeni sekmede açılır.
- `is(b)`: Sahnede bir şey yapan düğme (`b` düğmenin kendisi).

```js
S.bitir({ devam: [{ ad: 'Sarkaç laboratuvarı', baslik: 'PhET: Sarkaç Laboratuvarı', phet: 'https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_tr.html' }] });
S.bitir({});                                                   // yalnız "Başka bir soru seç"
```

PhET adresinin kalıbı: `https://phet.colorado.edu/sims/html/AD/latest/AD_tr.html`, sonuna `?screens=2` eklenirse doğrudan ikinci ekran açılır. Türkçe sayfa bulunamazsa `AD_all.html?locale=tr` dener, o da yoksa düğmeyi kaldır: Ders PhET olmadan da tamdır.

**`S.baglanti(d)`** Dersin ortasında bağlantı ve yanında "Devam". Yalnız `tuy` dersindeki kanıt videosu kullanır.

**`S.ac(d)`, `S.kapat()`** Katmanı açar, kapatır. Düğmeler kendileri çağırır.

## 9. arac.js: insanlar, büyüteç, tanecikler

Yalnız `// araç` satırı olan derslerde vardır. İki dersin de işine yarayan bir çizim ya da hesap buraya girer; tek derse ait olan o dersin dosyasında kalır.

**Şekiller**

| İşlev | Ne yapar |
|---|---|
| `S.sekil(g, [[x, y], ...], dolgu, cizgi, w, acik)` | Köşelerden çokgen. `acik` `true` ise kapatılmaz, çizgi olur. |
| `S.oval(g, x, y, rx, ry, a, dolgu, cizgi, w)` | Oval; `a` dönme açısı (radyan). |
| `S.kart(g, x, y, w, h, r, dolgu, cizgi, k)` | Köşeleri yuvarlak dikdörtgen, `(x, y)` sol üst köşe. |
| `S.kartYolu(g, x, y, w, h, r)` | Aynı biçimin yalnız yolu (kırpma için). |
| `S.karis('#a1b2c3', '#d4e5f6', k)` | İki rengin karışımı. Renkler altı haneli yazılmalı, sonuç `rgb(...)` olur, yeniden karıştırılamaz. |

**Tanıdık nesneler** (bütün derslerde aynı görünsünler diye buradan çizilir)

| İşlev | Ne yapar |
|---|---|
| `S.alev(g, x, y, b, t)` | Alev, `(x, y)` dibi. |
| `S.kar(g, x, y, r, renk)` | Kar tanesi işareti (soğuk). |
| `S.gunes(g, x, y, r)` | Güneş. |
| `S.termometre(g, x, y, h, k, o)` | Termometre: `(x, y)` haznenin ortası, `h` boru boyu, `k` doluluk (0 ile 1). `o`: `en`, `renk`, `ink`, `cizgi` (bölme sayısı), `buyuk` (kaç bölmede bir uzun çizgi). Döner: `{ alt, boy }`, yani sıfırın yeri ve cetvelin boyu. |
| `S.yuz(g, x, y, r, o)` | Yüz. `o`: `tip` (`'uzun'`, `'topuz'`, `'kivir'` ya da boş), `sac`, `ten`, `ink`, `bak: [x, y]` (gözlerin yönü, -1 ile 1), `saskin`, `agiz` (-1 üzgün, 1 gülen). |
| `S.cocuk(g, x, y, b, o)` | Çocuk. `(x, y)` ayaklarının ortası, `b` boyu. `o`: `el: [[x, y], [x, y]]` ellerin yeri ve `ayak` (boya göre, y yukarı), `egim` gövdenin yatması, `yon: -1` ayna görüntüsü, `ust`, `alt` giysi renkleri, `arka: false` iki kol da önde, `arkaKol`, `dirsek` ve `S.yuz` alanlarının hepsi. |

```js
S.cocuk(g, G.x, G.yer, 200 * S.b, { tip: 'topuz', el: [[-.2, .5], [.42, .62]], bak: [1, 0], ink: INK });
```

Çocukların saçı, teni ve giysisi dersten derse değişir, kız ve oğlan karışıktır. Birini hep izleyen, ötekini hep yapan çizme.

**`S.buyutec(o)`** Tutulup gezdirilen büyüteç. `{ ad, r(), ic(g, x, y, r), sinir(), deg(x, y), birak(), ink, sap }`: `r` yarıçapı veren işlev, `ic` camın içinde görüneni çizer (kendiliğinden kırpılır), `sinir` gezebileceği alan `[x0, y0, x1, y1]`, `sap` sapın açısı. Döner: `{ x, y, tut, koy(x, y), duzelt(), ciz(g) }`.

**`S.secki(o)`** Kalıcı seçki: Basılan yuvarlak seçili kalır (zemin, tel, gezegen seçimi). `{ liste: [[anahtar, ad, ciz(g, x, y, r)], ...], k, deg(k), yer(i, n) }`; `yer` yazılmazsa alt ortaya dizilir. Döner: `{ k, acik, alan, sec(k, sessiz), duzelt(), goster(b), ciz(g) }`. Bir kez seçilip kaybolan seçenek için `S.resimli`, seçili kalan için `S.secki`.

**`S.yaylan(x, k, c)`** Hedefe salınarak varan sayı (yay, terazi kolu, gösterge). `h` hedef, `adim(dt)` ilerletir ve değeri döndürür, `koy(y)` anında yerleştirir, `durdu(e)` duruldu mu. `k` sertlik, `c` sönüm.

```js
var kolu = S.yaylan(0, 60, 6);
kolu.h = fark;  egim = kolu.adim(dt);
```

**`S.tanecik(o)`** Esnek çarpışan yuvarlak tanecikler. `{ n, w, h, r, v, tohum, r0 }`: sayı, kutunun eni ve boyu, yarıçap (sayı ya da `r(i)`), ortalama hız, rasgele sayı tohumu, `r0` (verilirse ondan büyük tanecikler başta daha yavaştır). Döner: `{ X, Y, VX, VY, R, M, n, w, h, v, adim(dt), hiz(v) }`. `hiz(v)` sıcaklığı değiştirmek gibidir: Bütün hızları ölçekler.

## 10. Ses

`S.ses` yalnız ekranda ses çıkaran bir şey varsa kullanılır: konusu ses olan dersler ile çalan zil, tıklayan saat, patlayan balon. Dosya yoktur, sesi tarayıcı üretir. Ders ses olmadan da anlaşılmalı: Okul tahtasının hoparlörü kapalı olabilir. Adım değişince bütün sesler susar.

- `S.ses.dugme()` Ses kullanan her dersin başında bir kez çağrılır. İlk dokunuşta sesi açar ve geri okunun yanına küçük hoparlörü koyar. Öğrencinin seçimi yalnız kendi cihazında saklanır (`fen-ses`), sonraki derste de geçerlidir.
- `tel(f, { guc, sure, pan, gecik })` Çekilip bırakılan tel, `f` hertz.
- `ton(f, { guc, pan })` Sürekli yumuşak ses.
- `zil({ guc })` Çalar saat, durdurulana kadar çalar.
- `cik({ f0, f1, sure, guc, pan, gecik })` Kısa cik sesi: Yarasa, su damlası.
- `cinla({ guc })` Zilin tek vuruşu. `tik({ ince, guc })` Saat tıkı; yan yana iki saat `ince` ile ayrılır. `pat({ guc })` Patlayan balon. Üçü de sahnenin hareketinden çağrılabilir: Sayfaya daha dokunulmadıysa çalmaz, birikip sonradan da çalmaz.
- `davul({ guc, gecik })` Tek vuruş. `hisirti({ f, q, guc })` Su, rüzgâr.
- `sus()` Hepsini susturur. `acikMi()` Öğrenci sesi açık mı bıraktı. `ic()` yalnız denemeler için.

Çalan ses bir nesne döndürür: `f(v)` perdeyi, `guc(v)` şiddeti değiştirir, `dur()` susturur. Tarayıcı sesi ancak ilk dokunuştan sonra açar; dokunmadan önce çağrılan işlevler sessizce boş nesne döndürür, ders bozulmaz.

Telefonda üç şey sesi yutar, üçü de `S.ses` içinde çözülüdür, bozma: Ses motoru ancak dokunuşun içinde uyanır (sahnenin hareketinden uyandırılamaz), telefon kilitlenip açılınca yeniden uyandırılması gerekir, iPhone'un yan tuşu sessizdeyken yalnız `navigator.audioSession.type = 'playback'` diyen sayfa duyulur. Küçük hoparlör 300 hertzin altını veremez: Kalın bir sesin yanına ince bir parça ekle (`davul` böyledir). `node kaynak/sinama/telefonsesi.js` hepsini dener.

```js
var X = S.ses.ton(220, { guc: .2 });  X.f(330);  X.dur();
```

## 11. QR

`qr.js` bütün derslere ve sayfalara eklenir. QR resmini kendisi hesaplar, hiçbir siteye bağlanmaz.

| İşlev | Ne yapar |
|---|---|
| `QR.adres(dosya, ek)` | Çocuğun telefonunda açılacak tam adres. `QR.adres('halat.html', '#3')` için `https://.../halat.html#3`. Adres bilinmiyorsa boş metin. |
| `QR.kisa(dosya)` | Elle yazılacak kısa adres: `.../halat`. |
| `QR.yaz(el, dosya)` | Kısa adresi bir öğeye yazar; sığmazsa yalnız eğik çizgiden sonra böler. |
| `QR.dosya()` | Açık sayfanın dosya adı. |
| `QR.ac(dosya, ek, baslik)`, `QR.kapat()`, `QR.acikMi()` | Kocaman QR katmanını açar, kapatır, açık olup olmadığını söyler. `baslik` geri düğmesinin yazısıdır. |
| `QR.dugme(ek, baslik)` | Köşedeki küçük QR işaretini ve Q kısayolunu ekler. `ek()` o anki adımı `#3` diye verir. Yalnız geniş ekranda, yani sunum yapanda görünür. |
| `QR.svg(metin)` | QR resmi, çevresindeki beyaz payla birlikte (kartlar ve kılavuz da bunu kullanır). |
| `QR.kod(metin)` | Karelerin kendisi: `n` kenardaki kare sayısı, `v(x, y)` dolu mu. En çok 180 harflik adres sığar. |
| `QR.ikon` | İşaretin küçük resmi. |

Adres şöyle bulunur: Sayfa internetten açıldıysa kendi adresinden, çift tıkla açıldıysa `kaynak/site.txt` dosyasındaki adresten. O dosya boşsa düğme hiç görünmez. Klavyede Q açar kapatır; Esc ve kumanda da kapatır, tuş derse gitmez.

QR'ın bozulmaması için: Koyu kareler koyu, zemin açık kalır, çevresinde dört karelik boşluk durur, ortasına logo konmaz. Renkli ya da ters (koyu zeminde açık) QR'ı bazı telefonlar okuyamaz.

## 12. derle.py: kaynaktan sayfaya

```bash
python3 -B kaynak/derle.py               # her şey: dersler, giriş, öğretmen notları, ileri paket, kılavuz, QR kartları, fen-atolyesi.zip
python3 -B kaynak/derle.py halat itme    # yalnız bu dersler (sayfalar ve zip yenilenmez)
```

Python 3 yeter, paket kurulmaz. `-B` yalnız `__pycache__` klasörü oluşmasın diyedir. Windows'ta `python3` yerine `py` yazmak gerekebilir. Program ders adını, boyutunu yazar; `KARO EKSİK: AD` derse o dersin karosu ya da dosyası yoktur ve giriş sayfasına konmamıştır.

Ne yapar:

1. Her `ders-AD.js` için `sayfa.html` şablonunu alır; yerine yazı tipini, `cekirdek.css`, `cekirdek.js`, gerekiyorsa `arac.js`, `qr.js` ve dersin kendisini koyar; `AD.html` yazar.
2. Her `sayfa-AD.html` için `__FONT__` yerine yazı tipini, `__IMG_ad__` yerine `gorsel/ad.webp` resmini (şu an kullanan sayfa yok; kullanacaksan önce `kaynak/gorsel/` klasörünü aç), `{{AD}}` yerine `dersler.py`, `notlar.py` ve karolardan ürettiği listeyi koyar; kök klasöre `AD.html` yazar.

Sayfalardaki yer tutucular `derle.py` içindeki `VERI` sözlüğünde tanımlıdır: `GIRIS`, `GIRISOYUN`, `GIRISRAY` (giriş sayfasının karoları, hareketleri, sınıf rakamları), `ANANOT`, `ILERINOT`, `ILERILISTE` (öğretmen notları), `QRJS`, `SITE`, `QRKART`, `ADLAR` (QR katmanı, yayın adresi, kartlar ve bulunamadı sayfasının ders listesi). `{{BAS}}` sekme simgesini ve bağlantı sohbete yapıştırılınca görünen başlığı koyar. Yeni bir yer tutucu yazarsan oraya da ekle, yoksa derleme hata verir.

Aynı kaynaktan her zaman birebir aynı sayfa çıkar. Hiçbir şey değiştirmeden derleyince çıktı değişiyorsa biri çıktıyı elle düzeltmiş demektir: Önce o düzeltmeyi kaynağa taşı.

Yazı tipi `lexend.woff2` yalnız şu harfleri içerir: ASCII, Türkçe harfler, `â î û Â Î Û`, `« » “ ” ‘ ’ … ° · × –` ve bölünmez boşluk. Kalın ve eğik biçimi yoktur. Başka bir işaret (örneğin `²`, `→`, `½`, `é`) başka bir yazı tipiyle, yamalı görünür. İşaretten kaçın; başka dil gerekiyorsa Lexend'in özgün dosyasından (Google Fonts, açık lisanslı) yeni bir alt küme çıkar.

## 13. Karo: giriş sayfasındaki resim

Her program dersinin `kaynak/karo/` içinde iki dosyası vardır.

**`AD.svg`** İlk satır renkleri söyler, sonra resim gelir:

```svg
<!-- kagit:#DDEBF7; yazi:#1E3350 -->
<svg viewBox="0 0 300 230" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <path d="M-900 86H1200V900H-900Z" fill="#A9CB74"/><path d="M150 86-250 756H550Z" fill="#E8DCC2"/>
  <g fill="#FFFFFF" stroke="#1E3350" stroke-linejoin="round"><path d="M116 108H120V128H116Z" stroke-width="2.6"/><path d="M92 124H99V157H92Z" stroke-width="3.6"/><path d="M53 148H65V203H53Z" stroke-width="5"/></g>
  <g id="uzak-cocuk" stroke="#1E3350" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="-21" cy="-108" r="9" fill="#4A2C22"/><circle cx="21" cy="-108" r="9" fill="#4A2C22"/>
    <path d="M-12-40V-4M12-40V-4" stroke-width="20"/><path d="M-12-40V-6M12-40V-6" stroke="#2F4A7A" stroke-width="13.5"/>
    <path d="M-20-72-34-44M20-72 34-44" stroke-width="16"/><path d="M-20-72-34-44M20-72 34-44" stroke="#E9B48C" stroke-width="9.5"/>
    <path d="M-17-80H17L24-36H-24Z" fill="#C2415B"/><circle cy="-98" r="21" fill="#E9B48C"/><path d="M-21-100A21 21 0 0 1 21-100Q10-110 0-110T-21-100Z" fill="#4A2C22"/>
    <path d="M-7-95V-94M7-95V-94M-6-86Q0-81 6-86" fill="none"/>
  </g>
</svg>
```

- `kagit` dersin kâğıt rengiyle aynı, `yazi` onun üstünde rahat okunan renk.
- Dersin tek nesnesi, büyük. Sahnenin küçük kopyası değil.
- Zemin sola ve sağa taşar (`-900` ile `1200` arası), çünkü karo geniş ekranda enine büyür. Üstteki 20 birim boş kalır, soru oraya iner.
- Bütün `id`ler dersin adıyla başlar (`uzak-cocuk`), çünkü hepsi aynı sayfada durur.
- Karo soruyu sorar, cevabı göstermez.

**`AD.js`** Fareyle üstüne gelince bir kez oynayan hareket. Tek bir nesnedir, `t` 0 ile `sure` arasında gider, başta ve sonda resim aynıdır:

```js
{ sure: 3.2, ciz: function (t) { var z = 1 + 1.1 * (1 - Math.cos(t / 3.2 * 2 * Math.PI)); $('uzak-cocuk').setAttribute('transform', 'translate(150 ' + (86 + 134 / z).toFixed(1) + ') scale(' + (1.5 / z).toFixed(3) + ')'); } }
```

İçinde dört yardımcı hazırdır: `$(id)` öğeyi bulur, `ko(id, x, y, aci)` yerine koyar ve çevirir, `ara(a, b, k)`, `yum(k)` (`S.ara` ve `S.yumusak` ile aynı).

İleri paketin karoları ayrı durur: Beş uzun şeridin resmi, sorusu ve hareketi `sayfa-ileri.html` dosyasının içindedir.

## 14. dersler.py ve notlar.py

**`dersler.py`** Derslerin listesi. Üç bölümü vardır:

- `DERSLER`: Konu konu bütün program ve meraklısı soruları. Her satır `(soru, sınıf, program kodu, öğrencinin yaptığı, tek fikir, dalga, dosya, 0 ya da 1)`. Sınıf `"5"`, `"6"`, `"7"`, `"8"`, `"8e"` (2018 programındaki Basınç ünitesi) ya da `"M"` (meraklısına). Dosya boşsa o soru yalnız bir fikirdir. `dalga` ile son sayı artık kullanılmayan bir plan sayfasından kaldı; yeni derste `5` ve `1` yaz. `ESKI` listesi de oradandır, dokunma.
- `GIRIS`: Giriş sayfasındaki sınıflar ve derslerin sırası. Adlar tek metin içinde boşlukla ayrılır. Sıra önemlidir: Dersler programdaki sıraya ve birbirine dayanmalarına göre dizilidir.
- `ILERI_DERS`: İleri paketin soruları, `(soru, alan, yaptığı, tek fikir, dosya)`.

`python3 -B kaynak/dersler.py` listeyi denetler, sayıları yazar.

**`notlar.py`** Öğretmen notları:

- `ANA`: `("AD.html", kâğıt rengi, soru, "5. sınıf, FB.5.4.1 ve FB.5.4.3", [(etiket, metin), ...])`. Etiketler bu sırayla: Akılda kalsın, Sık yanılgı, Son sorunun cevabı, varsa Güvenlik, Sadeleştirdik. Yeni bir etiket yazarsan sayfa onu da gösterir.
- `DENE`: Dersin adı ve sınıfta birkaç dakikada yapılacak gerçek deney. Sayfada "Sınıfta dene" satırı olur.
- `ILERI`: Aynı biçim; ek etiketler Günlük kural nerede yetmez, Ölçüldü mü?, Yapıldı mı?, İlk görüntü. Metinde bağlantı verilebilir.

Öğretmene "siz" denir. Metinler `"` ile yazılır, kesme işareti `’` kullanılır.

## 15. Örnek: en küçük tam ders

Aşağıdaki ders derlendi ve dört ekran boyunda, klavyeyle, dokunmayla ve kumandayla denendi. Pakette yoktur; yeni bir derse başlarken kopyalamak içindir. Dosya adı `ders-uzak.js`, karosu 13. bölümdekidir.

```js
// başlık: Uzaktaki neden küçük görünür?
// araç
(function () {
  'use strict';
  var KAGIT = '#DDEBF7', INK = '#1E3350', CIM = '#A9CB74', YOL = '#E8DCC2', KIZIL = '#B93B57', YAPRAK = '#5E9A4B', GOVDE = '#8A5F3C';
  var G = {}, z = 2, topuz = null, tahmin = null, agac = false, gok = false;

  /* Fizik: Göz yolun başında, 0,9 birim yüksekte. Görünen boy = gerçek boy / uzaklık. Çocuk 1, ağaç 3 birim boyunda. */
  function boy(h, uzak) { return G.f * h / uzak; }
  function ayak(uzak) { return G.ufuk + G.f * .9 / uzak; }
  function K(uzak) { return (1 / 2 - 1 / uzak) / (1 / 2 - 1 / 8); }         // uzaklık -> topuzun yeri (2 ile 8 arası)

  function yerles() {                                                       // yalnız ölçü; ekran ya da düğme sayısı değişince yeniden çağrılır
    var ust = S.ust + (S.dik ? (gok ? 100 : 10) : S.kisa ? 30 : 0), alt = S.h - (S.dik ? S.altta + 16 : 34);
    G.x = S.w * (S.dik ? .5 : .7); G.f = Math.min((alt - ust) / .45, S.w * (S.dik ? 1.8 : .62)); G.ufuk = alt - G.f * .45;
    if (topuz) topuz.duzelt();
  }

  function agacCiz(g) {
    var h = boy(3, 12), x = G.x - boy(2.2, 12), y = ayak(12);
    S.kart(g, x - h * .05, y - h * .5, h * .1, h * .5, 3, GOVDE, INK, 3);
    [[0, .7, .3], [-.17, .52, .2], [.17, .52, .2]].forEach(function (k) { S.daire(g, x + k[0] * h, y - k[1] * h, k[2] * h, YAPRAK, INK, 3); });
  }
  function ciz(g) {
    g.fillStyle = KAGIT; g.fillRect(0, 0, S.w, S.h); g.fillStyle = CIM; g.fillRect(0, G.ufuk, S.w, S.h);
    S.sekil(g, [[G.x, G.ufuk], [G.x - boy(.34, .25), ayak(.25)], [G.x + boy(.34, .25), ayak(.25)]], YOL);
    if (gok) {
      var r = Math.min(G.f * .1, (G.ufuk - (S.dik ? S.ust : 40)) / 3.2), y = G.ufuk - r * 1.6;
      S.gunes(g, G.x - r * 2, y, r); S.daire(g, G.x + r * 2, y, r, '#F4EFE0', INK, 3);
    } else if (agac) agacCiz(g);
    else for (var i = 8; i >= 2; i--)                                       // eşit aralıklı direkler, uzaktan yakına
      S.kart(g, G.x - boy(.49, i), ayak(i) - boy(.42, i), boy(.06, i), boy(.42, i), 2, i === 4 ? KIZIL : '#FFFFFF', INK, Math.max(1.6, boy(.012, i)));
    if (tahmin) S.pankart(g, G.x - boy(.46, 2), ayak(2) - boy(.42, 2), Math.max(60, 92 * S.b), tahmin, INK, S.dik ? 1 : -1);
    S.cocuk(g, G.x, ayak(z), boy(1, z), { tip: 'topuz', ink: INK });
    if (topuz) topuz.ciz(g);
  }

  // Topuz yolun kenarında gider; ekrandaki yer 1 / uzaklık ile orantılı
  function kaydir(is, birak) {
    topuz = S.topuz({ ad: 'Çocuğu uzaklaştır', k: K(z), ink: INK, ray: '#C9B78E', birak: birak,
      yer: function () { return [G.x + boy(.42, 2), ayak(2), G.x + boy(.42, 8), ayak(8)]; },
      deg: function (k) { z = 1 / S.ara(1 / 2, 1 / 8, k); if (is) is(); } });
  }
  function sifirla() { z = 2; topuz = tahmin = null; agac = gok = false; }   // her adım temiz başlar, adrese #3 yazılınca da çalışır

  var adimlar = [
    /* 1. Tahmin et */
    { iki: true, gir: function () {
        sifirla(); var self = this, bitti = false;
        S.de('Çocuk iki kat uzağa giderse boyu nasıl görünür?');
        S.secenek(['Aynı', 'Yarısı kadar', 'Dörtte biri'], sec);
        function sec(i) {
          tahmin = ['aynı', 'yarısı', 'dörtte biri'][i]; S.dugmeSayisi(1);
          S.de('Onu kırmızı direğe götür.', 'Turuncu topuzu kaydır. Direklerin arası hep eşit.');
          kaydir(function () { if (z > 3.8) tam(i); });
          self.ileri = function () { if (!bitti) S.yuru(topuz.k, K(4), 1400, topuz.koy); return true; };
        }
        function tam(i) {
          if (bitti) return; bitti = true;
          S.sonra(450, function () { S.de((i === 1 ? 'Bildin: Yarısı' : 'Yarısı') + ' kadar göründü!', 'Çocuk küçülmedi, yalnız uzaklaştı.'); S.devam(); });
        }
        this.ileri = function () { sec(1); };
      } },
    /* 2. Dene */
    { gir: function () {
        sifirla(); var bitti = false;
        S.de('Boyunu bir daha, bir daha yarıya indir.', 'Kaçıncı direkte oluyor?');
        kaydir(function () {
          if (z < 7.6 || bitti) return; bitti = true;
          S.sonra(450, function () { S.de('Uzaklık iki katına çıktıkça boy yarıya iniyor.', '2, 4, 8: Her seferinde iki kat uzak.'); S.devam(); });
        });
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, 1, 1800, topuz.koy); return true; };
      } },
    /* 3. Başar: yanlışsa ne olduğunu ve hangi yana gideceğini söyle */
    { gir: function () {
        sifirla(); agac = true; var bitti = false;
        S.de('Çocuğu ağaçla aynı boyda göster.', 'Ağaç üç kat uzun, ama çok uzakta.');
        function bak() {
          var o = boy(1, z) / boy(3, 12); if (bitti) return;
          if (o > 1.08) { S.de('Çocuk daha uzun görünüyor.', 'Biraz uzaklaştır.'); return; }
          if (o < .92) { S.de('Çocuk daha kısa görünüyor.', 'Biraz yaklaştır.'); return; }
          bitti = true; S.de('Oldu! Kocaman ağaç, çocuk kadar göründü.'); S.devam();
        }
        kaydir(null, bak);
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, K(4), 1200, topuz.koy, bak); return true; };
      } },
    /* 4. Adını koy */
    { gir: function () {
        sifirla(); var uzak = false, bitti = false;
        S.de('Boyu hep aynı. Değişen, gözünde kapladığı yer.', 'Çocuğu uzağa götür, geri getir.');
        kaydir(function () {
          if (z > 6) uzak = true; if (!uzak || z > 2.4 || bitti) return; bitti = true;
          S.sonra(400, function () { S.de('Gözünde kapladığı yere görünen büyüklük denir.', 'Uzaklaşınca küçülen yalnız budur.'); S.devam(); });
        });
        this.ileri = function () { if (!bitti) S.yuru(topuz.k, uzak ? 0 : 1, 1100, topuz.koy); return true; };
      } },
    /* 5. Konuş: cevabı yalnız öğretmen notunda durur */
    { son: true, gir: function () {
        sifirla(); gok = true; z = 5; yerles();                             // sahne değişti: ölçüleri yeniden hesapla
        S.de('Güneş Ay’dan kat kat büyük. Gökte neden aynı boyda görünürler?', 'Yanındakiyle konuş.');
        S.bitir({});                                                        // PhET varsa: { devam: [{ ad: 'Mercek laboratuvarı', baslik: 'PhET: ...', phet: 'https://...' }] }
      } }
  ];
  S.kur({ sutun: true, kagit: KAGIT, yazi: INK, altyazi: INK, odak: INK, yerles: yerles, ciz: ciz, adimlar: adimlar });
  window.__D = { G: G, z: function () { return z; } };                      // yalnız deneme için
})();
```

`dersler.py` içinde `DERSLER` listesine (konu "Ayna ve mercek") ve `GIRIS` sırasına eklenen:

```python
  ("Uzaktaki neden küçük görünür?", "M", "", "Çocuğu yolda uzaklaştırır, kocaman ağaçla aynı boyda gösterir.", "Uzaklık iki katına çıkınca görünen boy yarıya iner.", 5, "uzak.html", 1),
```

`notlar.py` içinde `ANA` ve `DENE` listelerine eklenen:

```python
 ("uzak.html", "#DDEBF7", "Uzaktaki neden küçük görünür?", "Programda yok, meraklısına", [
  ("Akılda kalsın", "Uzaklık iki katına çıkınca görünen boy yarıya iner. Cismin kendisi değişmez."),
  ("Sık yanılgı", "İki kat uzakta dörtte bir boyda görüneceğini sanmak. Dörtte bire inen, cismin gözde kapladığı alandır."),
  ("Son sorunun cevabı", "Güneş’in çapı Ay’ınkinden yaklaşık 400 kat büyük ama Güneş yaklaşık 400 kat da uzakta. Bu yüzden gökte neredeyse aynı boyda görünürler."),
  ("Sadeleştirdik", "Güneş ile Ay gökte yan yana ve olduklarından büyük çizildi. Gerçekte ikisi de kolunuzu uzattığınızda serçe parmağınızın tırnağından küçük görünür.")]),
```

```python
 "uzak": "Bir arkadaşınızın boyunu uzattığınız cetvelle ölçün. İki kat uzağa gidince yeniden ölçün.",
```
