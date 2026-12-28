# Konu derslerinin kod başvurusu

Komutlar ve yollar `sunum/kaynak/` klasörüne göredir; proje kökünden çalıştırırken başına `sunum/kaynak/` ekle.

`sunum/kaynak/` içindeki ortak kodun sözlüğü. Bir ders üç ya da dört dosyadır: `ders/AD.html` (ekranlar ve sözler), `ders/AD.js` (sahneler), `ders/AD-not.txt` (öğretmen notu), gerekirse `ders/AD.css`. Ortak dosyalar bütün derslere girer: Birini değiştirince hepsi yeniden derlenir ve sınanır. Bu belge kodla çelişirse kod doğrudur.

| Dosya | İşi |
|---|---|
| `derle.py` | Kaynakları tek HTML dosyasına gömer, öğretmen sayfasını ve kataloğu yapar. |
| `sayfa.html`, `ogretmen.html`, `liste.html` | Dersin, öğretmen sayfasının ve kataloğun şablonları. |
| `sunum.css` | Bütün ekranların stili. |
| `sunum.js` | Motor: ekran geçişi, parçalar, zaman, tuşlar, PhET katmanı. `window.Sunum` nesnesini kurar; derslerde `A` diye geçer. |
| `temel.js` | Renkler, SVG kısaltmaları, tutamak, ok, çocuk, tahmin işareti. |
| `tezgah.js` | Serbest deneme alanı: `A.tezgah`, `A.deneme`. |
| `ses.js` | `A.ses`. |
| `qr.js` | Karekod ve adresler: `window.QR`. |
| `pist.js`, `cizim.js`, `alan.js` | Yalnız `enerji` dersinin parçaları. |
| `fontlar.txt`, `sira.txt` | Gömülen yazı tipleri; kataloğun kümeleri ve sırası. Yayın adresi `../../kaynak/site.txt` dosyasındadır. |
| `sinama/` | `dene.js` tek dersin genel sınaması, `ders-AD.js` derse özel sınama, `hepsi.js` birkaç dersi birden derleyip sınar, `canli.js` yayındaki siteyi dener, `katalog.js` katalog resimlerini çeker. Çıktılar `sinama/cikti/` içinde. |
| `belge/` | `KALIP.md` kurallar, `DERSLER.md` ders ders incelikler, bu dosya. |

Kod alışkanlığı: `var` ve `function`; modül, dış kitaplık, `fetch`, `localStorage` derste yoktur. Dersler çift tıkla (`file://`) da açılır.

1. Bir ders nasıl derlenir
2. Slayt HTML’i
3. Sahne
4. Çizim araçları
5. Deneme alanı
6. Öteki ortak parçalar
7. Ses
8. Karekod ve adresler
9. Bir dersin en küçük örneği
10. Sınama

## 1. Bir ders nasıl derlenir

```
python3 -B derle.py            # bütün dersler ve katalog
python3 -B derle.py kuvvet     # tek ders (birkaç ad yazılabilir)
python3 -B derle.py katalog    # yalnız ../index.html
```

Çıktı bir üst klasöre, `sunum/` içine yazılır. Tek ders derlemek kataloğu yenilemez. `ders/` içinde olmayan bir ad yazılırsa "Böyle ders yok" deyip durur, hiçbir şey derlemez.

Her ders için sırayla:

1. `ders/AD.html` okunur. `<!-- başlık: ... -->` satırı zorunludur; sayfanın adı, öğretmen sayfasının ve kataloğun başlığı buradan gelir.
2. Araçlar seçilir. `temel.js` her derse girer. `ders/AD.js` içinde `A.ses` geçiyorsa `ses.js` kendiliğinden eklenir. `<!-- araçlar: pist cizim alan -->` satırı gerisini seçer; satır yoksa `tezgah` girer. Satır yazılınca `tezgah` kendiliğinden gelmez, gerekiyorsa listeye eklenir.
3. Yazı tipi gömülür. `fontlar.txt` satırları `dosya|ad|kalınlık` biçimindedir. Merriweather Sans’ın iki kalınlığı kırpılmıştır: ASCII’nin çoğu, Türkçe harfler, `â î û ç ö ü ° · ×` ve `‘ ’ “ ” …` vardır; `< > { } | $ ^ ~ \`, `²`, `½`, `→`, `é` yoktur, onlar başka bir yazı tipiyle görünür.
4. `sayfa.html` içindeki yerler doldurulur. Betikler tek `<script>` içinde şu sıradadır: `qr.js`, `sunum.js`, araçlar, `ders/AD.js`. `ders/AD.css`, `sunum.css` dosyasının arkasına eklenir.
5. `AD.html`, `AD-dene.html` (telefona elle yazılan kısa adres; `AD.html?dene#telefon` sayfasına götürür) ve not dosyası varsa `AD-ogretmen.html` yazılır.

| Yer tutucu | Nerede kullanılır | Ne olur |
|---|---|---|
| `__AD__` | ders js’i, `tezgah.js` | `AD.html` |
| `__DENE__` | `tezgah.js` | `AD-dene.html` |
| `__OGRETMEN__` | kapaktaki bağlantı | `AD-ogretmen.html` |
| `__SITE__` | `qr.js` | `../../kaynak/site.txt` içindeki yayın adresi ve `sunum/` |
| `__BASLIK__ __BAS__ __CSS__ __FONTLAR__ __SLAYTLAR__ __QR__ __MOTOR__ __CIZIM__ __DERS__` | şablonlar | İlgili parça. Ders sayfasında doldurulmamış yer kalırsa derleme durur. |

**Öğretmen notu** (`AD-not.txt`) üç bölümdür, aralarında yalnız `---` yazan satır vardır. `*yıldız arası*` kalın olur.

1. Giriş paragrafları, her satır bir paragraf.
2. Her ekran için bir satır: `ekran adı | dakika | sorun, konuşturun | konuşma nereye varabilir`. Tam üç `|` bulunur, metinde başka `|` olamaz. Sıra ve adlar slaytlardakiyle aynıdır.
3. "Aklınızda olsun" maddeleri, her satır bir madde.

Tablodaki resimler `ders/resim/AD/EKRAN.jpg` dosyalarıdır. `node sinama/dene.js AD resim` çeker, sonra ders yeniden derlenir. Resim yoksa derleme "resim yok" der, hücre boş kalır.

**Katalog** `sira.txt` dosyasından yapılır: `# küme adı`, altında `ad: ilgili kısa dersler` (iki nokta zorunlu, adlar boşlukla ayrılır). `?` ile başlayan satır atlanır. Slaytı, notu ya da `ders/resim/AD/katalog.jpg` resmi eksik ders de katalogda yer almaz; resmi `node sinama/katalog.js AD` çeker. Dersin altındaki soru, kapaktaki ilk `<p>` yazısıdır. Kısa derslerin adları proje kökündeki sayfaların başlığından okunur (`../../AD.html`).

## 2. Slayt HTML’i

Her ekran bir `<section class="slayt" id="ad">` öğesidir. `id` yalnız küçük İngilizce harflerden oluşur; rakam ve çizgi olursa sınama ve görev bağlantısı onu tanımaz. `kapak` (ilk), `telefon` ve `kapanis` (son) adlarını motor, stil ya da sınama arar, değişmezler.

**Bölümün (`section`) öznitelikleri**

| Öznitelik | Anlamı |
|---|---|
| `data-bolum="1"` | Ders yolundaki kaçıncı bölümde olduğu (0’dan). Yoldaki düğme o bölümün ilk ekranını açar. |
| `data-adim="3"` | Ekranın içinde Devam ile açılan parça sayısı. Parça numarası `A.k`, 0’dan 3’e gider. |
| `data-adim-dar="0"` | Telefonda (`A.dar()`) geçerli parça sayısı. |
| `data-devam0="İt"`, `data-devam1` ... | Parça 0, 1, ... dururken Devam düğmesinin yazısı. |
| `data-devam0-dar` | Aynısının telefondaki hâli. |
| `data-devam="Başla"` | Numaralısı yoksa kullanılan yazı. O da yoksa "Devam" yazar. |
| `data-surer` | Aynı ekranda Devam’a basılınca bekleyen `A.sonra` ve `A.yuru` işleri iptal edilmez: Çocuğun başlattığı hareket yarım kalmaz. |
| `data-resim="2 700"` | Öğretmen sayfasının resmi: 2. parçaya gidilir, 700 milisaniye beklenir, çekilir. Yazılmazsa `0 900`. |
| `data-resimjs="kod"` | Resimden önce sayfada çalışacak kod, örneğin `Sunum.sonAlan.basla()`. |

**İçindeki öğelerin öznitelikleri**

| Öznitelik | Anlamı |
|---|---|
| `data-k="1"` | Öğe 1. parçadan başlayarak görünür. Yeri baştan ayrılır, resim kaymaz. |
| `data-yalniz="0 1"` | Öğe yalnız bu parçalarda vardır, ötekilerde yer kaplamaz. Aynı ekranda soru değişince iki `h2` böyle yazılır. |

**Izgara sınıfları**

| Sınıf | Düzen |
|---|---|
| `slayt` | Başlık üstte, `.soz` solda (43), `.resim` sağda (57). |
| `slayt ust genis` | Başlık, `.ustsoz`, bütün genişlikte resim. |
| `slayt ust genis kavram` | Başlık, `.ustsoz`, resim, `.altsoz`. |
| `slayt genis tartisma` | Başlık, resim, `.altsoz`. |
| `slayt pistli` | Tek göz: içinde `.davet` ve `.alan`. Bu ekranda `boy` her Devam’da çağrılır. |
| `soru` | Açık mavi zemin; ötekilere eklenir. |

**Öteki sınıflar.** `.resim` sahnenin kutusudur, içindeki `<svg>` onu doldurur. `.mavi .sari .kirmizi .yesil .mor` sözcüğü kavramın rengiyle boyar (`enerji` dersinde `.pot .kin .isi`). `.dugme` turuncu düğme, `.ek` küçük soluk yazı. `.telefonda` yalnız telefonda görünür. Deneme alanının içinde ölçü birimi `--a` olur: tahtada `--b`, karekodla gelen telefonda alanın kendi boyundan. Karekodla gelen sayfada `body` öğesi `dene` sınıfını taşır. `.halka` turuncu yanıp sönen çağrıdır, SVG çizgisine verilir. `#ogr` (kapaktaki öğretmen bağlantısı) ve `#phet` (kapanıştaki düğme) sağ üstte durur, dik telefonda gizlenir. CSS ölçüleri `calc(3*var(--b))` biçiminde yazılır: `--b` geniş ekranda eni ve boyu gözeten tek birimdir.

`telefon` ekranında `.davet` (içinde `.soz`, `a.dugme.telefonda` ve `.qr`) ile boş `<div class="alan" hidden></div>` bulunur, alanın içini `tezgah.js` kurar. Görev ekranında `.qr` yoktur, bağlantının adresini `tezgah.js` yazar.

## 3. Sahne

```js
A.sahne('ekranadi', function (kok) {            // bir kez, ekran ilk açılınca çalışır
  var svg = A.$('.resim svg', kok);
  return { boy: function () {}, git: function (k, canli) {}, kare: function (dt) {}, cik: function () {} };
});
```

| İşlev | Ne zaman çağrılır, ne yapar |
|---|---|
| `boy()` | Ekrana her girişte ve pencere ölçüsü değişince. Resmi baştan kurar. Aynı ekranda Devam ya da Geri ile parça değişince çağrılmaz (`pistli` dışında). |
| `git(k, canli)` | Her parça değişiminde, `boy` sonrasında. `canli` doğruysa Devam’a ya da yol düğmesine basılmıştır: Hareket oynar. Yanlışsa (Geri, doğrudan adres, ölçü değişimi) o parçanın son hâli hemen gösterilir. Parçalar atlanarak ve yinelenerek gelebilir. |
| `kare(dt)` | Ekran açıkken her karede. `dt` saniyedir, en çok 0,05. |
| `cik()` | Başka ekrana geçerken. Çocuğun ayarını sıfırlamak ya da süren işi bitirmek için. |

Hepsi isteğe bağlıdır, motor yalnız bu dördünü çağırır. `olc` adı `cizim.js` içindeki `A.dusur` ve `A.it` nesnelerinde geçer; onu dersin kendisi çağırır, motor değil.

**`A.git(i, k, canli)` sırası.** Bekleyen işler silinir (aynı ekranda `data-surer` varsa silinmez), eski sahnenin `cik` işlevi çağrılır ve bütün sesler susar, `A.i` ile `A.k` yazılır, yeni ekran açılır, `data-k` ve `data-yalniz` uygulanır, sahne ilk kez açılıyorsa kurulur, gerekiyorsa `boy()`, sonra `git(k, canli)` çağrılır, düğme yazıları ve adres yenilenir.

**Durum:** `A.i` ekranın sırası, `A.k` açık parça, `A.az` hareketi azaltılmış bilgisayar (kendiliğinden başlayan süs hareketi durur, düğmeyle başlatılan deney oynar), `A.dik()` dik telefon (en 700’den küçük, boy enden büyük), `A.dar()` dik telefon ya da boyu 440’tan küçük ekran, `A.dene` karekodla gelen telefon, `A.adla('ad')` adı verilen ekranın sırası. `A.ileri()` ve `A.geri()` Devam ile Geri düğmelerinin işidir.

**Zaman**

| İşlev | Ne yapar |
|---|---|
| `A.sonra(sn, f)` | `f` işini geciktirir. `setTimeout` yerine kullanılır: Ekran değişince, `data-surer` yoksa parça değişince de kendiliğinden düşer. |
| `A.yuru(sn, f, bitince)` | `f(q)`, `q` 0’dan 1’e giderken her karede; önce hemen `f(0)`. |
| `A.birak(is)` | İkisinin döndürdüğü işi iptal eder. |
| `A.beklet()` | `git` içinde çağrılır: Bu parçada açılan `data-k` yazısını saklar. |
| `A.goster()` | Hareket bitince saklanan yazıyı açar. Bir şey beklemiyorsa etkisizdir. |
| `A.bekler` | Yazı saklıyken dolu, değilse `null`. Beklerken Devam’a basılırsa parça ilerlemez, önce yazı açılır; sahne `if (A.k && !A.bekler)` ile hareketi çabuk bitirebilir. |

Fizik sabit küçük adımla yürür, sonuç bilgisayarın hızına bağlı olmaz: `art += dt; while (art > 1 / 480) { adim(1 / 480); art -= 1 / 480; }`. Açık olan sahnenin hareketi öğretmen konuşurken dakikalarca sürebilir; yan yana iki hareket arasında biriken fark için sahne arada baştan başlatılır.

**Tuşlar.** İleri: PageDown, sağ ok, boşluk. Geri: PageUp, sol ok. Tutamak seçiliyken sağ ve sol ok tutamağı oynatır, PageDown yine ilerletir; düğme seçiliyken boşluk düğmeye basar. `F` tam ekran, `Q` karekod. PhET katmanı açıkken yalnız Escape işler; karekod katmanını Escape, Q ya da kumanda tuşları kapatır. Karekodla gelen telefonda ileri ve geri çalışmaz.

**Adres.** `AD.html#ekranadi` o ekranı 0. parçadan açar. Ekran değiştikçe adresin sonu yenilenir, geçmişe kayıt eklenmez.

**Dersin son satırı** `A.basla({ dosya: '__AD__', yol: ['Giriş', 'Kavramlar', 'Deney', 'Tartışma'] })` olur; `yol` adlarının sırası `data-bolum` sayısıdır.

**`A.ac({ baslik, phet })`** PhET simülasyonunu dersin üstünde açar, altına kaynak satırını yazar. `video` (YouTube kimliği) de verilebilir; `file://` sayfasında yeni sekme açılır. `A.kapat()` kapatır.

**Yazdırma.** Ders sayfasının yazdırma stili yoktur. Yazdırma stili öğretmen sayfasındadır.

## 4. Çizim araçları

Hepsi `temel.js` içindedir (`A.$`, `A.sinir`, `A.yumusak` motordadır). `ust`, çizimin ekleneceği SVG öğesidir. Uzunluklar SVG birimidir.

| İşlev | Ne yapar |
|---|---|
| `A.renk` | `ink mavi sari kirmizi tut zemin cizgi beyaz kum`. `tut` turuncudur, yalnız tutulan ya da basılan şeyde kullanılır. |
| `A.$(seçici, kök)`, `A.$$` | Bir öğe; öğelerin dizisi. |
| `A.sinir(v, a, b)`, `A.yumusak(k)` | Aralığa sıkıştırır; 0’dan 1’e yumuşak geçiş. |
| `A.el(ad, { ... }, ust)` | SVG öğesi kurar. `m` alanı yazısı olur, ötekiler öznitelik. |
| `A.ver(öğe, { ... })` | Öznitelikleri yazar, öğeyi döndürür. |
| `A.tuval(svg, [en, boy], [en, boy])` | svg’yi boşaltır, ölçüsünü kurar (geniş ekran, dik telefon). Döner: `{ w, h, dik }`. `boy` içinde çağrılır. |
| `A.yazi(ust, x, y, söz, { b, k, yer, renk })` | Yazı: boy (28), kalınlık (500), hiza (`middle`), renk. |
| `A.cizgi(ust, d, kalınlık, renk)` | Yuvarlak uçlu, dolgusuz yol. |
| `A.sekil(ust, d, dolgu, kalınlık)` | Koyu çizgili dolu yol. |
| `A.kutu(ust, x, y, w, h, r, dolgu, kalınlık)` | Köşesi yuvarlak dikdörtgen. |
| `A.ok(ust, renk, kalınlık)` | Döner: `{ g, ciz(x, y, dx, dy) }`, kuyruğu `(x, y)`. 6 birimden kısa ok gizlenir. |
| `A.dugme(ust, x, y, söz, bas, { b, w, renk })` | Resmin içinde basılan düğme, `(x, y)` ortası. Döner: `{ g, yaz(söz) }`. |
| `A.nokta(svg, olay)` | Parmağın svg birimiyle yeri `{ x, y }`. |
| `A.tut(svg, g, o)` | `g` öğesini tutulur yapar, aşağıda. |
| `A.cocuk(o)` | Ayakta çocuk. SVG metni döndürür: `g.innerHTML = A.cocuk({ ... })`. (0, 0) iki ayağın ortası, boyu 120 birim, sağa bakar. |
| `A.tahmin(svg, o)` | Çocuğun resme koyduğu numaralı işaretler, aşağıda. |

**`A.tut(svg, g, { ad, al, cek, tus, koy, esik, nokta })`** fare, parmak ve klavyeyi birlikte kurar. `ad` ekran okuyucunun söylediği ad, `al(x, y)` tutunca (klavyede `al(0, 0)`), `cek(x, y)` sürüklerken, `koy()` bırakınca. `tus(1 ya da -1)` ok tuşlarında çağrılır, burada zorunludur; `koy` son tuştan 0,8 saniye sonra ya da hemen Enter veya boşlukla gelir. `esik` kadar piksel kaymadan tutulmuş sayılmaz. Tutulan öğe `tutuldu` sınıfını alır.

**`A.cocuk`** alanları: `el: [[x, y], [x, y]]` ve `ayak` (arkadaki, öndeki; yukarısı eksi), `kal` kalça, `om` omuz, `ust`, `alt`, `sac`, `ten` renkleri, `uzun` uzun saç, `agiz` (1 gülen, 0 düz, -1 şaşkın). Dirsek ve diz kendiliğinden bükülür. Sola bakması için öğe `scale(-1 1)` ile çevrilir.

**`A.tahmin`** alanları: `yer(k)` 0 ile 1 arasındaki yerin `{ x, y, a }` noktası (`a` numaranın duracağı yön, yazılmazsa aşağı), `bas`, `son` yolun uçları, `uzak` dokunuşun yola en çok uzaklığı, `yak` aynı işaret sayılan yakınlık, `r`, `w`. Döner: `{ ciz(g), isaret }`. `ciz(g)` her `git` çağrısında yapılır; işaret yalnız `A.k` 0 iken konur ya da kalkar, en çok 9 tanedir.

## 5. Deneme alanı

`A.deneme(o, gorevler)` `telefon` ekranını ve aynı alanı kullanan görev ekranlarını kurar. Tahtada 0. parçada karekod, sonraki parçalarda alan ve sıradaki soru görünür. Yalnız alanı kuran `A.tezgah(kap, o)` işlevini dersler doğrudan çağırmaz.

| Alan (`o`) | Anlamı |
|---|---|
| `ad` | Alanın ekran okuyucu adı. |
| `sorular` | Dizi. Sayısı `telefon` ekranının `data-adim` değeridir. Son soruda "Bağlantıyı kopyala" çıkar. |
| `kur` | Başlangıç durumu: yalnız sayılar ve sayı dizileri. |
| `kod` | Bağlantıya yazılanlar: `['ad', en az, en çok, adım]`, dizi ise beşinci değer eleman sayısı. |
| `ayar` | Alttaki düğmeler: `{ ad, k }` 0 ile 1 arasında açıp kapatır; `{ ad, k, sec: ['buz', 'halı'] }` sıradaki değere geçer, `D[k]` sıranın numarasıdır. `kod` listesinde olmayan ayar bağlantıya yazılmaz (`dalga` dersindeki Dondur gibi). |
| `bas`, `dur` | Başlatma düğmesinin iki yazısı. `dur` yazılmazsa "Başa al". `bas: null` ise düğme yoktur, alan hep canlıdır. |
| `ses: true` | Karekodla gelen telefonda sorunun yanına hoparlör işareti koyar (7. bölüm). `kur` içinde `ses: 0` varsa koymaz: `dalga` görevi böyle sessizdir. |
| `kipirda: function (T) { return f; }` | Açılışta bir şey bir kez kıpırdar: 1,3 saniye sonra `f(k)`, `k` 0’dan 1’e çıkıp 0’a iner. Yalnız çizim değişmeli, durum değişmemeli. Dokunan olursa kesilir; `A.az` iken ve paylaşılan bağlantıda çalışmaz. |
| `sahne: function (T, o) { return S; }` | Dersin fiziği ve çizimi. `o`, görevde birleştirilmiş alanlardır. |

**`S` içinde dersin verdikleri.** `boy(G, svg)` boş svg’ye çizimi kurar (zorunlu; ardından `hazir` ve `ciz` gelir). `hazir()` denemeyi başa alır. `basla()` düğmeye basılınca. `kare(dt)` alan görünürken her karede, deneme sürmese de. `ciz()` duruma göre çizer. `degis(ad)` ayar değişince (bağlantı açılınca `ad` boştur). `denetle(D)` bağlantıdaki durum kurulamaz bir şeyse `false` döndürür. Dersler `S` nesnesini ayrıca `T.sahne` olarak yazar; `kipirda` ve sınama oradan ulaşır.

| `T` | Anlamı |
|---|---|
| `T.D` | Durum. `T.koy` ile değiştirilir. |
| `T.G` | Ölçüler, piksel: `en`, `h`, `ince` (en 900’den ya da boy 300’den küçük), `yazi` yazı boyu, `r` tutamak yarıçapı, `kalin` çizgi. Ders kendi ölçülerini de buna ekler; ölçü değişince hepsi silinir. |
| `T.koy(ad, değer, sıra)` | Değeri `kod` adımına oturtup yazar. Değişmediyse `false` döner. |
| `T.degisti(ad)` | `S.degis`, düğme yazıları, ardından `bas` varsa denemeyi başa alma, yoksa `S.ciz`. |
| `T.tutamak(ust, { ad, yon, r, al, cek, tus, koy })` | Beyaz yuvarlak tutamak, tutulunca turuncu. `yon`: `dikey`, `yatay`, `her`, `don`. Döner: `{ g, yer(x, y) }`. |
| `T.tut(g, o)` | Başka bir çizimi tutulur yapar. Tutunca süren deneme başa döner; `canli: true` ise dönmez. `esik` yazılmazsa 8, dar alanda 5 pikseldir. `T.tutamak` da ikisini alır. |
| `T.nokta(olay)` | Parmağın alandaki yeri. Alan yan çevrilmişse eksenleri kendisi düzeltir; `A.nokta` burada kullanılmaz. |
| `T.gidiyor` | Deneme sürüyor. Hareket kendiliğinden bitse de başa alınana dek doğrudur. |
| `T.basla()`, `T.hazir()`, `T.bitir()` | Başlatır; başa alır (son ikisi aynı iştir). |
| `T.kare(dt)`, `T.boy()` | Alanı bir kare yürütür; ölçüyü yeniden alır. Motor çağırır, sınama `T.kare` ile zamanı elle ilerletir. |
| `T.son` | `basla` içinde bir önceki denemenin durumu ("önceki" izi için), yoksa `null`. |
| `T.kilitli(ad)` | Görevde bu ayar değiştirilemez mi? |
| `T.soyle(söz)` | Sonucu ekran okuyucuya söyler. |
| `T.yazi()`, `T.oku(kod)` | Durumun kodu; koddan kurar, bozuksa `false` döner ve durum değişmez. |
| `T.ayarYaz()`, `T.soru(n)`, `T.kipBitir()`, `T.svg` | Düğme yazılarını yeniler; soruyu değiştirir; açılış kıpırtısını keser; alanın svg’si. |

**Kod.** `kod` listesindeki her değerin adım numarası, sığacağı en az haneyle art arda yazılır. 9. bölümdeki örnekte `v: 3, z: 0` durumu `250` olur (25. adım, sonra 0). Listeye ad eklemek ya da aralığı değiştirmek hane sayısını değiştirirse eski bağlantılar hazır kurulumu açar; hane sayısı aynı kalırsa eski kod sessizce yanlış okunur. Yayındaki bir derste sırayı ve aralığı değiştirme. Alanın gerçek ölçüsü (metre) her ekranda aynı olmalı, yalnız ölçek değişmeli; yoksa aynı bağlantı başka sonuç verir.

**Görev.** İkinci değer `{ gorev: { soru, kur, kilit } }` biçimindedir; anahtar, `pistli` ekranın `id` değeridir. `kur` yalnız değişen değerleri taşır; `o` içindeki başka bir alan da burada değiştirilebilir (`denge` görevinde `bas: null`). `kilit` içindeki adla eşleşen ayar düğmesi gizlenir, gerisi dersin işidir: Ders `T.kilitli('ad')` sorar, kilitli şeyi tutamaksız çizer. Ad serbesttir, örneğin `kuvvet` dersinde `z1` yolun ikinci parçasıdır; dersin sormadığı ad hiçbir şeyi kilitlemez.

**Telefon.** Karekodla gelende yalnız alan vardır. Dik tutulan telefonda alan 90 derece çevrilir (`A.yan`), `G.en` ve `G.h` çevrilmiş ölçülerdir. Tahtada soruyu Devam değiştirir, telefonda "Başka soru" düğmesi. Soru tek satıra sığana dek küçülür: Alanın boyu değişse süren deneme başa dönerdi. Başlatma düğmesinin ilk 0,6 saniye içindeki ikinci dokunuşu sayılmaz. `Sunum.sonAlan`, son açılan alanın `T` nesnesidir.

## 6. Öteki ortak parçalar

Üçünü de yalnız `enerji` dersi kullanır, `<!-- araçlar: pist cizim alan -->` satırıyla. Bu derste `A.deneme` yoktur, `telefon` ve `tepe` sahnelerini dersin kendisi kurar.

- **`pist.js`** Çizimsiz hesap: `Pist({ nokta, g, mu, acik, W })`. Yol, noktalar arasında yay ve düz parçadır. `kur(noktalar)`, `y(x)`, `egim(x)`, `kavis()` (en dar yarıçap), `koy(x)`, `birak()`, `it(enerji, yön)`, `adim(dt)`, `pot()`, `kin()`; alanlar `x`, `v`, `E`, `isi`, `serbest`. Sürat enerji farkından bulunur, sürtünme yokken toplam enerji kaymaz. Node içinde `require` ile de açılır.
- **`cizim.js`** `A.kayakci(o)` kaykaycının SVG metni, `A.binici(kap, G, o)` pistteki kaykaycı, `A.yol(kap, kalınlık)` yolun çizimi, `A.pist(svg, o)` enerji sütunlu pist sahnesi (alanları dosyada yazılı), `A.top(ust, r, ağır)`, `A.dusur(svg)` kuma düşen iki top, `A.it(svg)` köpük blok iten iki top, `A.yakin(bas, son, f)` `f` işlevini en küçük yapan yer, `A.yamac(P, h)` sol yamaçta `h` yüksekliğindeki yer.
- **`alan.js`** `A.alan(kap, { sorular, adres, yuk, h0, kilit })`: beş tutamaklı pist, dört sabit ayar (Çanta, Ay, Sürtünme, İtme). `kilit` burada nokta numaralarıdır. `tezgah.js` gibi `yazi`, `oku`, `soru`, `hazir`, `boy`, `kare`, `kipirda`, `D` verir, ama `.alan` kutusunun içini kendisi kurmaz: Başlık, `.cizim`, `.dugmeler` slaytta yazılıdır. Kodu 23 hanedir, 17 haneli eski kodu da okur.

## 7. Ses

Ses yalnız ekranda ses çıkaran bir şey varsa vardır (zil, tel, davul, saat, bardak); süs sesi, sonuç sesi yoktur. Ders sessiz de anlaşılmalıdır: Ses açılamazsa `A.ses` işlevleri sessizce geçer. Dosya kullanılmaz, sesi tarayıcı üretir. Sesli dersler: `basinc dalga devre donusum duragan gorelilik hiz salinim zaman`.

| İşlev | Ses |
|---|---|
| `tik(ince, güç)` | Saat tıkı, `ince` 1 ya da 0. Güç .5. |
| `zil(güç, elektrik)` | Çınlayan tek vuruş; `elektrik` doğruysa elektrikli zilin kısa vuruşu. Güç 1. |
| `tak(güç)`, `gok(güç)` | Çekiç vuruşu (.6); gök gürültüsü (.7). |
| `cam(ters, güç)`, `CAM`, `camHazir()` | Kırılan bardak (.6), `ters` ise geri sarılmış; süresi saniye olarak; sesi önceden hesaplar, kırılma anında takılmasın. |
| `vur(güç)`, `cik(güç)`, `oyun()` | Davul; yarasanın çığlığı; telefondaki oyunun üç notası. |
| `nota(hz, güç)` | Bir sallayışlık ses. |
| `surekli(ad, hz, güç)` | Süren ses. Her karede yeniden çağrılır, inceliği ve gürlüğü öyle değişir; 0,6 saniye çağrılmazsa susar. |
| `tel(ad, hz, güç, p)`, `incelt(ad, hz)` | Çekilen tel, `p` çekildiği yer (0 ile 1); çalarken inceliğini değiştirir. |
| `sus(ad)`, `sus()` | Birini ya da hepsini susturur. Ekran değişince motor hepsini susturur. |
| `isaret(sınıf)` | Hoparlör düğmesi. Alt satırdakini `ses.js`, telefondakini `ses: true` koyar. |

**Kurallar**

- Öğretmen sahnenin üstüne konuşur: Yinelenen ses kısılır ya da biter. `salinim` saatinin ilk on tıkı .6, sonrası .22 gücündedir; iki saatli ekranda ilk 10 saniye .5, sonra .2. `basinc` çekici yalnız ilk turda, `duragan` çıtırtısı ve gök ilk iki turda, `zaman` bardağı ilk dört seferde duyulur. `donusum` zili üç saniyeden sonra kısılır.
- Hareket başa dönünce ya da durunca süren sesi ders susturur.
- Hoparlör işareti alt satırdadır, dik telefonda Geri ile Devam’ın arasında; karekodla gelen telefonda sorunun yanındadır. Seçim cihazda saklanır, kısa derslerle ortaktır.

**Telefon.** Ses motoru ancak gerçek bir dokunuşun içinde uyanır; `ses.js` her dokunuşu, tıklamayı ve tuşu dinler. Koddan yapılan `click()` onu uyandırmaz, hiç dokunulmamış sayfada kapağın sesi duyulmaz. iPhone’un sessiz tuşu için ses oturumu `playback` yapılır. Küçük hoparlör 300 hertzin altını veremez: Kalın sesin yanına ince bir parça konur. Sayfa arkaya geçince motor uyur. Uyuyan motordan istenen vuruş atlanır, birikip sonradan çalmaz. Karekod penceresi açıkken de ses çıkmaz.

**Sınama.** `dene.js` ses sorununu göremez, onun tarayıcısında ses hep serbesttir. iPhone kurallarını taklit eden sınama ayrıdır, `sunum/kaynak` içinden:

```
node ../../kaynak/sinama/telefonsesi.js              # bütün sesli dersler, iki pakette
node ../../kaynak/sinama/telefonsesi.js .. ../.. 1/2 # işlerin ilk yarısı; öbür yarısı 2/2, ikisi yan yana daha çabuk biter
```

500 hertzin üstünü ölçer, sınır -45 desibeldir. Yeni sesli sahne için dosyadaki listeye bir satır eklenir: `['ders', 'ekran', once, bas, [en az, en çok]]`. `once` 1 ise ekrana bir önceki ekrandan Devam ile girilir, `bas` 1 ise ekranda Devam’a basılır, köşeli ayraç beklenen vuruş sayısıdır. Ekrandan çıkınca susması da denetlenir.

## 8. Karekod ve adresler

| Adres | Ne açar |
|---|---|
| `AD.html#ekran` | Dersin o ekranı. |
| `AD.html?dene#telefon` | Yalnız deneme alanı (karekodun adresi). |
| `AD-dene.html` | Aynısı, elle yazmak için. |
| `AD.html?dene=KOD#telefon` | Kurulmuş alan, son soruyla. |
| `AD.html?dene=KOD&gorev=gorev#telefon` | Görevin sorusu ve kilitleriyle alan. |
| `AD-ogretmen.html` | Öğretmen sayfası. |

Bozuk kod hazır kurulumu açar. `enerji` dersinin görev bağlantısı `&gorev=` yerine `&tepe` taşır.

Karekod sayfada üretilir. Sayfa internetten açıldıysa kendi klasörünün adresini, çift tıkla açıldıysa `../../kaynak/site.txt` içindeki yayın adresini kullanır. Bu yüzden `file://` sayfasının karekodu yayındaki dersi açar: Yayımlanmamış değişiklik telefonda görünmez. `site.txt` boşsa çift tıkla açılan sayfada karekod da "Bağlantıyı kopyala" da çıkmaz. Adres en çok 180 bayttır, uzunsa kare boş kalır.

`QR.adres(dosya, ek)` tam adres (yoksa boş), `QR.svg(metin)` kare, `QR.kisa(dosya)` ve `QR.yaz(öğe, dosya)` okunur kısa adres, `QR.ac(dosya, ek, düğme yazısı, elle yazılacak dosya)` büyük katman, `QR.kapat()`, `QR.acikMi()`, `QR.kopyala(metin, düğme)`. `QR.dugme` sunum derslerinde kullanılmaz.

## 9. Bir dersin en küçük örneği

Üç ekran, bir sahne, küçük bir deneme alanı. Gerçek derste 10 ile 12 ekran, en az beş değişken bulunur (`KALIP.md`). Bu üç dosya `ders/` içine konup `python3 -B derle.py ornek` denince derlenir; resimler çekilmediği için "resim yok" yazar.

`ders/ornek.html`

```html
<!-- başlık: Yuvarlanan top -->

<section class="slayt" id="kapak" data-bolum="0" data-devam="Başla" data-resim="0 1500">
  <div class="soz"><h1>Yuvarlanan top</h1><p>Top halıda neden erken durur?</p></div>
  <a id="ogr" class="ek" href="__OGRETMEN__" target="_blank">Öğretmen sayfası</a>
  <div class="resim"><svg aria-hidden="true"></svg></div>
</section>

<section class="slayt pistli" id="telefon" data-surer data-bolum="1" data-adim="2" data-adim-dar="0" data-devam0="Burada kur" data-devam0-dar="Devam" data-devam1="Soru ver" data-resim="1 600">
  <div class="davet">
    <div class="soz"><h2>Kendi atışını kur</h2><p>Biri kursun, öteki tahmin etsin: Top nerede durur?</p><a class="dugme telefonda" href="?dene#telefon">Yolu aç</a></div>
    <div class="qr"></div>
  </div>
  <div class="alan" hidden></div>
</section>

<section class="slayt" id="kapanis" data-bolum="1" data-resim="0 1500">
  <div class="soz"><h2>Top halıda neden erken duruyordu?</h2><p>Küçük bir çocuğa tek cümleyle anlat.</p></div>
  <div class="resim"><svg aria-hidden="true"></svg></div>
</section>
```

`ders/ornek-not.txt`

```
Bu, birlikte deneme saati. Yaklaşık *10 dakika*.
---
kapak | 1 | Top nerede durur, neden? | Cevap vermeyin, iki üç fikir dinleyin.
telefon | 7 | Önce kurcalasınlar, sonra *Soru ver*. | Sert atış topu uzağa götürür, halı erken durdurur.
kapanis | 2 | Kapaktaki soruya dönün. | Kendi cümleleri daha iyi.
---
Sadeleştirdik: Top yuvarlanırken hep aynı kuvvetle yavaşlar.
```

`ders/ornek.js`

```js
/* Yuvarlanan top. Hesap metre ve saniyeyle; YAVAS: bir saniyede yitirilen sürat (buz, halı) */
(function () {
  'use strict';
  var A = window.Sunum, R = A.renk, el = A.el, ver = A.ver, $ = A.$, YOL = 10, YAVAS = [2, 5];
  function topCiz(ust, r) { return el('circle', { r: r, fill: R.mavi, stroke: R.ink, 'stroke-width': 4 }, ust); }

  function manzara(kok) {
    var svg = $('.resim svg', kok), V, c, t = 0;
    function ciz() { ver(c, { cx: V.w * (.5 + .3 * Math.sin(t)), cy: V.h * .6 - 36 }); }
    return {
      boy: function () { V = A.tuval(svg, [1366, 470], [480, 400]); A.cizgi(svg, 'M-900 ' + V.h * .6 + 'H' + (V.w + 900), 6); c = topCiz(svg, 33); },
      git: function () { t = 0; ciz(); },
      kare: function (dt) { if (A.az) return; t += dt; ciz(); }
    };
  }
  A.sahne('kapak', manzara); A.sahne('kapanis', manzara);

  A.deneme({
    ad: 'Topun yuvarlandığı yol', bas: 'Yuvarla',
    sorular: ['Kendi atışını kur. Kurcala, bak ne oluyor.', 'Arkadaşına bir atış kur: Top nerede durur?'],
    kur: { v: 3, z: 0 },
    kod: [['v', .5, 6, .1], ['z', 0, 1, 1]],
    ayar: [{ ad: 'Zemin', k: 'z', sec: ['buz', 'halı'] }],
    kipirda: function (T) { return function (k) { T.sahne.kip = k; T.sahne.ciz(); }; },
    sahne: function (T) {
      var D = T.D, S = T.sahne = { kip: 0 }, G, x = 0, v = 0, art = 0, yer, top, ok, tut;
      function bas() { return 30 + G.r + 8; }                                  // okun kuyruğu, topun sağında
      function boy() { return 20 + (D.v + S.kip) * G.en * .06; }               // okun boyu sürattir
      function hizla(q) { if (T.koy('v', q)) T.degisti('v'); }
      S.boy = function (g, svg) {
        G = g; G.y = G.h * .6; G.s = (G.en - 60) / YOL;
        yer = el('rect', { x: 0, y: G.y, width: G.en, height: G.h - G.y }, svg); A.cizgi(svg, 'M0 ' + G.y + 'H' + G.en, G.kalin);
        top = topCiz(svg, G.r); ok = A.ok(svg, R.sari, G.r * .7);
        tut = T.tutamak(svg, { ad: 'Topun sürati', yon: 'yatay', cek: function (px) { hizla((px - G.r - bas() - 20) / (G.en * .06)); }, tus: function (d) { hizla(D.v + d * .5); } });
      };
      S.hazir = function () { x = 0; v = D.v; art = 0; };
      S.kare = function (dt) {
        if (!T.gidiyor || !v) return; art += dt;
        while (art > 1 / 240) { art -= 1 / 240; v = Math.max(0, v - YAVAS[D.z] / 240); x += v / 240; }
        S.ciz(); if (!v) T.soyle('Top durdu.');
      };
      S.ciz = function () {
        var L = T.gidiyor ? 0 : boy(), y = G.y - G.r; ver(yer, { fill: D.z ? '#C9788F' : '#CFE8F7' });
        ver(top, { cx: 30 + x * G.s, cy: y }); ok.ciz(bas(), y, L, 0); tut.g.style.display = L ? '' : 'none'; tut.yer(bas() + L + G.r, y);
      };
      return S;
    }
  });

  A.basla({ dosya: '__AD__', yol: ['Giriş', 'Deney'] });
})();
```

## 10. Sınama

Node 22 ya da yenisi ve bilgisayarda kurulu Chrome, Edge, Chromium ya da Brave yeter, paket kurulmaz. Önce ders derlenir: Sınama `sunum/AD.html` dosyasını açar.

```
node sinama/dene.js AD           # bütün denetimler
node sinama/dene.js AD hizli     # dört ek ekran ölçüsü atlanır, gerisi yapılır
node sinama/dene.js AD resim     # öğretmen sayfasının resimleri; ardından yeniden derle
node sinama/dene.js AD resim yon # yalnız o ekranın resmi (hepsi çekilirse değişmeyenler de bayt olarak değişir)
node sinama/dene.js AD motor     # Firefox ve WebKit
node sinama/hepsi.js AD AD ...   # derler, hepsini birden dener, ölçülere bakar, takılanı yineler, kısa rapor yazar
node sinama/canli.js AD          # yayından sonra: sitedeki dosya buradakiyle aynı mı, karekod doğru mu
```

Sonuç satırları `tamam` ya da `SORUN` ile başlar; sorun varsa çıkış kodu 1, derlenmiş ders yoksa 2 olur. Resimler `sinama/cikti/AD/` içindedir: `tahta.jpg`, `telefon.jpg`, `alan.jpg` ve tek tek ekranlar. Aynı anda en çok üç sınama çalışır, dördüncüsü bekler. `motor` Firefox ile WebKitGTK’yi açar; kurulu olmayanı atlar ve bunu yazar, WebKit yalnız Linux’ta çalışır.

| Denetim | Baktığı |
|---|---|
| ekran, taşma, yazı | Her ekranın her parçasında: ekrandan taşan yazı, kayan slayt, üst üste binen yazı, küçük yazı (geniş ekranda 1,9 `--b`, 1366x768’de 26 piksel; telefonda 12,9, 360 piksellik ekranda 7,5 piksel), telefonda 40 pikselden küçük düğme, sayfa hatası, açılmayan parça. Ölçüler: 1366x768, 390x700; `hizli` değilse 1280x585, 1024x768, 844x390, 360x560. |
| sunum kumandası | Yalnız PageDown ile son ekrana, PageUp ile başa varılır; durak sayısı `data-adim` toplamına uyar. |
| hareketi azaltılmış bilgisayar | `A.az` iken hata yok. |
| deneme alanı | `?dene` dört ölçüde (390x660, 844x340, 1024x700, 740x320): alt satır yok, yazılar yerinde, çift dokunuş denemeyi iptal etmez, telefon dönünce kurulan durur, çocuk derse kaçamaz. |
| soru sayısı, bağlantı | Soru sayısı `data-adim` ile aynı; kod yazılıp açılınca aynı durum; bozuk kodda hazır kurulum. |
| metin kuralları | Uzun çizgi, emoji, düz kesme işareti (slayt ve notta), okul ve ödül sözleri, `fetch`, `import`, `localStorage`, PhET dışında bağlantı. |
| öğretmen notu | Üç bölüm; ekran adları ve sırası slaytlarla aynı. |

Bilgisayar yüklüyken süreyle beklenen denetimler boş yere takılabilir: SORUN çıkarsa önce tek başına yinele. `hepsi.js` bunu kendisi yapar: Takılan dersin ilk SORUN satırları ekrana yazılır, `rapor.txt` yinelemenin raporudur.

**Derse özel denetim** `sinama/ders-AD.js` dosyasıdır, varsa `dene.js` kendisi çağırır. Notta söylenen her çözümün gerçekten sonuç verdiğini, görevin başta çözülmemiş olduğunu, rastgele kurulumların takılmadığını ve sahnelerin fiziğini sınar.

```js
module.exports = async ({ T, U, bak, uyu, temiz }) => {            // yaz(ad, resim) ve KONTROL de gelir
  const b = await T.sekme(U + '#telefon', { w: 1366, h: 768 }); await uyu(700);
  await b.tus('PageDown'); await uyu(200);
  const r = await b.ev(`(()=>{const B=Sunum.sonAlan;B.koy('z',1);B.degisti('z');B.basla();for(let i=0;i<400;i++)B.kare(.02);return document.querySelector('#duyur').textContent})()`);
  bak('halıda top durur', r === 'Top durdu.', r); bak('hata yok', !temiz(b), temiz(b)); await b.kapat();
};
```

Buradaki `T` tarayıcıdır, deneme alanı değil. `U` dersin adresi, `bak(ne, iyi, ek)` sonuç satırı, `temiz(b)` sayfanın hataları (boşsa iyi). Bazı dersler bunun için çizmeden sonuna dek yürüten bir işlev verir (`kuvvet` dersinde `S.hesap()`). Arkadaki sekmede kareler seyrekleşir: Süre ölçülecekse `B.kare(dt)` elle yürütülür ya da `requestAnimationFrame` değiştirilir (`sinama/ders-kuvvet.js` içindeki `ilerlet`).

**Tarayıcı** (`../../kaynak/sinama/tarayici.js`)

| İşlev | Ne yapar |
|---|---|
| `krom({ kodu })` | Tarayıcıyı görünmeden açar; `kodu` her sayfada önce çalışır. Kendi betiğinde `await T.kapat()` satırını `finally` içine koy, yoksa tarayıcı arkada açık kalır. Yeri `TARAYICI` ortam değişkeniyle verilebilir. |
| `T.sekme(adres, { w, h, dpr, dokunma, azHareket })` | Yeni sekme `b`. |
| `b.ev(kod)` | Sayfada bir deyim çalıştırır, JSON olabilen sonucunu döndürür; birkaç satır için `(()=>{ ... })()`. |
| `b.tus('PageDown')`, `b.tikla(x, y)`, `b.surukle(x0, y0, x1, y1, n)`, `b.dokun('touchStart', [x, y])` | Gerçek tuş, fare ve parmak. |
| `b.bekle(koşul, ms)`, `b.git(adres)`, `b.boyut(w, h, dpr, dokunma)` | Koşul doğru olana dek bekler; adres açar; ekranı değiştirir. |
| `b.resim(oran, { x, y, width, height })` | JPEG (base64). Hep sayfanın başına göre çeker, kaydırılmış sayfada boş çıkar: Uzun sayfada yeri `{ x, y, width, height }` ile ver. `b.gorunen()` o an görünen yeri çeker (yalnız Chrome). |
| `b.kayit`, `b.kapat()` | Hata listesi; sekmeyi kapatır. |

Sınama temiz olunca iş bitmez: Resimlere gözle bakılır, sahnenin hareketi birkaç anda çekilir.
