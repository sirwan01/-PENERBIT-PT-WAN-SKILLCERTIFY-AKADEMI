# PT WAN SkillCertify Akademi — Halaman Utama

Halaman utama interaktif berbasis **tampilan 3D** (Three.js) yang mengintegrasikan tiga layanan:

| Layanan | Unit | Domain |
|---|---|---|
| Penerbitan Buku | Publiverse Pustaka | https://publiverse-pustaka.skillcertify.id/ |
| Penerbitan Jurnal Ilmiah | JAPT | https://japt.skillcertify.id/ |
| Layanan Pelatihan | SkillCertify | https://skillcertify.id/ |

## Fitur
- Adegan 3D: inti ekosistem di tengah, dihubungkan aliran partikel ke tiga objek layanan (buku, lembar jurnal + kaca pembesar, toga + medali sertifikat) yang mengorbit.
- Klik objek / label / tombol untuk memfokuskan kamera dan membuka panel info berisi tautan ke domain layanan. Navigasi panel dengan ← / →, tutup dengan Esc.
- Seret untuk memutar orbit, efek paralaks mengikuti kursor.
- Banner slider 3D (coverflow) di bawah hero: 4 banner promosi, putar otomatis (jeda saat disorot/difokus), tombol, titik navigasi, geser, dan panah keyboard.
- Kartu layanan dengan efek tilt 3D, bagian alur ekosistem, dan tentang kami.
- Footer dengan kolom Kontak yang mengarah ke situs ketiga layanan.
- Responsif (desktop & ponsel), menghormati `prefers-reduced-motion`, dan tetap berfungsi tanpa WebGL.
- Tanpa proses build: Three.js disertakan secara lokal di `assets/vendor/`.

## Struktur
```
index.html
assets/css/style.css
assets/js/main.js
assets/js/slider.js
assets/vendor/three.module.min.js   (Three.js r170, lisensi MIT)
```

## Menjalankan secara lokal
Karena memakai ES module, buka melalui server lokal (bukan `file://`):

```bash
python3 -m http.server 8080
```

Lalu buka http://localhost:8080.

## Publikasi
Situs statis ini dapat dipasang di GitHub Pages (Settings → Pages → branch), Netlify, Vercel, atau hosting/cPanel mana pun dengan mengunggah seluruh isi folder.

Teks deskripsi layanan adalah konten awal; sesuaikan di `index.html` (kartu) dan array `SERVICES` di `assets/js/main.js` (panel 3D).
