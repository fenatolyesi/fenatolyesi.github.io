# Fen Atölyesi: devir notu

Bu dosya, projeyi değiştirecek yapay zekâ ajanı içindir. Projeyi hiç bilmediğini, sahibinin de teknik bilmeyen bir öğretmen olabileceğini varsayar. Amacı tek: Bir şey değişince bütün dersler hâlâ tek elden çıkmış görünsün, doğru kalsın, çalışsın.

Başlamadan bütününü bir kez oku. Ayrıntı üç belgede: [kod başvurusu](kaynak/belge/CEKIRDEK.md), [ders ders incelikler](kaynak/belge/DERSLER.md), [yayınlama](kaynak/belge/YAYIN.md).

## 1. En önemli on şey

1. Ekranda tek cümle durur, en çok 27 sözcük. Yeni bilgi ekrana değil, öğretmen notuna ya da yeni bir derse gider.
2. Turuncu `#FF7033` yalnız "bunu tut, buna bas" demektir. Beyaz bayrak yalnız öğrencinin tahminidir.
3. Sahnedeki hareket gerçek hesaptan gelir. Abartılan her şey öğretmen notunda "Sadeleştirdik" satırında yazar.
4. Puan, rozet, süre, formül, emoji, süs yoktur. Yanlış tahmin utandırmaz.
5. Son sorunun cevabı ekrana yazılmaz, yalnız öğretmen notundadır.
6. Hiçbir öğrenci verisi toplanmaz, hesap açtırılmaz, dışarıdan dosya yüklenmez.
7. Kökteki `*.html` dosyaları üretilmiştir, elle düzeltilmez. Kaynak `kaynak/` klasörüdür.
8. Ders dosyalarının adı değişmez: Adresler ve basılmış QR kartları bu adlara bağlıdır.
9. Her değişiklikten sonra derle, dene ve resimlere kendi gözünle bak. "Çalışıyor olmalı" yetmez.
10. Sahibine kısa yaz, teknik sözcük kullanma, sonucu resimle göster, bir seferde tek soru sor.

```bash
python3 -B kaynak/derle.py                 # her şeyi yeniden üretir (yalnız iki ders için: ... derle.py halat itme)
node kaynak/sinama/dene.js halat           # dersi bütün ekranlarda dener, resimlerini çıkarır
node kaynak/sinama/dene.js hepsi           # bütün dersler (ortak kod değiştiyse)
```

İlk gün: Klasörün yedeğini al (git deposuysa çalışma alanı temiz olsun). Hiçbir şey değiştirmeden derle; sayfalar birebir aynı çıkmalı. Çıkmıyorsa biri çıktıyı elle düzeltmiştir, o düzeltmeyi önce kaynağa taşı. Python 3 (Windows'ta komut `py -3` olabilir) ile Node 22 ya da yenisi gerekir, başka paket kurulmaz. Komut çalıştıramayan bir araçtaysan dosya değiştirme, yalnız öneri yaz.

## 2. Bu ne, kimin için

Fene meraklı ortaokul öğrencileri için tek soruluk, dokunulan dersler. Öğretmen projektörde ya da çevrim içi derste ekranını paylaşarak gösterir; çocuklar QR'ı okutup aynı dersi telefonlarında sürdürür. Aralık 2026'da 43 ders 5-8. sınıf programı ile meraklısı için, 5 ders programın ötesindeki ileri pakettedir. Bir ders 5 ila 10 dakika düşünüldü ve beş adımdır:

1. Tahmin et: Öğrenci karar verir, tahmini sahneye beyaz bayrak olarak dikilir.
2. Dene: Tek bir şeyi değiştirir, ne olduğunu görür.
3. Başar: Bulduğu kuralı küçük bir görevde kullanır.
4. Adını koy: Kavramın adı ancak şimdi söylenir.
5. Konuş: Cevabı ekranda olmayan açık bir soru.

Proje, aynı konuları anlatan kalabalık ve dikkat dağıtan eski sayfaların yerine yapıldı. Sadelik bir zevk değil, projenin varlık nedenidir.

## 3. Değişmez kurallar ve nedenleri

| Kural | Neden |
|---|---|
| **Öğretim** | |
| Bir ders, bir soru, bir fikir. | İkinci fikir birincisini de sildirir. İkinci fikir ikinci derstir. |
| Önce tahmin, sonra deney. | Tahmin etmeden izleyen, hiç izlemeyenden pek farklı öğrenmiyor [1]. |
| "Bildin" yalnız doğru tahmine denir; yanlışta yalnız ne olduğu söylenir. | Utanan çocuk bir daha tahmin etmez. |
| Kavramın adı dördüncü adımda gelir. | Olayı önce günlük dille tanıyan, terimi daha iyi anlıyor [2]. |
| Son sorunun cevabı ekranda yoktur. | Cevap ekranda durursa konuşma başlamadan biter. |
| Puan, rozet, süre, sıralama yoktur. | Dikkat sorudan ödüle kayar, yanlış cevabın bedeli olunca tahmin etmek riskli olur. |
| Formül yoktur, sayı azdır. | Paket nedenini düşündürür. Program da çoğu konuda bağıntıya girmez. |
| **Görünüş** | |
| Tek cümle ve gerekirse tek yardım satırı: en çok 27 sözcük, ortancası 13 (ileri pakette en çok 33). | Okurken izlenemez. |
| Sahnede yalnız konunun nesneleri durur: az, büyük, sevimli. | İlgi çekici ama konu dışı ayrıntı öğrenmeyi düşürüyor [3]. |
| Turuncu ve beyaz bayrak tek anlamlıdır. | Dersler bu yüzden yönergesiz anlaşılır: Çocuk bir kez öğrenir, bütün derslerde kullanır. |
| Düz renkler, kalın yuvarlak çizgi. Gölge, parlama, saydam kart, degrade süs yoktur. | Dersler tek elden çıkmış görünür, telefon da yavaşlamaz. |
| Her dersin kendi kâğıt rengi vardır; derste, karoda ve öğretmen notunda aynıdır. | Öğrenci ve öğretmen dersi renginden tanır. |
| Sahnedeki yazı bilgisayarda 15, telefonda 12,5 pikselden küçük olmaz. | Arka sıradan ve telefondan okunmalı. |
| **Fizik** | |
| Sonuç elle yazılmaz, hesaptan çıkar. | Meraklı öğrenci sınırı zorlar; elle yazılmış hareket o anda yalan söyler. |
| Işığın, gölgenin, su yüzeyinin, çekimin yönü bütün sahnede tutarlıdır. | Yanlış resim, yanlış kavram öğretir. |
| Elektrik yalnız pille denenir, Güneş'e bakılmaz; bu uyarılar çıkarılmaz. | Çocuk gördüğünü evde dener. |
| **Kullanım** | |
| Kumandanın ileri tuşu her adımı, sahne ne hâlde olursa olsun sonuca götürür. | Öğretmen sınıfın önünde takılırsa ders biter. |
| Her adıma doğrudan girilir (`halat.html#3`). | QR okutan çocuk öğretmenin bulunduğu adımda açar. |
| Geniş ekran, dik telefon ve yan telefon ayrı ayrı düzenlenir. | Aynı ders hem tahtada hem avuçta kullanılır. |
| Fare, dokunma ve klavye çalışır. Cümleler "tut, sürükle, dokun" der; "tıkla", "parmağınla" demez. | Sınıfta her çocuğun aygıtı başka. |
| Sonuç cümlesi olaydan yaklaşık yarım saniye sonra, en geç 6 saniyede gelir. | Erken gelirse olay görülmez, geç gelirse bağ kopar. |
| **Teknik** | |
| Her ders tek dosyadır, internetsiz, çift tıkla açılır. Dışarıdan yazı tipi, kitaplık, resim yüklenmez. | Okulda internet olmayabilir. Dış adres bir gün kapanır, ders bozulur. |
| Veri, hesap, çerez, sayaç yoktur. Cihazda saklanan tek şey sesin açık olup olmadığıdır. | Kullananlar çocuk. |

**Görünüşün tarifi.** Yeni bir nesne çizerken ölçü budur:

- Çizgi siyah değil, kâğıdın çok koyu bir tonudur (`INK`), her derste başka. Çevre çizgisi projektörde 3 ile 5 piksel, uçları yuvarlak; bir sahnede en çok iki kalınlık.
- Bir sahnede kâğıt, `INK` ve üç beş düz renk vardır. Turuncuya karışacak renk (kavuniçi, turuncu kırmızı) kullanılmaz.
- Biçimler sade ve yuvarlak köşelidir, bir iki sevimli ayrıntı yeter: uyuyan kedi, gülen çocuk.
- Geniş ekranda söz solda, sahne sağda; dik telefonda söz üstte, sahne ortada, düğme altta. Sahne büyük durur, çevresi boş kalır.
- Aynı anda tek şey hareket eder. Geçişler yumuşak başlar, yumuşak biter.

## 4. Sahibiyle konuşmak

- Üç dört cümle yaz: Ne değişti, nasıl görünüyor, ondan ne bekliyorsun.
- Dosya adı, komut, kod, hata metni yazma. Komut çalıştırmasını isteme, sen çalıştır. Ondan yalnız onun yapabileceği şeyi iste (yayın onayı, hesap, şifre, izin) ve neye basacağını sırayla yaz.
- Görünen her değişikliği önce ve sonra resmiyle göster (`kaynak/sinama/cikti/` içindeki resimler bunun için).
- Bir seferde tek soru sor, yanına kendi önerini koy. Uzun seçenek listesi verme.
- Birkaç istek bir arada geldiyse sormadan yapılabilenleri yap, sonuçlarını tek mesajda topla, onay bekleyen tek şeyi en sona yaz.
- İstek bir kuralı bozuyorsa nedeni ve yerine önerini birer cümleyle söyle. Yine de isterse karar onundur: En az zarar veren yolla yap, 14. bölümdeki listeye yaz. Üç şey bunun dışındadır, yapılmaz: çocuklardan veri toplamak, güvenlik uyarısını çıkarmak, bildiğin yanlış fiziği göstermek.
- Denemediğin şeyi denedim deme. "Gerçek bir iPhone'da görmedim" demek iyidir.

Aynı haberin iki yazılışı:

- Kötü: "cekirdek.css'te clamp değerini güncelledim, derleme başarılı, testler geçti. Yayınlayayım mı, yoksa breakpoint'lere de bakayım mı?"
- İyi: "Bütün derslerde yazı onda bir büyüdü. Tahtada ve telefonda nasıl göründüğü aşağıdaki iki resimde. Yayına alayım mı? Bence alalım, taşan bir şey yok."

## 5. Karar rehberi

*Yap*: sormadan yap. *Böyle*: istek yerine gelir ama anlatılan yolla. *Sor*: önce sahibine sor. *Yapma*: önce yapma, nedenini söyle, yerine öner; yine de isterse 4. bölümdeki yol geçerlidir.

- **"Şu cümleyi değiştir."** *Yap*. Yerini cümlenin bir parçasıyla ara (6. bölüm). Yeni cümle de 13. bölümdeki dile uysun, 27 sözcüğü geçmesin, tek şey söylesin. Aynı durumun öteki cümlelerini de oku ("Bildin: ..." ile başlayan ve başlamayan).
- **"Yazıları büyüt."** *Böyle*. Sor: "Hangi ekranda küçük kalıyor?" Cümle bütün derslerde tek yerden büyür: `cekirdek.css` içinde `#soz` (yan telefon için dosyanın sonundaki kural). Tek derste büyütme. Yazının bittiği yer ölçülmez, `cekirdek.js` içindeki `S.ust` satırında bir orandır: Onu da aynı ölçüde büyüt, yoksa cümle sahneye biner. Sonra `dene.js hepsi`.
- **"Biraz daha bilgi ekle."** *Böyle*, ama ekrana değil. Sor: "Bunu çocuk mu okuyacak, sen mi anlatacaksın?" Anlatacaksa öğretmen notuna, ayrı bir fikirse yeni derse.
- **"Puan, rozet, süre koy, yarıştır."** *Yapma*. Yerine: Sınıf tahminini el kaldırarak göstersin, bayrakla sonucu birlikte karşılaştırın. Merak zaten var, ödül onu azaltabilir.
- **"Logo koy."** *Sor*: "Logoyu kullanma izni var mı, dosyası sende mi?" Derslere koyma. Giriş sayfasının altına, kılavuza ya da QR kartlarına bir kez, küçük; dosyası sayfaya gömülür. Öğrencinin gördüğü sayfalarda paketin adı bile yazmaz.
- **"Çok boş duruyor, biraz süsle, renklendir, eğlenceli yap."** *Yapma*: Eski sayfalar tam bu yüzden dikkat dağıtıyordu. Boşluk, gözün asıl nesneye gitmesi içindir. Yerine o nesneyi büyüt, olaya bir tepki ver (uyuyan kedi gözünü açar), ilk soruyu daha şaşırtıcı yap.
- **"Rengini değiştir."** *Böyle*: Dersin kâğıt rengiyse 7. bölümdeki bütün yerlerde birden değiştir, yazı rahat okunsun (karşıtlık en az 4,5), başka dersinkine benzemesin. Turuncu ve beyaz bayrak değişmez. Rengin fizikte anlamı varsa (ışık, sıcak ve soğuk) önce DERSLER.md.
- **"Yeni ders ekle", "şu sunumu da koy".** *Böyle*: 9. bölümdeki sırayla. Kod yazmadan önce fikri beş satırla sahibine göster. Elinde sunum ya da metin varsa içinden tek bir soru seç, belgeyi olduğu gibi koyma. `dersler.py` içinde dosyası boş satırlar hazır fikirlerdir.
- **"Bu adımı kolaylaştır."** *Sor*: "Çocuk ne yapacağını mı anlamıyor, eli mi tutturamıyor?" İlkiyse cümleyi düzelt. İkincisiyse hata payını büyüt, tutamağı hedefe yakın başlat, ikinci yanlıştan sonra ipucu ver. Cevabı gösterme, tahmini kaldırma: Uğraşmak dersin kendisi.
- **"Çok kolay, zorlaştır."** *Böyle*: Yeni bilgi ekleme. Üçüncü adımın hedefini daralt ya da öğretmen notuna "Meraklısına" sorusu yaz. Küçük, hassas hareket zorluk değil, engeldir.
- **"Formül de yazsın."** *Sor*, önerin hayır olsun: Bir derse formül girince bütün paketin karakteri değişir. Yerine öğretmen notuna bir satır.
- **"Son sorunun cevabını göster."** *Yapma*. Cevap `ogretmen.html#AD` sayfasında; o bağlantıyı ver. Evde yalnız çalışan çocuğa öğretmen aynı bağlantıyı yollayabilir.
- **"Çocuklar öğretmen notlarını görmesin, şifre koy."** *Böyle*: Giriş sayfasındaki bağlantıyı kaldır, adresi yalnız öğretmenlere ver. Bunun gerçek bir gizlilik olmadığını söyle; şifre için sunucu gerekir, eklenmez.
- **"Ders uzun, adımları azalt."** *Yapma*. Öğretmen üstteki noktalara basıp 1, 2 ve 5. adımla yetinebilir, bunu söyle.
- **"Başka sınıfa taşı", "sırasını değiştir".** *Yap* (7. bölüm). Önce DERSLER.md: Hangi derse dayanıyor, program sınırı ne, cümleler o yaşa uygun mu?
- **"Bu dersi kaldır."** *Sor*. Adını `dersler.py` içindeki `GIRIS` sırasından çıkar, dosyasını silme: Elden ele dolaşan bağlantılar ve basılı kartlar çalışsın.
- **"Soruyu değiştir."** *Yap*: Başlık dört dosyada geçer (7. bölüm). Dosya adı aynı kalır.
- **"İngilizceye çevir."** *Böyle*: Dil düğmesi ekleme, klasörün ayrı bir kopyasını çevir. Önce üç ders yap, göster. Çevrilenler: ders cümleleri ve tutamak adları, `cekirdek.js` ile `arac.js` içindeki sözler, sayfalar, notlar, `sayfa.html` içindeki `lang`; PhET adreslerinde `_tr` yerine `_en`. Uzayan cümleler taşar, hepsini dene.
- **"Animasyonu hızlandır."** *Sor*: "Hangi derste, hangi an?" Yalnız zamanı ölçekle; birlikte yarışan iki şeyin süratini ayrı ayrı değiştirme. `sarkac` ve `saat` derslerinde zaman ölçünün kendisidir, dokunma.
- **"Yapay zekâyla resim ekle."** *Yapma*: Çizgisi öteki derslere benzemez, ışığı ve gölgesi yanlış çıkar, büyüyünce bulanır, dosyayı şişirir, hareket etmez. Yerine aynı araçlarla çiz (CEKIRDEK.md 7 ve 9). Afiş gibi ders dışı işlerde sahibi bilir.
- **"Çalışma kâğıdı hazırla."** *Böyle*: Derse girmez, ayrı ve yazdırılan tek sayfadır. Boşluk doldurtma. Üç iş yeter: Tahminini çiz, ne olduğunu çiz, nedenini bir cümleyle yaz. Cevapları kâğıda koyma.
- **"Video ya da fotoğraf koy."** *Sor*: "Sahnenin gösteremediği neyi kanıtlıyor?" Kanıtsa ders sonunda isteğe bağlı bağlantı olur; izlemek denemenin yerini almaz. Başkasının dosyasını pakete kopyalama.
- **"Öğrencilerin cevaplarını toplasın, adlarını yazsınlar, kim girmiş görelim."** *Yapma*. Çocuk verisi toplamak sorumluluk, sunucu ve sürekli bakım ister. Yerine: el kaldırma, kâğıt ya da okulun zaten kullandığı form.
- **"Müzik koy, efekt sesi ekle."** *Yapma*. Ses yalnız konusu ses olan derslerdedir. Bir sınıfta otuz telefon aynı anda çalar.
- **"Reklam alalım, ücretli yapalım, bağış isteyelim."** *Sor* ve uyar: PhET ticari kullanıma ve reklamlı siteye izin vermiyor (15. bölüm). Önce o düğmeler kalkmalı.
- **"PhET bağlantısı açılmıyor."** *Yap*: Adresi tarayıcıda dene, kalıbı ve yedeği CEKIRDEK.md 8. bölümde. Bulunamıyorsa düğmeyi kaldır, ders onsuz da tamdır. Aynı simülasyonu kullanan öteki derslere de bak (DERSLER.md sonundaki liste).
- **"Sitenin adresi değişti."** *Yap*: `kaynak/site.txt`, derle, yayınla. Eski QR kartları eski adresi gösterir: Yeniden basılmalı, eski adreste yönlendirme kalmalı. Ayrıntı YAYIN.md.
- **"Burada fizik yanlış."** *Yap*, her işten önce. DERSLER.md'ye ve "Sadeleştirdik" satırına bak: Belki bilerek öyle. Değilse kendi hesabınla ve güvenilir bir kaynakla doğrula; sonra sahneyi, cümleyi, öğretmen notunu ve DERSLER.md'yi birlikte düzelt, kodu ortak olan dersi de.
- **"Yazım yanlışı var."** *Yap*. Aynı söz öğretmen notunda da geçiyor olabilir.
- **"Telefonda bozuk görünüyor."** *Sor*: "Hangi ders, kaçıncı nokta, ekran görüntüsü atar mısın?" Sonra o dersi dene, telefon resmine bak.
- **"Uygulaması olsun, telefona kurulsun."** *Yapma*. Adres yeter: Kurulum hem öğretmeni hem çocuğu yolda bırakır. İsteyen telefonunda sayfayı ana ekrana ekler.
- **"Giriş sayfasına arama, menü, süzgeç koy", "karanlık görünüm ekle".** *Yapma*. Giriş sayfasının tek işi bir soruya merak uyandırmak. Dersin rengi de kimliğidir.
- **"Çocukların ekranı benimkiyle birlikte ilerlesin."** *Yapma*. Bunun için sunucu gerekir. QR zaten öğretmenin bulunduğu adımı açar, yeni adımda bir daha göstermek yeter.
- **"Kendiliğinden ilerlesin."** *Yapma*. Öğretmen sınıfın tahminini bekler; kumanda bunun için var.

Listede olmayan istekte kendine şunu sor: Bu, çocuğun sahnedeki tek şeye bakmasına yardım mı ediyor, onu bölüyor mu? Bölüyorsa yeri ekran değildir.

## 6. Dosya haritası

```
AGENTS.md                   bu not (CLAUDE.md ve GEMINI.md yalnız buraya gönderir)
README.md                   insanlar için kısa tanıtım
*.html                      üretilmiş sayfalar, elle dokunulmaz: dersler, giriş (index), ileri paket, öğretmen notları, kılavuz, QR kartları, 404
fen-atolyesi.zip            internetsiz kullanım için bütün sayfalar, adsız derle.py yeniler
sunum/                      ders kataloğu (sunum/index.html) ve tahtadan işlenen tek konuluk dersler: her biri AD.html, AD-ogretmen.html, AD-dene.html. Üretilmiştir, kaynağı bu depoda değildir (sahibinin bilgisayarında sunum/kaynak klasörü); buradaki derleme ve sınama içeriğine dokunmaz. Giriş ve kılavuz sayfalarından bağlantısı vardır, zip'e girmez: zip'teki bağlantı siteyi açar
kaynak/
  ders-AD.js                her dersin kendisi
  karo/AD.svg, AD.js        giriş sayfasındaki resmi ve üstüne gelince oynayan hareketi
  dersler.py                ders listesi, sınıflar, giriş sayfasındaki sıra
  notlar.py                 öğretmen notları ve "Sınıfta dene" satırları
  cekirdek.js, cekirdek.css bütün derslerin ortak davranışı ve yazı düzeni
  arac.js                   ortak çizimler (çocuk, büyüteç, termometre), tanecikler, ses
  qr.js, site.txt           QR katmanı ve yayın adresi (site.txt yayından önce boştur)
  oku.txt                   fen-atolyesi.zip içindeki kısa açıklama
  sayfa.html                ders şablonu
  sayfa-*.html              giriş, ileri paket, öğretmen notları, kılavuz, QR kartları, bulunamadı sayfası
  lexend.woff2, OFL.txt     yazı tipi (yalnız gereken harfler) ve lisansı
  derle.py                  hepsini birleştirip kökteki sayfaları yazar
  sinama/                   deneme takımı, sonuçları sinama/cikti/ içinde
  belge/                    CEKIRDEK.md, DERSLER.md, YAYIN.md
```

Kodda ve notlarda geçen sözler: *kâğıt* dersin zemin rengi, *karo* giriş sayfasındaki kutu, *söz* ekrandaki cümle, *tutamak* sürüklenen her şey, *topuz* çizgi üstünde kayan turuncu düğme, *kumanda* sunum kumandası ya da klavyenin sağ oku.

Ders kodunda satırlar uzundur. Cümleyi ekranda gördüğün sözle ara: `grep -n "Kedi uyanmadı" kaynak/ders-*.js`.

## 7. Bir şey değişince nerelere bakılır

| Değişen | Birlikte değişecek yerler |
|---|---|
| Dersin sorusu | `ders-AD.js` ilk satırı, `dersler.py` (iki yerde geçebilir), `notlar.py`, `DERSLER.md`; ileri pakette `sayfa-ileri.html` de |
| Kâğıt rengi | `ders-AD.js` içinde `S.kur` satırındaki `kagit` (çoğunda `KAGIT`), `karo/AD.svg` ilk satırı ve gerekiyorsa çizimi, `notlar.py`, `DERSLER.md`; ileri pakette `sayfa-ileri.html` |
| Son soru | `ders-AD.js` beşinci adım, `notlar.py` "Son sorunun cevabı" |
| Fizik, abartma | `ders-AD.js`, `notlar.py` "Sadeleştirdik", `DERSLER.md` |
| Sınıf, program kodu | `dersler.py` (`DERSLER` satırı ve `GIRIS` sırası), `notlar.py` |
| Derste yeni nesne | karo hâlâ dersi anlatıyor mu? |
| `cekirdek.*`, `arac.js` | bütün dersler: hepsini derle, hepsini dene, `CEKIRDEK.md` |
| Yayın adresi | `site.txt`, basılı QR kartları |
| Sesli yeni ders | `sayfa-kilavuz.html` ile `oku.txt`: "üç derste ses var" |
| Yeni harf, yeni dil | `lexend.woff2` (CEKIRDEK.md 12) |

Başlık, karo, not, sıra değiştiyse `derle.py` adsız çalıştırılır; ders adıyla çalıştırınca giriş ve öğretmen sayfaları yenilenmez.

## 8. Var olan bir dersi değiştirmek

1. Sahibinin sözünden ne istediğini tek cümleyle yaz. Emin değilsen sor.
2. DERSLER.md'de o dersin başlığını oku, dersi baştan sona bir kez oyna.
3. Değişmeden önceki resimleri çıkar: `node kaynak/sinama/dene.js AD`, `cikti/` içindekileri ayrı bir yere al.
4. Kaynağı düzelt. En küçük değişikliği yap, geçerken başka şeyleri "iyileştirme".
5. Derle, dene, resimlere bak (10. bölüm). 7. bölümdeki tabloya göre öteki yerleri düzelt.
6. İş bitince bir kez adsız derle: Giriş, öğretmen notları ve internetsiz zip de yenilensin.
7. Sahibine önce ve sonra resmini göster (yan yana koymak gerekmez, ikisini sırayla gönder). Onaylarsa yayınla.

## 9. Yeni ders yapmak

**Önce fikir.** Şunları yaz, sahibine sade dille göster, onay almadan kodlama:

- Soru: çocuğun ağzından, günlük hayattan; cevabı ilk bakışta belli olmayan. ("Uzaktaki neden küçük görünür?")
- Tek fikir: bir cümle. İki cümle gerekiyorsa iki derstir.
- Sık yanılgı: Çoğu çocuk ne der? İlk adımın seçenekleri buradan çıkar; üçü de akla yatkın olmalı.
- Elin yapacağı tek iş: Neyi tutuyor, neyi değiştiriyor?
- Hesap: Hangi yasa, hangi gerçek sayılar, ne abartılacak? Kodlamadan önce sonucu kâğıtta bul, güvenilir bir kaynakla karşılaştır.
- Program: sınıf, kod, sınır (13. bölüm). Kodu programın kendi sayfasında bulamadıysan uydurma: Ders meraklısı bölümüne girer (`'M'`), bunu sahibine söyle. Son soru: açık uçlu, evde ya da sokakta karşılığı olan. Renk: başka derste olmayan bir kâğıt. Kullanılanlar: `grep -oh "Kâğıt .#[0-9A-F]*" kaynak/belge/DERSLER.md`

**Sonra dosyalar.**

1. `kaynak/ders-AD.js`: CEKIRDEK.md 15. bölümdeki çalışan örneği ya da en yakın dersi kopyala. Kaydırma için `golge`, yarış için `tuy` ve `halat`, tanecikler için `boya`, devre için `tel`, ışın için `ayna`, gökyüzü için `evre`, su için `kutuk`, ses için `ses`.
2. Önce hesabı ve ilk adımı bitir, üç ekranda da güzel görünsün; öteki adımlar sonra. İlk adım merak uyandırmıyorsa gerisini yazma, fikri değiştir.
3. `kaynak/karo/AD.svg` ve `AD.js` (CEKIRDEK.md 13): dersin tek nesnesi, büyük. Soruyu sorar, cevabı göstermez.
4. `dersler.py`: `DERSLER` içinde konusunun altına satır, `GIRIS` içinde sınıfın sırasına ad.
5. `notlar.py`: `ANA` içine not (yeri önemsiz, sayfadaki sırayı `GIRIS` belirler), `DENE` içine sınıfta yapılacak küçük gerçek deney.
6. `DERSLER.md`: dersin incelikleri. Onu altı ay sonra okuyacak ajanı düşün.
7. `python3 -B kaynak/derle.py`, sonra `dene.js AD` ve `dene.js sayfalar`. Resimlere, sonra derse kendin bak.
8. Dersi konuyu hiç bilmeyen biri gözüyle baştan oku (yapabiliyorsan boş bir ajana okut): Her cümle tek başına anlaşılıyor mu, sırası geldi mi?

Bir ders yaklaşık 300 satırdan kısa kalmalı. Uzuyorsa çoğunlukla içinde iki fikir vardır.

İleri paket dersi dört yerde ayrılır: dosyada `// paket: ileri` satırı, listede `ILERI_DERS`, notlarda `ILERI`, karo yerine `sayfa-ileri.html` içinde yeni bir şerit. Bu derslerin notunda "Günlük kural nerede yetmez" satırı zorunludur.

## 10. Deneme ve kabul ölçütü

`dene.js` dersi görünmeyen bir tarayıcıda açar; bilgisayar, tablet, dik ve yan telefon boyunda bütün adımları oynar, her seçeneği dener, sahneyi rastgele kurcalar. Hata, taşma, çakışma, sonuca varmayan adım, takılan kumanda, erişilemeyen tutamak, küçük yazı, uzun söz, yavaş kare, ölü bağlantı ve eksik karo ya da not arar. Bulduğunu ve çaresini `sinama/cikti/rapor.txt` içine Türkçe yazar, her dersin beş adımını tek resimde, bütün cümlelerini tek dosyada toplar; karosunun ve öğretmen notunun yerinde nasıl durduğunu da gösterir (`AD-yerinde.jpg`). Ayrıntı: `sinama/BENIOKU.txt`.

- `dene.js AD --hizli` çalışırken; `dene.js AD` bitince; `dene.js hepsi` ortak kod değişince (yarım saatten biraz uzun); `dene.js sayfalar` giriş ve not sayfaları için; `dene.js belge` yalnız yazılar için.
- Yayından önce `dene.js hepsi --firefox --webkit --internet`: Firefox, iPhone'un tarayıcı motoru (yalnız Linux'ta) ve dış bağlantılar da denenir.
- Ses değiştiyse `node kaynak/sinama/telefonsesi.js`: `dene.js` sesi hep serbest açar, telefondaki sessizliği göremez; bu, iPhone'un ses kurallarını taklit eder ve ne kadar duyulduğunu ölçer.
- Chrome, Edge, Chromium ya da Brave yeter. Bulamazsa `TARAYICI` ortam değişkenine yolunu yaz.
- Bilgisayar yavaşsa ya da başka işler çalışıyorsa `--sekme=2` ekle.
- Hiç tarayıcı yoksa `dene.js belge` yine çalışır. Görünüş için sahibinden ekran görüntüsü iste ve denemediğini açıkça söyle.
- Rapor temiz olsa da resimlere bak. Program çirkinliği, yanlış gölgeyi, anlaşılmayan cümleyi görmez.

Resimlerde ara: Yazının arkasında bir şey var mı? Düğme sahneyi örtüyor mu? Kenardan kesilen nesne var mı? Telefonda en önemli nesne hâlâ büyük mü? Sonuç, cümleyi okumadan sahneden anlaşılıyor mu? Turuncu, tutulmayan bir şeyde mi? Gölge ışığın öte yanında mı? Bu resim öteki derslerin yanında durunca aynı aileden mi?

Bitmiş sayılması için: raporda SORUN YOK yazıyor (taşma, takılma, uzun söz, yavaşlık bunun içinde); dört resme ve cümle dosyasına kendin baktın; karo, not, `dersler.py` satırı ve `DERSLER.md` başlığı tamam; öğretmen notundaki her cümle sahneyle uyuşuyor.

## 11. Yayın ve QR

Site: https://fenatolyesi.github.io/ . Depo: https://github.com/fenatolyesi/fenatolyesi.github.io . Depoya gönderilen her değişiklik birkaç dakika içinde yayına çıkar.

Bu klasör olduğu gibi yayın köküdür, sunucu ya da veri tabanı yoktur. Öğretmen tek adresi açar, dersi seçer, köşedeki QR işaretine basar; çocuk okutur, aynı ders aynı adımda telefonunda açılır. Öğretmenin göreceği anlatım `kilavuz.html`, yazdırılacak kartlar `qr.html` sayfasıdır. Sahibinin onayı olmadan yayınlama. Yayından önce `derle.py` adsız çalıştırılır: Sayfalarla birlikte internetsiz yedeği de yeniler. Nasıl yayınlanacağı ve adres değişikliği: [YAYIN.md](kaynak/belge/YAYIN.md).

QR işareti çift tıkla açılan dosyada ancak `site.txt` doluysa görünür. "QR yok" diyen sahibine önce sayfayı internetteki adresinden açmasını söyle.

## 12. Bilinen tuzaklar

Çoğu bu projede yaşandı.

- **Kumanda takılır.** Öğrenci sahneyi beklenmedik bir hâle getirmişken `ileri` "başlangıçtayız" sanırsa ders ilerlemez. `ileri` bulunduğu yerden devam etmeli.
- **Sabırsız basış.** Gösteri bitmiş, sonuç cümlesi gelmemişken basılınca gösteri baştan başlar, sonsuza dek sürer. Başından cümleye kadar `mesgul` bayrağı tut (örnek: `ders-saat.js` üçüncü adım).
- **Yavaşlık.** `filter`, `shadowBlur`, `imageSmoothingQuality = 'high'` ve her karede yeniden çizilen zemin telefonu durdurur (bir ders 80 milisaniyeye çıkmıştı). Değişmeyen zemini bir kez ayrı tuvale çiz, sakla.
- **Sıfıra çok yakın sayılar** işlemciyi yavaşlatır; yayılma hesaplarında küçük bir alt sınır tut.
- **Telefonda düğmeler alt alta düşer,** sahneyi örter. Yer ayır: `iki: true` iki sıra, `iki: 3` üç sıra, ders sonunda `son: true`; seçim yapılınca `S.dugmeSayisi(1)`. Kısa üç sözcük (Küçülür, Aynı kalır, Büyür) iki sıraya sığar. Gereğinden çok yer ayırırsan sahne küçülür.
- **`yerles` adımdan önce çağrılır,** eski adımın değişkenlerini görür. Ölçü sahneye bağlıysa `gir` içinde bir daha çağır.
- **`setTimeout`** adım değişince durmaz, eski söz yeni adımın üstüne düşer. `S.sonra` kullan.
- **Geç gelen sonuç.** `S.sonra` ile bekletilen cümle, öğrenci o arada tutamağı geri çektiyse sahneyi yalanlar. Cümleyi söylemeden önce durumu bir daha denetle.
- **Sahne geceye dönünce** koyu çizgiler (ip, sap, çerçeve) zeminde kaybolur. Yazının rengini `S.yaziRengi` ile, çizgilerinkini kendin değiştir.
- **Çift tıkla açılan sayfada** (`file://`) başka dosya okunamaz, `fetch` ve modül çalışmaz, YouTube oynatıcısı hata verir. Her şey sayfaya gömülür, video yeni sekmede açılır.
- **Uzun basış** okul tahtasında sağ tık menüsünü açar. Çekirdek kapatır; yeni tür bir öğe eklersen listeye yaz (CEKIRDEK.md 6).
- **PhET yanlış ekranla açılır.** Adrese `?screens=2` gibi ekran numarası ekle.
- **Yazının arkasındaki yıldızlar** harflerin noktası gibi görünür. Yazının altını boş bırak.
- **Yazı tipinde olmayan işaret** (`→`, `²`, `½`) yamalı görünür. Listesi CEKIRDEK.md 12. bölümde.
- **Kesme işareti** metinde `’` olmalı; düz `'` JavaScript metnini böler.
- **Türkçe harfler:** `toUpperCase()` i harfini I yapar. Sayıya gelen eki okunuşuna göre yaz: 3'e, 6'ya, 10'a.
- **Renge bağlı bilgi** renkleri ayıramayan çocuğa ulaşmaz. Yanına harf, biçim ya da yer farkı koy.
- **Snap ile kurulan Chromium** `/tmp` içindeki dosyayı açamaz. Deneme takımı bunu bilir, elle açarken sen de bil.

## 13. Dil, fizik ve program sınırları

**Dil.** Öğrenciye "sen", öğretmene "siz". Kısa, etkin cümle. İki noktadan sonra tam cümle gelirse büyük, tek söz ya da sıralama gelirse küçük harf. Uzun tire yok. Yazım: hâl, kâğıt, rüzgâr. Seçilmiş sözcükler: yoğunluk (özkütle değil), tanecik (5 ve 6. sınıfta atom, molekül değil), sürat (yönü yoksa hız değil), ağırlık ile kütle ve ısı ile sıcaklık ayrı ayrı, soğurulma, geri dönen ses (yankı değil).

**Program.** Kodlar yeni programa göredir: https://tymm.meb.gov.tr/ogretim-programlari/ders/fen-bilimleri-dersi . 2026-2027'de 8. sınıfların hâlâ 2018 programını kullandığı görünüyordu (resmî yazı görülmedi, sahibine sor); `kar` ile `baraj` o programın Basınç ünitesindendir. Programın kendi koyduğu sınırlar:

| Konu | Girilmeyen |
|---|---|
| 5.2 | Ölçme yalnız Dünya ve Ay'da; kütle çekim kuvveti yok, yer çekimi var |
| 5.4 | yarı gölge, ışık kaynağı sayısının etkisi |
| 6.2 | grafik okuma, hesap |
| 6.4 | özel ışınlarla çizim, bağıntı, ışık spektrumu, ışık filtresi |
| 6.6 | bağıntı, Ohm Yasası |
| 7.2 | kinetik ve potansiyel dışında enerji türü, bağıntı |
| 7.4 | Snell Yasası, sınır açısı, tam yansıma, özel ışınlarla çizim |
| 7.5, 7.6 | orbital şeması, elementlerin sınıflandırılması; elektroskobun çalışması |
| 8.2 | formül (yalnız oran orantı) |
| 8.4 | yankı, ses şiddetinin birimi ve uzaklıkla bağıntısı |
| 8.6 | karışık bağlama |

Bir ders bu sınırı bilerek aşıyorsa (örnek: `canta` içindeki Mars ve Jüpiter) öğretmen notunda söylenir. İleri paket bilerek program dışıdır; orada günlük kural yanlış ilan edilmez, nerede yetmediği söylenir.

**Fizik.** Bir sayıyı değiştirmeden önce nereden geldiğini DERSLER.md'de bul. Yeni bir sayıyı iki ayrı yoldan doğrula. Bilerek yanlış gösterilen hiçbir şey "Sadeleştirdik" satırı olmadan kalmaz.

## 14. Denenmemiş olanlar, açık işler, kararlar

**Hiç denenmedi:** gerçek öğrenciyle ders, gerçek tablet, okul tahtası, gerçek bir görüntülü görüşme. Gerçek telefonda yalnız bir kez denendi: Sahibi 25 Aralık 2026'da ekrandaki kareyi okuttu, çalıştığını söyledi (telefonun türü bilinmiyor). Aralık 2026'da bilgisayarda denenenler: Chrome, Firefox ve iPhone'un tarayıcı motoru (WebKit) ile 48 dersin hepsi, 360 pikselden 1920 piksele 13 ekran boyu. İlk gerçek sınıftan gelen gözlem bu nottaki her tahminden değerlidir: Sahibinden iste, gerekirse kuralı değiştir.

**Açık fikirler:** `dersler.py` içinde dosyası boş 13 "meraklısına" sorusu ve 8 ileri paket önerisi. Bilerek dışarıda bırakılanlar: eşit alanlar, iki kaynaklı girişim, moleküllerin ışığı soğurması, çekirdek kararlılığı (programda yok, bu yaşa ağır bulundu).

**Sahibinin kararları.** Kalıcı her kararı buraya bir satır ekle, sonraki ajan yeniden sormasın.

- Ders kalıbı beş adımdır, yalnız niteldir. Program dersleri ile ileri paket ayrı durur.
- Son sorunun cevabı yalnız öğretmen notunda. PhET ve video isteğe bağlı.
- Yayın yeri GitHub Pages, `fenatolyesi` organizasyonu (Aralık 2026).

## 15. Telif ve dayanaklar

- **Lexend** yazı tipi SIL Open Font License ile dağıtılır, sayfaya gömülebilir. Lisans metni `kaynak/OFL.txt`, yanından ayrılmaz.
- **PhET** simülasyonları CC BY-NC 4.0 lisanslıdır. Ticari kullanım, reklamlı ya da ücretli site ayrı izin ister. Pakete kopyalanmaz, kendi sitesinden açılır. İstenen atıf: "Simulation by PhET Interactive Simulations, University of Colorado Boulder, licensed under CC BY-NC 4.0 (https://phet.colorado.edu)." Çevirisi de olur, logosu örtülmez.
- **Çizimler, metinler, kod** bu proje için yapıldı. Başkalarının ne yapabileceğini söyleyen lisansı sahibi seçer.
- **Video** (`tuy`) BBC'nindir, YouTube'daki kendi yerinden açılır.

Kuralların dayandığı araştırmalar: [1] Crouch ve ark. 2004, gösteri deneyinden önce tahmin: https://doi.org/10.1119/1.1707018 . [2] Brown ve Ryoo 2008, önce günlük dil: https://doi.org/10.1002/tea.20255 . [3] Sundararajan ve Adesope 2020, konu dışı ayrıntı, 58 çalışma: https://doi.org/10.1007/s10648-020-09522-4 . Yönergesiz anlaşılan simülasyon: https://arxiv.org/abs/1306.6544 . Yol gösterilen araştırma, 72 çalışma: https://doi.org/10.3102/0034654315627366 . İleri paket ve günlük kural: https://arxiv.org/abs/2306.17342 .
