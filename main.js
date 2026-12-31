/* Layar, papan jadwal, jalannya hari syuting, hasil, dan PDF. */
(function () {
  "use strict";
  var F = Film, R = Produser, A = Adegan, $ = function (i) { return document.getElementById(i); }, mode = "awal", siap = false, siswa = {}, rekor = {}, K = null, vol = .8, skala = 1, jeda = false, cepat = false, tutupP = null, pilihan = null, karya = null;
  var LL = { rumah: "Rumah", warung: "Warung", halaman: "Halaman", lorong: "Lorong" }, HAL = ["lAwal", "lFilm", "lSiap", "lJadwal", "lHasil"];
  function el(t, o, isi) { var e = document.createElement(t); Object.keys(o || {}).forEach(function (k) { if (k === "k") e.className = o[k]; else if (k === "on") e.onclick = o[k]; else if (k === "t") e.textContent = o[k]; else e.setAttribute(k, o[k]); }); (isi || []).forEach(function (x) { if (x) e.append(x); }); return e; }
  function p(t, k) { return el("p", { t: t, k: k || "" }); }
  function simpan(k, v) { try { localStorage.setItem("produser_" + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function ambil(k, d) { try { var v = JSON.parse(localStorage.getItem("produser_" + k)); return v === null ? d : v; } catch (e) { return d; } }
  function hapus(k) { try { localStorage.removeItem("produser_" + k); } catch (e) { /* tidak apa-apa */ } }
  function kunci(j) { return j + "_" + (siswa.nama + "|" + siswa.kelas).toLowerCase(); }
  var tp; function pesan(t, j, l) { var q = $("pesan"); q.textContent = t; q.className = j || ""; q.hidden = false; clearTimeout(tp); tp = setTimeout(function () { q.hidden = true; }, l || Math.max(2200, t.length * 62)); }
  function panel(j, isi, aksi, o) { o = o || {}; $("pJudul").textContent = j; var I = $("pIsi"); I.textContent = ""; isi.forEach(function (x) { if (x) I.append(x); }); var f = $("pAksi"); f.textContent = ""; (aksi || []).forEach(function (q) { f.append(el("button", { k: q[2] ? "utama" : "", t: q[0], on: q[1] })); }); $("pTutup").hidden = !!o.tetap; $("kotak").style.setProperty("--l", (o.l || 760) + "px"); tutupP = o.tutup || null; $("lPanel").hidden = false; I.scrollTop = 0; (f.querySelector(".utama") || $("pTutup")).focus({ preventScroll: true }); }
  function tutup() { $("lPanel").hidden = true; var t = tutupP; tutupP = null; if (t) t(); }
  $("pTutup").onclick = tutup; addEventListener("keydown", function (e) { if (e.key === "Escape") { if (!$("lPanel").hidden && !$("pTutup").hidden) tutup(); else if (pilihan !== null) { pilihan = null; jadwal(); } } });
  function layar(m) { mode = m; HAL.forEach(function (h) { $(h).hidden = h !== { awal: "lAwal", film: "lFilm", siap: "lSiap", jadwal: "lJadwal", hasil: "lHasil" }[m]; }); $("hud").hidden = m !== "syuting"; ukur(); }
  function warna(a) { return "w-" + (F.LOKASI[a.lok].luar ? "e" : "i") + (a.malam ? "m" : "d"); }
  function jenisA(a) { return (F.LOKASI[a.lok].luar ? "luar" : "dalam") + " ruangan, " + (a.malam ? "malam" : "siang"); }
  function pendek(n) { return n.replace(/^(Pak|Bu|Mbak|Mas) /, ""); }
  function siapa(a) { return a.main.map(function (m) { return K.film.tokoh[m].n; }).join(", "); }
  function daftarHari(L) { return L.length === 7 ? "Setiap hari" : L.map(function (h) { return F.HARI[h - 1]; }).join(", "); }

  /* ---------- pilih naskah ---------- */
  var SAMPUL = {};
  function keFilm() {
    layar("film"); Suara.suasana(""); $("siswa").textContent = "Halo, " + siswa.nama + " (" + siswa.kelas + "). Pilih film yang akan kamu produksi."; var U = $("film"), lanjut = ambil(kunci("jalan"), null); U.textContent = "";
    F.L.concat(null).forEach(function (f) {
      var r = rekor[f ? f.id : "sendiri"], ini = lanjut && lanjut.fid === (f ? f.id : "sendiri"), st = ini ? "Lanjutkan hari ke-" + lanjut.hari : r ? "Nilai terakhir " + r.total : "Belum diproduksi", mini = el("span", { k: "strips", "aria-hidden": "true" });
      (f ? f.adegan : (karya || { adegan: [] }).adegan).forEach(function (a) { mini.append(el("i", { k: warna(a) })); });
      U.append(el("li", {}, [el("button", { on: function () { if (ini) tanyaLanjut(lanjut, f); else if (f) buka(f); else kreasi(); } }, [SAMPUL[f ? f.id : "sendiri"] ? el("img", { src: SAMPUL[f ? f.id : "sendiri"], alt: "" }) : null, mini, el("b", { t: f ? f.judul : karya ? karya.judul : "Film Sendiri" }), el("span", { t: f ? f.singkat : karya ? karya.singkat || "Naskah buatanmu sendiri." : "Tulis judul, tokoh, dan adeganmu sendiri, lalu produksi." }), el("small", { t: f ? f.jenis + ". " + f.adegan.length + " adegan, dana " + R.rp(f.dana) + ". " + f.sulit + "." : "Tugas kreasi, dinilai guru." }), el("em", { t: st })])]));
    });
  }
  function tanyaLanjut(o, f) { panel(o.fid === "sendiri" ? o.film.judul : f.judul, [p("Produksi ini berhenti di hari " + F.HARI[o.hari - 1] + ". Sisa dananya " + R.rp(o.uang) + ".")], [["Mulai dari awal", function () { hapus(kunci("jalan")); tutup(); keFilm(); if (f) buka(f); else kreasi(); }], ["Lanjutkan", function () { tutup(); K = R.pulih(o); A.pemeran(K.film.tokoh.map(function (t) { return t.o; })); keJadwal(); }, 1]], { l: 560 }); }
  function pilihTingkat(ganti) { var t = ambil("tingkat", "Latihan"), w = el("div", { k: "pilih" }); if (!F.TINGKAT[t]) t = "Latihan"; ganti(t); Object.keys(F.TINGKAT).forEach(function (n) { w.append(el("button", { "aria-pressed": n === t, on: function () { [].forEach.call(w.children, function (b) { b.setAttribute("aria-pressed", b === this); }, this); simpan("tingkat", n); ganti(n); } }, [el("b", { t: n }), el("small", { t: F.TINGKAT[n].ket })])); }); return w; }
  function formTim(tim) { var w = el("div", { k: "tim", hidden: "" }), lama = ambil("tim", {}); Object.keys(F.DIVISI).forEach(function (d) { var i = el("input", { maxlength: 40, autocomplete: "off", placeholder: "nama siswa" }); i.value = lama[d] || ""; i.oninput = function () { tim[d] = i.value.trim(); }; w.append(el("label", { t: F.DIVISI[d] }, [i])); }); var b = el("button", { "aria-pressed": "false", t: "Main berkelompok", on: function () { var on = w.hidden; w.hidden = !on; b.setAttribute("aria-pressed", on); tim.on = on; [].forEach.call(w.querySelectorAll("input"), function (i) { i.oninput(); }); } }); return [el("div", {}, [b]), w]; }
  function buka(f) {
    var tk = "Latihan", tim = {}, T = formTim(tim); panel(f.judul, [p(f.cerita || "Naskah buatanmu sendiri."), el("p", { t: "Dana " + R.rp(f.dana) + " untuk " + f.adegan.length + " adegan dalam tujuh hari." }), el("h3", { t: "Tingkat kesulitan" }), pilihTingkat(function (t) { tk = t; })].concat(T), [["Siapkan produksi", function () {
      tutup(); K = R.baru(f, { tingkat: tk, benih: String(Date.now() % 1e7) }); if (tim.on) { delete tim.on; K.tim = tim; simpan("tim", tim); } hapus(kunci("jalan")); A.pemeran(f.tokoh.map(function (t) { return t.o; })); keSiap();
    }, 1]], { l: 800 });
  }

  /* ---------- film sendiri ---------- */
  var NAMA_O = { sekar: "Perempuan, kemeja putih", ratih: "Perempuan, kerudung merah muda", tin: "Perempuan, kerudung kuning", naya: "Perempuan, kerudung biru", dewi: "Perempuan, baju merah", lisa: "Perempuan, baju merah muda", darmo: "Laki-laki, jas cokelat", jono: "Laki-laki, kemeja jingga", rt: "Laki-laki, berkacamata", bagas: "Laki-laki, jas hitam", karso: "Laki-laki, topi satpam" };
  function kreasi() {
    var N = ambil(kunci("naskah"), null) || { judul: "", cerita: "", tokoh: [{ n: "", o: "sekar" }, { n: "", o: "bagas" }], adegan: [0, 1, 2, 3].map(function () { return { judul: "", lok: "rumah", malam: false, jam: 2, main: [0] }; }) }, tT = el("div", { k: "tim" }), tA = el("ol", { k: "adeganS" });
    function teks(o, k, ph, mx, br) { var i = el(br ? "textarea" : "input", { maxlength: mx, placeholder: ph, autocomplete: "off", "aria-label": ph }); if (br) i.rows = 2; i.value = o[k]; i.oninput = function () { o[k] = i.value; if (o !== N && k === "n") siapaU(); }; return i; }
    function pil(o, k, L, lb) { var s = el("select", { "aria-label": lb }); L.forEach(function (q) { var e = el("option", { value: String(q[0]), t: q[1] }); if (String(o[k]) === String(q[0])) e.selected = true; s.append(e); }); s.onchange = function () { o[k] = L[s.selectedIndex][0]; }; return s; }
    function siapaU() { [].forEach.call(tA.querySelectorAll(".siapa"), function (w, i) { var a = N.adegan[i]; w.textContent = ""; N.tokoh.forEach(function (t, m) { w.append(el("button", { type: "button", t: t.n.trim() || "Tokoh " + (m + 1), "aria-pressed": a.main.indexOf(m) >= 0, on: function () { var x = a.main.indexOf(m); if (x >= 0) a.main.splice(x, 1); else a.main.push(m); a.main.sort(); this.setAttribute("aria-pressed", x < 0); } })); }); }); }
    function gambar() {
      tT.textContent = ""; N.tokoh.forEach(function (t, i) { tT.append(el("div", { k: "beli" }, [teks(t, "n", "Nama tokoh " + (i + 1), 24), pil(t, "o", Object.keys(NAMA_O).map(function (k) { return [k, NAMA_O[k]]; }), "Penampilan tokoh " + (i + 1)), N.tokoh.length > 1 ? el("button", { type: "button", t: "Hapus tokoh", on: function () { N.tokoh.splice(i, 1); N.adegan.forEach(function (a) { a.main = a.main.filter(function (m) { return m !== i; }).map(function (m) { return m > i ? m - 1 : m; }); }); gambar(); } }) : null])); }); tA.textContent = "";
      N.adegan.forEach(function (a, i) { tA.append(el("li", {}, [el("b", { t: i + 1 }), teks(a, "judul", "Judul adegan " + (i + 1), 32), pil(a, "lok", Object.keys(F.LOKASI).map(function (k) { return [k, F.LOKASI[k].nama]; }), "Lokasi"), pil(a, "malam", [[false, "Siang"], [true, "Malam"]], "Waktu"), pil(a, "jam", [[1.5, "1,5 jam"], [2, "2 jam"], [2.5, "2,5 jam"], [3, "3 jam"], [4, "4 jam"]], "Lama syuting"), el("button", { type: "button", t: "Hapus", "aria-label": "Hapus adegan " + (i + 1), on: function () { if (N.adegan.length < 5) return pesan("Paling sedikit empat adegan."); N.adegan.splice(i, 1); gambar(); } }), el("div", { k: "siapa" })])); }); siapaU();
    }
    gambar(); function selesai() { N.adegan.forEach(function (a) { a.main = a.main.filter(function (m) { return m < N.tokoh.length; }); }); simpan(kunci("naskah"), N); }
    panel("Film Sendiri", [el("label", { t: "Judul film" }, [teks(N, "judul", "contoh: Kaset Terakhir", 34)]), el("label", { t: "Sinopsis" }, [teks(N, "cerita", "Ceritakan filmnya dalam dua atau tiga kalimat.", 260, 1)]), el("h3", { t: "Tokoh" }), tT, el("div", {}, [el("button", { t: "Tambah tokoh", on: function () { if (N.tokoh.length > 4) return pesan("Paling banyak lima tokoh."); N.tokoh.push({ n: "", o: ["ratih", "darmo", "naya"][N.tokoh.length - 2] || "lisa" }); gambar(); } })]), el("h3", { t: "Adegan" }), p("Satu gambar memuat paling banyak tiga tokoh. Tekan nama tokoh yang bermain di setiap adegan."), tA, el("div", {}, [el("button", { t: "Tambah adegan", on: function () { if (N.adegan.length > 13) return pesan("Paling banyak empat belas adegan."); N.adegan.push({ judul: "", lok: "rumah", malam: false, jam: 2, main: [0] }); gambar(); } })])], [["Simpan dan lanjut", function () {
      var s = !N.judul.trim() ? "Isi judul filmnya dulu." : !N.cerita.trim() ? "Tulis sinopsisnya dulu." : N.tokoh.some(function (t) { return !t.n.trim(); }) ? "Semua tokoh perlu nama." : null; N.adegan.some(function (a, i) { if (!s && !a.judul.trim()) s = "Adegan " + (i + 1) + " belum punya judul."; if (!s && !a.main.length) s = "Adegan " + (i + 1) + " belum punya pemain."; return s; }); if (s) return pesan(s, "salah"); var f = racik(N); if (!f) return pesan("Adegannya terlalu padat untuk tujuh hari. Kurangi jumlah atau lamanya.", "salah"); selesai(); karya = f; tutupP = null; tutup(); keFilm(); buka(f);
    }, 1]], { l: 1040, tutup: selesai });
  }
  /* mengubah naskah siswa menjadi film: jadwal pemain, hujan, dan dana dihitung otomatis */
  function racik(N) {
    for (var c = 0; c < 24; c++) {
      var x = R.benih(N.judul + c) + 1, ac = function () { x = x * 16807 % 2147483647; return x / 2147483647; }, f = { id: "sendiri", judul: N.judul.trim(), jenis: "Film sendiri", sulit: "", singkat: N.cerita.trim().slice(0, 90) + (N.cerita.trim().length > 90 ? "…" : ""), cerita: N.cerita.trim(), dana: 99000, buka: {}, tutup: {}, hujan: [0, 0, 0, 0, 0, 0, 0].map(function () { return 10 + Math.floor(ac() * 12) * 5; }), adegan: N.adegan.map(function (a) { return { judul: a.judul.trim(), lok: a.lok, malam: a.malam, jam: a.jam, main: a.main.slice(), isi: "" }; }) };
      f.tokoh = N.tokoh.map(function (t, i) { var h = [1, 2, 3, 4, 5, 6, 7]; if (i && c < 20) { var a = Math.floor(ac() * 7); h.splice(a, 1); if (ac() < .5) h.splice(Math.floor(ac() * 6), 1); } return { n: t.n.trim(), peran: "Pemain", honor: i ? 200 : 150, hari: h, o: t.o }; });
      var k = R.baru(f, { benih: "x" }); R.susun(k); if (R.belum(k).length) continue; f.dana = Math.round((R.semuaPerkiraan(k).reduce(function (s, q) { return s + (q ? q.biaya : 0); }, 0) * 1.14 + 1800) / 100) * 100; return f;
    } return null;
  }

  /* ---------- persiapan ---------- */
  function ramalSisa() { var u = K.uang - R.biayaSiap(K), k = R.pulih(JSON.parse(JSON.stringify(R.simpan(K)))); R.susun(k); return { sisa: u, akhir: u - R.semuaPerkiraan(k).reduce(function (s, q) { return s + (q ? q.biaya : 0); }, 0) }; }
  function keSiap() {
    layar("siap"); $("sJudul").textContent = "Persiapan: " + K.film.judul; $("sKet").textContent = "Belanjakan dana sebelum syuting. Yang tidak disiapkan bisa menjadi masalah di lokasi."; var I = $("siapIsi"); I.textContent = "";
    var al = el("div", { k: "beli" }), sp = el("div", { k: "beli dua" });
    Object.keys(F.ALAT).forEach(function (k) { var a = F.ALAT[k]; al.append(el("button", { "aria-pressed": K.alat === k, on: function () { K.alat = k; Suara.tombol(); [].forEach.call(al.children, function (b) { b.setAttribute("aria-pressed", b === this); }, this); dana(); } }, [el("b", { t: a.nama }), el("span", { t: R.rp(a.harga) }), el("small", { t: a.ket })])); });
    Object.keys(F.SIAP).forEach(function (k) { var a = F.SIAP[k]; sp.append(el("button", { "aria-pressed": !!K.siap[k], on: function () { K.siap[k] = !K.siap[k]; this.setAttribute("aria-pressed", K.siap[k]); Suara.uang(); dana(); } }, [el("b", { t: a.nama }), el("span", { t: R.rp(a.harga) }), el("small", { t: a.ket })])); });
    I.append(el("section", {}, [el("h3", { t: "Alat, sewa per hari syuting" }), al]), el("section", {}, [el("h3", { t: "Persiapan, bayar sekali" }), sp]), el("section", { k: "kal" }, [el("h3", { t: "Ramalan hujan dan hari yang bisa dipakai" }), kalender()])); dana();
    function dana() { var r = ramalSisa(); $("sDana").textContent = "Dana " + R.rp(K.dana) + ". Belanja persiapan " + R.rp(R.biayaSiap(K)) + ". " + (r.akhir >= 0 ? "Setelah biaya syuting, perkiraan sisa untuk kejadian tak terduga " + R.rp(r.akhir) + "." : "Perkiraan biaya syuting melebihi dana sebesar " + R.rp(-r.akhir) + "."); }
  }
  function kalender() {
    var t = el("table", { k: "tbl kalender" }), f = K.film, b = function (n, L) { t.append(el("tr", {}, [el("th", { t: n, scope: "row" })].concat(L))); };
    t.append(el("tr", {}, [el("td", { t: "" })].concat(F.HARI.map(function (h) { return el("th", { t: h, scope: "col" }); })))); b("Hujan", K.ramalan.map(function (h) { return el("td", { t: h + "%", k: h >= 45 ? "basah" : "" }); }));
    function baris(n, L) { b(n, F.HARI.map(function (x, i) { var ok = !L || L.indexOf(i + 1) >= 0; return el("td", { t: ok ? "Bisa" : "Tidak", k: ok ? "" : "tidak" }); })); }
    f.tokoh.forEach(function (q) { baris(q.n, q.hari); }); Object.keys(f.buka).forEach(function (l) { baris(F.LOKASI[l].nama, f.buka[l]); }); return el("div", { k: "tblw" }, [t]);
  }
  $("sKembali").onclick = function () { K = null; keFilm(); };
  $("sLanjut").onclick = function () { R.kunciSiap(K); keJadwal(); if (!ambil("pernah", 0)) { simpan("pernah", 1); cara(); } };

  /* ---------- papan jadwal ---------- */
  function hariIni() { return F.HARI[K.hari - 1]; }
  function keJadwal() { pilihan = null; layar("jadwal"); Suara.suasana(""); if (!simpan(kunci("jalan"), R.simpan(K))) pesan("Memori peramban penuh. Produksi ini tidak tersimpan kalau halaman ditutup."); jadwal(); }
  function strip(n, w, galat) {
    var a = K.film.adegan[n], q = galat && galat.filter(function (s) { return s.indexOf("Adegan " + (n + 1) + " ") === 0 || s.indexOf("Adegan " + (n + 1) + ":") === 0; })[0];
    var b = el("button", { k: "strip " + warna(a) + (pilihan === n ? " pilihan" : "") + (q ? " salah" : ""), "data-n": n, "aria-label": "Adegan " + (n + 1) + ", " + a.judul + ", " + F.LOKASI[a.lok].nama + ", " + jenisA(a) + ", " + R.lama(a.jam) }, [el("b", { t: n + 1 }), el("span", { t: a.judul }), el("small", { t: (w ? R.jam(w.a) + " " : "") + LL[a.lok] + ", " + String(a.jam).replace(".", ",") + " jam" }), el("small", { k: "siapa", t: a.main.map(function (m) { return pendek(K.film.tokoh[m].n); }).join(", ") })]);
    if (K.selesai[n]) { b.disabled = true; b.style.opacity = 1; } else { b.onpointerdown = function (e) { angkat(e, n, b); }; b.onclick = function (e) { e.stopPropagation(); if (geserBaru) return; Suara.tombol(); pilihan = pilihan === n ? null : n; jadwal(); }; } return b;
  }
  function jadwal() {
    var P = R.semuaPerkiraan(K), B = R.belum(K), W = $("minggu"), U = $("belum"), gu = {}; [].forEach.call(document.querySelectorAll("#papan ol"), function (o) { gu[o.dataset.h] = o.scrollTop; });
    $("jJudul").textContent = K.film.judul; $("jKet").textContent = "Hari ke-" + K.hari + " dari 7. Tingkat " + K.tingkat + "."; $("bSaran").hidden = K.tingkat !== "Latihan"; U.textContent = ""; W.textContent = "";
    B.forEach(function (n) { U.append(el("li", {}, [strip(n)])); }); if (!B.length) U.append(el("li", { k: "alasan", t: "Semua adegan sudah punya hari." })); if (pilihan !== null && B.indexOf(pilihan) < 0) U.prepend(el("li", {}, [el("button", { k: "sini", t: "Lepas dari jadwal", on: function () { taruh(pilihan, 0); } })]));
    $("kotakBelum").querySelectorAll(".kunci").forEach(function (x) { x.remove(); }); $("kotakBelum").append(el("div", { k: "kunci" }, [["id", "Dalam, siang"], ["ed", "Luar, siang"], ["im", "Dalam, malam"], ["em", "Luar, malam"]].map(function (q) { return el("span", {}, [el("i", { k: "w-" + q[0] }), q[1]]); })));
    for (var h = 1; h <= 7; h++) (function (h) {
      var q = P[h - 1], lalu = h < K.hari, L = lalu ? K.jadwal[h - 1] : q.D, larang = pilihan !== null && !lalu ? R.boleh(K, pilihan, h) : [], r = lalu ? K.harian[h - 1] : null, o = el("ol", { "data-h": lalu ? "" : h });
      var kol = el("section", { k: "hari" + (lalu ? " lalu" : "") + (h === K.hari ? " kini" : "") + (pilihan !== null && !lalu ? larang.length ? " larang" : " tuju" : ""), "aria-label": F.HARI[h - 1] }, [el("header", {}, [el("h3", { t: F.HARI[h - 1] }), el("p", { k: lalu ? "" : "hujan", t: lalu ? (r.libur ? "Libur" : r.dapat.length + " adegan jadi") : "Hujan " + K.ramalan[h - 1] + "%" }), el("p", { k: !lalu && q.galat.length ? "galat" : "", t: lalu ? (r.libur ? "" : R.jam(r.mulai) + "–" + R.jam(r.akhir)) : L.length ? R.jam(q.mulai) + "–" + R.jam(q.akhir) : "Libur" }), el("p", { k: "biaya", t: lalu ? R.rp(r.belanja) : L.length ? R.rp(q.biaya) : "" })]), o]);
      if (pilihan !== null && !lalu && L.indexOf(pilihan) < 0) o.append(el("li", {}, [larang.length ? p(larang[0], "alasan") : el("button", { k: "sini", t: "Taruh di sini", on: function () { taruh(pilihan, h); } })])); L.forEach(function (n, i) { o.append(el("li", {}, [strip(n, q && q.w[i], q && q.galat)])); }); W.append(kol); if (h === K.hari && innerWidth < 700) kol.scrollIntoView({ block: "nearest", inline: "nearest" });
    })(h);
    [].forEach.call(document.querySelectorAll("#papan ol"), function (o) { o.scrollTop = gu[o.dataset.h] || 0; });
    var biaya = P.reduce(function (s, q) { return s + (q ? q.biaya : 0); }, 0), G = [], sisa = K.uang - biaya; P.forEach(function (q, i) { if (q) q.galat.forEach(function (s) { G.push(F.HARI[i] + ". " + s); }); });
    angka($("jAngka"), [["Dana", R.rp(K.uang)], ["Perkiraan sisa", R.rp(sisa), sisa < 0 ? "minus" : ""], ["Adegan jadi", Object.keys(K.selesai).length + "/" + K.film.adegan.length], ["Semangat", Math.round(K.semangat), "mutu"], ["Mutu", Math.round(K.mutu), "mutu"]]);
    var J = $("jPesan"), a = pilihan !== null && K.film.adegan[pilihan]; J.className = !a && G.length ? "salah" : ""; J.textContent = a ? "Adegan " + (pilihan + 1) + ", " + a.judul + ". " + F.LOKASI[a.lok].nama + ", " + jenisA(a) + ", " + R.lama(a.jam) + ". Pemain: " + siapa(a) + "." : G.length ? G[0] + (G.length > 1 ? " (" + (G.length - 1) + " masalah lain)" : "") : B.length ? B.length + " adegan belum dijadwalkan. Seret strip ke salah satu hari, atau ketuk strip lalu ketuk harinya." : "Semua adegan sudah dijadwalkan.";
    var ada = P[K.hari - 1].D.length; $("bHari").textContent = ada ? "Mulai syuting " + hariIni() : "Liburkan " + hariIni();
  }
  function angka(D, L) { D.textContent = ""; L.forEach(function (q) { D.append(el("div", { k: q[2] === "mutu" ? "mutu" : "" }, [el("dt", { t: q[0] }), el("dd", { t: q[1], k: q[2] || "" })])); }); }
  function taruh(n, h, ke) { R.taruh(K, n, h, ke); pilihan = null; Suara.tempel(); jadwal(); }
  /* menyeret strip */
  var geserBaru = false;
  function angkat(e, n, b) {
    if (e.button) return; var x0 = e.clientX, y0 = e.clientY, g = null, r = b.getBoundingClientRect(), tj = null; geserBaru = false;
    function kolom(ev) { var t = document.elementFromPoint(ev.clientX, ev.clientY), s = t && t.closest("#papan section"); return s && s.querySelector("ol").dataset.h !== "" ? s : null; }
    function gerak(ev) {
      if (!g) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 7) return; g = b.cloneNode(true); g.classList.add("angkat"); g.style.width = r.width + "px"; document.body.append(g); b.classList.add("asal"); geserBaru = true; [].forEach.call($("minggu").children, function (s, i) { if (i + 1 >= K.hari) s.classList.add(R.boleh(K, n, i + 1).length ? "larang" : "tuju"); }); }
      g.style.left = ev.clientX - (x0 - r.left) + "px"; g.style.top = ev.clientY - (y0 - r.top) + "px"; var k = kolom(ev); if (k !== tj) { if (tj) tj.classList.remove("di"); tj = k; if (tj) tj.classList.add("di"); }
    }
    function lepas(ev) {
      removeEventListener("pointermove", gerak); removeEventListener("pointerup", lepas); removeEventListener("pointercancel", lepas); if (!g) return; g.remove(); setTimeout(function () { geserBaru = false; }, 60); if (ev.type === "pointercancel" || !tj) { jadwal(); return; }
      var o = tj.querySelector("ol"), h = +o.dataset.h, ke = 0; [].forEach.call(o.querySelectorAll(".strip"), function (s) { if (+s.dataset.n === n) return; var q = s.getBoundingClientRect(); if (ev.clientY > q.top + q.height / 2) ke++; }); var s = h ? R.boleh(K, n, h) : []; taruh(n, h, h ? ke : undefined); if (s.length) pesan(s[0], "salah");
    }
    addEventListener("pointermove", gerak); addEventListener("pointerup", lepas); addEventListener("pointercancel", lepas);
  }
  $("bSaran").onclick = function () { R.susun(K); pilihan = null; Suara.tempel(); jadwal(); };
  function naskah() {
    var f = K.film, t = el("table", { k: "tbl" }), l = el("table", { k: "tbl" }), a = el("table", { k: "tbl" });
    t.append(el("tr", {}, [el("th", { t: "Pemain" }), el("th", { t: "Bisa hadir" }), el("th", { t: "Honor per hari", k: "n" })])); f.tokoh.forEach(function (q) { t.append(el("tr", {}, [el("td", { t: q.n + ", " + q.peran.toLowerCase() }), el("td", { t: daftarHari(q.hari) }), el("td", { t: R.rp(q.honor), k: "n" })])); });
    l.append(el("tr", {}, [el("th", { t: "Lokasi" }), el("th", { t: "Bisa dipakai" }), el("th", { t: "Sewa per hari", k: "n" })])); Object.keys(F.LOKASI).filter(function (k) { return f.adegan.some(function (x) { return x.lok === k; }); }).forEach(function (k) { l.append(el("tr", {}, [el("td", { t: F.LOKASI[k].nama }), el("td", { t: daftarHari(f.buka[k] || [1, 2, 3, 4, 5, 6, 7]) + (f.tutup[k] ? ". " + f.tutup[k] + "." : "") }), el("td", { t: R.rp(F.LOKASI[k].sewa), k: "n" })])); });
    a.append(el("tr", {}, [el("th", { t: "Adegan" }), el("th", { t: "Tempat dan waktu" }), el("th", { t: "Pemain" }), el("th", { t: "Lama", k: "n" })])); f.adegan.forEach(function (q, i) { a.append(el("tr", {}, [el("td", { t: (i + 1) + ". " + q.judul }), el("td", { t: LL[q.lok] + ", " + (q.malam ? "malam" : "siang") }), el("td", { t: siapa(q) }), el("td", { t: R.lama(q.jam), k: "n" })])); });
    panel("Naskah dan jadwal pemain", [p(f.cerita), el("div", { k: "tblw" }, [t]), el("div", { k: "tblw" }, [l]), el("div", { k: "tblw" }, [a])], [], { l: 900 });
  }
  $("bNaskah").onclick = naskah;
  $("bCek").onclick = function () {
    var P = R.semuaPerkiraan(K), U = el("ul", { k: "peringatan" }), B = R.belum(K), n = 0; P.forEach(function (q, i) { if (!q) return; q.galat.concat(q.ingat).forEach(function (s, x) { n++; U.append(el("li", {}, [el("b", { t: F.HARI[i] + (x < q.galat.length ? ", harus diperbaiki" : ", perhatikan") }), s])); }); });
    panel("Periksa jadwal", [B.length ? p(B.length + " adegan belum dijadwalkan: " + B.map(function (x) { return x + 1; }).join(", ") + ".") : null, n ? U : p(B.length ? "Hari yang sudah diisi tidak punya masalah." : "Tidak ada masalah. Jadwal siap dijalankan.")], [], { l: 700 });
  };
  $("bHari").onclick = function () {
    var q = R.semuaPerkiraan(K)[K.hari - 1], s = []; if (!q.D.length) s.push(hariIni() + " tidak ada syuting. Kru beristirahat, tetapi jatah hari berkurang satu."); q.galat.forEach(function (x) { s.push(x); });
    if (s.length) panel(q.D.length ? "Jadwal " + hariIni() + " bermasalah" : "Liburkan " + hariIni() + "?", s.map(function (x) { return p(x); }), [[q.D.length ? "Perbaiki jadwal" : "Kembali", tutup, q.D.length ? 1 : 0], [q.D.length ? "Tetap syuting" : "Liburkan", function () { tutup(); mulaiSyuting(); }, q.D.length ? 0 : 1]], { l: 600 }); else mulaiSyuting();
  };

  /* ---------- hari syuting ---------- */
  var S = null;
  function mulaiSyuting() {
    pilihan = null; var H = R.mulaiHari(K); if (H.libur) return tutupHari(); S = { l: null, u: 0, d: 0, jam: H.t, jamA: -9, basah: null, tenda: false, foto: null, tunggu: false }; jeda = false; $("bJeda").setAttribute("aria-pressed", false); $("bJeda").textContent = "Jeda"; $("kartu").hidden = true; layar("syuting"); $("hHari").textContent = "Lembar kerja " + hariIni() + ", hari ke-" + K.hari; var a = K.film.adegan[H.D[0]]; A.lokasi(a.lok); A.tenda(false); siapkanAdegan(H.D[0]); maju1();
  }
  function siapkanAdegan(n) { var a = K.film.adegan[n]; A.adegan({ no: n + 1, main: a.main.map(function (m) { return K.film.tokoh[m].o; }) }); A.papan(K.film.judul, n + 1, 1 + (n * 5 + K.hari) % 3); }
  function kabar(t) { $("kT").textContent = t; }
  function maju1() {
    var H = K.H, l = R.langkah(K), a; S.l = l; S.u = 0; S.foto = null; if (l.j === "habis") return tutupHari();
    if (l.j === "kejadian") { S.d = 1e9; S.jam = H.t; kartu(l.p); lembar(); return; }
    if (l.j === "siap") { A.lokasi(l.lok); siapkanAdegan(H.D[H.i]); kabar("Menyiapkan lampu, kamera, dan suara di " + F.LOKASI[l.lok].nama.toLowerCase() + "."); S.d = 3.6; }
    if (l.j === "pindah") { S.tenda = false; A.lokasi(l.lok); A.tenda(false); siapkanAdegan(H.D[H.i]); kabar("Pindah lokasi ke " + F.LOKASI[l.lok].nama.toLowerCase() + ", " + R.lama(l.lama) + "."); S.d = 3.2; }
    if (l.j === "makan") { kabar("Kru istirahat makan siang."); S.d = 2.2; } if (l.j === "tunggu") { kabar("Menunggu gelap untuk adegan malam."); S.d = 2.4; }
    if (l.j === "aman") { kabar(l.p.judul + ". " + l.p.aman); Suara.aman(); S.d = 4.6; l.dari = H.t; l.lama = 0; }
    if (l.j === "lewat") { kabar("Adegan " + (l.n + 1) + " batal. " + l.kata); Suara.gagal(); S.d = 3.4; l.dari = H.t; l.lama = 0; }
    if (l.j === "adegan") { a = K.film.adegan[l.n]; siapkanAdegan(l.n); kabar("Adegan " + (l.n + 1) + ", " + a.judul + (a.isi ? ". " + a.isi : ".")); S.d = 7.2; S.klap = false; }
    lembar();
  }
  function lembar() {
    var H = K.H, U = $("hAdegan"), kini = S.l && S.l.j === "adegan" ? S.l.n : H.D[H.i]; U.textContent = ""; H.D.forEach(function (n) { var a = K.film.adegan[n], g = H.gagal.some(function (q) { return q[0] === n; }), jadi = H.dapat.indexOf(n) >= 0 && !(S.l.j === "adegan" && S.l.n === n); U.append(el("li", { k: warna(a) + (n === kini && !g ? " kini" : "") + (g ? " lewat" : "") }, [el("b", { t: n + 1 }), el("span", { t: a.judul }), el("small", { t: jadi ? "Jadi" : g ? "Batal" : LL[a.lok] })])); }); var k = U.querySelector(".kini"); if (k) U.scrollTop = k.offsetTop - U.offsetTop - U.clientHeight / 3;
    var D = $("hAngka"); D.textContent = ""; D.append(el("dt", { t: "Sisa dana" }), el("dd", { t: R.rp(K.uang), k: K.uang < 0 ? "turun" : "" })); [["Semangat kru", K.semangat], ["Mutu gambar", K.mutu]].forEach(function (q) { var i = el("i"); i.style.width = q[1] + "%"; D.append(el("dt", { t: q[0] }), el("dd", { t: Math.round(q[1]) }), el("span", { k: "batang" + (q[1] < 45 ? " rendah" : "") }, [i])); });
  }
  function dampak(e, semua, hasil) { var L = []; if (e.u) L.push([(e.u > 0 ? "+" : "") + R.rp(e.u), e.u > 0]); if (e.j) L.push([(hasil ? "+" : "") + R.lama(e.j), false]); if (semua) { if (e.s) L.push(["Semangat " + (e.s > 0 ? "+" : "") + e.s, e.s > 0]); if (e.m) L.push(["Mutu " + (e.m > 0 ? "+" : "") + e.m, e.m > 0]); } return L; }
  function kartu(q) {
    var div = F.DIVISI[q.div], nm = K.tim[q.div], C = $("cPil"), lat = K.tingkat === "Latihan"; Suara.kejadian(); $("kabar").hidden = true; $("cDiv").textContent = nm ? "Keputusan " + nm + ", " + div.toLowerCase() : "Keputusan " + div.toLowerCase(); $("cJudul").textContent = q.judul; $("cIsi").textContent = q.isi; C.textContent = "";
    q.pil.forEach(function (o, i) { var d = dampak(o.e, lat).map(function (x) { return x[0]; }); if (o.r && o.r.q && lat) d.push("ada risiko"); if (o.ganti !== undefined) d.push("pindah lokasi"); C.append(el("button", { on: function () { putuskan(q, i); } }, [el("span", { t: o.t }), el("small", { t: d.join(", ") || (lat ? "Tanpa biaya" : "") })])); });
    $("kartu").hidden = false; $("kartu").scrollTop = 0;
  }
  function putuskan(q, i) {
    var r = R.pilih(K, q, i), C = $("cPil"), D = dampak(r.e, true, true); if (q.id === "hujan" && /tenda/i.test(q.pil[i].t)) { S.tenda = true; A.tenda(true); } S.jam = K.H.t; if (r.gagal) Suara.gagal(); else if (r.e.u) Suara.uang(); else Suara.tombol(); $("cJudul").textContent = q.pil[i].t; $("cIsi").textContent = r.hasil; C.textContent = "";
    if (D.length) C.append(el("p", { k: "akibat" }, D.map(function (x) { return el("span", { k: x[1] ? "naik" : "turun", t: x[0] }); }))); if (q.ajar) C.append(p(q.ajar)); C.append(el("button", { k: "utama", t: "Lanjut syuting", on: function () { $("kartu").hidden = true; $("kabar").hidden = false; maju1(); } })); lembar(); C.lastChild.focus({ preventScroll: true });
  }
  function tutupHari() {
    var hari = hariIni(), H = K.H, uang0 = K.buku.length, r = R.tutupHari(K); S = null; var I = [], B = K.buku.filter(function (b) { return b.hari === r.hari && b.jenis !== "Persiapan"; }), t = el("table", { k: "tbl" });
    if (r.libur) I.push(p("Kru beristirahat. Semangat naik menjadi " + r.semangat + ".")); else {
      I.push(p(r.dapat.length ? "Adegan yang jadi: " + r.dapat.map(function (n) { return n + 1; }).join(", ") + ". Kru bekerja jam " + R.jam(r.mulai) + " sampai " + R.jam(r.akhir) + (r.lembur ? ", termasuk lembur " + r.lembur + " jam" : "") + "." : "Tidak ada adegan yang jadi hari ini.")); if (r.gagal.length) { I.push(el("h3", { t: "Batal hari ini" })); var U = el("ul", { k: "peringatan" }); r.gagal.forEach(function (g) { U.append(el("li", {}, [el("b", { t: "Adegan " + (g[0] + 1) + ", " + K.film.adegan[g[0]].judul }), g[1] + " Adegan ini kembali ke kotak belum dijadwalkan."])); }); I.push(U); }
      t.append(el("tr", {}, [el("th", { t: "Pengeluaran" }), el("th", { t: "Jumlah", k: "n" })])); var g = {}; B.forEach(function (b) { g[b.n] = (g[b.n] || 0) + b.u; }); Object.keys(g).forEach(function (n) { t.append(el("tr", {}, [el("td", { t: n }), el("td", { k: "n", t: R.rp(-g[n]) })])); }); t.append(el("tr", {}, [el("th", { t: "Sisa dana" }), el("th", { t: R.rp(K.uang), k: "n" })])); I.push(el("div", { k: "tblw" }, [t]));
      I.push(p("Semangat kru " + Math.round(H.semangat0) + " menjadi " + r.semangat + ". Mutu gambar " + Math.round(H.mutu0) + " menjadi " + r.mutu + "."));
    } void uang0;
    if (r.dapat.length) Suara.aman(); if (K.usai) return panel("Laporan " + hari, I, [["Lihat hasil film", function () { tutup(); hasil(); }, 1]], { l: 640, tetap: true });
    if (r.libur) { keJadwal(); pesan(hari + " libur. Semangat kru menjadi " + r.semangat + "."); return; } layar("jadwal"); keJadwal(); panel("Laporan " + hari, I, [["Atur jadwal " + hariIni(), tutup, 1]], { l: 640 });
  }
  $("bCepat").onclick = function () { cepat = !cepat; this.setAttribute("aria-pressed", cepat); };
  $("bJeda").onclick = function () { jeda = !jeda; this.setAttribute("aria-pressed", jeda); this.textContent = jeda ? "Lanjut" : "Jeda"; Suara.jeda(jeda); };
  function volume() { var i = el("input", { type: "range", min: 0, max: 100, value: Math.round(vol * 100), "aria-label": "Volume" }); i.oninput = function () { vol = i.value / 100; Suara.volume(vol); simpan("vol", +i.value + 1); }; return el("label", { t: "Volume" }, [i]); }
  function menu() { var sy = mode === "syuting"; panel("Menu", [volume(), p(sy ? "Kalau keluar sekarang, produksi dilanjutkan lagi dari pagi hari ini." : "Produksi ini tersimpan di perangkat ini.")], [["Keluar ke daftar naskah", function () { tutup(); $("kartu").hidden = true; S = null; K = null; keFilm(); }], ["Cara bermain", cara], ["Kembali", tutup, 1]], { l: 600 }); }
  $("bMenu").onclick = $("bMenuJ").onclick = menu;
  function cara() { var U = el("ol", { k: "langkah" }); ["Belanjakan sebagian dana untuk persiapan. Izin, tenda, dan penyimpanan ganda mencegah masalah di lokasi.", "Susun strip adegan ke tujuh hari. Kelompokkan adegan yang lokasinya sama, dan perhatikan hari hadir pemain serta peluang hujan.", "Adegan siang harus selesai sebelum jam 17.30. Kerja lebih dari 12 jam kena lembur, dan 14 jam dihentikan.", "Saat syuting, putuskan setiap kejadian. Pilihanmu mengubah dana, waktu, semangat kru, dan mutu gambar.", "Adegan yang batal dijadwalkan lagi pada malam harinya. Film selesai kalau semua adegan jadi sebelum Minggu berakhir."].forEach(function (s) { U.append(el("li", {}, [el("span", { t: s })])); }); panel("Cara bermain", [U, p("Nilai: 45 untuk adegan yang selesai, 20 dana, 20 mutu gambar, dan 15 semangat kru.")], [["Mengerti", tutup, 1]], { l: 760 }); }
  $("bCara").onclick = cara;

  /* ---------- hasil ---------- */
  var kH = null;
  function hasil() { var n = R.nilai(K); rekor[K.film.id] = { total: n.total, tingkat: K.tingkat, K: R.simpan(K), tgl: Date.now() }; if (!simpan(kunci("rekor"), rekor)) pesan("Memori peramban penuh. Unduh PDF sekarang supaya hasilnya tidak hilang.", "salah", 6000); hapus(kunci("jalan")); lihatHasil(K); if (n.selesai > 40) { Suara.selesai(); Suara.suasana("musik"); setTimeout(function () { if (mode === "hasil") Suara.suasana(""); }, 45000); } }
  function butir(n) { return [["Adegan selesai", n.selesai, 45], ["Pengelolaan dana", n.dana, 20], ["Mutu gambar", n.mutu, 20], ["Semangat kru", n.semangat, 15]]; }
  function perJenis(k) { var g = {}; k.buku.forEach(function (b) { g[b.jenis] = (g[b.jenis] || 0) + b.u; }); return Object.keys(g).map(function (j) { return [j, g[j]]; }).sort(function (a, b) { return a[1] - b[1]; }); }
  function lihatHasil(k) {
    kH = k; var n = R.nilai(k), f = k.film, sendiri = f.id === "sendiri"; layar("hasil"); $("rJudul").textContent = f.judul; $("rKet").textContent = "Tingkat " + k.tingkat + ". " + n.adegan + " dari " + f.adegan.length + " adegan jadi dalam " + k.harian.length + " hari."; var I = $("rIsi"), U = el("ul", { k: "butir" }), T = el("table", { k: "tbl" }), G = el("div", { k: "foto" }), L = el("ul", { k: "log" }); I.textContent = "";
    butir(n).forEach(function (q) { var i = el("i"); i.style.width = q[1] / q[2] * 100 + "%"; U.append(el("li", {}, [el("span", { t: q[0] }), el("b", { t: q[1] + "/" + q[2] }), el("span", { k: "batang" + (q[1] / q[2] < .5 ? " rendah" : "") }, [i])])); });
    perJenis(k).forEach(function (q) { T.append(el("tr", {}, [el("td", { t: q[0] }), el("td", { k: "n", t: q[1] > 0 ? "+" + R.rp(q[1]) : R.rp(-q[1]) })])); }); T.append(el("tr", {}, [el("th", { t: "Sisa dana" }), el("th", { k: "n", t: R.rp(k.uang) })]));
    f.adegan.forEach(function (a, i) { G.append(el("figure", {}, [k.foto[i] ? el("img", { src: k.foto[i], alt: "Adegan " + (i + 1) }) : el("span", { k: "kosong" }), el("figcaption", { t: (i + 1) + ". " + a.judul + (k.selesai[i] ? "" : " (tidak jadi)") })])); });
    k.catatan.forEach(function (c) { L.append(el("li", {}, [el("span", { t: F.HARI[c.hari - 1] }), el("div", {}, [el("b", { t: c.judul + ": " + (c.aman ? "sudah dicegah dengan " + c.pilih.toLowerCase() : c.pilih.charAt(0).toLowerCase() + c.pilih.slice(1)) }), p(c.hasil + (c.ajar ? " " + c.ajar : ""))])])); });
    I.append(el("section", {}, [el("div", { k: "total", t: n.total }), el("p", { k: "gelar", t: n.gelar + "." + (sendiri ? " Cerita dan kreasinya dinilai guru." : "") }), U, el("h3", { t: "Pemakaian dana" }), T]), el("section", {}, [el("h3", { t: "Gambar film" }), G, el("h3", { t: "Keputusan selama syuting" }), k.catatan.length ? L : p("Tidak ada kejadian.")])); I.scrollTop = 0;
  }
  $("rLagi").onclick = function () { K = null; keFilm(); }; $("rPdf").onclick = function () { unduh(kH); };
  $("bLapor").onclick = function () { var L = Object.keys(rekor); panel("Laporan produksi", L.length ? [el("div", { k: "beli" }, L.map(function (i) { var r = rekor[i], k = R.pulih(r.K); return el("button", { on: function () { tutup(); K = k; lihatHasil(k); } }, [el("b", { t: k.film.judul }), el("span", { t: "Nilai " + r.total }), el("small", { t: "Tingkat " + r.tingkat + ", " + new Date(r.tgl).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) + ". Buka untuk melihat hasil dan mengunduh PDF." })]); }))] : [p("Belum ada film yang selesai diproduksi.")], [], { l: 640 }); };
  $("bLayar").onclick = function () { var d = document, e = d.documentElement; if (d.fullscreenElement) d.exitFullscreen(); else if (e.requestFullscreen) e.requestFullscreen().catch(function () { pesan("Layar penuh tidak tersedia di perangkat ini."); }); else pesan("Layar penuh tidak tersedia di perangkat ini."); };
  $("bKeluar").onclick = function () { layar("awal"); latar(); };

  /* ---------- PDF ---------- */
  function skrip(q) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = q; s.onload = ok; s.onerror = no; document.head.append(s); }); }
  function pdf(k) {
    var d = new jspdf.jsPDF({ unit: "mm", format: "a4" }), f = k.film, n = R.nilai(k), hal = 1, y, tx = function (s, x, y, z, b, c, o) { d.setFont("helvetica", b ? "bold" : "normal"); d.setFontSize(z); d.setTextColor(c || 25); d.text(String(s).replace(/–/g, "-").replace(/…/g, "..."), x, y, o); }, ka = { align: "right" }, garis = function (y, c) { d.setDrawColor(c || 205); d.line(15, y, 195, y); };
    function para(s, x, y, w, z, b, c, mx) { d.setFont("helvetica", b ? "bold" : "normal"); d.setFontSize(z); var L = d.splitTextToSize(String(s), w); if (mx && L.length > mx) { L = L.slice(0, mx); L[mx - 1] = L[mx - 1].replace(/.{3}$/, "..."); } d.setTextColor(c || 25); d.text(L, x, y); return L.length * z * .44; }
    function lagi() { d.addPage(); hal++; tx(f.judul + ", " + siswa.nama, 15, 15, 9.5, 0, 80); garis(18); y = 28; }
    d.addImage(BAHAN.logo, "PNG", 15, 12, 19, 18.6); tx("SMK Negeri 7 Surakarta", 39, 19, 12, 1); tx("Broadcasting dan Perfilman", 39, 25, 10.5, 0, 70); tx("Laporan Produksi Film", 15, 44, 20, 1); tx(siswa.nama + ", " + siswa.kelas, 15, 51.5, 12); tx(new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }), 15, 57.5, 10.5, 0, 70); tx(n.total, 195, 52, 42, 1, 25, ka); tx("Nilai, tingkat " + k.tingkat, 195, 58.5, 10, 0, 70, ka);
    y = 70; tx(f.judul, 15, y, 16, 1); y += 6; y += para(f.cerita, 15, y, 180, 10.5, 0, 50, 5) + 2; var tm = Object.keys(k.tim).filter(function (q) { return k.tim[q]; }); if (tm.length) y += para("Tim: " + tm.map(function (q) { return k.tim[q] + " (" + F.DIVISI[q].toLowerCase() + ")"; }).join(", ") + ".", 15, y, 180, 10.5, 0, 50, 2) + 2;
    y += 4; butir(n).forEach(function (q, i) { var x = 15 + i * 46; tx(q[0], x, y, 9.5, 0, 70); tx(q[1] + "/" + q[2], x, y + 7, 15, 1); }); y += 17; tx("Jadwal yang terlaksana", 15, y, 13, 1); y += 7; ["Hari", "Jam kerja", "Adegan yang jadi", "Pengeluaran", "Semangat"].forEach(function (s, i) { tx(s, [15, 38, 66, 172, 195][i], y, 9.5, 1, 25, i > 2 ? ka : {}); }); garis(y + 2.2, 25); y += 7.5;
    k.harian.forEach(function (r) { tx(F.HARI[r.hari - 1], 15, y, 10.5, 1); tx(r.libur ? "Libur" : R.jam(r.mulai) + "-" + R.jam(r.akhir), 38, y, 10.5); tx(r.libur ? "" : R.rp(r.belanja), 172, y, 10.5, 0, 25, ka); tx(r.semangat, 195, y, 10.5, 0, 25, ka); var h = para(r.dapat.length ? r.dapat.map(function (a) { return (a + 1) + ". " + f.adegan[a].judul; }).join(", ") : r.libur ? "" : "Tidak ada", 66, y, 78, 10, 0, 25, 4); y += Math.max(6, h + 1.5); garis(y - 2); y += 3.5; });
    y += 5; if (y > 205) lagi(); tx("Pemakaian dana", 15, y, 13, 1); y += 7; tx("Dana awal", 15, y, 10.5); tx(R.rp(k.dana), 110, y, 10.5, 0, 25, ka); y += 5.6; perJenis(k).forEach(function (q) { tx(q[0], 15, y, 10.5); tx((q[1] > 0 ? "+" : "") + R.rp(q[1]), 110, y, 10.5, 0, 25, ka); y += 5.6; }); d.setDrawColor(25); d.line(15, y - 3.6, 110, y - 3.6); tx("Sisa dana", 15, y + 1, 10.5, 1); tx(R.rp(k.uang), 110, y + 1, 10.5, 1, 25, ka); var py = y - 5.6 * (perJenis(k).length + 1); tx("Persiapan yang dibeli", 122, py, 10.5, 1); para((Object.keys(k.siap).filter(function (q) { return k.siap[q]; }).map(function (q) { return F.SIAP[q].nama; }).join(", ") || "Tidak ada") + ". " + F.ALAT[k.alat].nama + ".", 122, py + 5.6, 73, 10, 0, 50, 6);
    lagi(); tx("Gambar film", 15, y, 13, 1); y += 6; var ko = f.adegan.length > 9 ? 4 : 3, lb = (180 - (ko - 1) * 5) / ko, tg = lb * 9 / 16; f.adegan.forEach(function (a, i) { var x = 15 + i % ko * (lb + 5), yy = y + Math.floor(i / ko) * (tg + 17); if (k.foto[i]) d.addImage(k.foto[i], "JPEG", x, yy, lb, tg, undefined, "FAST"); else { d.setFillColor(232, 236, 233); d.rect(x, yy, lb, tg, "F"); tx("Tidak jadi", x + lb / 2, yy + tg / 2 + 1, 10, 0, 90, { align: "center" }); } var hj = para((i + 1) + ". " + a.judul, x, yy + tg + 4.2, lb, 9, 1, 25, 2) - 3.96; tx(LL[a.lok] + ", " + (a.malam ? "malam" : "siang") + (k.selesai[i] ? ", " + F.HARI[k.selesai[i] - 1] : ""), x, yy + tg + 8.2 + hj, 8.4, 0, 80); }); kotakGuru(236);
    lagi(); tx("Keputusan selama syuting", 15, y, 13, 1); y += 7; k.catatan.forEach(function (c) { if (y > 262) { lagi(); } tx(F.HARI[c.hari - 1], 15, y, 10, 1); var s = c.judul + ": " + (c.aman ? "dicegah dengan " + c.pilih.toLowerCase() : c.pilih.charAt(0).toLowerCase() + c.pilih.slice(1)) + "."; var h = para(s, 38, y, 157, 10.5, 1); h += para(c.hasil + (c.ajar ? " " + c.ajar : ""), 38, y + h, 157, 10, 0, 60, 3); y += h + 1.5; garis(y - 1.5); y += 4; }); if (!k.catatan.length) { tx("Tidak ada kejadian.", 15, y, 10.5); y += 8; }
    function kotakGuru(y) { d.setDrawColor(150); d.rect(15, y, 40, 36); tx("Nilai guru", 18, y + 6, 9.5, 0, 80); d.rect(60, y, 135, 36); tx("Catatan guru", 63, y + 6, 9.5, 0, 80); }
    for (var h = 1; h <= hal; h++) { d.setPage(h); garis(282, 200); tx("Pengembang media: Noves Hendiansa, S.Sn.", 15, 287, 9, 0, 80); tx("Halaman " + h + " dari " + hal, 195, 287, 9, 0, 80, ka); } return d;
  }
  function unduh(k) { (window.jspdf ? Promise.resolve() : skrip("pustaka/jspdf.umd.min.js")).then(function () { pdf(k).save("Laporan Produksi - " + k.film.judul.replace(/[^\w ]/g, "") + " - " + siswa.nama.replace(/[^\w ]/g, "") + ".pdf"); pesan("PDF sudah diunduh.", "baik"); }).catch(function (e) { console.error(e); pesan("PDF gagal dibuat. Coba sekali lagi.", "salah"); }); }

  /* ---------- putaran gambar ---------- */
  function ukur() { A.ukuran(innerWidth, innerHeight, Math.min(2, window.devicePixelRatio || 1) * skala); }
  addEventListener("resize", function () { ukur(); setTimeout(ukur, 250); });
  addEventListener("visibilitychange", function () { Suara.jeda(document.hidden || jeda); });
  /* sampul Film Sendiri: seluruh lokasi beserta kru */
  function kecilkan() { var c = document.createElement("canvas"), g = $("gl"), w = Math.min(g.width, g.height * 16 / 9), h = w * 9 / 16; c.width = 560; c.height = 315; c.getContext("2d").drawImage(g, (g.width - w) / 2, (g.height - h) / 2, w, h, 0, 0, 560, 315); return c.toDataURL("image/jpeg", .8); }
  function latar() { A.lokasi("warung"); A.tenda(false); A.pemeran(["jono", "tin"]); A.adegan({ no: 3, main: ["jono", "tin"] }); A.papan("Produser", 1, 1); A.suasana(19, 0); }
  var lalu = 0, jum = 0, hitF = 0;
  function putar(w) {
    requestAnimationFrame(putar); var ny = (w - lalu) / 1000, dt = Math.min(.1, ny), t = w / 1000; lalu = w; if (mode !== "awal" && mode !== "syuting") return;
    if (mode === "awal") A.gambar({ t: t, bicara: true, geser: [$("lAwal").offsetWidth / 2, 0] });
    else if (S && K && K.H) {
      var l = S.l, jl = !jeda && $("lPanel").hidden, rk = false, bk = 0; if (jl) S.u += dt * (cepat ? 3 : 1); var q = Math.min(1, S.u / S.d);
      if (l.j !== "kejadian") S.jam = l.dari + l.lama * q; if (l.j === "adegan") { bk = S.u < .5 ? 1 : 0; if (S.u >= .5 && !S.klap) { S.klap = true; Suara.papan(); } rk = S.u > 1.3; if (q > .62 && !S.foto) { S.foto = A.foto(320); K.foto[l.n] = S.foto; } }
      var hj = K.H.hujan, basah = !!(hj && S.jam >= hj[0] && S.jam < hj[1]) || l.j === "kejadian" && l.p.id === "hujan"; if (Math.abs(S.jam - S.jamA) > .07 || basah !== S.basah) { A.suasana(S.jam, basah); S.jamA = S.jam; if (basah !== S.basah) { S.basah = basah; if (!basah) A.tenda(false); } var luar = F.LOKASI[K.H.lok || K.film.adegan[K.H.D[0]].lok].luar; Suara.suasana((basah ? "hujan " : "") + (S.jam % 24 > 18 || S.jam % 24 < 5 ? "malam" : luar ? "siang" : "")); }
      $("jam").textContent = R.jam(S.jam); $("kP").style.width = (l.j === "kejadian" ? 0 : q * 100) + "%"; A.gambar({ t: t, bicara: rk && jl, rekam: rk, buka: bk, geser: [$("lembar").offsetWidth / 2, 0] }); if (jl && q >= 1) maju1();
    }
    if (ny < .24 && ny > 0) { jum += ny; if (++hitF === 60) { if (jum / 60 > .034 && skala > .5) { skala = skala > .8 ? .75 : skala > .6 ? .6 : .5; ukur(); } hitF = jum = 0; } } else hitF = jum = 0;
  }
  window.__st = { K: function () { return K; }, S: function () { return S; }, mode: function () { return mode; }, pdf: function () { return pdf(kH); }, skala: function () { return skala; }, cepat: function (n) { if (S) S.u += n; }, buka: buka, hasil: hasil };

  /* ---------- mulai ---------- */
  function maju(x) { $("palang").style.width = x + "%"; return new Promise(function (r) { setTimeout(r, 20); }); }
  $("form").onsubmit = function (e) { e.preventDefault(); if (!siap) return; siswa = { nama: $("nama").value.trim(), kelas: $("kelas").value.trim() }; if (!siswa.nama || !siswa.kelas) return pesan("Isi nama dan kelas dulu."); simpan("siswa", siswa); rekor = ambil(kunci("rekor"), {}); var N = ambil(kunci("naskah"), null); karya = N && N.judul.trim() && N.adegan.every(function (a) { return a.judul.trim() && a.main.length; }) ? racik(N) : null; Suara.mulai(); if (document.activeElement) document.activeElement.blur(); keFilm(); };
  var d0 = ambil("siswa", null); if (d0) { $("nama").value = d0.nama; $("kelas").value = d0.kelas; } var v0 = ambil("vol", 0); if (v0) { vol = (v0 - 1) / 100; Suara.volume(vol); }
  (async function () {
    try {
      await maju(5); if (document.fonts) await Promise.all(["600", "700", "800"].map(function (w) { return document.fonts.load(w + " 40px 'Barlow Condensed'", "ADEGAN 1").catch(function () { return 0; }); })); for (var i = 0, B = ["logo", "suara", "cewek", "cowok"]; i < 4; i++) { $("kiat").textContent = i < 2 ? "Menyiapkan lokasi…" : "Memanggil pemain dan kru…"; await skrip("bahan/" + B[i] + ".js"); await maju(12 + i * 11); }
      await Suara.siapkan(BAHAN.suara); A.siapkan($("gl")); await maju(60); await Promise.all([Tokoh.muat("Cewek", BAHAN.cewek), Tokoh.muat("Cowok", BAHAN.cowok)]); BAHAN.cewek = BAHAN.cowok = BAHAN.suara = null; await maju(76); ukur(); A.lokasi("lorong"); A.kru();
      A.pemeran(["bagas", "naya", "sekar", "ratih", "jono", "tin", "rt"]);
      for (var L = [["lorong", "lorong", 21, 5, ["bagas", "naya"]], ["halaman", "sendiri", 9, 0, []], ["rumah", "surat", 19.5, 3, ["sekar", "ratih"]], ["warung", "warung", 20, 7, ["jono", "tin", "rt"]]], k = 0; k < 4; k++) { var q = L[k]; A.lokasi(q[0]); A.suasana(q[2], 0); if (q[4].length) A.adegan({ no: q[3], main: q[4] }); A.gambar({ t: 0 }); SAMPUL[q[1]] = q[4].length ? A.foto(560) : kecilkan(); await maju(80 + k * 5); } latar(); A.gambar({ t: 0, geser: [$("lAwal").offsetWidth / 2, 0] }); await maju(100);
      siap = true; $("lAwal").hidden = false; $("mulai").disabled = false; $("lMuat").classList.add("pergi"); requestAnimationFrame(putar);
    } catch (e) { console.error(e); $("kiat").textContent = "Permainan belum bisa dibuka. " + (/WebGL/i.test(e.message) ? "Perangkat ini tidak mendukung grafis 3D." : "Muat ulang halaman, atau coba di Chrome atau Edge."); }
  })();
})();
