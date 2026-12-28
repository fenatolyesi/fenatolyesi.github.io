# Konu dersinin kalıbı

`sunum/kaynak/` tek konuluk, sabit yolu olan dersleri üretir. Bu belge kurallarıdır; kodun nasıl çalıştığı [ARAC.md](ARAC.md), her dersin incelikleri [DERSLER.md](DERSLER.md) içindedir. Aşağıdaki yollar `sunum/kaynak/` klasörüne göredir.

Sahibinin beğendiği iki örnek: `ders/enerji.*` (ilk ders, kendi araçları var) ve `ders/kuvvet.*` (ortak iskeletle yazılan örnek). Yeni ders yazmadan önce `ders/kuvvet.html`, `kuvvet.js`, `kuvvet-not.txt` dosyalarını baştan sona oku, sonra kendi dersini aynı düzende yaz.

## Kime, ne için
- Fene meraklı ortaokul öğrencileri (10-14 yaş), ders dışı etkinlik. Öğretmen tahtadan ya da görüntülü görüşmeden yürütür, çocuklar karekodla telefondan dener.
- Amaç **tartışma ve serbest deneme**. Ders havası yok: deftere yazma, hedef, sınav sorusu, puan, süre, rozet, "doğru/yanlış", "tebrikler", "buldun" yok.
- **Fikri çocuk üretir.** Ekranda hazır cevap, şık, "Ali şöyle diyor" gibi seçilecek görüş yok. Açık soru ve resim var. Çocuk tahminini resmin üstüne kendi işaretler ya da fikrini kurup dener. Gelebilecek cevaplar yalnız öğretmen sayfasına yazılır.
- Deneme alanında birbirinden bağımsız **en az 5 değişken** olur ve hiçbiri "doğru olana" yönlendirmez. Soruların birden çok çözümü vardır; iddia ettiğin çözümleri hesapla sına (bkz. `sinama/ders-kuvvet.js`).
- Nitel anlatım: formül, birim, sayı yok. Büyüklük, okun boyu, sütunun yüksekliği, alan, sıklık gibi görünen bir şeydir.
- **Ses** yalnız ekranda adı geçen ya da çaldığı görülen şeydedir (zil, tel, davul, saat, çekiç). Süs sesi, tebrik sesi yok; ses cevabı ele vermez. Uzun süren sahnede ilk bir iki tur duyulur ya da birkaç saniye sonra kısılır, çünkü üstüne konuşulacak. Bir kaza ya da patlama sesi yanlış düşünceyi besliyorsa (uzay, Büyük Patlama) sessiz kalır.
- Hareket her durumda yumuşak olmalı. Çocuğun kurabileceği hiçbir düzende sıçrama, takılma, iç içe geçme, ekrandan kaybolup dönmeme olmaz.

## Yol: 11 ekran, 4 bölüm (`data-bolum` 0 Giriş, 1 Kavramlar, 2 Deney, 3 Tartışma)
1. `kapak`: Konunun adı ve merak ettiren tek soru; altta kendi kendine yavaşça oynayan sahne.
2. Isınma: Çocuk tahminini resme dokunarak işaretler (`A.tahmin`), Devam deneyi oynatır, hareket bitince tek cümle: ne olduğu ve açık bırakılan "neden?".
3. Açık soru: Gündelik bir şey, tek resim. Devam anahtar kavramın tek cümlelik anlamını açar.
4. ve 5. İki kavram: Önce gösteri (iki şey yan yana), sonra "Siz deneyin" (çocuk elle ayarlar), sonra kural cümlesi (`altsoz`).
6. Ana fikir: Görünmeyen büyüklüğü gösteren sade deney; başlık hareketten sonra asıl soruya döner.
7. "Ne değişir?": Aynı deney başka bir yerde (Ay, uzay, tuzlu su...). Yan yana ya da alt alta.
8. `telefon`: Karekod, sonra deneme alanı ve 5 soru. İlki hep "Kendi ... kur. Kurcala, bak ne oluyor.", sonuncusu "Arkadaşına ... kur: ...?".
9. Tartışma: Gündelik hayattan bir "neden?". Kısa bir sahne, sonunda tek cümle.
10. Görev: Aynı deneme alanı, bir şey kilitli, açık uçlu "nasıl?" sorusu; en az 3 ayrı yolu olsun.
11. `kapanis`: Kapaktaki soru yeniden, "Küçük bir çocuğa tek cümleyle anlat.", sağ üstte PhET bağlantısı (`id="phet"`).
Ekran sayısı 10 ile 12 arasında kalabilir. `kapak`, `telefon`, `kapanis` adları değişmez.

## Yazı
- Türkçe, sade, kısa. Başlık tek satıra sığsın (en çok yaklaşık 45 harf), alt cümle en çok 2 satır. Bir ekranda başlık + bir cümle + (sonunda) bir cümle.
- Kesme işareti `’`. Uzun çizgi (U+2014, U+2013) ve emoji asla yok. İki noktadan sonra tam cümle büyük harfle başlar.
- Doğru sözcükler: yalnız büyüklük için "sürat", yönlüyse "hız"; "yoğunluk" ("özkütle" değil); "çekim". Bilimsel olarak yanlış kısaltma yapma; sadeleştirdiğin her şeyi öğretmen notunun sonuna yaz.
- Devam düğmesi ne olacağını söyler: `data-devam0="İt"`, sonra "Siz deneyin", "Özetle" gibi. Sonucu ele vermez.

## Görünüş
- Renkler `A.renk`: ink, mavi `#3B7DD8`, sari `#FFC93C`, kirmizi `#D9364F`, tut (turuncu) `#FF7033`, zemin, cizgi, kum. **Turuncu yalnız çocuğun tuttuğu ya da bastığı şeydedir.** Mavi, sarı, kırmızı, yeşil, mor ders boyunca tek bir anlam taşır; cümlede `<span class="mavi">` vb. ile aynı renge boyanır.
- Çizgi roman düzgünlüğü: koyu (ink) kalın dış çizgi, düz dolgu, gölge ve parıltı yok, süs yok. Bir ekranda tek odak. Boşluk iyidir. Çizimler özenli olsun: Uygulamanın en çok beğenilen yanı temizliğidir.
- Yazı en az: tahtada başlık dışı 38 piksel eşdeğeri, resim içi yazı 30 (1366x768'de 26 piksel), telefonda 14 piksel. Sınama telefonda 12,9 pikselden küçük yazıyı ve 40 pikselden küçük düğmeyi yakalar; 14 ile 44'ü sen gözet.
- Slayt zemini: soru ekranları `soru` (açık mavi), ötekiler beyaz. Izgara: `ust genis kavram` (başlık, üst cümle, resim, alt cümle), `genis tartisma` (başlık, resim, alt cümle), `pistli` (deneme alanı).
- Kısa sorulardaki fizik hesabı yeniden kullanılabilir (`../../kaynak/ders-*.js`, incelikleri `../../kaynak/belge/DERSLER.md`), ama çizimleri tuvale (canvas) göredir ve renkleri başkadır; burada SVG kullan. Çok parçacıklı sahnede (yüzlerce tanecik, dalga, renk karışımı) `<svg>` içine `<foreignObject>` koyma; çok sayıda `circle` yerine tek `path` çiz ya da az tanecik kullan. Piksel gerekiyorsa `<canvas>`ı `.resim` ya da `.cizim` kutusuna mutlak yerleştir.

## Araçlar
`temel.js` (`A = window.Sunum`): `A.el, A.ver, A.yazi(üst, x, y, söz, {b, k, yer, renk}), A.cizgi, A.sekil, A.kutu, A.ok(üst, renk, kalınlık).ciz(x, y, dx, dy), A.dugme(üst, x, y, söz, bas, {b, w, renk}), A.tut(svg, g, {ad, al, cek, tus, koy, esik}), A.tuval(svg, [en, boy], [en, boy]), A.tahmin(svg, {...}), A.cocuk({el, ayak, kal, om, ust, sac, uzun, agiz}), A.nokta, A.sinir, A.yumusak`.
`sunum.js`: `A.sahne('ad', function (kok) { return { boy, git(k, canli), kare(dt), cik } })`, `A.sonra(sn, f)`, `A.yuru(sn, f(0..1), bitince)`, `A.beklet()` / `A.goster()`, `A.k` (açık parça), `A.az` (hareketi azaltılmış bilgisayar), `A.dik()`.
- `boy()` ekran açılınca ve ölçü değişince çağrılır, resmi baştan kurar (`pistli` ekranlarda her Devam'da; `T.boy` ölçü aynıysa bir şey yapmaz). Geri ile aynı ekranda önceki parçaya dönünce çağrılmaz: Başlangıç hâline `git` getirir. `git(k, canli)`: `canli` false ise (Geri ile ya da doğrudan gelindi) o parçanın **son hâlini** hemen göster. `git` birden çok kez, atlayarak çağrılabilir.
- Devam ile oynayan deneyde sonucu söyleyen cümle hareketten önce görünmez: `git` içinde `A.beklet()`, hareket bitince `A.goster()`.
- `data-surer`: Çocuğun başlattığı hareket Devam'a basılınca yarım kalmasın diye (4. ve 5. ekranlar, deneme alanları).
- Öğretmen bir ekranda 3-5 dakika konuşur: Sahne o süre boyunca doğruyu göstermeyi sürdürsün. İki ritmi, iki saati, iki topu yan yana koyan sahnede küçük farklar birikir; belli aralıkla yeniden başlat.
- "Siz deneyin" ekranında çocuk bir kez denedikten sonra tutamaklar kaybolmasın, ikinci ve üçüncü denemeyi de yapabilsin. Çekilecek yer birden çoksa ekrandaki cümle her birini adıyla söyler ve neyi değiştirdiğini yazar. Yine de anlaşılmıyorsa o ekran açılınca tutamaklar sırayla birer kez yavaşça gidip gelir: Yalnız çizim oynar, dokununca durur, `A.az` iken oynamaz.
- `A.az` doğruysa kendi kendine başlayan süs hareketleri durur, düğmeyle başlatılan deney yine oynar.
- Fiziği sabit küçük adımla yürüt (`while (art > 1/480) ...`), çizimi `kare` içinde yap; böylece sonuç bilgisayarın hızına bağlı olmaz.
`tezgah.js`: `A.deneme({...}, {gorev: {...}})`. Dosyanın başındaki açıklamayı oku. Alanın gerçek ölçüsü (metre) her ekranda aynı olmalı ki paylaşılan bağlantı herkeste aynı sonucu versin; yalnız ölçek değişir. `T.D` yalnız `kod` listesindeki adımlara oturan değerler taşır (`T.koy`). Dik tutulan telefonda alan yan çevrilir; parmağın yeri için hep `T.nokta` / `T.tut` kullanılır.
- Tutulan her şeyin dokunma alanı telefonda en az 44 piksel olsun. Kilitli şey (`T.kilitli(ad)`) tutamaksız çizilir.
- "Önceki" deneme soluk gri iz olarak kalabilir: Çocuk neyin değiştiğini görür.
- Saniyede 3'ten çok yanıp sönen ışık yok.

## Dosyalar
`ders/<ad>.html` (ilk satır `<!-- başlık: ... -->`), `ders/<ad>.js`, `ders/<ad>-not.txt`, gerekirse `ders/<ad>.css`, `sinama/ders-<ad>.js` (derse özel denetim). `<ad>` küçük harf, Türkçe harfsiz. Yeni ders `sira.txt` içine de yazılır (`ad: ilgili kısa sorular`); satırın başındaki `?` dersi katalogda göstermez. Resimler: `node sinama/dene.js <ad> resim` ve `node sinama/katalog.js <ad>`.
Öğretmen notu üç bölümdür, aralarında `---` satırı: giriş paragrafları (kuvvet dersindekinin aynısı, yalnız konuya uyan yerleri değişir; sesli derste "Bu derste ses var" satırı), her ekran için `ad | dakika | sorun, konuşturun | konuşma nereye varabilir`, "Aklınızda olsun" maddeleri (sütun ve okların anlamı, "Sorarlarsa", sadeleştirilenler, PhET, dosya yeri). Toplam 45-48 dakika. Öğretmen fizikçi olmayabilir: kısa, konuşur gibi yaz.
Slayttaki `data-resim="parça milisaniye"` ve `data-resimjs="kod"` öğretmen sayfasının resmini seçer.

## Sınama
Proje kökünden:
```
python3 -B sunum/kaynak/derle.py <ad>              # derle
node sunum/kaynak/sinama/dene.js <ad>              # bütün denetimler, boş bilgisayarda bir dakika, yüklüyse iki ile beş
node sunum/kaynak/sinama/dene.js <ad> resim        # öğretmen sayfasının resimleri, ardından yeniden derle
node sunum/kaynak/sinama/dene.js <ad> motor        # Firefox ve WebKit (kuruluysa)
node sunum/kaynak/sinama/hepsi.js <ad> <ad> ...    # hepsini birden, sonda kısa rapor; yayından önce bunu kullan
```
Resimler `sinama/cikti/<ad>/`: `tahta.jpg`, `telefon.jpg`, `alan.jpg`. Kendi betiğin tarayıcı açıyorsa her durumda `await T.kapat()` ile kapat (try/finally): Yarım kesilen betiğin tarayıcısı arkada açık kalır, bilgisayarı yorar.
Sınama temiz olunca iş bitmez: **resimlere gözünle bak** (tek tek dosyaları da aç), sahnelerin hareket hâlini birkaç anda çek, çocuk gözüyle sor: Ne yapacağımı anladım mı? Ne olduğunu gördüm mü? Çizim güzel mi?

## Ortak dosyalar
`temel.js, tezgah.js, sunum.js, ses.js, sunum.css, derle.py, sinama/dene.js, qr.js, sayfa.html, ogretmen.html` bütün derslerindir. Tek ders için değiştirme: Derse özel stil `ders/<ad>.css` içine, araç dersin kendi js dosyasına yazılır. Ortak bir değişiklik gerçekten gerekiyorsa bütün dersleri yeniden derle ve `hepsi.js hepsi` ile sına.

## Yeni bir konu dersi yapmanın sırası
1. **Plan**, kodsuz: hangi küme, dosya adı; konuya en yakın dersler ve onlardan farkı (notlarda ara); kapaktaki soru; 11 ekranın her biri için bir satır; deneme alanının değişkenleri (en az beş); beş soru; görev ve en az üç ayrı yolu; hangi yasa, hangi sayılar; ne sadeleştirilecek; ses var mı; uygun bir PhET var mı. Sahibine sade dille, bir sayfayı geçmeden göster, onay al.
2. Hesabı yaz ve elle sına: Görevin yolları gerçekten çözüyor mu, tek ayarla çözülüveriyor mu?
3. Sahneler, sonra deneme alanı, sonra öğretmen notu, sonra `sinama/ders-<ad>.js`.
4. Derle, dene, resimlere bak. Dersi konuyu bilmeyen biri gözüyle baştan geç; yapabiliyorsan boş bir ajana incelet: fizik, çocuk gözü, kullanım, telefon.
5. `sira.txt`, katalog resmi, `DERSLER.md` başlığı, adsız derle. Sahibi onaylayınca yayınla.
