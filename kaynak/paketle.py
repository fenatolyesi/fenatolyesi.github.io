#!/usr/bin/env python3
"""Teslim paketi: öğretmene ya da projeyi devralana verilecek tek zip.
  python3 -B kaynak/paketle.py              her şeyi yeniden derler, belgeleri yapar, projenin yanına fen-atolyesi-teslim.zip yazar (başka yere: sona yolu ekle)
  python3 -B kaynak/paketle.py --denetle    paket yapmaz: Sayfaları yeniden üretip eldekilerle karşılaştırır, sonra eski hâline getirir
İçi: BURADAN-BASLAYIN.html ve .pdf, kilavuzlar/, dersler/ (internetsiz kopya), proje/ (bu klasör; ajan bununla çalışır)."""
import datetime, hashlib, io, pathlib, re, shutil, subprocess, sys, zipfile
K = pathlib.Path(__file__).resolve().parent; KOK = K.parent; AD = 'fen-atolyesi-teslim'
sys.stdout.reconfigure(encoding='utf-8')

def sayfalar(): return sorted([*KOK.glob('*.html'), *(KOK / 'sunum').glob('*.html'), KOK / 'fen-atolyesi.zip'])
def derle():
    for b in (K / 'derle.py', KOK / 'sunum/kaynak/derle.py'):
        r = subprocess.run([sys.executable, '-B', '-X', 'utf8', str(b)], cwd=KOK, capture_output=True, text=True, encoding='utf-8')
        if r.returncode: sys.exit(f'{b.name} çalışmadı:\n{r.stderr}')
        for l in r.stdout.split('\n'):
            if 'yok' in l: print(l)

eski = {y: y.read_bytes() for y in sayfalar()}; derle(); yeni = {y: y.read_bytes() for y in sayfalar()}
def ic(v):                                                                       # zip'in kendisi değil içindekiler karşılaştırılır: sıkıştırma bilgisayardan bilgisayara değişebilir
    with zipfile.ZipFile(io.BytesIO(v)) as z: return [(i.filename, i.CRC) for i in z.infolist()]
def ayni(y): a, b = eski.get(y), yeni.get(y); return a == b or bool(a and b and y.suffix == '.zip' and ic(a) == ic(b))
fark = [y for y in {**eski, **yeni} if not ayni(y)]
if '--denetle' in sys.argv:
    for y in {**eski, **yeni}:
        if y not in eski: y.unlink()
        elif eski[y] != yeni.get(y): y.write_bytes(eski[y])
    print(f'{len(fark)} sayfa kaynağından farklı (eldeki hâlleri korundu): ' + ', '.join(str(y.relative_to(KOK)) for y in fark) if fark else f'{len(yeni)} dosyanın hepsi kaynağıyla birebir aynı.'); sys.exit(1 if fark else 0)
if fark: print(len(fark), 'sayfa yenilendi:', ', '.join(str(y.relative_to(KOK)) for y in fark[:12]), '...' if len(fark) > 12 else '')

node = shutil.which('node') or sys.exit('Node bulunamadı.')
if subprocess.run([node, str(K / 'nasil/yap.js')], cwd=KOK).returncode: sys.exit('Belgeler yapılamadı.')

# proje/: çıktılar, geçmiş ve taslaklar dışında her şey
DISARI = re.compile(r'(^|/)(\.git|\.claude|\.codex|\.gemini|\.agents|\.vscode|\.idea|__pycache__|cikti|node_modules)(/|$)|\.pyc$|(^|/)\.DS_Store$|^plan\.html$|^SURUM\.txt$|^kaynak/(sayfa-plan\.html|test-notu\.txt|gorsel/|taslak/)')
proje = [y for y in sorted(KOK.rglob('*')) if y.is_file() and not DISARI.search(y.relative_to(KOK).as_posix())]
# tanınmayan dosya pakete de siteye de kendiliğinden girmesin
TANIDIK = re.compile(r'^([a-z0-9]+\.html|(AGENTS|CLAUDE|GEMINI|README)\.md|LICENSE.*|CNAME|\.gitignore|\.nojekyll|fen-atolyesi\.zip|(kaynak|sunum)/.*\.(js|py|css|html|md|txt|svg|jpg|png|webp|woff2|gitignore))$')
yabanci = [y.relative_to(KOK).as_posix() for y in proje if not TANIDIK.search(y.relative_to(KOK).as_posix())]
if yabanci: sys.exit('Projeye ait olmayan dosyalar var, paket yapılmadı. Klasörün dışına taşı (gerçekten projeninse paketle.py içindeki TANIDIK satırına ekle):\n' + '\n'.join(yabanci[:20]))
# SURUM.txt: paket ne zaman, sitenin hangi kaydına göre yapıldı (YAYIN.md 3. bölüm)
def git(*a):
    try: r = subprocess.run(['git', *a], cwd=KOK, capture_output=True, text=True, encoding='utf-8'); return r.stdout.strip() if r.returncode == 0 else None
    except OSError: return None
kayit, onceki = git('rev-parse', '--short=10', 'origin/main'), KOK / 'SURUM.txt'
if kayit is None: m = re.search(r'^Site kaydı: (\w+)', onceki.read_text(encoding='utf-8'), re.M) if onceki.exists() else None; kayit, gitmemis = (m[1] if m else 'bilinmiyor'), None
else:
    gitmemis = [l[3:].strip('"') for l in (git('status', '--porcelain') or '').split('\n') if l] + (git('diff', '--name-only', 'origin/main', 'HEAD') or '').split()
    depoda = set((git('ls-files') or '').split('\n')); gitmemis += [y for y in (p.relative_to(KOK).as_posix() for p in proje) if y not in depoda]
surum = f'Paket tarihi: {datetime.date.today():%d.%m.%Y}\nSite kaydı: {kayit}\n' + ('Paket yapılırken bu klasör siteyle birebir aynıydı.\n' if gitmemis == [] else 'Paket yapılırken bu klasör sitedeki kayıttan ileriydi: Aradaki fark henüz siteye gönderilmemiş işlerdir.\n' if gitmemis else 'Bu klasör bir depoya bağlı değilken paketlendi.\n')
with zipfile.ZipFile(KOK / 'fen-atolyesi.zip') as z: kisa = [n.split('/')[-1] for n in z.namelist() if n.endswith('.html')]; oku = next(z.read(n) for n in z.namelist() if n.endswith('OKU.txt'))
C = K / 'nasil/cikti'; L = [(y.relative_to(C).as_posix(), y.read_bytes()) for y in sorted(C.rglob('*')) if y.is_file()]
L += [('dersler/' + n, (KOK / n).read_bytes().replace(b'href="fen-atolyesi.zip"', b'href="' + (K / 'site.txt').read_bytes().strip() + b'fen-atolyesi.zip"')) for n in sorted(kisa)] + [('dersler/OKU.txt', oku)] + [('dersler/sunum/' + y.name, y.read_bytes()) for y in sorted((KOK / 'sunum').glob('*.html'))]
L += [('proje/' + y.relative_to(KOK).as_posix(), y.read_bytes()) for y in proje] + [('proje/SURUM.txt', surum.encode('utf-8'))]

# kişisel iz: klasör yolu, e-posta. Resim ve yazı tipi verisi aranmaz
IZ = re.compile(r'/home/[a-z]|[A-Za-z]:[\\/]{1,2}Users[\\/]|/Users/[A-Za-z]|[\w.+-]+@(?!users\.noreply)[\w-]+\.(?:com|net|org|edu|tr)\b')
izler = [(ad, m.group(0)) for ad, v in L if ad.endswith(('.html', '.js', '.py', '.md', '.txt', '.css', '.svg', '.json')) and not ad.endswith(('OFL.txt', 'paketle.py')) for m in [IZ.search(re.sub(r'base64,[A-Za-z0-9+/=]+', '', v.decode('utf-8', 'replace')))] if m]
if izler: sys.exit('Kişisel iz kaldı, paket yapılmadı:\n' + '\n'.join(f'{a}: {b}' for a, b in izler))

hedef = next((pathlib.Path(a) for a in sys.argv[1:] if not a.startswith('--')), KOK.parent / f'{AD}.zip')
with zipfile.ZipFile(hedef, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for ad, v in L:
        b = zipfile.ZipInfo(f'{AD}/{ad}', (2026, 1, 1, 0, 0, 0)); b.create_system = 3; b.compress_type = zipfile.ZIP_DEFLATED; b.external_attr = 0o644 << 16; z.writestr(b, v)
print(hedef, round(hedef.stat().st_size / 1e6, 1), 'MB,', len(L), 'dosya, özet', hashlib.sha256(hedef.read_bytes()).hexdigest()[:12])
