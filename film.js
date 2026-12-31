/* Naskah film, lokasi, persiapan, dan peristiwa. Semua uang dalam ribuan rupiah, semua waktu dalam jam. */
window.Film = (function () {
  "use strict";
  var F = {};
  F.HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  /* luar: adegan di luar ruangan terganggu hujan */
  F.LOKASI = {
    rumah: { nama: "Rumah", luar: false, sewa: 150 }, warung: { nama: "Warung pinggir jalan", luar: true, sewa: 200 },
    halaman: { nama: "Halaman sekolah", luar: true, sewa: 50 }, lorong: { nama: "Lorong sekolah", luar: false, sewa: 100 }
  };
  F.ALAT = {
    hemat: { nama: "Paket hemat", ket: "Kamera sekolah dan dua lampu", harga: 200, mutu: -6, siap: 1 },
    standar: { nama: "Paket standar", ket: "Kamera sinema, empat lampu, dan mikrofon boom", harga: 400, mutu: 0, siap: 1 },
    lengkap: { nama: "Paket lengkap", ket: "Lensa lengkap, slider, dan lampu besar", harga: 700, mutu: 8, siap: 1.25 }
  };
  F.SIAP = {
    izin: { nama: "Izin lokasi tertulis", harga: 250, ket: "Surat dari RT, sekolah, dan pemilik tempat" },
    survei: { nama: "Survei lokasi", harga: 150, ket: "Menyiapkan alat jadi 30 menit lebih cepat setiap hari" },
    latihan: { nama: "Latihan naskah", harga: 200, ket: "Pemain lebih siap, mutu gambar naik" },
    tenda: { nama: "Tenda dan jas hujan", harga: 300, ket: "Tetap bisa syuting di luar saat hujan" },
    data: { nama: "Penyimpanan ganda", harga: 200, ket: "Setiap rekaman disalin ke dua tempat" },
    asuransi: { nama: "Asuransi alat", harga: 300, ket: "Alat rusak diganti tanpa biaya tambahan" },
    genset: { nama: "Genset cadangan", harga: 350, ket: "Listrik padam tidak menghentikan syuting" },
    p3k: { nama: "Kotak P3K dan vitamin", harga: 100, ket: "Kru yang kurang sehat cepat ditangani" }
  };
  F.DIVISI = { produser: "Produser", asisten: "Asisten sutradara", lokasi: "Manajer lokasi", uang: "Manajer keuangan" };

  function t(n, peran, honor, hari, o) { return { n: n, peran: peran, honor: honor, hari: hari || [1, 2, 3, 4, 5, 6, 7], o: o }; }
  function a(judul, lok, malam, jam, main, isi) { return { judul: judul, lok: lok, malam: !!malam, jam: jam, main: main, isi: isi }; }
  F.L = [
    { id: "surat", judul: "Surat untuk Bapak", jenis: "Drama keluarga", sulit: "Mudah", dana: 9500, singkat: "Sekar menemukan surat lama dan mencari ayahnya.",
      cerita: "Sekar menemukan surat dari ayah yang tidak pernah ia kenal. Ibunya diam. Sekar memutuskan mencari jawabannya sendiri.",
      tokoh: [t("Sekar", "Siswi SMK", 150, null, "sekar"), t("Pak Darmo", "Ayah Sekar", 250, [1, 2, 3, 6, 7], "darmo"), t("Bu Ratih", "Ibu Sekar", 200, [1, 2, 3, 4, 5], "ratih")],
      buka: { rumah: [1, 2, 3, 4, 6, 7], halaman: [6, 7] }, tutup: { rumah: "Jumat dipakai arisan", halaman: "Hanya boleh saat sekolah libur" }, hujan: [20, 30, 60, 20, 40, 15, 55],
      adegan: [a("Pulang sekolah", "halaman", 0, 2.5, [0], "Sekar berjalan sendiri di antara teman-temannya."), a("Surat di laci", "rumah", 0, 2, [0], "Sekar menemukan amplop yang sudah menguning."), a("Ibu menghindar", "rumah", 0, 3, [0, 2], "Sekar bertanya, ibunya mengalihkan pembicaraan."), a("Warung langganan", "warung", 0, 3, [0, 2], "Pemilik warung mengenali nama di surat itu."), a("Lelaki di bangku", "warung", 0, 3.5, [0, 1], "Sekar bertemu Pak Darmo tanpa tahu siapa dia."), a("Makan malam", "rumah", 1, 3.5, [0, 1, 2], "Tiga orang, satu meja, tidak ada yang bicara."), a("Yang tidak dikatakan", "rumah", 1, 3, [1, 2], "Ratih dan Darmo akhirnya jujur."), a("Sekar menulis", "rumah", 1, 2, [0], "Sekar menulis balasan sampai larut."), a("Bangku sekolah", "halaman", 0, 3, [0, 1], "Darmo menunggu Sekar pulang."), a("Bapak membaca", "rumah", 0, 2.5, [1], "Darmo membaca surat itu sendirian.")] },
    { id: "warung", judul: "Warung Tengah Malam", jenis: "Komedi", sulit: "Sedang", dana: 12500, singkat: "Warung sepi mendadak viral gara-gara pesanan salah.",
      cerita: "Warung Jono hampir tutup. Satu pesanan yang salah direkam pelanggan, lalu viral. Sekarang semua orang datang, dan Jono tidak bisa mengulang resepnya.",
      tokoh: [t("Jono", "Pemilik warung", 200, null, "jono"), t("Mbak Tin", "Pelanggan setia", 150, [1, 2, 4, 5, 6, 7], "tin"), t("Pak RT", "Ketua RT", 250, [3, 4, 5, 6], "rt"), t("Lisa", "Pembuat konten", 200, [2, 3, 6, 7], "lisa")],
      buka: { warung: [1, 2, 3, 4, 6, 7], rumah: [1, 3, 5, 7], halaman: [6, 7] }, tutup: { warung: "Jumat ada pasar malam", rumah: "Pemilik rumah hanya di rumah hari ganjil", halaman: "Hanya boleh saat sekolah libur" }, hujan: [25, 20, 35, 55, 30, 45, 25],
      adegan: [a("Warung sepi", "warung", 0, 2, [0], "Jono mengusir lalat sepanjang siang."), a("Tagihan", "rumah", 0, 2, [0], "Jono menghitung utang di meja makan."), a("Mbak Tin mengutang", "warung", 0, 2.5, [0, 1], "Utang yang ketujuh bulan ini."), a("Pesanan salah", "warung", 1, 3.5, [0, 3], "Kopi dicampur kuah soto. Lisa merekam."), a("Video viral", "rumah", 1, 2, [3], "Lisa melihat angkanya naik terus."), a("Antrean panjang", "warung", 1, 3.5, [0, 1, 3], "Semua orang mau kopi soto."), a("Resep hilang", "warung", 1, 2.5, [0], "Jono lupa takarannya."), a("Pak RT protes", "warung", 0, 2.5, [0, 2], "Motor parkir sampai depan masjid."), a("Uji resep", "rumah", 0, 3, [0, 1], "Dua puluh gelas, semuanya gagal."), a("Lomba kuliner", "halaman", 0, 3.5, [0, 2, 3], "Jono harus memasak di depan juri."), a("Jujur saja", "halaman", 0, 2, [0, 3], "Jono mengaku itu kesalahan."), a("Warung tengah malam", "warung", 1, 3, [0, 1, 2], "Warung tetap buka, pelanggan tetap datang.")] },
    { id: "lorong", judul: "Lorong Dua", jenis: "Horor", sulit: "Sulit", dana: 11500, singkat: "Tim film sekolah mendengar suara dari lorong kosong.",
      cerita: "Empat siswa menginap di sekolah untuk menyelesaikan film. Dari lorong dua terdengar suara orang membaca dialog mereka, satu kalimat lebih dulu.",
      tokoh: [t("Bagas", "Sutradara muda", 150, [1, 2, 3, 4, 6, 7], "bagas"), t("Naya", "Penata suara", 150, null, "naya"), t("Dewi", "Pemeran utama", 200, [2, 3, 4, 5, 7], "dewi"), t("Pak Karso", "Penjaga sekolah", 250, [1, 3, 5, 6], "karso")],
      buka: { lorong: [1, 3, 4, 6, 7], halaman: [2, 5, 6, 7], warung: [1, 2, 4, 5, 6] }, tutup: { lorong: "Selasa dan Jumat dipakai ujian", halaman: "Hari lain dipakai olahraga", warung: "Warung libur Rabu dan Minggu" }, hujan: [35, 45, 30, 50, 25, 60, 40],
      adegan: [a("Izin menginap", "halaman", 0, 2, [0, 3], "Pak Karso memberi satu syarat."), a("Menyiapkan alat", "lorong", 0, 2.5, [0, 1], "Naya memasang mikrofon di lorong dua."), a("Suara pertama", "lorong", 1, 3, [1], "Ada yang berbisik di headphone."), a("Rekaman diputar", "lorong", 1, 2.5, [0, 1], "Dialog itu belum pernah diambil."), a("Warung depan", "warung", 0, 2.5, [1, 3], "Pak Karso bercerita tentang lorong itu."), a("Dewi tidak percaya", "halaman", 0, 2.5, [0, 2], "Dewi ingin syuting tetap jalan."), a("Satu kalimat lebih dulu", "lorong", 1, 3.5, [0, 2], "Suara itu mendahului dialog Dewi."), a("Lampu padam", "lorong", 1, 3, [0, 1, 2], "Hanya lampu kamera yang menyala."), a("Lari ke halaman", "halaman", 1, 3, [0, 1, 2], "Pintu gerbang terkunci dari luar."), a("Pak Karso datang", "halaman", 1, 2.5, [1, 3], "Ia membawa kaset tahun 1997."), a("Naskah lama", "lorong", 0, 2, [0], "Namanya sudah tertulis di sampul."), a("Pagi hari", "halaman", 0, 2, [1, 2], "Semua orang kembali seperti biasa."), a("Kopi terakhir", "warung", 0, 2, [0, 1], "Kursi ketiga dibiarkan kosong.")] }
  ];

  /* Akibat pilihan: u uang, j jam, s semangat, m mutu. r: peluang gagal dan akibat kalau gagal. */
  function p(tx, e, hasil, r) { return { t: tx, e: e, hasil: hasil, r: r }; }
  F.P = [
    { id: "izin", div: "lokasi", cegah: "izin", judul: "Petugas bertanya soal izin", isi: "Petugas keamanan menghentikan syuting dan meminta surat izin.", aman: "Kamu menunjukkan surat izin. Petugas mengangguk dan pergi.", ajar: "Izin tertulis diurus sebelum syuting, bukan saat ditanya.",
      pil: [p("Urus izinnya sekarang", { u: -350, j: 1 }, "Izin keluar, tetapi satu jam hilang."), p("Pindah ke sudut lain", { j: .5, m: -5 }, "Latarnya kurang cocok dengan naskah."), p("Lanjut diam-diam", {}, "Kali ini tidak ada yang kembali.", { q: .6, e: { j: 2.5, s: -8 }, hasil: "Petugas kembali dan membubarkan kru." })] },
    { id: "sakit", div: "asisten", cegah: "p3k", judul: "Pemain demam", isi: "Salah satu pemain pucat dan badannya panas.", aman: "Obat dan vitamin sudah siap. Pemain istirahat sebentar, lalu kuat lagi.", ajar: "Kesehatan orang lebih penting daripada jadwal.",
      pil: [p("Antar ke klinik", { u: -300, j: 1.5, s: 4 }, "Kru melihat kamu mengutamakan orang."), p("Pakai pemeran pengganti dari belakang", { j: .5, m: -7 }, "Adegan selesai, tetapi wajahnya tidak terlihat."), p("Minta tetap main", { s: -14, m: -9 }, "Aktingnya lemah dan kru kecewa.")] },
    { id: "data", div: "asisten", cegah: "data", judul: "Penyimpanan rusak", isi: "Rekaman terakhir tidak bisa dibuka di laptop.", aman: "Salinan kedua aman. Tidak ada yang hilang.", ajar: "Rekaman disalin ke dua tempat sebelum kartu dikosongkan.",
      pil: [p("Bayar jasa pemulihan data", { u: -650 }, "Rekaman kembali, dompet menipis."), p("Rekam ulang bagian yang hilang", { j: 2, s: -6 }, "Semua mengulang dari awal."), p("Susun dengan gambar yang ada", { m: -11 }, "Cerita jadi melompat di bagian itu.")] },
    { id: "jatuh", div: "uang", cegah: "asuransi", judul: "Lampu utama jatuh", isi: "Tiang lampu tersenggol. Lampunya pecah.", aman: "Asuransi menanggung lampunya. Pengganti datang sebelum adegan berikutnya.", ajar: "Tiang lampu diberi pemberat, dan alat sewaan diasuransikan.",
      pil: [p("Ganti lampunya", { u: -550, j: .25 }, "Lampu pengganti langsung dipasang."), p("Pinjam lampu sekolah", { j: 1.5 }, "Pinjaman datang, waktu terpakai."), p("Pakai cahaya seadanya", { m: -8 }, "Gambar jadi gelap dan berbintik.")] },
    { id: "listrik", div: "lokasi", cegah: "genset", judul: "Listrik padam", isi: "Seluruh lampu mati. Kru berdiri dalam gelap.", aman: "Genset menyala dalam lima menit.", ajar: "Periksa daya listrik saat survei dan siapkan cadangan.", syarat: function (c) { return !c.luar || c.malam; },
      pil: [p("Sewa genset mendadak", { u: -450, j: .5 }, "Mahal, tetapi lampu menyala lagi."), p("Tunggu listrik menyala", { j: 2, s: -4 }, "Dua jam berlalu."), p("Pakai lampu ponsel", { m: -9, s: 2 }, "Seru, tetapi gambarnya kasar.")] },
    { id: "bising", div: "lokasi", judul: "Ada hajatan di sebelah", isi: "Musik dari pengeras suara masuk ke semua mikrofon.", ajar: "Tanyakan jadwal kegiatan warga saat survei lokasi.",
      pil: [p("Datang dengan bingkisan", { u: -150, j: .25, s: 2 }, "Tuan rumah mengecilkan musiknya."), p("Tunggu jeda acara", { j: 1.25 }, "Kru menunggu sambil duduk."), p("Rekam ulang dialog di studio nanti", { u: -100, m: -5 }, "Gerak bibir dan suara tidak selalu pas.")] },
    { id: "makan", div: "uang", judul: "Makan siang belum datang", isi: "Katering salah alamat. Perut kru sudah berbunyi.", ajar: "Jam makan ditulis di lembar panggilan dan dipastikan pagi hari.",
      pil: [p("Beli nasi bungkus terdekat", { u: -250, s: 3 }, "Semua makan tepat waktu."), p("Tunggu katering", { j: .75, s: -4 }, "Makanannya datang, sudah dingin."), p("Kerja dulu, makan nanti", { s: -14, m: -2 }, "Kru melambat dan mudah marah.")] },
    { id: "drone", div: "produser", judul: "Sutradara ingin drone", isi: "\"Satu gambar dari udara saja. Filmnya akan jauh lebih bagus.\"", ajar: "Produser menimbang keinginan kreatif dengan dana yang tersisa.", syarat: function (c) { return c.luar; },
      pil: [p("Sewa drone", { u: -550, m: 6, s: 2 }, "Gambarnya memang indah."), p("Beri 30 menit untuk ide lain", { j: .5, m: 3 }, "Sutradara menemukan sudut dari atap warung."), p("Tolak permintaannya", { s: -4 }, "Sutradara diam sepanjang sore.")] },
    { id: "telat", div: "asisten", judul: "Pemain terlambat", isi: "Bannya bocor. Ia baru sampai setengah jalan.", ajar: "Jam panggilan pemain dibuat lebih awal daripada jam rekam.",
      pil: [p("Pesankan ojek", { u: -75, j: .5 }, "Pemain datang dengan napas terengah."), p("Tunggu sampai datang", { j: 1.25, s: -2 }, "Matahari terus bergerak."), p("Potong dialognya", { m: -6 }, "Adegan jadi terlalu singkat.")] },
    { id: "properti", div: "asisten", judul: "Properti tertinggal", isi: "Benda penting untuk adegan ini masih di rumah penata artistik.", ajar: "Daftar properti per adegan diperiksa malam sebelumnya.",
      pil: [p("Beli yang baru", { u: -120, j: .25 }, "Dapat yang mirip di toko depan."), p("Jemput propertinya", { j: 1 }, "Satu jam di jalan."), p("Ganti dengan benda lain", { m: -4 }, "Penonton yang teliti akan sadar.")] },
    { id: "tengkar", div: "produser", judul: "Dua kru bertengkar", isi: "Penata suara dan penata kamera berebut posisi. Suara mereka meninggi.", ajar: "Masalah kru diselesaikan cepat, tertutup, dan adil.",
      pil: [p("Ajak bicara berdua", { j: .5, s: 6 }, "Keduanya sepakat berbagi tempat."), p("Tegur di depan semua", { s: -11 }, "Suasana jadi dingin."), p("Biarkan saja", { s: -6, m: -3 }, "Bayangan mikrofon masuk ke gambar.")] },
    { id: "sponsor", div: "uang", judul: "Tawaran sponsor kopi", isi: "Sebuah merek menawarkan dana, asal kemasannya terlihat besar di layar.", ajar: "Sponsor boleh, selama tidak mengalahkan cerita.",
      pil: [p("Terima syaratnya", { u: 900, m: -8 }, "Filmnya terasa seperti iklan."), p("Tawar: kemasan tampil wajar", { u: 450, m: -2, j: .25 }, "Kemasan muncul di meja, tidak mencolok."), p("Tolak dengan sopan", { m: 1, s: 2 }, "Cerita tetap utuh.")] },
    { id: "warga", div: "lokasi", judul: "Warga berkerumun", isi: "Puluhan orang menonton dan beberapa masuk ke gambar.", ajar: "Libatkan warga sejak awal supaya mereka ikut menjaga.", syarat: function (c) { return c.luar; },
      pil: [p("Minta bantuan pemuda setempat", { u: -100 }, "Area syuting jadi tertib."), p("Ajak jadi figuran", { j: .5, m: 3, s: 3 }, "Adegannya terasa hidup."), p("Usir semuanya", { s: -4, j: .25 }, "Warga pergi sambil menggerutu.", { q: .4, e: { j: 1.5, s: -8 }, hasil: "Warga tersinggung dan menutup jalan." })] },
    { id: "baju", div: "asisten", judul: "Baju pemain berbeda", isi: "Pencatat adegan sadar: kemarin bajunya biru, hari ini hijau.", ajar: "Foto kontinuitas diambil setiap selesai adegan.",
      pil: [p("Ambil baju yang benar", { j: .75 }, "Gambar kemarin dan hari ini menyambung."), p("Beli baju serupa", { u: -150, m: -1 }, "Dari jauh terlihat sama."), p("Lanjut saja", { m: -8 }, "Penonton bertanya kapan ia ganti baju.")] },
    { id: "lelah", div: "produser", judul: "Kru kelelahan", isi: "Beberapa orang tertidur di balik kotak alat.", ajar: "Kru yang lelah membuat kesalahan dan mudah celaka.", syarat: function (c) { return c.semangat < 62; },
      pil: [p("Istirahat dan traktir minum", { u: -150, j: .5, s: 14 }, "Tawa mulai terdengar lagi."), p("Ucapkan terima kasih satu per satu", { j: .25, s: 7 }, "Kata-kata kecil berarti besar."), p("Minta bekerja lebih cepat", { s: -10, m: -4 }, "Pekerjaan malah makin lambat.")] },
    { id: "aman", div: "asisten", judul: "Gambar berbahaya", isi: "Sutradara ingin kamera di pinggir atap, tanpa pengaman.", ajar: "Tidak ada gambar yang sebanding dengan keselamatan.",
      pil: [p("Ganti dengan sudut aman", { m: -1, s: 4 }, "Kru lega."), p("Sewa pengaman dan pelatih", { u: -300, j: .5, m: 4 }, "Gambarnya dapat, semua selamat."), p("Lakukan cepat-cepat", { m: 4 }, "Berhasil, tetapi semua menahan napas.", { q: .5, e: { u: -800, j: 3, s: -25 }, hasil: "Operator terpeleset dan harus ke rumah sakit." })] },
    { id: "bocor", div: "produser", judul: "Cerita bocor di media sosial", isi: "Seorang kru mengunggah foto adegan akhir.", ajar: "Aturan unggahan disepakati di rapat sebelum syuting.",
      pil: [p("Buat aturan bersama", { j: .25, s: 2 }, "Fotonya dihapus dan semua setuju."), p("Marahi pelakunya", { s: -9 }, "Kru takut bicara."), p("Biarkan sebagai promosi", { s: 2 }, "Banyak yang penasaran.", { q: .5, e: { m: -7 }, hasil: "Akhir cerita sudah diketahui semua orang." })] },
    { id: "lagu", div: "uang", judul: "Lagu terkenal di adegan", isi: "Sutradara ingin lagu populer diputar dari radio.", ajar: "Musik punya pemilik. Pakai yang berizin atau buat sendiri.",
      pil: [p("Bayar izin lagunya", { u: -600, m: 3 }, "Lagunya boleh dipakai."), p("Minta band sekolah membuat lagu", { u: -100, m: 2, s: 3 }, "Lagunya malah lebih cocok."), p("Pakai tanpa izin", { m: 2 }, "Belum ada yang menegur.", { q: .6, e: { u: -900, m: -3 }, hasil: "Pemilik lagu menagih ganti rugi." })] },
    { id: "ulang", div: "produser", judul: "\"Satu kali lagi!\"", isi: "Sutradara belum puas, padahal gambarnya sudah bagus.", ajar: "Tentukan batas pengulangan sebelum adegan dimulai.",
      pil: [p("Beri satu kesempatan", { j: .5, m: 3 }, "Pengambilan terakhir memang terbaik."), p("Cukup, lanjut", { s: 2 }, "Kru bersorak pelan."), p("Ulang sampai sempurna", { j: 1.5, m: 5, s: -8 }, "Pengulangan ke-14. Semua lelah.")] },
    { id: "alih", div: "uang", judul: "Harga sewa naik", isi: "Pemilik tempat menagih lebih dari kesepakatan.", ajar: "Harga dan jam sewa ditulis di surat perjanjian.", cegah: "izin", aman: "Harga sudah tertulis di surat izin. Pemilik tempat setuju.",
      pil: [p("Bayar kekurangannya", { u: -300 }, "Syuting jalan lagi."), p("Tawar dengan kopi dan cerita", { j: .5, u: -100 }, "Harganya turun."), p("Selesaikan cepat lalu pergi", { m: -5, s: -3 }, "Semua terburu-buru.")] }
  ];
  F.TINGKAT = { Latihan: { ket: "Satu kejadian sehari, semua akibat terlihat. Nilai paling tinggi 85.", n: 1, dana: 1.08, hujan: .7, maks: 85 }, Produksi: { ket: "Dua kejadian sehari, sebagian akibat tersembunyi.", n: 2, dana: 1, hujan: 1, maks: 100 }, Krisis: { ket: "Tiga kejadian sehari, dana lebih sedikit, dan lebih sering hujan.", n: 3, dana: .93, hujan: 1.25, maks: 100 } };
  return F;
})();
