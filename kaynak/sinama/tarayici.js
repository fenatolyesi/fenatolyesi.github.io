'use strict';
/* Tarayıcıyı bulur, boş bir profille görünmeden açar, sekmelerini sürer, işi bitince kapatır ve profilini siler.
   Node 22 ya da yenisi yeter (WebSocket ve fetch yerleşik), hiçbir paket kurulmaz.
   Üç motor aynı sekme arayüzünü verir: git(adres), ev(kod), resim(oran, kes), tus(ad), bekle(koşul, ms), kayit[] (hatalar), kapat(). */
const fs = require('fs'), os = require('os'), path = require('path'), { spawn, spawnSync } = require('child_process');
const uyu = ms => new Promise(r => setTimeout(r, ms));

/* ================= tarayıcıyı bulma ================= */
const LINUX = {
  krom: ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge-stable', 'microsoft-edge', 'brave-browser', 'brave'],
  firefox: ['firefox', 'firefox-esr']
};
const MAC = { krom: ['Google Chrome', 'Microsoft Edge', 'Chromium', 'Brave Browser'], firefox: ['Firefox'] };
const WIN = {
  krom: [['Google', 'Chrome', 'Application', 'chrome.exe'], ['Microsoft', 'Edge', 'Application', 'msedge.exe'], ['Chromium', 'Application', 'chrome.exe'], ['BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe']],
  firefox: [['Mozilla Firefox', 'firefox.exe']]
};
function adaylar(tur, sistem = process.platform, E = process.env, ev = os.homedir()) {
  if (sistem === 'win32') {
    const kok = [E.PROGRAMFILES || E.ProgramFiles, E['PROGRAMFILES(X86)'] || E['ProgramFiles(x86)'], E.LOCALAPPDATA].filter(Boolean);
    return WIN[tur].flatMap(p => kok.map(k => path.win32.join(k, ...p)));
  }
  if (sistem === 'darwin') return MAC[tur].flatMap(a => ['/Applications', path.posix.join(ev, 'Applications')].map(k => `${k}/${a}.app/Contents/MacOS/${a === 'Firefox' ? 'firefox' : a}`));
  const yol = [...new Set((E.PATH || '').split(':').concat('/usr/bin', '/usr/local/bin', '/snap/bin').filter(Boolean))];
  return LINUX[tur].flatMap(a => yol.map(y => path.posix.join(y, a)));
}
function bul(tur) {
  const elle = process.env[tur === 'firefox' ? 'FIREFOX' : 'TARAYICI'];
  if (elle && !fs.existsSync(elle)) throw new Error('Ortam değişkenindeki tarayıcı yok: ' + elle);
  return elle || adaylar(tur).find(y => fs.existsSync(y)) || null;
}

/* ================= geçici profil =================
   Ubuntu'nun snap paketleri /tmp klasörünü göremez; onların profili kendi ortak klasörlerinde açılır. */
function snapAdi(yol) {
  if (process.platform !== 'linux') return null;
  const gercek = fs.realpathSync(yol); if (yol.startsWith('/snap/') || gercek === '/usr/bin/snap') return path.basename(yol).replace('chromium-browser', 'chromium');
  const f = fs.openSync(gercek, 'r'), t = Buffer.alloc(4096), bas = t.toString('latin1', 0, fs.readSync(f, t, 0, 4096, 0)); fs.closeSync(f);
  const m = /\/snap\/bin\/([\w-]+)/.exec(bas); return bas.startsWith('#!') && m ? m[1] : null;                    // /usr/bin/chromium-browser yalnız snap'i çağıran bir betik olabilir
}
function profilAc(snap) {
  const k = snap ? path.join(os.homedir(), 'snap', snap, 'common') : os.tmpdir(); fs.mkdirSync(k, { recursive: true });
  return fs.mkdtempSync(path.join(k, 'fen-sinama-'));
}
function profilSil(p) {
  try { fs.rmSync(p, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }); } catch (e) { console.error('Geçici profil silinemedi, elle silebilirsin: ' + p); }
}
/* tarayıcı süreci: açma, düzgün kapatma, Ctrl+C gelince kesin durdurma */
function surecAc(yol, arg, profil) {
  const s = spawn(yol, arg, { stdio: 'ignore', windowsHide: true }), S = { bitti: false }; for (const o of ['exit', 'error']) s.on(o, () => { S.bitti = true; });
  const oldur = () => { if (!S.bitti) try { s.kill(); } catch (e) {} };
  S.bekle = async (oku, sn) => { let v = null; for (let i = 0; i < sn * 10 && !v && !S.bitti; i++) { try { v = oku(); } catch (e) {} if (!v) await uyu(100); } if (!v) { oldur(); profilSil(profil); throw new Error('Tarayıcı açılmadı: ' + yol); } return v; };
  S.kapat = async rica => { try { await rica(); } catch (e) {} for (let i = 0; i < 40 && !S.bitti; i++) await uyu(100); oldur(); await uyu(150); profilSil(profil); };
  S.oldur = () => { try { s.kill('SIGKILL'); } catch (e) {} Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500); profilSil(profil); };      // yarım saniye beklenir: kapanan tarayıcı profilini yeniden yazmasın
  return S;
}

/* ================= tarayıcıyla konuşma: numaralı komut, numaralı cevap (CDP ve BiDi aynı biçimde) ================= */
const donmus = ne => Object.assign(new Error('Sayfa yanıt vermedi (' + ne + ')'), { dondu: true });
async function hat(adres, olay) {
  const ws = new WebSocket(adres), bekleyen = new Map(); let no = 0;
  await new Promise((ok, hayir) => { ws.onopen = ok; ws.onerror = () => hayir(new Error('Tarayıcıya bağlanılamadı: ' + adres)); });
  ws.onmessage = e => {
    const m = JSON.parse(e.data), b = m.id && bekleyen.get(m.id); if (!b) return olay(m); bekleyen.delete(m.id);
    if (m.error) b.hayir(new Error(typeof m.error === 'string' ? m.error + ': ' + m.message : m.error.message)); else b.ok(m.result);
  };
  ws.onclose = () => { for (const b of bekleyen.values()) b.hayir(new Error('Bağlantı kapandı')); bekleyen.clear(); };
  const yolla = (method, params = {}, ms = 45000) => new Promise((ok, hayir) => {
    const id = ++no, z = setTimeout(() => { bekleyen.delete(id); hayir(donmus(method + (params.expression ? ': ' + params.expression.slice(0, 140) : ''))); }, ms), biter = f => v => { clearTimeout(z); f(v); };
    bekleyen.set(id, { ok: biter(ok), hayir: biter(hayir) }); ws.send(JSON.stringify({ id, method, params }));
  });
  return { yolla, kapat: () => ws.close() };
}
function sekmeKur(motor, w, h) {
  const b = { motor, w, h, kayit: [] };
  b.bekle = async (kosul, ms) => { for (const t = Date.now(); Date.now() - t < ms; await uyu(90)) if (await b.ev(kosul)) return true; return false; };
  b.tus = ad => b.ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: '${ad}', bubbles: true }))`);          // Chrome'da gerçek tuş (aşağıda)
  return b;
}

/* ================= Chrome, Edge, Chromium, Brave (CDP) ================= */
const SECENEK = ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-component-update', '--password-store=basic', '--use-mock-keychain', '--mute-audio',
  '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--force-color-profile=srgb', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-features=Translate,MediaRouter'];
const TUS_KODU = { PageDown: 34, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Tab: 9, Enter: 13, ' ': 32, Escape: 27 };

async function krom({ kodu = '' } = {}) {                          // kodu: her sayfada, sayfanın kendi betiklerinden önce çalışacak kod
  const yol = bul('krom'); if (!yol) throw new Error('Chrome, Edge, Chromium ya da Brave bulunamadı. Birini kur ya da yerini TARAYICI ortam değişkenine yaz.');
  const snap = snapAdi(yol), profil = profilAc(snap), S = surecAc(yol, [...SECENEK, '--user-data-dir=' + profil, ...(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : []), 'about:blank'], profil);
  const kapi = await S.bekle(() => +fs.readFileSync(path.join(profil, 'DevToolsActivePort'), 'utf8').split('\n')[0], 30);
  const kok = `http://127.0.0.1:${kapi}`, bilgi = await (await fetch(kok + '/json/version')).json(), ana = await hat(bilgi.webSocketDebuggerUrl, () => {});

  async function sekme(adres, { w = 1366, h = 650, dpr = 1, dokunma = false, azHareket = false } = {}) {
    const t = await (await fetch(kok + '/json/new?about:blank', { method: 'PUT' })).json(), b = sekmeKur('krom', w, h); let yuklendi = false;
    const ip = await hat(t.webSocketDebuggerUrl, ({ method, params: p }) => {
      if (method === 'Page.loadEventFired') yuklendi = true;
      if (method === 'Runtime.exceptionThrown') { const x = p.exceptionDetails; b.kayit.push(((x.exception && x.exception.description) || x.text).split('\n').slice(0, 2).join(' ').replace(/\s+/g, ' ')); }
      if (method === 'Runtime.consoleAPICalled' && /^(error|warning|assert)$/.test(p.type)) b.kayit.push(`console.${p.type}: ${p.args.map(a => a.value || a.description || '').join(' ')}`);
      if (method === 'Log.entryAdded' && p.entry.level === 'error') b.kayit.push(p.entry.text + ' ' + (p.entry.url || ''));
    });
    const y = b.yolla = ip.yolla;
    b.boyut = (w, h, dpr = 1, dokunma = false) => y('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: dokunma });
    b.yavaslat = kat => y('Emulation.setCPUThrottlingRate', { rate: kat });
    await Promise.all([y('Page.enable'), y('Runtime.enable'), y('Log.enable'), b.boyut(w, h, dpr, dokunma), y('Emulation.setFocusEmulationEnabled', { enabled: true })]);         // sonuncusu: arkadaki sekme de çizmeyi sürdürsün
    if (dokunma) await y('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    if (azHareket) await y('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    if (kodu) await y('Page.addScriptToEvaluateOnNewDocument', { source: kodu });

    b.git = async a => {
      yuklendi = false; const r = await y('Page.navigate', { url: a }); if (r.errorText) throw new Error(`Sayfa açılmadı: ${a} (${r.errorText})`);
      for (let i = 0; i < 400 && !yuklendi; i++) await uyu(25);
    };
    b.ev = async k => {
      const r = await y('Runtime.evaluate', { expression: k, awaitPromise: true, returnByValue: true }), x = r.exceptionDetails;
      if (x) throw new Error(((x.exception || {}).description || x.text).split('\n')[0]); return r.result.value;
    };
    b.gorunen = async () => (await y('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data;                    // kaydırılmış sayfanın o anda görünen yeri
    b.resim = async (oran = 1, kes) => (await y('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: !!kes, clip: { x: 0, y: 0, width: w, height: h, scale: oran, ...kes } })).data;

    const fare = (type, x, y2, basili) => y('Input.dispatchMouseEvent', { type, x, y: y2, button: basili ? 'left' : 'none', buttons: basili && type !== 'mouseReleased' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
    b.tikla = async (x, y2) => { await fare('mouseMoved', x, y2); await fare('mousePressed', x, y2, true); await uyu(30); await fare('mouseReleased', x, y2, true); };
    b.surukle = async (x0, y0, x1, y1, n = 6) => {
      await fare('mouseMoved', x0, y0); await fare('mousePressed', x0, y0, true);
      for (let i = 1; i <= n; i++) { await fare('mouseMoved', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, true); await uyu(9); }
      await fare('mouseReleased', x1, y1, true);
    };
    b.dokun = (type, nokta) => y('Input.dispatchTouchEvent', { type, touchPoints: nokta ? [{ x: nokta[0], y: nokta[1], id: 0 }] : [] });
    b.tus = async ad => { for (const type of ['keyDown', 'keyUp']) await y('Input.dispatchKeyEvent', { type, key: ad, code: ad === ' ' ? 'Space' : ad, windowsVirtualKeyCode: TUS_KODU[ad] }); };
    b.kapat = async () => { ip.kapat(); try { await fetch(`${kok}/json/close/${t.id}`); } catch (e) {} };
    if (adres) await b.git(adres); return b;
  }
  return { ad: bilgi.Browser, sekme, kapat: () => S.kapat(() => ana.yolla('Browser.close', {}, 4000)), oldur: S.oldur };
}

/* ================= Firefox (WebDriver BiDi; geckodriver gerekmez) ================= */
async function firefox({ kodu = '' } = {}) {
  const yol = bul('firefox'); if (!yol) return null;
  const profil = profilAc(snapAdi(yol)), S = surecAc(yol, ['--headless', '--no-remote', '--profile', profil, '--remote-debugging-port', '0'], profil);
  const k = await S.bekle(() => JSON.parse(fs.readFileSync(path.join(profil, 'WebDriverBiDiServer.json'), 'utf8')), 40), kayitlar = new Map();
  const { yolla } = await hat(`ws://${k.ws_host}:${k.ws_port}/session`, ({ method, params: p }) => {
    if (method !== 'log.entryAdded' || !/error|warn/.test(p.level) || /Feature Policy|Permissions-Policy/.test(p.text)) return;
    const l = kayitlar.get((p.source || {}).context); if (l) l.push(p.text);
  });
  const o = await yolla('session.new', { capabilities: {} }); await yolla('session.subscribe', { events: ['log.entryAdded'] });
  if (kodu) await yolla('script.addPreloadScript', { functionDeclaration: `() => { ${kodu} }` });

  async function sekme(adres, { w = 1366, h = 650, dpr = 1 } = {}) {
    const { context } = await yolla('browsingContext.create', { type: 'window' }), b = sekmeKur('firefox', w, h); kayitlar.set(context, b.kayit);     // sekme değil pencere: arkadaki sekme çizmeyi bırakır
    await yolla('browsingContext.setViewport', { context, viewport: { width: w, height: h }, devicePixelRatio: dpr });
    b.git = a => yolla('browsingContext.navigate', { context, url: a, wait: 'complete' });
    b.ev = async k => {
      const r = await yolla('script.evaluate', { expression: `Promise.resolve(${k}).then(v => JSON.stringify(v === undefined ? null : v))`, target: { context }, awaitPromise: true });
      if (r.type === 'exception') throw new Error(r.exceptionDetails.text); return JSON.parse(r.result.value);
    };
    b.resim = async () => (await yolla('browsingContext.captureScreenshot', { context, format: { type: 'image/jpeg', quality: .8 } })).data;
    b.kapat = () => yolla('browsingContext.close', { context });
    await b.git(adres); return b;
  }
  return { ad: 'Firefox ' + o.capabilities.browserVersion, sekme, kapat: () => S.kapat(() => yolla('browser.close', {}, 4000)), oldur: S.oldur };
}

/* ================= WebKit (Safari'nin motoru): yalnız Linux'ta, WebKitGTK ve PyGObject kuruluysa. Pencere açmaz (webkit.py) ================= */
const HATA_TOPLA = `window.__h = []; addEventListener('error', e => __h.push(e.message + ' ' + e.filename + ':' + e.lineno + ':1')); addEventListener('unhandledrejection', e => __h.push(String(e.reason)));
  (() => { const f = console.error; console.error = function () { __h.push([].join.call(arguments, ' ')); return f.apply(console, arguments); }; })();`;
function webkit({ kodu = '' } = {}) {
  if (process.platform !== 'linux') return null;
  const betik = path.join(__dirname, 'webkit.py'), dene = p => spawnSync(p, [betik, '--var-mi'], { encoding: 'utf8', timeout: 15000 });
  const py = ['/usr/bin/python3', 'python3'].find(p => dene(p).status === 0); if (!py) return null; const acik = new Set();

  async function sekme(adres, { w = 390, h = 664 } = {}) {
    const p = spawn(py, ['-W', 'ignore', betik, String(w), String(h)], { stdio: ['pipe', 'pipe', 'ignore'] }), bekleyen = [], b = sekmeKur('webkit', w, h); acik.add(p); let gelen = '';
    p.stdout.setEncoding('utf8'); p.stdout.on('data', d => { const L = (gelen + d).split('\n'); gelen = L.pop(); for (const s of L) if (bekleyen.length) bekleyen.shift()(JSON.parse(s)); });
    p.on('exit', () => { acik.delete(p); bekleyen.splice(0).forEach(f => f({ hata: 'WebKit süreci kapandı' })); });
    const yolla = o => new Promise((ok, hayir) => {
      const z = setTimeout(() => { hayir(donmus('WebKit')); p.kill(); }, 25000);
      bekleyen.push(c => { clearTimeout(z); c.hata ? hayir(new Error(c.hata)) : ok(c.deger); }); p.stdin.write(JSON.stringify(o) + '\n');
    });
    await yolla({ is: 'kod', kod: HATA_TOPLA + kodu });
    b.git = a => yolla({ is: 'git', adres: a });
    b.ev = async k => JSON.parse(await yolla({ is: 'ev', kod: `JSON.stringify((v => v === undefined ? null : v)(${k}))` }));
    b.resim = () => yolla({ is: 'resim' });
    b.kapat = async () => { try { b.kayit.push(...await b.ev('window.__h')); } catch (e) {} p.stdin.end(); p.kill(); };
    await b.git(adres); return b;
  }
  const kapat = () => acik.forEach(p => p.kill()); return { ad: 'WebKitGTK ' + dene(py).stdout.trim(), sekme, kapat: async () => kapat(), oldur: kapat };
}

module.exports = { krom, firefox, webkit, adaylar, bul, snapAdi, uyu };
