#!/usr/bin/env python3
"""Her sunumu tek başına açılan bir HTML dosyasına çevirir.  Kullanım: python3 derle.py (hepsi ve katalog), python3 derle.py enerji (tek ders), python3 derle.py katalog (yalnız ../index.html)
ders/<ad>.html (slaytlar, ilk satırı <!-- başlık: ... -->) + ders/<ad>.js (sahneler) + varsa ders/<ad>.css  ->  ../<ad>.html
Ortak dosyalar: temel.js her derste; <!-- araçlar: pist cizim alan --> satırı ötekileri seçer (yazılmazsa tezgah). ses.js, ders A.ses kullanıyorsa kendiliğinden girer. Öğretmen resimlerini sinama/dene.js <ad> resim çeker."""
import base64, pathlib, re, sys
sys.stdout.reconfigure(encoding='utf-8')
K = pathlib.Path(__file__).resolve().parent
yok = [a for a in sys.argv[1:] if a != 'katalog' and not (K / f'ders/{a}.html').exists()]
if yok: sys.exit('Böyle ders yok: ' + ', '.join(yok))
oku = lambda y: (K / y).read_text(encoding='utf-8')
SITE = (K / '../../kaynak/site.txt').read_text(encoding='utf-8').strip(); SITE = SITE and SITE + 'sunum/'          # yayın adresi tek yerdedir: kaynak/site.txt
# yazı tipleri: (dosya, css adı, kalınlık)
FONT = [l.split('|') for l in oku('fontlar.txt').split('\n') if l.strip()]
font = '\n'.join(f'@font-face{{font-family:"{ad}";src:url(data:font/woff2;base64,{base64.b64encode((K / d).read_bytes()).decode()}) format("woff2");font-weight:{w};font-display:block}}' for d, ad, w in FONT)
IKON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231B2544'/%3E%3Cpath d='M4 9C11 9 11 23 16 23S21 9 28 9' fill='none' stroke='%23FFC93C' stroke-width='3.500' stroke-linecap='round'/%3E%3C/svg%3E"
for yol in sorted((K / 'ders').glob('*.html')):
    ad = yol.stem
    if sys.argv[1:] and ad not in sys.argv[1:]: continue
    slayt = yol.read_text(encoding='utf-8'); baslik = re.search(r'<!-- *başlık: *(.+?) *-->', slayt).group(1)
    ozet = 'Fen Atölyesi: sunum, simülasyon ve sorularla tek konuluk ders.'
    bas = f'<link rel="icon" href="{IKON}">\n<meta name="description" content="{ozet}">\n<meta property="og:title" content="{baslik}"><meta property="og:description" content="{ozet}">'
    arac = re.search(r'<!-- *araçlar: *(.+?) *-->', slayt); arac = ['temel'] + (['ses'] if re.search(r'\bA\.ses\b', oku(f'ders/{ad}.js')) else []) + (arac.group(1).split() if arac else ['tezgah'])
    ek = oku(f'ders/{ad}.css') if (K / f'ders/{ad}.css').exists() else ''
    s = oku('sayfa.html')
    for a, b in (('__BAS__', bas), ('__BASLIK__', baslik), ('__CSS__', oku('sunum.css').replace('__FONTLAR__', font) + ek), ('__SLAYTLAR__', slayt.replace('__OGRETMEN__', ad + '-ogretmen.html')), ('__QR__', oku('qr.js').replace('__SITE__', SITE)), ('__MOTOR__', oku('sunum.js')), ('__CIZIM__', '\n'.join(oku(a + '.js') for a in arac)), ('__DERS__', oku(f'ders/{ad}.js')), ('__AD__', ad + '.html'), ('__DENE__', ad + '-dene.html')):
        s = s.replace(a, b)
    assert not re.search(r'__[A-ZİĞÜŞÖÇ]+__', s), 'doldurulmamış yer kaldı'
    (K.parent / f'{ad}.html').write_bytes(s.encode('utf-8')); print(f'{ad}.html', round(len(s.encode()) / 1024), 'KB')
    # elle yazılan kısa adres: çocuğu doğrudan simülasyona götürür
    (K.parent / f'{ad}-dene.html').write_bytes((f'<!doctype html><html lang="tr"><meta charset="utf-8"><title>{baslik}</title><meta http-equiv="refresh" content="0;url={ad}.html?dene#telefon"><a href="{ad}.html?dene#telefon">Simülasyonu aç</a></html>\n').encode('utf-8'))
    # öğretmen sayfası: ders/<ad>-not.txt satırları "slayt | dakika | söyle, sor | beklenen cevap"; resimler ders/resim/<ad>/<slayt>.jpg
    if not (K / f'ders/{ad}-not.txt').exists(): print('  öğretmen notu yok:', ad); continue
    n = oku(f'ders/{ad}-not.txt').split('\n---\n'); H = lambda t: re.sub(r'\*(.+?)\*', r'<b>\1</b>', t)
    sat = []
    for i, l in enumerate(x for x in n[1].split('\n') if x.strip()):
        kim, dk, soz, cevap = [p.strip() for p in l.split('|')]; r = K / 'ders/resim' / ad / f'{kim}.jpg'; resim = r.exists() or print('  resim yok:', r)
        img = f'<img alt="" src="data:image/jpeg;base64,{base64.b64encode(r.read_bytes()).decode()}">' if resim else ''
        sat.append(f'<tr><td class="n">{i + 1}</td><td class="r">{img}</td><td class="d">{dk}</td><td>{H(soz)}</td><td>{H(cevap)}</td></tr>')
    o = oku('ogretmen.html')
    for a, b in (('__BASLIK__', baslik), ('__BAS__', bas), ('__FONTLAR__', font), ('__GIRIS__', ''.join(f'<p>{H(p)}</p>' for p in n[0].split('\n') if p.strip())), ('__SATIR__', '\n'.join(sat)), ('__SON__', ''.join(f'<li>{H(p)}</li>' for p in n[2].split('\n') if p.strip())), ('__AD__', ad)): o = o.replace(a, b)
    (K.parent / f'{ad}-ogretmen.html').write_bytes(o.encode('utf-8')); print(f'{ad}-ogretmen.html', round(len(o.encode()) / 1024), 'KB')
# katalog: ../index.html (adsız ya da "katalog" diye çağrılınca). Kümeler ve sıra sira.txt içinde: "# küme" ve "ad: ilgili tek soruluk dersler". Bitmemiş ders katalogda yer almaz: Satırı "?" ile başlayan ders (incelemesi bitmedi) ya da dosyası eksik olan atlanır
if not sys.argv[1:] or 'katalog' in sys.argv[1:]:
    KISA = lambda k: re.search(r'<title>(.*?)(?: · .*)?</title>', (K / f'../../{k}.html').read_text(encoding='utf-8')).group(1)
    kume, say = [], 0
    for l in oku('sira.txt').split('\n'):
        if l.startswith('#'): kume.append([l[1:].strip(), []]); continue
        if not l.strip() or l.startswith('?'): continue
        ad, kisa = [x.strip() for x in l.split(':')]; h, r = K / f'ders/{ad}.html', K / f'ders/resim/{ad}/katalog.jpg'          # resmi sinama/katalog.js çeker
        if not (h.exists() and r.exists() and (K / f'ders/{ad}-not.txt').exists()): print('katalogda yok:', ad); continue
        h = h.read_text(encoding='utf-8'); baslik = re.search(r'<!-- *başlık: *(.+?) *-->', h).group(1); soru = re.search(r'id="kapak".*?<p>(.*?)</p>', h, re.S).group(1)
        bag = ''.join(f'<a href="../{k}.html">{KISA(k)}</a>' for k in kisa.split()); say += 1
        kume[-1][1].append(f'<li><a class="ders" href="{ad}.html"><img alt="" loading="lazy" src="data:image/jpeg;base64,{base64.b64encode(r.read_bytes()).decode()}"><b>{baslik}</b><span>{soru}</span></a><div class="alt"><a href="{ad}-ogretmen.html">Öğretmen sayfası</a><details><summary>Kısa soruları</summary><p>{bag}</p></details></div></li>')
    o = oku('liste.html').replace('__BAS__', f'<link rel="icon" href="{IKON}">').replace('__FONTLAR__', font).replace('__SATIR__', '\n'.join(f'<h2>{a}</h2>\n<ul>\n' + '\n'.join(L) + '\n</ul>' for a, L in kume if L))
    (K.parent / 'index.html').write_bytes(o.encode('utf-8')); print('index.html', say, 'ders')
