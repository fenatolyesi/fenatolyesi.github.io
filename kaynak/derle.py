#!/usr/bin/env python3
"""Her dersi tek başına açılan bir HTML dosyasına çevirir.  Kullanım: python3 derle.py   ya da yalnız birkaç ders için: python3 derle.py itme halat

Adsız çalışınca bütün sayfaları ve internetsiz yerler için ../fen-atolyesi.zip dosyasını yeniler.

ders-<ad>.js     -> ../<ad>.html   (ilk satırı "// başlık: ..." olmalı; "// paket: ileri" yazanlar ileri.html sayfasına döner, "// araç" yazanlara arac.js de eklenir)
sayfa-<ad>.html  -> ../<ad>.html   (__FONT__ ve __IMG_<ad>__ yerlerine dosyanın kendisi gömülür)
Giriş sayfası ve sayılar dersler.py dosyasından, öğretmen notları notlar.py dosyasından üretilir."""
import base64, html as H, json, pathlib, re, sys, zipfile
from dersler import DERSLER, ESKI, GIRIS, ILERI_DERS
from notlar import ANA, DENE, ILERI
sys.stdout.reconfigure(encoding='utf-8')
K = pathlib.Path(__file__).resolve().parent
HEDEF = K.parent
oku = lambda ad: (K / ad).read_text(encoding='utf-8')
b64 = lambda yol: base64.b64encode(yol.read_bytes()).decode()
font = b64(K / 'lexend.woff2')
css = oku('cekirdek.css').replace('__FONT__', font)
cekirdek, arac, sayfa = oku('cekirdek.js'), oku('arac.js'), oku('sayfa.html')
SEC = set(sys.argv[1:]) - {'paket'}                                         # 'paket' eski kullanımdan kaldı, adsız çalıştırmakla aynı
SITE = oku('site.txt').strip() if (K / 'site.txt').exists() else ''          # yayın adresi, boşsa henüz yayında değil
qrjs = oku('qr.js').replace('__SITE__', SITE)
IKON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23101A38'/%3E%3Cpath d='M11 12a5 5 0 1 1 7 4.600c-1.400.7-2 1.500-2 3.400' fill='none' stroke='%23fff' stroke-width='3.400' stroke-linecap='round'/%3E%3Ccircle cx='16' cy='25' r='2.200' fill='%23FF7033'/%3E%3C/svg%3E"

def bas(baslik):                                                 # sekme simgesi ve bağlantı sohbete yapıştırılınca görünen başlık
    return f'<link rel="icon" href="{IKON}">\n<meta name="description" content="Tahmin et, dene, konuş. Telefonda da açılan kısa bir fen dersi.">\n<meta property="og:site_name" content="Fen Atölyesi"><meta property="og:title" content="{H.escape(baslik)}"><meta property="og:description" content="Tahmin et, dene, konuş.">'

def yaz(ad, metin):
    (HEDEF / ad).write_bytes(metin.encode('utf-8'))          # write_text Windows'ta satır sonlarını değiştirir, sayfa her bilgisayarda aynı çıkmalı
    print(ad, round(len(metin.encode()) / 1024), 'KB')

for yol in sorted(K.glob('ders-*.js')):
    if SEC and yol.stem.replace('ders-', '') not in SEC: continue
    ders = yol.read_text(encoding='utf-8')
    baslik = re.search(r'^// *başlık: *(.+)$', ders, re.M).group(1).strip()
    ana = 'ileri.html' if re.search(r'^// *paket: *ileri', ders, re.M) else 'index.html#' + yol.stem.replace('ders-', '')      # geri dönünce aynı karoya gelinsin
    html = sayfa.replace('__ANA__', ana)
    for a, b in (('__BAS__', bas(baslik)), ('__BASLIK__', baslik), ('__CSS__', css), ('__QR__', qrjs), ('__CEKIRDEK__', cekirdek + ('\n' + arac if re.search(r'^// *araç', ders, re.M) else '')), ('__DERS__', ders)):
        html = html.replace(a, b)
    yaz(yol.stem.replace('ders-', '') + '.html', html)

if SEC: sys.exit()

# ---- plan sayfasının verileri
SINIF = {'5': '5. sınıf', '6': '6. sınıf', '7': '7. sınıf', '8': '8. sınıf', '8e': '8. sınıf, 2018 programı', 'M': 'Meraklısına'}
DERSLER = [(t, [d if not d[6] or (K / f'ders-{d[6][:-5]}.js').exists() else (*d[:6], '', d[7]) for d in l]) for t, l in DERSLER]      # dosyası olmayan ders hazır sayılmaz
hepsi = [d for _, l in DERSLER for d in l]
dosya = {d[0]: d[6] for d in hepsi if d[6]}

def harita():
    s = []
    for tema, liste in DERSLER:
        s.append(f'<tr class="tema"><td colspan="4">{tema}</td></tr>')
        for soru, sinif, kod, yapar, fikir, dalga, dos, yeni in liste:
            ad = f'<a href="{dos}">{soru}</a>' if dos else soru
            s.append(f'<tr data-s="{sinif}"><td>{ad}</td><td>{SINIF[sinif]}{"<br>" + kod if kod else ""}</td><td>{yapar}</td><td>{fikir}</td></tr>')
    return '\n'.join(s)

def ileri(hazir):
    s = []
    for soru, alan, yapar, fikir, dos in ILERI_DERS:
        if bool(dos) == hazir:
            ad = f'<a href="{dos}">{soru}</a>' if dos else soru
            s.append(f'<tr><td>{ad}</td><td>{alan}</td><td>{yapar}</td><td>{fikir}</td></tr>')
    return '\n'.join(s)

def eskiler():
    s = []
    for tema, liste in ESKI:
        satir = ''.join(f'<tr><td>{H.escape(ad)}</td><td>{("İsteğe bağlı bağlantı: " + yer[1:]) if yer[0] == "+" else yer}</td></tr>' for ad, yer in liste)
        s.append(f'<h3>{tema}</h3><table><thead><tr><th style="width:42%">Eski istasyon</th><th>Yeni yeri</th></tr></thead><tbody>{satir}</tbody></table>')
    return '\n'.join(s)

def sira(n, m):                                                   # n karo, satırda en çok m: satırlar eşit dolsun, tek başına karo kalmasın (10 -> 4 3 3)
    r = -(-n // m); return [k for i in range(r) for k in [n // r + (i < n % r)] * (n // r + (i < n % r))]

def giris():                                                     # karo/<ad>.svg: resim, karo/<ad>.js: üstüne gelince oynayan hareketi
    html, js, ray = [], [], []
    for sayi, alt, baslik, adlar in GIRIS:
        s = []; adlar = adlar.split(); dort, uc = sira(len(adlar), 4), sira(len(adlar), 3)
        for i, ad in enumerate(adlar):
            if not ((K / f'ders-{ad}.js').exists() and (K / 'karo' / f'{ad}.svg').exists() and (K / 'karo' / f'{ad}.js').exists()): print('KARO EKSİK:', ad); continue
            svg = oku(f'karo/{ad}.svg'); ka, ya = re.search(r'kagit: *(#\w+); *yazi: *(#\w+)', svg).groups()
            soru = re.search(r'^// *başlık: *(.+)$', oku(f'ders-{ad}.js'), re.M).group(1).strip()
            s.append(f'<li id="{ad}" class="d{dort[i]} u{uc[i]}"><a href="{ad}.html" style="--kagit:{ka};--yazi:{ya}" data-oyna="{ad}"><h3>{soru}</h3>{svg[svg.index("<svg"):].strip()}</a></li>')
            js.append(f'{ad}: ' + re.sub(r'^\s*//.*$', '', oku(f'karo/{ad}.js'), flags=re.M).strip().rstrip(';'))
        html.append(f'<section id="s{sayi}" aria-labelledby="b{sayi}"><h2 class="gizli" id="b{sayi}">{baslik}</h2><ul>' + '\n'.join(s) + '</ul></section>')
        ray.append(f'<a href="#s{sayi}" aria-label="{baslik}"><b>{"?" if sayi == "m" else sayi}</b><span>{alt}</span></a>')
    return '\n'.join(html), ',\n'.join(js), ''.join(ray)
GHTML, GJS, GRAY = giris()
soru = lambda ad: re.search(r'^// *başlık: *(.+)$', oku(f'ders-{ad}.js'), re.M).group(1).strip()
GRUP = [[s, b, [[a, soru(a)] for a in l.split() if (K / f'ders-{a}.js').exists()], '?' if s == 'm' else s + '. sınıf'] for s, _, b, l in GIRIS] + [['ileri', 'İleri paket', [[x[0][:-5], x[2]] for x in ILERI], 'İleri paket']]
for g in GRUP: g[3] = 'Meraklısına' if g[0] == 'm' else g[3]
SAYFALAR = [['index', 'Bütün sorular'], ['ileri', 'İleri paket'], ['kilavuz', 'Online derste nasıl kullanılır?'], ['ogretmen', 'Öğretmen notları'], ['qr', 'QR kartları']]

def notlar(liste):
    s = []
    for dosya_, renk, soru, yer, satir in liste:
        if dosya_[:-5] in DENE: satir = [x for x in satir if x[0] != 'Sadeleştirdik'] + [('Sınıfta dene', DENE[dosya_[:-5]])] + [x for x in satir if x[0] == 'Sadeleştirdik']
        dl = ''.join(f'<dt>{e}</dt><dd>{m}</dd>' for e, m in satir)
        s.append(f'<article id="{dosya_[:-5]}" style="--k:{renk}"><h3><a href="{dosya_}">{soru}</a></h3><p class="yer">{yer}</p><dl>{dl}</dl></article>')
    return '\n'.join(s)

def anaNot():                                                    # program derslerinin notları: giriş sayfasındaki sırayla, sınıf sınıf
    n, s = {x[0][:-5]: x for x in ANA}, []
    for sayi, alt, baslik, adlar in GIRIS:
        l = [n[a] for a in adlar.split() if (K / f'ders-{a}.js').exists()]
        s.append(f'<h2 id="sinif{sayi}">{baslik.replace(" soruları", "").replace(" sorular", "")}</h2>\n<ol class="liste">{liste(l)}</ol>\n{notlar(l)}')
    return '\n'.join(s)

liste = lambda l: ''.join(f'<li><a href="#{x[0][:-5]}">{x[2]}</a></li>' for x in l)
say = lambda f: str(sum(1 for d in hepsi if f(d)))
VERI = {
    'TOPLAM': str(len(hepsi)), 'MERAK': say(lambda d: d[1] == 'M'), 'ESKI8': {'2': 'iki'}.get(say(lambda d: d[1] == '8e'), say(lambda d: d[1] == '8e')),
    'PROGRAM': say(lambda d: d[1] in '5678'), 'CIKAN': str(sum(1 for _, l in ESKI for _, y in l if y.startswith('Çıkar'))),
    'D1': say(lambda d: d[5] == 1), 'D2': say(lambda d: d[5] == 2), 'D3': say(lambda d: d[5] == 3), 'D4': say(lambda d: d[5] == 4),
    'HAZIR': str(len(dosya)), 'IHAZIR': str(sum(1 for d in ILERI_DERS if d[4])), 'IKALAN': str(sum(1 for d in ILERI_DERS if not d[4])),
    'ILERITABLO': ileri(True), 'ILERISIRA': ileri(False), 'HARITA': harita(), 'ESKILER': eskiler(),
    'TEST': oku('test-notu.txt').strip() if (K / 'test-notu.txt').exists() else '', 'QRJS': qrjs, 'SITE': SITE, 'QRKART': json.dumps(GRUP, ensure_ascii=False), 'ADLAR': json.dumps([d for g in GRUP for d in g[2]] + SAYFALAR, ensure_ascii=False),
    'SAYI': str(sum(len(g[2]) for g in GRUP)), 'GIRIS': GHTML, 'GIRISOYUN': GJS, 'GIRISRAY': GRAY,
    **{'S' + g[0].upper(): str(len(g[2])) for g in GRUP},             # sınıf başına ders sayısı: S5, S6, S7, S8, SM
    'ANANOT': anaNot(), 'ILERINOT': notlar(ILERI), 'ILERILISTE': liste(ILERI),
}
for yol in sorted(K.glob('sayfa-*.html')):
    html = yol.read_text(encoding='utf-8').replace('__FONT__', font)
    html = re.sub(r'__IMG_([\w-]+)__', lambda m: 'data:image/webp;base64,' + b64(K / 'gorsel' / (m.group(1) + '.webp')), html)
    html = html.replace('{{BAS}}', bas(re.search(r'<title>(.*?)</title>', html).group(1)))
    html = re.sub(r'\{\{(\w+)\}\}', lambda m: VERI[m.group(1)], html)
    yaz(yol.name.replace('sayfa-', ''), html)

# internetsiz kullanım: aynı içerik aynı zip'i verir, boşuna değişmiş görünmez. Ders kataloğu (sunum/) zip'e girmez, oraya giden bağlantı siteyi açar
adlar = [a for a, _ in SAYFALAR] + [d[0] for g in GRUP for d in g[2]]
with zipfile.ZipFile(HEDEF / 'fen-atolyesi.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for ad, veri in [(f'{a}.html', (HEDEF / f'{a}.html').read_bytes().replace(b'href="sunum/index.html"', f'href="{SITE}sunum/"'.encode()).replace(b'href="fen-atolyesi.zip"', f'href="{SITE}fen-atolyesi.zip"'.encode())) for a in adlar] + [('OKU.txt', b'\xef\xbb\xbf' + re.sub(r'\{\{(\w+)\}\}', lambda m: VERI[m.group(1)], oku('oku.txt')).replace('\n', '\r\n').encode())]:
        b = zipfile.ZipInfo('fen-atolyesi/' + ad, (2026, 1, 1, 0, 0, 0)); b.create_system = 3; b.compress_type = zipfile.ZIP_DEFLATED; b.external_attr = 0o644 << 16; z.writestr(b, veri)
print('fen-atolyesi.zip', round((HEDEF / 'fen-atolyesi.zip').stat().st_size / 1024), 'KB,', len(adlar) + 1, 'dosya')
