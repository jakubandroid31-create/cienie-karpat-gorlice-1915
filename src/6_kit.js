/* ==========================================================
   ZESTAWY BUDOWANIA (Android / iOS / Windows / Linux)
   Te same pliki trafiają do repozytorium i do paczek .zip w grze.
   ========================================================== */
const KIT = {
  icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#3a2a1c"/><rect x="24" y="24" width="464" height="464" rx="76" fill="none" stroke="#b8954f" stroke-width="12"/><path d="M70 380 L190 190 L250 270 L320 150 L442 380 Z" fill="#5f6a3c"/><path d="M320 150 L360 215 L335 205 L300 232 Z" fill="#e8dcc0"/><circle cx="380" cy="120" r="34" fill="#9b2a1c"/><text x="256" y="455" font-family="Georgia,serif" font-size="64" font-weight="bold" fill="#e8dcc0" text-anchor="middle">1915</text></svg>`,
  manifest: JSON.stringify({ name: 'Cienie Karpat: Gorlice 1915', short_name: 'Cienie Karpat', lang: 'pl', start_url: './index.html', display: 'fullscreen', orientation: 'any', background_color: '#0e0c09', theme_color: '#2b2418', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }] }, null, 2),
  sw: `const C='cienie-karpat-v1',F=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});
`,
  electronMain: `// Cienie Karpat: Gorlice 1915 – powłoka desktopowa (Windows / Linux)
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
function create() {
  const w = new BrowserWindow({ width: 1366, height: 820, minWidth: 800, minHeight: 500, backgroundColor: '#0e0c09', title: 'Cienie Karpat: Gorlice 1915', autoHideMenuBar: true, webPreferences: { contextIsolation: true, sandbox: true } });
  Menu.setApplicationMenu(null);
  w.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  w.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); } });
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
`,
  packageJson: JSON.stringify({
    name: 'cienie-karpat', productName: 'Cienie Karpat', version: '1.0.0', description: 'Cienie Karpat: Gorlice 1915 – taktyczna skradanka RTT', author: 'Wataha Karpacka', license: 'MIT', main: 'electron/main.js',
    scripts: { start: 'electron .', 'dist:win': 'electron-builder --win --x64 --publish never', 'dist:linux': 'electron-builder --linux --x64 --publish never', 'android:init': 'npx cap add android', 'android:sync': 'npx cap sync android', 'ios:init': 'npx cap add ios', 'ios:sync': 'npx cap sync ios' },
    devDependencies: { electron: '^33.2.0', 'electron-builder': '^25.1.8', '@capacitor/cli': '^6.2.0' },
    dependencies: { '@capacitor/core': '^6.2.0', '@capacitor/android': '^6.2.0', '@capacitor/ios': '^6.2.0' },
    build: {
      appId: 'pl.wataha.cieniekarpat', productName: 'Cienie Karpat', directories: { output: 'dist' }, files: ['electron/**', 'www/**'],
      win: { target: [{ target: 'nsis', arch: ['x64'] }, { target: 'portable', arch: ['x64'] }] },
      nsis: { artifactName: 'CienieKarpat-Setup-x64.exe', oneClick: false, allowToChangeInstallationDirectory: true },
      portable: { artifactName: 'CienieKarpat-Portable-x64.exe' },
      linux: { target: [{ target: 'AppImage', arch: ['x64'] }, { target: 'tar.gz', arch: ['x64'] }], category: 'Game', artifactName: 'CienieKarpat-linux-${arch}.${ext}' }
    }
  }, null, 2),
  capacitor: JSON.stringify({ appId: 'pl.wataha.cieniekarpat', appName: 'Cienie Karpat', webDir: 'www', android: { backgroundColor: '#0e0c09' }, ios: { backgroundColor: '#0e0c09', contentInset: 'never' } }, null, 2),
  readme: {
    android: `CIENIE KARPAT: GORLICE 1915 – ANDROID (.apk)
==========================================
Wymagania: Node.js 18+, JDK 17, Android SDK (np. z Android Studio).

1) npm install
2) npx cap add android
3) npx cap sync android
4) cd android && ./gradlew assembleDebug        (Windows: gradlew.bat assembleDebug)
   Plik: android/app/build/outputs/apk/debug/app-debug.apk
   Wersja do sklepu: ./gradlew bundleRelease (wymaga klucza podpisu).

Bez kompilacji: otwórz index.html w Chrome na telefonie → menu ⋮ → „Dodaj do ekranu głównego” (PWA, działa offline).
`,
    ios: `CIENIE KARPAT: GORLICE 1915 – iOS / iPadOS
=========================================
Najprostsza droga (PWA, bez Maca):
  Otwórz stronę gry w Safari → Udostępnij → „Do ekranu początkowego”.
  Gra uruchomi się na pełnym ekranie i zadziała bez internetu.

Natywna aplikacja (.ipa) – wymaga macOS, Xcode 15+ i konta Apple Developer:
1) npm install
2) npx cap add ios
3) npx cap sync ios
4) npx cap open ios   → w Xcode: Signing & Capabilities → wybierz zespół
5) Product → Archive → Distribute App → plik .ipa / TestFlight
`,
    windows: `CIENIE KARPAT: GORLICE 1915 – WINDOWS (.exe x64)
===============================================
Wymagania: Node.js 18+.
1) npm install
2) npm start                 – uruchomienie testowe
3) npm run dist:win          – instalator i wersja przenośna:
   dist/CienieKarpat-Setup-x64.exe
   dist/CienieKarpat-Portable-x64.exe
F11 – pełny ekran.
`,
    linux: `CIENIE KARPAT: GORLICE 1915 – LINUX (.AppImage / .tar.gz x64)
============================================================
Wymagania: Node.js 18+.
1) npm install
2) npm start                 – uruchomienie testowe
3) npm run dist:linux        – dist/CienieKarpat-linux-x64.AppImage oraz .tar.gz
   chmod +x CienieKarpat-linux-x64.AppImage && ./CienieKarpat-linux-x64.AppImage
`
  }
};
function kitFiles(platform, html) {
  const f = [{ name: 'www/index.html', data: html }, { name: 'www/manifest.webmanifest', data: KIT.manifest }, { name: 'www/icon.svg', data: KIT.icon }, { name: 'www/sw.js', data: KIT.sw }, { name: 'package.json', data: KIT.packageJson }, { name: 'CZYTAJ_MNIE.txt', data: KIT.readme[platform] }];
  if (platform === 'android' || platform === 'ios') f.push({ name: 'capacitor.config.json', data: KIT.capacitor });
  if (platform === 'windows' || platform === 'linux') f.push({ name: 'electron/main.js', data: KIT.electronMain });
  return f.map(x => ({ name: 'CienieKarpat-' + platform + '/' + x.name, data: x.data }));
}
function crc32(u8) { let T = crc32.T; if (!T) { T = crc32.T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } } let crc = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) crc = T[(crc ^ u8[i]) & 255] ^ (crc >>> 8); return (crc ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files) {
  const enc = new TextEncoder(), parts = [], cent = []; let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x5A21, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, 0, true); c.setUint16(14, 0x5A21, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    cent.push(new Uint8Array(c.buffer), name); off += 30 + name.length + data.length;
  }
  const cs = cent.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cent, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
if (typeof module !== 'undefined') module.exports = { KIT, kitFiles };
