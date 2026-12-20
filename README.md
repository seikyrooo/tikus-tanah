# Pembasmi Tikus Tanah

Game pukul tikus tanah di browser. Satu permainan 2 menit, dengan tiga tingkat kesulitan. Rekor tiap tingkat disimpan di `localStorage`.

Dibuat dengan HTML, CSS, dan JavaScript tanpa library. Semua gambarnya SVG, sedangkan musik dan bunyi pukulan dibuat langsung di browser dengan Web Audio (`musik.js`).

Buka `index.html` langsung di browser, atau jalankan lewat Docker:

```sh
docker build -t tikus-tanah .
docker run -d --name tikus-tanah -p 8085:80 tikus-tanah
```

Halamannya ada di http://localhost:8085.

Jumlah lubang, kecepatan tikus, dan tempo musik tiap tingkat diatur lewat `LEVEL` di `game.js`.
