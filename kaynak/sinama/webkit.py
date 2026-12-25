"""WebKitGTK ile görünmez bir iPhone ekranı. tarayici.js bunu çalıştırır, satır satır JSON konuşur; elle çalıştırman gerekmez.
Gerekenler (yoksa bu adım atlanır): Linux, PyGObject, GTK 3, WebKit2 4.0 ya da 4.1 ve açık bir masaüstü oturumu."""
import sys, os, json, base64
os.environ.update(WEBKIT_DISABLE_COMPOSITING_MODE='1', GDK_SCALE='1', GDK_DPI_SCALE='1', NO_AT_BRIDGE='1')
import gi
gi.require_version('Gtk', '3.0')
for s in ('4.1', '4.0'):
    try: gi.require_version('WebKit2', s); break
    except ValueError: pass
from gi.repository import Gtk, Gdk, GLib, WebKit2 as W
if not Gtk.init_check(None)[0]: sys.exit('masaüstü oturumu yok')
if '--var-mi' in sys.argv: print(f'{W.get_major_version()}.{W.get_minor_version()}.{W.get_micro_version()}'); sys.exit(0)

EN, BOY = int(sys.argv[1]), int(sys.argv[2])
Gtk.Settings.get_default().set_property('gtk-xft-dpi', 96 * 1024)      # masaüstünün yazı büyütmesi sayfayı büyütmesin
pencere = Gtk.OffscreenWindow(); pencere.set_default_size(EN, BOY)      # ekranda görünmeyen pencere
kodlar = W.UserContentManager(); g = W.WebView.new_with_user_content_manager(kodlar); g.set_size_request(EN, BOY)
a = g.get_settings(); a.set_hardware_acceleration_policy(W.HardwareAccelerationPolicy.NEVER); a.set_media_playback_requires_user_gesture(False)
a.set_user_agent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1')
g.set_is_muted(True); pencere.add(g); pencere.show_all()

def cevap(deger=None, hata=None):
    sys.stdout.write(json.dumps({'hata': hata} if hata else {'deger': deger}) + '\n'); sys.stdout.flush()

yukleniyor = [False]
def durum(_, olay):
    if olay == W.LoadEvent.FINISHED and yukleniyor[0]: yukleniyor[0] = False; cevap(True)
def olmadi(_, olay, adres, hata):
    if yukleniyor[0]: yukleniyor[0] = False; cevap(hata=f'Sayfa açılmadı: {adres} ({hata.message})')
    return True
g.connect('load-changed', durum); g.connect('load-failed', olmadi)

def calistir(kod):
    def bitti(o, r):
        try:
            v = o.evaluate_javascript_finish(r) if hasattr(o, 'evaluate_javascript') else o.run_javascript_finish(r).get_js_value()
            cevap(v.to_string())
        except GLib.Error as h: cevap(hata=h.message)
    if hasattr(g, 'evaluate_javascript'): g.evaluate_javascript(kod, -1, None, None, None, bitti)
    else: g.run_javascript(kod, None, bitti)

def satir(kanal, _):
    s = sys.stdin.readline()
    if not s: Gtk.main_quit(); return False
    k = json.loads(s)
    if k['is'] == 'kod': kodlar.add_script(W.UserScript.new(k['kod'], W.UserContentInjectedFrames.TOP_FRAME, W.UserScriptInjectionTime.START, None, None)); cevap(True)
    elif k['is'] == 'git': yukleniyor[0] = True; g.load_uri(k['adres'])
    elif k['is'] == 'ev': calistir(k['kod'])
    elif k['is'] == 'resim':
        p = pencere.get_pixbuf(); cevap(base64.b64encode(p.save_to_bufferv('jpeg', ['quality'], ['82'])[1]).decode())
    return True
GLib.io_add_watch(GLib.IOChannel.unix_new(sys.stdin.fileno()), GLib.IO_IN | GLib.IO_HUP, satir)
Gtk.main()
