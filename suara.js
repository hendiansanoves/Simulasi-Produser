/* Suara lokasi: hujan, siang, malam, papan adegan, dan bunyi tombol. */
window.Suara = (function () {
  "use strict";
  var Z = {}, B = {}, c = null, utama, vol = .8, lp = {}, kini = "";
  function byte(b) { var s = atob(b), n = s.length, a = new Uint8Array(n); for (var i = 0; i < n; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  Z.siapkan = function (D) { var O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O) return Promise.resolve(); return Promise.all(Object.keys(D).map(function (k) { return new Promise(function (ok, no) { var p = new O(1, 1, 32000).decodeAudioData(byte(D[k]), ok, no); if (p && p.catch) p.catch(no); }).then(function (b) { B[k] = b; }).catch(function (e) { console.error("Suara " + k, e); }); })); };
  function hujan() { var n = c.sampleRate * 4, b = c.createBuffer(2, n, c.sampleRate); for (var q = 0; q < 2; q++) { var d = b.getChannelData(q), y = 0; for (var i = 0; i < n; i++) { y = y * .82 + (Math.random() * 2 - 1) * .18; d[i] = y * .9 + (Math.random() < .0009 ? (Math.random() - .5) * .8 : 0); } for (i = 0; i < 4000; i++) { var w = i / 4000; d[i] = d[i] * w + d[n - 4000 + i] * (1 - w); } } return b; }
  function ulang(k, b, v) { if (!b) return; var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; if (k === "hujan") s.loopEnd = (b.length - 4000) / b.sampleRate; g.gain.value = 0; s.connect(g); g.connect(utama); s.start(); lp[k] = { g: g, v: v }; }
  Z.mulai = function () { var K = window.AudioContext || window.webkitAudioContext; if (!K) return; if (!c) { c = new K(); utama = c.createGain(); utama.gain.value = vol; var m = c.createDynamicsCompressor(); m.threshold.value = -12; utama.connect(m); m.connect(c.destination); ulang("hujan", hujan(), .55); ulang("siang", B.luar, .3); ulang("malam", B.alam, .4); ulang("musik", B.musik, .5); Z.suasana(kini); } if (c.state === "suspended") c.resume(); };
  /* nama suasana dipisah spasi, contoh: "siang hujan" */
  Z.suasana = function (s) { kini = s || ""; if (!c) return; Object.keys(lp).forEach(function (k) { lp[k].g.gain.setTargetAtTime(kini.split(" ").indexOf(k) >= 0 ? lp[k].v : 0, c.currentTime, .5); }); };
  Z.volume = function (v) { vol = v; if (c) utama.gain.setTargetAtTime(v, c.currentTime, .03); };
  Z.jeda = function (on) { if (c) { if (on) c.suspend(); else c.resume(); } };
  function nada(f, p, v, j, f2, t0) { if (!c) return; var o = c.createOscillator(), q = c.createGain(), t = c.currentTime + (t0 || 0); o.type = j; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + p); q.gain.setValueAtTime(.0001, t); q.gain.exponentialRampToValueAtTime(v, t + .006); q.gain.exponentialRampToValueAtTime(.0008, t + p); o.connect(q); q.connect(utama); o.start(t); o.stop(t + p + .02); }
  function derau(p, v, f, t0) { if (!c) return; var n = Math.floor(c.sampleRate * p), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5); var s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); q.type = "bandpass"; q.frequency.value = f; q.Q.value = .8; g.gain.value = v; s.buffer = b; s.connect(q); q.connect(g); g.connect(utama); s.start(c.currentTime + (t0 || 0)); }
  Z.papan = function () { derau(.09, 1.6, 1900); derau(.05, .9, 3600); };
  Z.tempel = function () { derau(.06, .5, 900); }; Z.tombol = function () { nada(620, .05, .08, "triangle", 420); };
  Z.kejadian = function () { nada(392, .22, .16, "triangle"); nada(311, .34, .16, "triangle", 0, .15); }; Z.aman = function () { nada(523, .16, .13, "triangle"); nada(784, .28, .13, "triangle", 0, .1); };
  Z.uang = function () { nada(1240, .09, .07, "sine"); nada(1650, .18, .07, "sine", 0, .06); }; Z.gagal = function () { nada(220, .35, .16, "sawtooth", 130); }; Z.selesai = function () { [392, 494, 587, 784].forEach(function (f, i) { nada(f, .5, .13, "triangle", 0, i * .12); }); };
  return Z;
})();
