# A Dark Room — Versi Bahasa Indonesia

Game petualangan teks minimalis: kamu terbangun di ruangan gelap, menyalakan
api, membangun desa, lalu menjelajahi dunia di luar yang berbahaya.

Versi ini adalah pengembangan dari **A Dark Room** asli oleh
**Doublespeak Games** (Michael Townsend dkk.), repo
<https://github.com/doublespeakgames/adarkroom> (±7,9 ribu star),
berlisensi **Mozilla Public License 2.0 (MPL-2.0)** — lihat `LICENSE.md`.
File asli yang diubah tetap terbuka sesuai lisensi MPL-2.0.
README asli tersimpan sebagai `README-ASLI.md`.

## Cara main

1. **Ruangan** — nyalakan api dan jaga tetap menyala, buat peralatan dan
   bangunan.
2. **Luar** — kumpulkan kayu, pasang jebakan, atur pekerjaan penduduk desa.
3. **Jalan** — siapkan perbekalan (air, makanan, senjata), lalu jelajahi
   peta. Dunia di luar berbahaya; bawa bekal yang cukup.
4. **Pertarungan** — serang dengan senjata, makan untuk memulihkan
   kesehatan, kabur bila kalah kuat.

Progres tersimpan otomatis di browser (localStorage). Tombol
**⬇ Ekspor Save** mengunduh file cadangan progres, **⬆ Impor Save**
memuatnya kembali (mis. pindah HP).

## Pengembangan versi ini (oleh Beni)

- **Bahasa Indonesia sebagai bahasa bawaan** — memakai terjemahan Indonesia
  yang sudah ada di repo asli, ditambah **156 terjemahan baru** untuk string
  yang belum diterjemahkan (UI, menu, peristiwa awal, nama benda/bangunan),
  digabungkan lewat `tools/tambah-terjemahan-id.py`.
- **Tampilan mobile** (`css/beni.css`) — layout responsif, tombol besar
  mudah disentuh, teks terbaca di HP.
- **Toolbar bantuan** (`script/beni.js`) — panel **❓ Cara Main** Bahasa
  Indonesia, tombol **🌙 Mode Gelap/Terang**, pengatur **kecepatan teks**
  (Cepat/Normal/Lambat), dan **ekspor/impor save** ke file JSON.
- **Tracker dihapus** — Google Analytics bawaan repo asli dicabut.
- **Audio tidak lagi menghentikan permainan** — guard di `script/audio.js`
  agar browser tanpa WebAudio/fetch tetap bisa bermain (tanpa suara).
- Statis murni HTML/CSS/JS, tanpa build step — siap GitHub Pages.

## Status terjemahan (jujur)

- UI, tombol, sumber daya, bangunan, dan alur awal sampai desa dan
  eksplorasi dasar: **Bahasa Indonesia**.
- Sebagian teks narasi panjang di konten akhir permainan (terutama area
  kapal/Fabrikator/Executioner) **masih Bahasa Inggris** — sekitar 130
  string narasi panjang belum diterjemahkan. Permainan tetap bisa
  dimainkan penuh.

## Menjalankan lokal

Buka `index.html` lewat server statis sederhana, mis.:

```sh
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Rencana pengembangan berikutnya

- Terjemahkan sisa narasi akhir permainan.
- Tema visual tambahan dan ukuran huruf yang bisa diatur.
- Pencapaian (achievements) lokal dan statistik permainan.
- Mode tantangan: desa dengan sumber daya terbatas.

## Lisensi

MPL-2.0 — lihat `LICENSE.md`. Kredit: A Dark Room © Doublespeak Games.
