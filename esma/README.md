# Esmâ Rehberim — 99 İsmi Anlayarak Öğren

Statik PWA (derleme yok): `index.html`, `app.css`, `app.js`, `data.js` (esma_99.json'dan), `sw.js`, `manifest.webmanifest`.

- Çalıştır: `cd esma && python3 -m http.server 8123`
- Test: `node esma-tests/accept.js` (Playwright)
- Yayın: Vercel, kök klasör `esma`, framework yok.
- Veri `localStorage` (`esma-rehberim-v2`) içinde; hesap, izleme, backend yok. Senkronizasyon ve hatırlatma yok; JSON yedek var.
- Kaynak notu: içerik başlangıç verisidir, Diyanet/TDV ile bağımsız doğrulanmadı. Ses/ayet yok.
