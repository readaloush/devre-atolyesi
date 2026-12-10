/* Devre Atölyesi: ortak yardımcılar (sayı biçimi, birim okuma, kayıt, ilerleme, matematik) */
(function () {
  'use strict';
  const DA = (window.DA = window.DA || {});

  DA.h = String.raw;
  DA.$ = (s, k) => (k || document).querySelector(s);
  DA.$$ = (s, k) => Array.from((k || document).querySelectorAll(s));

  DA.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  };

  /* ---------- Sayı biçimlendirme (ondalık virgül) ---------- */
  DA.sayi = function (x, anlamli) {
    anlamli = anlamli || 3;
    if (x === null || x === undefined || Number.isNaN(x)) return '?';
    if (!isFinite(x)) return x > 0 ? '∞' : '−∞';
    if (x === 0) return '0';
    const eksi = x < 0;
    const a = Math.abs(x);
    let s;
    if (a >= 1e-4 && a < 1e9) {
      const bas = Math.floor(Math.log10(a)) + 1;
      const ond = Math.min(10, Math.max(0, anlamli - bas));
      s = a.toFixed(ond);
      if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    } else {
      s = a.toExponential(anlamli - 1).replace(/\.?0+e/, 'e').replace('e+', 'e').replace('e-', 'e−');
    }
    s = s.replace('.', ',');
    if (s === '0') return '0';
    return (eksi ? '−' : '') + s;
  };

  const ONEKLER = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
  /* SI ön ekiyle yaz: 0.0047 F -> "4,7 mF" */
  DA.si = function (x, birim, anlamli) {
    birim = birim || '';
    anlamli = anlamli || 3;
    if (x === null || x === undefined || Number.isNaN(x)) return '?';
    if (!isFinite(x)) return (x > 0 ? '∞' : '−∞') + (birim ? ' ' + birim : '');
    if (Math.abs(x) < 1e-15) return '0' + (birim ? ' ' + birim : '');
    const a = Math.abs(x);
    let i = ONEKLER.findIndex((o) => a >= o[0]);
    if (i < 0) i = ONEKLER.length - 1;
    let m = x / ONEKLER[i][0];
    const yuv = Number(Math.abs(m).toPrecision(anlamli));
    if (yuv >= 1000 && i > 0) { i -= 1; m = x / ONEKLER[i][0]; }
    return DA.sayi(m, anlamli) + ' ' + ONEKLER[i][1] + birim;
  };
  DA.yuzde = (x, b) => DA.sayi(x * 100, b || 3) + ' %';

  /* ---------- Birimli sayı okuma: "4,7k", "4k7", "100n", "10uF", "2.2M" ---------- */
  const CARPAN = { p: 1e-12, n: 1e-9, u: 1e-6, 'µ': 1e-6, 'μ': 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 };
  DA.oku = function (s) {
    if (typeof s === 'number') return s;
    if (s === null || s === undefined) return NaN;
    s = String(s).trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/Ω|ohm|Ohm/g, '');
    if (!s) return NaN;
    let m = s.match(/^(\d+)([RrkKMGmunpµμ])(\d+)([A-Za-z]*)$/);
    if (m) {
      const c = m[2] === 'R' || m[2] === 'r' ? 1 : CARPAN[m[2]];
      return parseFloat(m[1] + '.' + m[3]) * c;
    }
    s = s.replace(',', '.');
    m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)([pnuµμmkKMG]?)([A-Za-z°%]*)$/);
    if (!m) return NaN;
    let v = parseFloat(m[1]);
    if (m[2]) {
      /* "5m" ve "5M" farklıdır; "Hz" gibi birimler ön ek sanılmasın */
      v *= CARPAN[m[2]];
    }
    return v;
  };
  /* Değeri okunur biçimde yaz (giriş kutuları için): 4700 -> "4,7k" */
  DA.kisa = function (x) {
    if (!isFinite(x)) return '';
    const s = DA.si(x, '', 4).replace(' ', '');
    return s;
  };

  /* ---------- Kayıt (localStorage yoksa bellekte tutar) ---------- */
  const bellek = {};
  DA.depo = {
    al(k, varsayilan) {
      try {
        const s = window.localStorage.getItem(k);
        if (s !== null) return JSON.parse(s);
      } catch (e) { /* gizli sekme vb. */ }
      return Object.prototype.hasOwnProperty.call(bellek, k) ? bellek[k] : varsayilan;
    },
    yaz(k, v) {
      bellek[k] = v;
      try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* yoksay */ }
    },
  };

  /* ---------- İlerleme ---------- */
  DA.ilerleme = {
    _v() {
      const v = DA.depo.al('da-ilerleme', null) || {};
      v.dersler = v.dersler || {}; v.odevler = v.odevler || {}; v.testler = v.testler || {}; v.oyunlar = v.oyunlar || {}; v.gorevler = v.gorevler || {};
      return v;
    },
    _y(v) { DA.depo.yaz('da-ilerleme', v); },
    dersBitti(k) { return !!this._v().dersler[k]; },
    dersIsaretle(k, d) { const v = this._v(); if (d) v.dersler[k] = Date.now(); else delete v.dersler[k]; this._y(v); },
    odevCozuldu(k) { return !!this._v().odevler[k]; },
    odevIsaretle(k, d) { const v = this._v(); if (d) v.odevler[k] = 1; else delete v.odevler[k]; this._y(v); },
    testYaz(k, puan, toplam) { const v = this._v(); const e = v.testler[k]; if (!e || puan >= e.puan) v.testler[k] = { puan, toplam }; this._y(v); },
    test(k) { return this._v().testler[k] || null; },
    oyunRekor(k, puan) { const v = this._v(); if (puan !== undefined) { if (!v.oyunlar[k] || puan > v.oyunlar[k]) v.oyunlar[k] = puan; this._y(v); } return v.oyunlar[k] || 0; },
    gorev(k, d) { const v = this._v(); if (d !== undefined) { v.gorevler[k] = d ? 1 : 0; this._y(v); } return !!v.gorevler[k]; },
    paketDurum(p) { const v = this._v(); const bitti = p.dersler.filter((d) => v.dersler[p.id + '/' + d.id]).length; return { bitti, toplam: p.dersler.length }; },
  };

  /* ---------- Matematik (KaTeX) ---------- */
  /* Alt simgedeki Türkçe kelimeler dik yazılsın: V_{çıkış} -> V_{\text{çıkış}} */
  const texHazirla = (t) => String(t).replace(/_\{([A-Za-zçğıöşüÇĞİÖŞÜ]{2,})\}/g, '_{\\text{$1}}');
  DA.texHazirla = texHazirla;
  DA.matematik = function (kok) {
    if (!kok || typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(kok, {
        delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
        throwOnError: false, strict: 'ignore', preProcess: texHazirla,
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'input'],
      });
    } catch (e) { console.warn('KaTeX', e); }
  };
  DA.tex = function (t, blok) {
    if (window.katex) {
      try { return window.katex.renderToString(texHazirla(t), { displayMode: !!blok, throwOnError: false, strict: 'ignore' }); } catch (e) { /* düz yaz */ }
    }
    return '<code>' + DA.esc(t) + '</code>';
  };

  /* ---------- Paket kayıtları ---------- */
  DA.paketler = [];
  DA.paket = function (p) {
    DA.paketler.push(p);
    DA.paketler.sort((a, b) => a.no - b.no);
  };
  DA.paketBul = (id) => DA.paketler.find((p) => p.id === id);
  DA.dersBul = function (pid, did) {
    const p = DA.paketBul(pid);
    if (!p) return null;
    const i = p.dersler.findIndex((d) => d.id === did);
    return i < 0 ? null : { paket: p, ders: p.dersler[i], sira: i };
  };
  DA.tumDersler = () => DA.paketler.flatMap((p) => p.dersler.map((d, i) => ({ paket: p, ders: d, sira: i })));
  DA.dersAdresi = (p, d) => '#/ders/' + p.id + '/' + d.id;

  /* Direnç renk kodu renkleri (paket renkleri de buradan gelir) */
  DA.renkKodu = [
    { ad: 'siyah', hex: '#1D1D1D', yazi: '#fff' },
    { ad: 'kahverengi', hex: '#7A4B2A', yazi: '#fff' },
    { ad: 'kırmızı', hex: '#CC3328', yazi: '#fff' },
    { ad: 'turuncu', hex: '#E5731A', yazi: '#fff' },
    { ad: 'sarı', hex: '#E6B11C', yazi: '#1D1D1D' },
    { ad: 'yeşil', hex: '#2C9354', yazi: '#fff' },
    { ad: 'mavi', hex: '#2C62D4', yazi: '#fff' },
    { ad: 'mor', hex: '#7A4BD0', yazi: '#fff' },
    { ad: 'gri', hex: '#868D93', yazi: '#fff' },
    { ad: 'beyaz', hex: '#F4F4F2', yazi: '#1D1D1D' },
  ];
  DA.altin = { ad: 'altın', hex: '#C9A13B', yazi: '#1D1D1D' };
  DA.gumus = { ad: 'gümüş', hex: '#B9BEC4', yazi: '#1D1D1D' };

  /* ---------- Ayarlar ---------- */
  DA.ayar = {
    direncIEC: !!DA.depo.al('da-direnc-iec', false),
  };

  /* ---------- Küçük yardımcılar ---------- */
  DA.karistir = function (a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  DA.sec = (a) => a[Math.floor(Math.random() * a.length)];
  DA.indir = function (ad, icerik, tip) {
    const blob = icerik instanceof Blob ? icerik : new Blob([icerik], { type: tip || 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = ad; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 400);
  };
  let bildirimZaman = null;
  DA.bildir = function (mesaj) {
    let el = document.getElementById('bildirim');
    if (!el) { el = document.createElement('div'); el.id = 'bildirim'; el.className = 'bildirim'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = mesaj; el.hidden = false;
    clearTimeout(bildirimZaman);
    bildirimZaman = setTimeout(() => { el.hidden = true; }, 2400);
  };

  /* Arayüz simgeleri (çizgi simgeler) */
  const ik = (d, ek) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (ek || '') + '>' + d + '</svg>';
  DA.ikon = {
    tik: ik('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    imlec: ik('<path d="M5 3l14 8-6 1.5L10 19z"/>'),
    kablo: ik('<path d="M3 18h6V6h12"/><circle cx="3" cy="18" r="1.5" fill="currentColor"/><circle cx="21" cy="6" r="1.5" fill="currentColor"/>'),
    dondur: ik('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
    aynala: ik('<path d="M12 3v18"/><path d="M8 7L3 12l5 5z"/><path d="M16 7l5 5-5 5z"/>'),
    sil: ik('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    geri: ik('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
    ileri: ik('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'),
    oynat: ik('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),
    indir: ik('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    temizle: ik('<path d="M4 20h16M7 16l9-12 4 3-9 12H7z"/>'),
    kaydet: ik('<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>'),
    kapat: ik('<path d="M6 6l12 12M18 6L6 18"/>'),
    yazdir: ik('<path d="M7 9V4h10v5M7 17H5v-7h14v7h-2M7 14h10v6H7z"/>'),
    tekrar: ik('<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>'),
  };
})();
