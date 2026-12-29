# Iqtisodiyot nazariyasi — 400 ta savollik interaktiv test platformasi

Zamonaviy, tezkor va to‘liq statik (GitHub Pages uchun tayyor) interaktiv test veb-ilovasi.

## Fayllar tuzilmasi
- `index.html` — Asosiy sahifa va navigatsiya tuzilmasi
- `styles.css` — Kunduzgi va Tungi rejim (Dark Mode) hamda barcha mikro-animatsiyalar
- `data.js` — Barcha 400 ta savol, 4 tadan variant, to‘g‘ri javoblar va izohlar bazasi (45 ta hisob-kitob masalasi ajratilgan)
- `math.js` — KaTeX + oflayn matematik formula rendereri va konfetti animatsiya dvigateli
- `app.js` — Barcha 7 ta bo‘lim (Bosh sahifa, O‘rganish, Imtihon, Blits, Katalog, Xatolarim, Saqlanganlar), Fisher-Yates aralashtirish va `localStorage` boshqaruvi

## GitHub Pages’da joylash
1. GitHub’da yangi repozitoriy yarating (masalan, `iqtisodiyot-test`).
2. Ushbu papkadagi barcha fayllarni repozitoriy ildiziga yuklang (`index.html`, `styles.css`, `data.js`, `math.js`, `app.js`).
3. Repozitoriy **Settings → Pages** bo‘limida **Source: Deploy from a branch**, branch sifatida `main` (`/ (root)`) ni tanlab saqlang.
4. Bir necha soniyadan so‘ng sayt `https://<username>.github.io/<repo-name>/` manzilida ishga tushadi.
