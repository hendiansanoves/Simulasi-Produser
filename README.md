# Produser: 7 Hari Syuting

Permainan manajemen produksi film untuk jurusan Broadcasting dan Perfilman, SMK Negeri 7 Surakarta.
Pengembang: Noves Hendiansa, S.Sn.

## Cara membuka

- **Tanpa internet:** klik dua kali `index.html`, buka dengan Chrome atau Edge.
- **Lewat GitHub Pages:** unggah semua isi folder ini ke sebuah repositori. Buka Settings, lalu Pages, pilih cabang `main` dan folder `/ (root)`. Setelah alamatnya muncul, bagikan ke siswa. Sekali dibuka, permainan tersimpan dan bisa dibuka lagi tanpa internet.
- **Di HP:** putar HP ke posisi mendatar.

## Alur permainan

1. Pilih naskah: Surat untuk Bapak (mudah), Warung Tengah Malam (sedang), Lorong Dua (sulit), atau Film Sendiri.
2. Pilih tingkat. Latihan paling tinggi 85, Produksi dan Krisis sampai 100.
3. Belanjakan dana untuk alat dan persiapan.
4. Susun strip adegan ke tujuh hari.
5. Jalani hari syuting dan putuskan setiap kejadian.
6. Lihat hasil dan unduh laporan PDF.

Tekan **Main berkelompok** untuk mengisi nama produser, asisten sutradara, manajer lokasi, dan manajer keuangan. Setiap kejadian menyebut siapa yang harus memutuskan.

## Penilaian otomatis

| Bagian | Nilai |
| --- | --- |
| Adegan selesai | 45 |
| Pengelolaan dana | 20 |
| Mutu gambar | 20 |
| Semangat kru | 15 |

Film yang belum lengkap paling tinggi 84.

Lembar kedua PDF menyediakan kotak nilai dan catatan guru. Film Sendiri tetap perlu dinilai guru, karena permainan hanya membaca pengelolaan produksinya.

## Aturan produksi di dalam permainan

- Strip putih: dalam ruangan, siang. Kuning: luar, siang. Biru: dalam, malam. Hijau: luar, malam.
- Adegan siang selesai sebelum 17.30, adegan malam mulai 18.00.
- Kerja lebih dari 12 jam kena lembur, 14 jam dihentikan. Kru istirahat 10 jam sebelum hari berikutnya.
- Semua harga adalah angka permainan, bukan harga pasar.

## Mengubah isi

- Naskah, pemain, harga, dan kejadian ada di `film.js`. Angka uang ditulis dalam ribuan.
- Setelah mengganti berkas di `bahan`, `img`, `huruf`, atau `pustaka`, naikkan angka `VERSI` di `sw.js`.

Hasil disimpan di peramban masing-masing perangkat, tidak dikirim ke mana pun.

Huruf Barlow (SIL OFL 1.1), three.js (MIT), dan jsPDF (MIT).
