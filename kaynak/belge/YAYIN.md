# Yayınlama ve güncelleme

Bu klasör olduğu gibi yayın köküdür. Sunucu, veri tabanı, derleme servisi yoktur: Kökteki ve `sunum/` içindeki `*.html` dosyaları hangi adrese konursa orada çalışır. Kısa sorular kökte, konu dersleri `sunum/` altındadır. Öğretmen adresi açar, çocuk QR okutur; ikisinin de hesap açması gerekmez.

## 1. Nerede duruyor, neden orada

Ana yol **GitHub Pages**, bir GitHub organizasyonunun altında. Seçerken bakılanlar (Aralık 2026):

- Süresiz ücretsiz, kart istemez. Sınırları (site 1 GB, ayda yaklaşık 100 GB) bizden çok uzak: Bütün klasör yaklaşık 35 MB, bir ders açılışı 0,1 ile 0,2 MB (katalog 0,7 MB). https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- `github.io` Türkiye'de açılıyor: OONI ölçümlerinde (Ekim-Aralık 2026) 1963 denemenin 1951'i başarılı. `pages.dev` (Cloudflare) ve `netlify.app` engelli, `vercel.app` geçmişte engellendi. Siteyi bunlara taşıma: Çocuğun telefonunda açılmaz. https://ifade.org.tr/engelliweb/cloudflare-pages-erisime-engellendi-2/ , https://ifade.org.tr/engelliweb/netlify-erisime-engellendi/
- Organizasyonun birden çok sahibi olabilir. Biri ayrılınca site ve adres sahipsiz kalmaz.
- Her değişikliğin geçmişi durur, geri alınır. Ajan da, elle dosya sürükleyen biri de aynı yeri kullanır.
- "Drive'a koysak, WhatsApp'tan yollasak?" Olmaz: Google Drive HTML sayfasını ders olarak açmaz, telefona gelen HTML dosyası da her telefonda çalışmaz. Çocuğa dosya değil, adres gider.

Bilinen tek zayıflık: `github.io` ortak bir addır, bir gün engellenebilir. Çaresi kendi alan adıdır (4. bölüm).

## 2. Bir kez yapılan kurulum

**Kuruldu (25 Aralık 2026).** Site https://fenatolyesi.github.io/ , depo https://github.com/fenatolyesi/fenatolyesi.github.io . Bu bölüm, başka bir yerde yeniden kurmak gerekirse diye duruyor. Günlük iş 3. bölümdedir.

Sahibinin yapacağı (hesap ve şifre onundur, ajan açmaz):

1. İki kişi https://github.com adresinde birer hesap açar, iki adımlı doğrulamayı telefonundaki doğrulayıcı uygulamayla kurar. Kurtarma kodları kurumda saklanır.
2. Biri sağ üstteki + menüsünden "New organization", "Free" seçer. Ad kısa ve küçük harfli olsun: Adres bundan doğar. Örnek: `fenatolyesi` adı, `https://fenatolyesi.github.io/` adresini verir.
3. "People" sayfasından ikinci kişiyi davet eder, rolünü "Owner" yapar.

Ajanın yapacağı (sahibi onayladıktan sonra, `gh` girişi sahibince yapılmışken):

Önce `kaynak/site.txt` dosyasına düzenleyicinle tek satır yaz (UTF-8): `https://ORG.github.io/`. ORG yerine organizasyonun adı gelir. İki paket de adresi buradan okur. Sonra tek tek:

```bash
python3 -B kaynak/derle.py
python3 -B sunum/kaynak/derle.py
node kaynak/sinama/dene.js sayfalar
git init -b main
git add -A
git commit -m "Fen Atölyesi"
gh repo create ORG/ORG.github.io --public --source=. --push
gh api -X POST repos/ORG/ORG.github.io/pages -f "source[branch]=main" -f "source[path]=/"
```

Son komut "already exists" derse sorun değil, sayfa zaten açıktır. İlk yayın birkaç dakika sürer.

Bu komutlardan önce iki şeye bak:

- Klasör Dropbox, Google Drive, OneDrive gibi eşitlenen bir yerdeyse git'in kendi dosyalarını dışarıda tut, yoksa eşitleme onları bozabilir: `git init` yerine `git init -b main --separate-git-dir="$HOME/fen-atolyesi.git"`. Klasör yerinde kalır, iki ayrı kopya oluşmaz.
- Git, kaydı yapanın adını ve e-postasını herkese açık yazar. `git init` sonrasında, ilk kayıttan önce: `git config user.name "Fen Atölyesi"` ve `git config user.email "KULLANICI@users.noreply.github.com"` (KULLANICI: GitHub'daki kullanıcı adı).

`gh` yoksa aynı iş tarayıcıdan: "New repository", ad `ORG.github.io`, "Public"; "uploading an existing file" ile klasördeki her şeyi sürükle; "Settings", "Pages", "Deploy from a branch", `main`, `/ (root)`, "Save".

Depo herkese açıktır. İçine ad, e-posta, öğrenci bilgisi, şifre konmaz.

## 3. Güncelleme

**Klasörü depoya bağlamak.** `git status` çalışıyorsa bağlıdır, geç. Teslim paketinden gelen `proje` klasöründe git geçmişi yoktur; bir kez şunu yap (klasörün içinde, sahibi onayladıktan sonra; hiçbir dosyayı değiştirmez, siteye bir şey göndermez):

```bash
git init -b main
git remote add origin https://github.com/fenatolyesi/fenatolyesi.github.io.git
git fetch origin
git reset origin/main                  # geçmişi alır, klasördeki dosyalara dokunmaz
git branch --set-upstream-to=origin/main main   # bir kez; yoksa git push "no upstream branch" deyip durur
git status --short                     # paket ile site arasındaki fark
```

Son komut boşsa ikisi aynıdır. Fark varsa hangisi yeni, önce onu bul: `SURUM.txt` içindeki "Site kaydı" ile `git rev-parse --short=10 origin/main` çıktısını karşılaştır.

- **Aynıysa** paket ileridedir: Fark, siteye henüz gitmemiş işlerdir. `git checkout` ile geri alma. `??` ile görünenler depoda henüz olmayan kaynak ya da belgelerdir. Göndermeden önce sahibine sor.
- **Ayrıysa** siteye paketten sonra bir şey gönderilmiştir. `git log KAYIT..origin/main --stat` ile yalnız o dosyalara bak, onları `git checkout origin/main -- DOSYA` ile al; eskisini üstüne gönderme.

Klasör Dropbox, OneDrive gibi bir yerdeyse 2. bölümdeki uyarıya bak.

Göndermek için organizasyonda yazma izni olan bir hesapla `gh auth login` gerekir; girişi hesabın sahibi yapar. İlk kayıttan önce 2. bölümdeki `git config user.name` ve `user.email` satırlarını çalıştır.

**Her güncellemede:**

```bash
python3 -B kaynak/derle.py                    # kısa soru değiştiyse
node kaynak/sinama/dene.js AD                 # ortak kod değiştiyse: hepsi
python3 -B sunum/kaynak/derle.py              # konu dersi değiştiyse (adsız: katalog da yenilenir)
node sunum/kaynak/sinama/hepsi.js AD          # ortak parça değiştiyse: hepsi
node kaynak/sinama/dene.js belge              # kökteki sayfalarda ölü bağlantı kalmasın
git status --short                            # yalnız beklediğin dosyalar mı?
git add -A
git commit -m "AD: ne değişti"
git push
node sunum/kaynak/sinama/canli.js AD          # birkaç dakika sonra: yayındaki dosya aynı mı, karekod doğru mu
```

Adsız çalışan `derle.py`, internetsiz kullanım için `fen-atolyesi.zip` dosyasını da yeniler. İçerik değişmediyse zip birebir aynı çıkar, depo boşuna büyümez.

Ajansız, elle: Depo sayfasında "Add file", "Upload files", yeni dosyayı sürükle, "Commit changes". Aynı adlı dosya eskisinin yerine geçer. Bu yolla yalnız üretilmiş sayfa değişirse kaynak geride kalır; sonradan gelen ajan bunu `python3 -B kaynak/paketle.py --denetle` ile görür (AGENTS.md 1. bölüm, "İlk gün").

Yayınlandı mı? Adresi gizli pencerede aç. Eski hâli görünüyorsa on dakika bekle, tarayıcı sayfayı saklıyor olabilir.

## 4. Adres değişmesin

Basılmış QR kartları, öğretmenin yer imi, velilere giden mesaj hep bu adrese bağlıdır.

- Ders dosyasının adını değiştirme, silme. Dersi listeden kaldırsan da dosyası kalsın.
- Organizasyonun ve deponun adını değiştirme.
- Kurumun zaten bir alan adı varsa altına bir ad aç (örnek: `fen.kurum.org.tr`) ve **kart bastırmadan önce** bağla: Alan adını yönetenden `CNAME` kaydı iste (`fen` için `ORG.github.io`), sonra "Settings", "Pages", "Custom domain". Adres artık sizindir, siteyi başka yere taşısanız da kartlar çalışır. Eski `github.io` adresi yenisine kendiliğinden yönlenir.
- Yalnız bu iş için yeni alan adı satın alma: Ücreti unutulursa adres başkasına geçer, kartlar da onunla gider.
- Adres değiştiyse: `kaynak/site.txt` (iki paket de bunu okur), adsız iki `derle.py`, yayınla, kartları yeniden bastır. README.md, AGENTS.md, bu belge ve `kaynak/nasil/` içindeki belgelerde elle yazılmış adresleri de düzelt.

## 5. QR nasıl çalışıyor

- Kareyi `kaynak/qr.js` tarayıcıda, sayfanın kendi adresinden üretir. Bir servise bağlı değildir, süresi dolmaz. `site.txt` yalnız dosya çift tıkla açılınca ve bulunamadı sayfasında kullanılır.
- Kare dersin bulunduğu adımı da taşır (`makara.html#3`). Giriş sayfasındaki "Telefonda aç" o sırada görünen sınıfı açar.
- Elle yazılan kısa adres (`ORG.github.io/makara`) GitHub Pages'in `.html` ekini kendi tamamlamasına dayanır. Büyük harf, Türkçe harf ya da küçük yazım yanlışı olursa `404.html` doğrusuna götürür ya da önerir.
- İnternetteki ücretsiz QR sitelerini kullanma: Çoğu kareyi kendi sunucusundan geçirir, deneme süresi bitince kare ölür. Bağlantı kısaltıcı da kullanma: Bitly gibi servisler Türkiye'de engelleniyor.
- Karenin kenarındaki beyaz payı daraltma, rengini açma, ortasına logo koyma: Uzaktan ve görüntülü görüşmede okunmaz olur.

## 6. İnternetsiz yedek

`fen-atolyesi.zip` bütün kısa soruları, notları ve kısa bir okuma dosyasını içerir; siteden de iner. Konu dersleriyle birlikte tam kopya teslim paketindeki `dersler/` klasörüdür (`python3 -B kaynak/paketle.py`). İkisi de bir klasöre çıkarılır, `index.html` çift tıkla açılır. USB ile taşınır. PhET ve video dışında her şey çalışır.

## 7. Bir şey ters giderse

- **Yayın bozuldu:** `git revert HEAD` ve `git push`, bir önceki hâle döner. Önce geri al, sonra nedenini ara; o sırada bir ders sürüyor olabilir.
- **Adres hiç açılmıyor:** https://www.githubstatus.com adresine bak. Tek bir kişide açılmıyorsa başka bir internetle denesin.
- **`github.io` engellendi:** Kendi alan adı bağlıysa siteyi başka bir yere kopyala, `CNAME` kaydını oraya çevir. Bağlı değilse zip'i dağıt, sonra yeni adresle kartları yenile. Yeni yeri Türkiye'den, mobil internetle dene.
- **"Site 100 GB sınırını aştı" e-postası:** Bu ölçekte beklenmez. Büyük bir dosya eklenmiş mi, bak.

## 8. Yayından önce bakılacaklar

- [ ] `dene.js` temiz, resimlere bakıldı.
- [ ] `kaynak/site.txt` doğru, sonunda `/` var.
- [ ] Gizli pencerede giriş sayfası, bir ders, `kilavuz.html`, `qr.html` açılıyor.
- [ ] Ekrandaki bir kare gerçek bir telefonla okutuldu, ders aynı adımdan açıldı. Hem Android hem iPhone, birinde mobil internet.
- [ ] Bağlantı bir toplantının sohbetine yapıştırıldı, telefonda dokununca açıldı.
- [ ] Sahibi gördü ve onayladı.
