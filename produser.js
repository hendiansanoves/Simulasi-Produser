/* Aturan main: perkiraan jadwal, jalannya hari syuting, biaya, dan penilaian. Tidak menyentuh layar. */
window.Produser = (function () {
  "use strict";
  var F = Film, R = { PINDAH: 1.5, GELAP: 17.5, MALAM: 18, BATAS: 12, HENTI: 14, ISTIRAHAT: 10, HARIAN: 450, LEMBUR: 150 };
  function ac(K) { K.s = K.s * 16807 % 2147483647; return (K.s - 1) / 2147483646; }
  function jepit(v, a, b) { return Math.max(a, Math.min(b, v)); }
  R.benih = function (t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 2147483646; return h; };
  R.jam = function (t) { var m = Math.round(t * 60 / 5) * 5, h = Math.floor(m / 60) % 24; return ("0" + h).slice(-2) + "." + ("0" + m % 60).slice(-2); };
  R.lama = function (j) { var m = Math.round(j * 60), h = Math.floor(m / 60); m %= 60; return (h ? h + " jam" : "") + (h && m ? " " : "") + (m || !h ? m + " menit" : ""); };
  R.rp = function (v) { var a = Math.abs(Math.round(v)) * 1000; return (v < 0 ? "-" : "") + "Rp" + String(a).replace(/\B(?=(\d{3})+$)/g, "."); };

  R.baru = function (film, o) {
    o = o || {}; var tk = F.TINGKAT[o.tingkat || "Latihan"], K = { s: R.benih(film.judul + "|" + (o.benih || "1")) + 1, foto: {}, tim: {}, film: film, tingkat: o.tingkat || "Latihan", tk: tk, hari: 1, dana: Math.round(film.dana * tk.dana / 50) * 50, siap: {}, alat: "standar", jadwal: [[], [], [], [], [], [], []], selesai: {}, semangat: 80, mutu: 70, buku: [], catatan: [], harian: [], usai: false, terpakai: {}, selesaiLalu: -99, H: null };
    K.awal = K.uang = K.dana; K.ramalan = film.hujan.map(function (h) { return Math.min(90, Math.round(h * tk.hujan / 5) * 5); }); for (var i = 0; i < 5; i++) ac(K); K.cuaca = K.ramalan.map(function (h) { var q = ac(K) * 100 < h, m = 12 + ac(K) * 5, l = 2 + ac(K) * 1.5; return q ? [m, m + l] : null; }); return K;
  };
  function bayar(K, n, u, jenis) { if (!u) return; K.uang += u; K.buku.push({ hari: K.hari, n: n, u: u, jenis: jenis }); }
  R.biayaSiap = function (K) { return Object.keys(K.siap).reduce(function (s, k) { return s + (K.siap[k] ? F.SIAP[k].harga : 0); }, 0); };
  R.kunciSiap = function (K) { Object.keys(K.siap).forEach(function (k) { if (K.siap[k]) bayar(K, F.SIAP[k].nama, -F.SIAP[k].harga, "Persiapan"); }); K.mutu += F.ALAT[K.alat].mutu + (K.siap.latihan ? 5 : 0); };
  R.boleh = function (K, no, hari) {
    var a = K.film.adegan[no], L = K.film.buka[a.lok], s = []; if (L && L.indexOf(hari) < 0) s.push(F.LOKASI[a.lok].nama + " tutup. " + (K.film.tutup[a.lok] || "") + "."); a.main.forEach(function (m) { if (K.film.tokoh[m].hari.indexOf(hari) < 0) s.push(K.film.tokoh[m].n + " tidak bisa hari " + F.HARI[hari - 1] + "."); }); return s;
  };
  function lamaAdegan(K, a) { return a.jam * (K.semangat < 35 ? 1.25 : K.semangat < 50 ? 1.1 : 1); }
  function lamaSiap(K) { return F.ALAT[K.alat].siap - (K.siap.survei ? .5 : 0); }
  function mulaiJam(K, daftar, akhirLalu) { var siang = daftar.some(function (n) { return !K.film.adegan[n].malam; }); return Math.max(siang ? 7 : 15, akhirLalu + R.ISTIRAHAT - 24); }
  /* perkiraan satu hari sebelum dijalani */
  R.perkiraan = function (K, hari, akhirLalu) {
    var D = K.jadwal[hari - 1].filter(function (n) { return !K.selesai[n]; }), o = { D: D, w: [], galat: [], ingat: [], biaya: 0, akhir: -99, tokoh: [] }; if (!D.length) return o;
    var t = o.mulai = mulaiJam(K, D, akhirLalu === undefined ? -99 : akhirLalu), lok = null, mkn = false, L = {}; t += lamaSiap(K);
    D.forEach(function (n) {
      var a = K.film.adegan[n]; if (lok && lok !== a.lok) t += R.PINDAH; lok = a.lok; L[lok] = 1; if (!mkn && t >= 12 && o.mulai < 11) { t += 1; mkn = true; } if (a.malam && t < R.MALAM) t = R.MALAM; var q = { n: n, a: t }; t += lamaAdegan(K, a); if (!mkn && t > 12.5 && o.mulai < 11 && q.a < 12) { t += 1; mkn = true; } q.b = t; o.w.push(q);
      R.boleh(K, n, hari).forEach(function (s) { o.galat.push("Adegan " + (n + 1) + ": " + s); }); if (!a.malam && t > R.GELAP + .01) o.galat.push("Adegan " + (n + 1) + " butuh cahaya siang, tetapi baru selesai jam " + R.jam(t) + ".");
      a.main.forEach(function (m) { if (o.tokoh.indexOf(m) < 0) o.tokoh.push(m); });
    });
    o.akhir = t; o.kerja = t - o.mulai; if (o.kerja > R.HENTI + .01) o.galat.push("Hari ini " + R.lama(o.kerja) + ". Syuting dihentikan setelah 14 jam."); else if (o.kerja > R.BATAS + .01) o.ingat.push("Lembur " + R.lama(o.kerja - R.BATAS) + ".");
    if (o.mulai > 7 && D.some(function (n) { return !K.film.adegan[n].malam; })) o.ingat.push("Mulai jam " + R.jam(o.mulai) + " karena kru harus istirahat 10 jam."); if (D.some(function (n) { var a = K.film.adegan[n]; return F.LOKASI[a.lok].luar; }) && K.ramalan[hari - 1] >= 45) o.ingat.push("Peluang hujan " + K.ramalan[hari - 1] + "%. Siapkan adegan dalam ruangan.");
    var LL = Object.keys(L); o.pindah = o.w.reduce(function (s, q, i) { return s + (i && K.film.adegan[o.w[i - 1].n].lok !== K.film.adegan[q.n].lok ? 1 : 0); }, 0); o.biaya = R.HARIAN + F.ALAT[K.alat].harga + LL.reduce(function (s, l) { return s + F.LOKASI[l].sewa; }, 0) + o.tokoh.reduce(function (s, m) { return s + K.film.tokoh[m].honor; }, 0) + o.pindah * 100 + Math.max(0, Math.ceil(Math.min(o.kerja, R.HENTI) - R.BATAS)) * R.LEMBUR; return o;
  };
  R.semuaPerkiraan = function (K) { var ak = K.selesaiLalu, r = []; for (var h = 1; h <= 7; h++) { if (h < K.hari) { r.push(null); continue; } var q = R.perkiraan(K, h, ak); r.push(q); ak = q.akhir; } return r; };
  R.sisa = function (K) { return K.film.adegan.map(function (a, i) { return i; }).filter(function (i) { return !K.selesai[i]; }); };
  R.belum = function (K) { var ada = {}; K.jadwal.forEach(function (d) { d.forEach(function (n) { ada[n] = 1; }); }); return R.sisa(K).filter(function (n) { return !ada[n]; }); };
  R.taruh = function (K, n, hari, ke) { K.jadwal.forEach(function (d) { var i = d.indexOf(n); if (i >= 0) d.splice(i, 1); }); if (hari) { var d = K.jadwal[hari - 1]; d.splice(ke === undefined ? d.length : ke, 0, n); } };
  /* jadwal otomatis: kelompokkan lokasi, siang dulu lalu malam */
  R.susun = function (K) {
    for (var h = K.hari; h <= 7; h++) K.jadwal[h - 1] = []; var S = R.belum(K), urut = [];
    function coba(L, h) { var s = K.jadwal[h - 1], ak = h > K.hari ? R.perkiraan(K, h - 1, -99).akhir : K.selesaiLalu; K.jadwal[h - 1] = L; var q = R.perkiraan(K, h, ak); K.jadwal[h - 1] = s; return q; }
    function rapi(L) { return L.slice().sort(function (x, y) { var a = K.film.adegan[x], b = K.film.adegan[y]; return a.malam - b.malam || (a.lok < b.lok ? -1 : a.lok > b.lok ? 1 : x - y); }); }
    S.forEach(function (n) { var k = 0; for (var h = K.hari; h <= 7; h++) if (!R.boleh(K, n, h).length) k++; urut.push([n, k]); }); urut.sort(function (a, b) { return a[1] - b[1] || K.film.adegan[b[0]].jam - K.film.adegan[a[0]].jam; });
    urut.forEach(function (u) { var n = u[0], b = null, a = K.film.adegan[n]; for (var h = K.hari; h <= 7; h++) { var L = K.jadwal[h - 1]; var c = [rapi(L.concat(n))]; c.push(c[0].slice().sort(function (x, y) { var p = K.film.adegan[x], q = K.film.adegan[y]; return p.malam - q.malam || (p.lok > q.lok ? -1 : p.lok < q.lok ? 1 : x - y); })); c.forEach(function (C) { var q = coba(C, h); if (q.galat.length || q.kerja > R.BATAS) return; var nl = q.pindah * 260 + (L.length ? 0 : 900) + q.biaya * .25 + (F.LOKASI[a.lok].luar ? K.ramalan[h - 1] * 5 : 0) + h * 18 + Math.max(0, q.akhir - 22) * 60 + Math.max(0, q.kerja - 9.5) * 120; if (!b || nl < b[0]) b = [nl, h, C]; }); } if (b) K.jadwal[b[1] - 1] = b[2]; });
  };

  /* ---------- hari syuting ---------- */
  R.mulaiHari = function (K) {
    var D = K.jadwal[K.hari - 1].filter(function (n) { return !K.selesai[n]; }), H = K.H = { D: D, i: 0, lok: null, makan: false, hujanSudah: false, L: {}, M: {}, dapat: [], gagal: [], kejadian: [], uang0: K.uang, semangat0: K.semangat, mutu0: K.mutu, siap: false, pindah: 0 };
    if (!D.length) { H.libur = true; return H; } H.t = H.mulai = mulaiJam(K, D, K.selesaiLalu); H.hujan = K.cuaca[K.hari - 1];
    var n = Math.min(K.tk.n, D.length + 1); H.slot = {}; for (var i = 0; i < n; i++) { var s = Math.floor(ac(K) * D.length), c = 0; while (H.slot[s] && c++ < D.length) s = (s + 1) % D.length; H.slot[s] = (H.slot[s] || 0) + 1; } bayar(K, "Makan dan transportasi kru", -R.HARIAN, "Kru"); bayar(K, F.ALAT[K.alat].nama, -F.ALAT[K.alat].harga, "Alat"); return H;
  };
  function konteks(K, a) { return { luar: F.LOKASI[a.lok].luar, malam: a.malam, semangat: K.semangat, hari: K.hari }; }
  function ambilP(K, a) { var c = konteks(K, a), L = F.P.filter(function (p) { return !K.terpakai[p.id] && (!p.syarat || p.syarat(c)); }); if (!L.length) return null; var l = L.filter(function (p) { return p.id === "lelah"; })[0], p = l || L[Math.floor(ac(K) * L.length)]; K.terpakai[p.id] = 1; return p; }
  /* langkah berikutnya di lokasi: dikembalikan ke layar untuk ditampilkan, waktunya sudah dihitung */
  R.langkah = function (K) {
    var H = K.H, a, n; if (H.libur) return { j: "libur" }; if (H.i >= H.D.length) return { j: "habis" }; n = H.D[H.i]; a = K.film.adegan[n];
    var salah = R.boleh(K, n, K.hari); if (salah.length) { H.gagal.push([n, salah[0]]); H.i++; return { j: "lewat", n: n, kata: salah[0] }; }
    if (H.lok !== a.lok) { var dari = H.lok, l = dari ? R.PINDAH : lamaSiap(K), t0 = H.t; if (dari) { bayar(K, "Pindah lokasi", -100, "Lokasi"); H.pindah++; } if (!H.L[a.lok]) { H.L[a.lok] = 1; bayar(K, "Sewa " + F.LOKASI[a.lok].nama.toLowerCase(), -F.LOKASI[a.lok].sewa, "Lokasi"); } H.lok = a.lok; H.t += l; return { j: dari ? "pindah" : "siap", lok: a.lok, dari: t0, lama: l }; }
    if (!H.makan && H.mulai < 11 && H.t >= 12) { H.makan = true; H.t += 1; return { j: "makan", dari: H.t - 1, lama: 1 }; }
    if (a.malam && H.t < R.MALAM) { var g = R.MALAM - H.t; n = H.t; H.t = R.MALAM; return { j: "tunggu", dari: n, lama: g }; }
    if (H.slot[H.i]) { H.slot[H.i]--; var p = ambilP(K, a); if (p) { if (p.cegah && K.siap[p.cegah]) { K.semangat = jepit(K.semangat + 2, 0, 100); K.catatan.push({ hari: K.hari, t: H.t, judul: p.judul, pilih: F.SIAP[p.cegah].nama, aman: true, div: p.div, hasil: p.aman, ajar: p.ajar }); return { j: "aman", p: p }; } return { j: "kejadian", p: p }; } }
    if (H.hujan && F.LOKASI[a.lok].luar && !H.hujanSudah && H.t < H.hujan[1] && H.t + a.jam > H.hujan[0]) { H.hujanSudah = true; if (H.t < H.hujan[0]) H.hujan = [H.t, H.t + H.hujan[1] - H.hujan[0]]; return { j: "kejadian", p: R.hujan(K, n) }; }
    var lm = lamaAdegan(K, a), ak = H.t + lm; if (!a.malam && ak > R.GELAP + .01) { H.gagal.push([n, "Cahaya siang sudah habis."]); H.i++; return { j: "lewat", n: n, kata: "Cahaya siang sudah habis." }; } if (ak - H.mulai > R.HENTI + .01) { H.gagal.push([n, "Kru sudah bekerja 14 jam."]); H.i++; return { j: "lewat", n: n, kata: "Batas kerja 14 jam tercapai." }; }
    a.main.forEach(function (m) { if (!H.M[m]) { H.M[m] = 1; bayar(K, "Honor " + K.film.tokoh[m].n, -K.film.tokoh[m].honor, "Pemain"); } }); n = { j: "adegan", n: H.D[H.i], dari: H.t, lama: lm }; H.t = ak; K.selesai[n.n] = K.hari; H.dapat.push(n.n); H.i++; return n;
  };
  R.hujan = function (K, n) {
    var H = K.H, w = Math.max(.25, H.hujan[1] - H.t), dlm = null, pil, a = K.film.adegan[n]; /* adegan dalam ruangan yang bisa menggantikan */
    var C = H.D.slice(H.i + 1).concat(R.sisa(K).filter(function (q) { return H.D.indexOf(q) < 0; })).filter(function (q) { var b = K.film.adegan[q]; return !F.LOKASI[b.lok].luar && b.malam === a.malam && !R.boleh(K, q, K.hari).length && (b.malam || H.t + R.PINDAH + b.jam <= R.GELAP); }); dlm = C.length ? C[0] : null;
    pil = [{ t: "Tunggu sampai reda", e: { j: w, s: -3 }, hasil: "Hujan reda. Lantai masih basah, tetapi syuting jalan." }]; if (K.siap.tenda) pil.unshift({ t: "Pasang tenda", e: { j: .5, m: -1 }, hasil: "Tenda berdiri dan kamera tetap kering." }); if (dlm !== null) pil.push({ t: "Pindah ke adegan " + (dlm + 1) + " di dalam ruangan", e: {}, ganti: dlm, hasil: "Adegan luar ditunda. Hari ini tetap menghasilkan gambar." }); pil.push({ t: "Tetap syuting kehujanan", e: { s: -13, m: -8 }, hasil: "Kru basah kuyup dan lensa berembun.", r: { q: K.siap.asuransi ? 0 : .35, e: { u: -500, s: -13, m: -8 }, hasil: "Air masuk ke kamera. Kamera harus diperbaiki." } });
    return { id: "hujan", div: "asisten", judul: "Hujan turun", isi: "Adegan " + (n + 1) + " di luar ruangan, dan langit baru cerah sekitar " + R.lama(w) + " lagi.", pil: pil, ajar: "Siapkan adegan dalam ruangan sebagai pengganti pada hari yang rawan hujan." };
  };
  R.pilih = function (K, p, i) {
    var H = K.H, q = p.pil[i], e = q.e, hasil = q.hasil, gagal = false; if (q.r && ac(K) < q.r.q) { e = q.r.e; hasil = q.r.hasil; gagal = true; } if (e.u) bayar(K, p.judul, e.u, e.u > 0 ? "Pemasukan" : "Kejadian"); H.t += e.j || 0; K.semangat = jepit(K.semangat + (e.s || 0), 0, 100); K.mutu = jepit(K.mutu + (e.m || 0), 0, 100);
    if (q.ganti !== undefined) { var x = H.D.indexOf(q.ganti), lain = H.D[H.i]; if (x >= 0) H.D.splice(x, 1); else R.taruh(K, q.ganti, 0); H.D.splice(H.i, 0, q.ganti); void lain; H.hujanSudah = false; }
    H.kejadian.push(p.id); K.catatan.push({ hari: K.hari, t: H.t, judul: p.judul, pilih: q.t, e: e, gagal: gagal, hasil: hasil, div: p.div, ajar: p.ajar }); return { e: e, hasil: hasil, gagal: gagal };
  };
  R.tutupHari = function (K) {
    var H = K.H, r = { hari: K.hari, libur: !!H.libur, dapat: H.dapat, gagal: H.gagal }; if (H.libur) { K.semangat = jepit(K.semangat + 8, 0, 100); K.selesaiLalu = -99; } else {
      var ak = H.t, kj = ak - H.mulai; if (!H.dapat.length && !H.lok) { ak = H.mulai; kj = 0; } var lb = Math.max(0, Math.ceil(kj - R.BATAS - .01)); if (lb) bayar(K, "Lembur " + lb + " jam", -lb * R.LEMBUR, "Kru"); K.semangat = jepit(K.semangat - 5 - Math.max(0, kj - 8) * 2.5 - lb * 3 + (H.D.length && !H.gagal.length ? 2 : -3), 0, 100); K.selesaiLalu = ak; r.mulai = H.mulai; r.akhir = ak; r.lembur = lb; }
    r.belanja = H.uang0 - K.uang; r.uang = K.uang; r.semangat = Math.round(K.semangat); r.mutu = Math.round(K.mutu); K.harian.push(r); K.jadwal[K.hari - 1] = H.libur ? [] : H.dapat.slice(); K.hari++; K.H = null; if (K.hari > 7 || !R.sisa(K).length) K.usai = true; return r;
  };
  /* menyimpan dan melanjutkan produksi di antara dua hari */
  R.simpan = function (K) { var o = {}; Object.keys(K).forEach(function (k) { if (k !== "tk" && k !== "H" && !(k === "film" && K.film.id !== "sendiri")) o[k] = K[k]; }); o.fid = K.film.id; return o; };
  R.pulih = function (o) { var K = Object.assign({}, o); K.film = o.film || F.L.filter(function (f) { return f.id === o.fid; })[0]; K.tk = F.TINGKAT[K.tingkat]; K.H = null; return K.film ? K : null; };
  R.nilai = function (K) {
    var A = K.film.adegan, tot = 0, ok = 0; A.forEach(function (a, i) { tot += a.jam; if (K.selesai[i]) ok += a.jam; }); var s = ok / tot, d = K.uang >= K.dana * .04 ? 1 : K.uang >= 0 ? .85 : Math.max(0, .7 + K.uang / (K.dana * .15)), o = { selesai: Math.round(45 * Math.pow(s, 1.4)), dana: Math.round(20 * d * Math.min(1, s * 1.15)), mutu: Math.round(20 * jepit((K.mutu - 40) / 40, 0, 1) * Math.min(1, s * 1.15)), semangat: Math.round(15 * jepit((K.semangat - 10) / 50, 0, 1) * Math.min(1, s * 1.15)), adegan: Object.keys(K.selesai).length };
    o.total = Math.min(K.tk.maks, s < .999 ? 84 : 100, o.selesai + o.dana + o.mutu + o.semangat); o.gelar = s < .999 ? (s > .8 ? "Film bisa disusun, tetapi ada bagian yang hilang" : "Film belum bisa ditayangkan") : o.total >= 90 ? "Siap diputar di festival" : o.total >= 75 ? "Siap diputar di sekolah" : "Selesai, dengan banyak catatan"; return o;
  };
  return R;
})();
