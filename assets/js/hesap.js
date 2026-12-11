/* Devre Atölyesi: hesaplayıcılar
   Her hesaplayıcı girdileri okur, sonucu ve "Nasıl hesaplandı?" adımlarını yazar. Değerler "4,7k", "100n", "20m" gibi yazılabilir. */
(function () {
  'use strict';
  const DA = window.DA;
  const S = (x, b, n) => DA.si(x, b, n);
  const N = (x, n) => DA.sayi(x, n);
  const ok = (x) => typeof x === 'number' && isFinite(x);
  const poz = (x) => ok(x) && x > 0;
  const PI2 = 2 * Math.PI;
  DA.hesaplar = [];
  const H = (t) => DA.hesaplar.push(t);

  /* ---------- Standart değer serileri ---------- */
  const ESERI = {
    E6: [10, 15, 22, 33, 47, 68],
    E12: [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82],
    E24: [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91],
    E48: [100, 105, 110, 115, 121, 127, 133, 140, 147, 154, 162, 169, 178, 187, 196, 205, 215, 226, 237, 249, 261, 274, 287, 301, 316, 332, 348, 365, 383, 402, 422, 442, 464, 487, 511, 536, 562, 590, 619, 649, 681, 715, 750, 787, 825, 866, 909, 953],
    E96: [100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174, 178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309, 316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549, 562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976],
  };
  DA.ESERI = ESERI;
  DA.eSeri = function (x, seri) {
    if (!poz(x)) return null;
    const liste = ESERI[seri] || ESERI.E24;
    const bol = liste[0] >= 100 ? 100 : 10;
    const d0 = Math.floor(Math.log10(x));
    let alt = 0, ust = Infinity;
    for (let d = d0 - 1; d <= d0 + 1; d++) {
      for (const m of liste) {
        const v = Number(((m / bol) * Math.pow(10, d)).toPrecision(10));
        if (v <= x * (1 + 1e-9) && v > alt) alt = v;
        if (v >= x * (1 - 1e-9) && v < ust) ust = v;
      }
    }
    const yakin = Math.abs(alt - x) <= Math.abs(ust - x) ? alt : ust;
    return { alt, ust, yakin };
  };
  const seriSecim = (v) => ({ id: 'seri', ad: 'Standart seri', tip: 'secim', v: v || 'E24', secenekler: [['E6', 'E6 (%20)'], ['E12', 'E12 (%10)'], ['E24', 'E24 (%5)'], ['E48', 'E48 (%2)'], ['E96', 'E96 (%1)']] });

  /* Güç değeri önerisi: hesaplanan gücün en az iki katı */
  const GUC = [0.125, 0.25, 0.5, 1, 2, 3, 5, 10];
  const gucOner = (p) => { const g = GUC.find((x) => x >= 2 * Math.abs(p)); return g ? g : null; };
  const gucYaz = (g) => (g < 1 ? '1/' + Math.round(1 / g) + ' W' : N(g) + ' W');

  /* ---------- Basit SVG grafik ---------- */
  function grafik(o) {
    const W = o.w || 640, Hh = o.h || 250, sol = 58, alt = 36, ust = 14, sag = 18;
    const xmin = o.xmin || 0, ymin = o.ymin || 0;
    const gx = (x) => sol + ((x - xmin) / (o.xmax - xmin)) * (W - sol - sag);
    const gy = (y) => ust + (1 - (y - ymin) / (o.ymax - ymin)) * (Hh - ust - alt);
    let s = '<svg class="grafik" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + DA.esc(o.etiket || 'Grafik') + '">';
    for (const [x, et] of o.xIsaret || []) s += '<line class="izgara" x1="' + gx(x) + '" y1="' + ust + '" x2="' + gx(x) + '" y2="' + (Hh - alt) + '"/><text x="' + gx(x) + '" y="' + (Hh - alt + 18) + '" text-anchor="middle">' + et + '</text>';
    for (const [y, et] of o.yIsaret || []) s += '<line class="izgara" x1="' + sol + '" y1="' + gy(y) + '" x2="' + (W - sag) + '" y2="' + gy(y) + '"/><text x="' + (sol - 8) + '" y="' + (gy(y) + 4) + '" text-anchor="end">' + et + '</text>';
    s += '<line class="eksen" x1="' + sol + '" y1="' + (Hh - alt) + '" x2="' + (W - sag) + '" y2="' + (Hh - alt) + '"/><line class="eksen" x1="' + sol + '" y1="' + ust + '" x2="' + sol + '" y2="' + (Hh - alt) + '"/>';
    for (const sr of o.seriler || []) s += '<path class="' + (sr.sinif || 'egri') + '" d="' + sr.noktalar.map(([x, y], i) => (i ? 'L' : 'M') + gx(x).toFixed(1) + ' ' + gy(y).toFixed(1)).join('') + '"/>';
    for (const [x, y, et] of o.noktalar || []) s += '<circle class="isaret" cx="' + gx(x) + '" cy="' + gy(y) + '" r="4"/>' + (et ? '<text x="' + (gx(x) + 7) + '" y="' + (gy(y) + 15) + '">' + et + '</text>' : '');
    return s + '</svg>';
  }

  /* ======================= TEMEL ======================= */
  H({
    id: 'ohm', ad: 'Ohm yasası ve güç', grup: 'Temel', anahtar: 'gerilim akım direnç güç watt',
    aciklama: 'Gerilim, akım, direnç ve güçten herhangi ikisini gir; diğer ikisi hesaplanır.',
    girdiler: [
      { id: 'V', ad: 'Gerilim (V)', birim: 'V', v: '12' },
      { id: 'I', ad: 'Akım (I)', birim: 'A', v: '', ipucu: '20 mA için 20m yaz' },
      { id: 'R', ad: 'Direnç (R)', birim: 'Ω', v: '4k', ipucu: '4,7 kΩ için 4,7k ya da 4k7' },
      { id: 'P', ad: 'Güç (P)', birim: 'W', v: '' },
    ],
    hesapla(g) {
      const var_ = ['V', 'I', 'R', 'P'].filter((k) => ok(g[k]) && (k === 'V' || k === 'I' ? true : g[k] > 0));
      if (var_.length < 2) return { hata: 'En az iki değer gir. Örneğin gerilim ve direnç.' };
      const sira = [['V', 'R'], ['V', 'I'], ['I', 'R'], ['V', 'P'], ['I', 'P'], ['R', 'P']];
      const ikili = sira.find(([a, b]) => var_.includes(a) && var_.includes(b));
      let { V, I, R, P } = g;
      const ad = [];
      if (ikili[0] === 'V' && ikili[1] === 'R') { I = V / R; P = V * I; ad.push('I = V / R = ' + S(V, 'V') + ' / ' + S(R, 'Ω') + ' = ' + S(I, 'A'), 'P = V · I = ' + S(V, 'V') + ' · ' + S(I, 'A') + ' = ' + S(P, 'W')); }
      else if (ikili[1] === 'I') { R = V / I; P = V * I; ad.push('R = V / I = ' + S(V, 'V') + ' / ' + S(I, 'A') + ' = ' + S(R, 'Ω'), 'P = V · I = ' + S(P, 'W')); }
      else if (ikili[0] === 'I' && ikili[1] === 'R') { V = I * R; P = I * I * R; ad.push('V = I · R = ' + S(I, 'A') + ' · ' + S(R, 'Ω') + ' = ' + S(V, 'V'), 'P = I² · R = ' + S(P, 'W')); }
      else if (ikili[0] === 'V' && ikili[1] === 'P') { I = P / V; R = (V * V) / P; ad.push('I = P / V = ' + S(P, 'W') + ' / ' + S(V, 'V') + ' = ' + S(I, 'A'), 'R = V² / P = ' + S(R, 'Ω')); }
      else if (ikili[0] === 'I') { V = P / I; R = P / (I * I); ad.push('V = P / I = ' + S(V, 'V'), 'R = P / I² = ' + S(R, 'Ω')); }
      else { V = Math.sqrt(P * R); I = Math.sqrt(P / R); ad.push('V = √(P · R) = ' + S(V, 'V'), 'I = √(P / R) = ' + S(I, 'A')); }
      const uy = [];
      if (var_.length > 2) uy.push('İkiden fazla değer girdin; hesap ' + ikili.join(' ve ') + ' değerlerinden yapıldı.');
      const gs = gucOner(P);
      if (ok(R) && R > 0 && gs) ad.push('Direnç seçerken güç değeri hesaplanan gücün en az iki katı olmalı: ' + S(Math.abs(P), 'W') + ' için ' + gucYaz(gs) + ' ya da üstü.');
      return {
        sonuclar: [
          { ad: 'Gerilim', deger: S(V, 'V'), ana: !ikili.includes('V') },
          { ad: 'Akım', deger: S(I, 'A'), ana: !ikili.includes('I') },
          { ad: 'Direnç', deger: S(R, 'Ω'), ana: !ikili.includes('R') },
          { ad: 'Güç', deger: S(P, 'W'), ana: !ikili.includes('P'), alt: gs ? 'Önerilen direnç gücü: ' + gucYaz(gs) : '' },
        ], adimlar: ad, uyarilar: uy,
      };
    },
  });

  H({
    id: 'seri-paralel', ad: 'Seri ve paralel bağlantı', grup: 'Temel', anahtar: 'eşdeğer direnç kondansatör bobin toplam',
    aciklama: 'Direnç, kondansatör ya da bobin değerlerini gir; seri ve paralel eşdeğerleri hesaplanır.',
    girdiler: [
      { id: 'tur', ad: 'Eleman', tip: 'secim', v: 'R', secenekler: [['R', 'Direnç (Ω)'], ['C', 'Kondansatör (F)'], ['L', 'Bobin (H)']] },
      { id: 'liste', ad: 'Değerler', tip: 'metin', v: '1k 2,2k 4,7k', ipucu: 'Değerleri boşlukla ya da noktalı virgülle ayır' },
    ],
    hesapla(g) {
      const birim = { R: 'Ω', C: 'F', L: 'H' }[g.tur];
      const xs = String(g.liste).split(/[\s;]+/).filter(Boolean).map(DA.oku);
      if (!xs.length || xs.some((x) => !poz(x))) return { hata: 'Değerleri pozitif sayılar olarak gir, örneğin 1k 2,2k 4,7k.' };
      const top = xs.reduce((a, b) => a + b, 0);
      const ters = 1 / xs.reduce((a, b) => a + 1 / b, 0);
      const ser = g.tur === 'C' ? ters : top, par = g.tur === 'C' ? top : ters;
      const ad = [];
      const liste = xs.map((x) => S(x, birim)).join(' + ');
      const tersListe = xs.map((x) => '1/' + S(x, birim)).join(' + ');
      if (g.tur === 'C') {
        ad.push('Kondansatörlerde kural dirençlerin tersidir: paralelde kapasiteler toplanır.', 'Paralel: C = ' + liste + ' = ' + S(par, 'F'), 'Seri: 1/C = ' + tersListe + ', buradan C = ' + S(ser, 'F'));
      } else {
        ad.push('Seri: toplam = ' + liste + ' = ' + S(ser, birim), 'Paralel: 1/toplam = ' + tersListe + ', buradan toplam = ' + S(par, birim));
        if (xs.length === 2) ad.push('İki eleman için kısa yol: (a · b) / (a + b) = ' + S((xs[0] * xs[1]) / (xs[0] + xs[1]), birim));
        ad.push('Paralel eşdeğer her zaman en küçük elemandan da küçüktür (' + S(Math.min(...xs), birim) + ').');
      }
      return { sonuclar: [{ ad: 'Seri bağlanırsa', deger: S(ser, birim), ana: true }, { ad: 'Paralel bağlanırsa', deger: S(par, birim), ana: true }, { ad: 'Eleman sayısı', deger: String(xs.length) }], adimlar: ad };
    },
  });

  H({
    id: 'bolucu', ad: 'Gerilim bölücü', grup: 'Temel', anahtar: 'gerilim bölücü voltage divider çıkış yük',
    aciklama: 'İki dirençle bir gerilimi küçült. İstersen yük direnci ya da hedef çıkış gerilimi de gir.',
    girdiler: [
      { id: 'Vin', ad: 'Giriş gerilimi', birim: 'V', v: '5' },
      { id: 'R1', ad: 'R1 (üstteki)', birim: 'Ω', v: '10k' },
      { id: 'R2', ad: 'R2 (alttaki)', birim: 'Ω', v: '20k' },
      { id: 'RL', ad: 'Yük direnci (isteğe bağlı)', birim: 'Ω', v: '', ipucu: 'Çıkışa bağlanan devrenin direnci' },
      { id: 'hedef', ad: 'Hedef çıkış (isteğe bağlı)', birim: 'V', v: '', ipucu: 'R2 sabit kalır, uygun R1 önerilir' },
    ],
    hesapla(g) {
      if (!ok(g.Vin) || !poz(g.R1) || !poz(g.R2)) return { hata: 'Giriş gerilimi, R1 ve R2 gerekli.' };
      const Vout = (g.Vin * g.R2) / (g.R1 + g.R2), I = g.Vin / (g.R1 + g.R2);
      const son = [{ ad: 'Çıkış gerilimi (yüksüz)', deger: S(Vout, 'V'), ana: true }, { ad: 'Bölücü akımı', deger: S(I, 'A') }, { ad: 'R1 ve R2 gücü', deger: S(I * I * g.R1, 'W') + ' ve ' + S(I * I * g.R2, 'W') }];
      const ad = ['V<sub>çıkış</sub> = V<sub>giriş</sub> · R2 / (R1 + R2) = ' + S(g.Vin, 'V') + ' · ' + S(g.R2, 'Ω') + ' / ' + S(g.R1 + g.R2, 'Ω') + ' = ' + S(Vout, 'V'), 'Bölücüden geçen akım I = V<sub>giriş</sub> / (R1 + R2) = ' + S(I, 'A')];
      const uy = [];
      if (poz(g.RL)) {
        const R2p = (g.R2 * g.RL) / (g.R2 + g.RL), VL = (g.Vin * R2p) / (g.R1 + R2p);
        son.push({ ad: 'Çıkış gerilimi (yükle)', deger: S(VL, 'V'), ana: true, alt: `Yüksüz değerden %${N(((Vout - VL) / Vout) * 100, 2)} düşük` });
        ad.push('Yük R2 ile paralel olur: R2 ∥ RL = ' + S(R2p, 'Ω'), 'Yüklü çıkış = V<sub>giriş</sub> · (R2 ∥ RL) / (R1 + R2 ∥ RL) = ' + S(VL, 'V'));
        if ((Vout - VL) / Vout > 0.05) uy.push('Yük, çıkışı %5\'ten fazla düşürüyor. Bölücü dirençlerini yükten en az 10 kat küçük seç ya da çıkışa bir tampon (gerilim izleyici) koy.');
      }
      if (ok(g.hedef) && g.hedef > 0 && g.hedef < g.Vin) {
        const R1g = (g.R2 * (g.Vin - g.hedef)) / g.hedef;
        const st = DA.eSeri(R1g, 'E24');
        const Vst = (g.Vin * g.R2) / (st.yakin + g.R2);
        son.push({ ad: 'Hedef için R1', deger: S(R1g, 'Ω'), alt: 'E24 standardı: ' + S(st.yakin, 'Ω') + ', çıkış ' + S(Vst, 'V', 4) });
        ad.push('Hedef için R1 = R2 · (V<sub>giriş</sub> − V<sub>hedef</sub>) / V<sub>hedef</sub> = ' + S(R1g, 'Ω') + '. En yakın standart değer ' + S(st.yakin, 'Ω') + '.');
      }
      return { sonuclar: son, adimlar: ad, uyarilar: uy };
    },
  });

  /* ======================= DİRENÇ ======================= */
  const RENK_SEC = DA.renkKodu.map((r, i) => [i, r.ad]);
  const CARPAN_SEC = [[-2, 'gümüş (×0,01)'], [-1, 'altın (×0,1)']].concat(DA.renkKodu.map((r, i) => [i, r.ad + ' (×' + DA.si(Math.pow(10, i), '', 3).replace(/ /, '') + ')']));
  const TOL = { 1: 1, 2: 2, 5: 0.5, 6: 0.25, 7: 0.1, 8: 0.05, a: 5, g: 10, y: 20 };
  const TOL_SEC = [['a', 'altın (±%5)'], ['g', 'gümüş (±%10)'], [1, 'kahverengi (±%1)'], [2, 'kırmızı (±%2)'], [5, 'yeşil (±%0,5)'], [6, 'mavi (±%0,25)'], [7, 'mor (±%0,1)'], [8, 'gri (±%0,05)'], ['y', 'bant yok (±%20)']];
  const renkHex = (k) => (k === 'a' || k === -1 ? DA.altin.hex : k === 'g' || k === -2 ? DA.gumus.hex : k === 'y' ? null : DA.renkKodu[+k].hex);
  const renkAd = (k) => (k === -1 ? 'altın' : k === -2 ? 'gümüş' : DA.renkKodu[+k].ad);
  DA.direncSvg = function (bantlar, besBant) {
    const govde = besBant ? '#A8C6E5' : '#E3CFA3';
    const xs = besBant ? [92, 120, 148, 176, 222] : [100, 132, 164, 222];
    let s = '<svg class="direnc-gorsel" viewBox="0 0 320 90" role="img" aria-label="Direnç renk bantları"><path d="M0 45H44M276 45H320" stroke="#9AA1A6" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M44 22Q44 10 60 10H84Q92 10 98 18H222Q228 10 236 10H260Q276 10 276 22V68Q276 80 260 80H236Q228 80 222 72H98Q92 80 84 80H60Q44 80 44 68Z" fill="' + govde + '" stroke="rgba(0,0,0,.25)"/>';
    bantlar.forEach((h, i) => { if (h) s += '<rect x="' + xs[i] + '" y="' + (i === 0 || i === bantlar.length - 1 ? 11 : 18) + '" width="13" height="' + (i === 0 || i === bantlar.length - 1 ? 68 : 54) + '" fill="' + h + '" stroke="rgba(0,0,0,.18)"/>'; });
    return s + '</svg>';
  };
  function bantBul(R, hane) {
    const m = Math.floor(Math.log10(R)) - (hane - 1);
    let mant = Math.round(R / Math.pow(10, m));
    let us = m;
    if (mant >= Math.pow(10, hane)) { mant = Math.round(mant / 10); us += 1; }
    const tam = Math.abs(mant * Math.pow(10, us) - R) / R < 1e-6;
    return { rakam: String(mant).split('').map(Number), us, tam };
  }
  H({
    id: 'renk', ad: 'Direnç renk kodu', grup: 'Direnç', anahtar: 'renk bant kahverengi siyah kırmızı tolerans',
    aciklama: 'Bant renklerini seç, direnç değerini gör. Değeri biliyorsan aşağıya yaz, renkleri bulalım.',
    girdiler: [
      { id: 'sayi', ad: 'Bant sayısı', tip: 'secim', v: '4', secenekler: [['4', '4 bant'], ['5', '5 bant (hassas)']] },
      { id: 'b1', ad: '1. bant (rakam)', tip: 'secim', v: '1', secenekler: RENK_SEC },
      { id: 'b2', ad: '2. bant (rakam)', tip: 'secim', v: '0', secenekler: RENK_SEC },
      { id: 'b3', ad: '3. bant (rakam)', tip: 'secim', v: '0', secenekler: RENK_SEC },
      { id: 'c', ad: 'Çarpan bandı', tip: 'secim', v: '2', secenekler: CARPAN_SEC },
      { id: 't', ad: 'Tolerans bandı', tip: 'secim', v: 'a', secenekler: TOL_SEC },
      { id: 'ters', ad: 'Değerden renge', birim: 'Ω', v: '4,7k', ipucu: 'Bir değer yaz, iki bant düzeni için renkleri gör' },
    ],
    kur(el, guncelle, on) {
      const say = el.querySelector('#' + on + 'sayi'), b3 = el.querySelector('#' + on + 'b3').closest('.alan');
      const ayarla = () => { b3.style.display = say.value === '5' ? '' : 'none'; };
      say.addEventListener('change', ayarla); ayarla();
    },
    hesapla(g) {
      const bes = g.sayi === '5';
      const rakamlar = bes ? [g.b1, g.b2, g.b3] : [g.b1, g.b2];
      const taban = Number(rakamlar.join(''));
      const c = +g.c, t = g.t === 'a' || g.t === 'g' || g.t === 'y' ? g.t : +g.t;
      const R = taban * Math.pow(10, c);
      const tol = TOL[t];
      const bantlar = rakamlar.map((r) => renkHex(+r)).concat([renkHex(c), renkHex(t)]);
      const ad = [
        'Rakam bantları: ' + rakamlar.map((r) => renkAd(+r) + ' = ' + r).join(', ') + ' → ' + taban,
        'Çarpan: ' + renkAd(c) + ' = 10^' + c + ' → ' + taban + ' × ' + N(Math.pow(10, c), 6) + ' = ' + S(R, 'Ω'),
        'Tolerans ±' + DA.yuzde(N(tol)) + ': gerçek değer ' + S(R * (1 - tol / 100), 'Ω', 4) + ' ile ' + S(R * (1 + tol / 100), 'Ω', 4) + ' arasında olabilir.',
      ];
      const son = [{ ad: 'Direnç', deger: R > 0 ? S(R, 'Ω', 4) : '0 Ω', ana: true, alt: '±' + DA.yuzde(N(tol)) + ' tolerans' }, { ad: 'Aralık', deger: S(R * (1 - tol / 100), 'Ω', 4) + ' ile ' + S(R * (1 + tol / 100), 'Ω', 4) }];
      let ekstra = DA.direncSvg(bantlar, bes);
      if (poz(g.ters)) {
        const yaz = (b, hane) => b.rakam.map((r) => '<span class="renk-noktasi" style="background:' + DA.renkKodu[r].hex + '"></span>' + DA.renkKodu[r].ad).join(', ') +
          ', <span class="renk-noktasi" style="background:' + (b.us >= 0 && b.us <= 9 ? DA.renkKodu[b.us].hex : b.us === -1 ? DA.altin.hex : DA.gumus.hex) + '"></span>' + (b.us >= -2 && b.us <= 9 ? renkAd(b.us) : '?') + ' (çarpan)' + (b.tam ? '' : ' <small>(yuvarlandı)</small>');
        const d4 = bantBul(g.ters, 2), d5 = bantBul(g.ters, 3);
        son.push({ ad: S(g.ters, 'Ω', 4) + ' için 4 bant', deger: '<span style="font:600 1rem var(--yazi-metin)">' + yaz(d4, 2) + ', altın</span>' });
        son.push({ ad: S(g.ters, 'Ω', 4) + ' için 5 bant', deger: '<span style="font:600 1rem var(--yazi-metin)">' + yaz(d5, 3) + ', kahverengi</span>' });
      }
      return { sonuclar: son, adimlar: ad, ekstra };
    },
  });

  H({
    id: 'smd', ad: 'SMD direnç kodu', grup: 'Direnç', anahtar: 'smd kod 103 4r7 eia-96 yüzey montaj',
    aciklama: 'Yüzey montaj (SMD) dirençlerin üstündeki kodu çözer: 3 haneli, 4 haneli, R gösterimi ve EIA-96.',
    girdiler: [{ id: 'kod', ad: 'Kod', tip: 'metin', v: '472', ipucu: 'Örnek: 103, 4702, 4R7, R10, 01C' }],
    hesapla(g) {
      const k = String(g.kod).trim().toUpperCase();
      let R = NaN, tur = '', ad = [];
      let m;
      if ((m = k.match(/^(\d)(\d)(\d)$/))) { R = Number(m[1] + m[2]) * Math.pow(10, +m[3]); tur = '3 haneli kod (genellikle ±%5)'; ad.push('İlk iki hane rakam: ' + m[1] + m[2] + ', üçüncü hane sıfır sayısı: ' + m[3] + ' → ' + S(R, 'Ω')); if (k === '000') { tur = '0 Ω köprü direnci'; } }
      else if ((m = k.match(/^(\d{3})(\d)$/))) { R = Number(m[1]) * Math.pow(10, +m[2]); tur = '4 haneli kod (±%1)'; ad.push('İlk üç hane rakam: ' + m[1] + ', son hane sıfır sayısı: ' + m[2] + ' → ' + S(R, 'Ω')); }
      else if ((m = k.match(/^(\d*)R(\d*)$/)) && (m[1] || m[2])) { R = parseFloat((m[1] || '0') + '.' + (m[2] || '0')); tur = 'R gösterimi (R ondalık virgülün yerini tutar)'; ad.push(k + ' → ' + (m[1] || '0') + ',' + (m[2] || '0') + ' Ω'); }
      else if ((m = k.match(/^(\d\d)([ZYRXSABHCDEF])$/))) {
        const i = +m[1];
        const carp = { Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1000, E: 1e4, F: 1e5 }[m[2]];
        if (i >= 1 && i <= 96) { const t = ESERI.E96[i - 1]; R = t * carp; tur = 'EIA-96 kodu (±%1)'; ad.push(m[1] + ' numaralı E96 değeri: ' + t, m[2] + ' harfi çarpan: × ' + N(carp, 4), t + ' × ' + N(carp, 4) + ' = ' + S(R, 'Ω', 4)); }
      }
      if (!ok(R)) return { hata: 'Kod anlaşılmadı. 3 ya da 4 rakam, R içeren bir kod (4R7) ya da EIA-96 kodu (01C) yaz.' };
      return { sonuclar: [{ ad: 'Direnç', deger: S(R, 'Ω', 4), ana: true }, { ad: 'Kod türü', deger: '<span style="font:600 1rem var(--yazi-metin)">' + tur + '</span>' }], adimlar: ad };
    },
  });

  H({
    id: 'eseri', ad: 'Standart değer bulucu', grup: 'Direnç', anahtar: 'e12 e24 e96 standart değer en yakın direnç',
    aciklama: 'Hesapla bulduğun değere en yakın, piyasada bulunan standart direnç (ya da kondansatör) değerini verir.',
    girdiler: [{ id: 'x', ad: 'Hesaplanan değer', birim: 'Ω', v: '4,5k' }, seriSecim('E24')],
    hesapla(g) {
      if (!poz(g.x)) return { hata: 'Pozitif bir değer gir.' };
      const r = DA.eSeri(g.x, g.seri);
      const hata = (v) => (v ? (v >= g.x ? '+' : '−') + DA.yuzde(N(Math.abs((v - g.x) / g.x) * 100, 2)) : '');
      return {
        sonuclar: [
          { ad: 'En yakın', deger: S(r.yakin, 'Ω', 4), ana: true, alt: 'Fark ' + hata(r.yakin) },
          { ad: 'Bir alttaki', deger: S(r.alt, 'Ω', 4), alt: hata(r.alt) },
          { ad: 'Bir üstteki', deger: S(r.ust, 'Ω', 4), alt: hata(r.ust) },
        ],
        adimlar: [g.seri + ' serisinde her onluk aralıkta ' + ESERI[g.seri].length + ' değer vardır: ' + ESERI[g.seri].map((x) => N(ESERI[g.seri][0] >= 100 ? x / 100 : x / 10, 3)).join('; '),
          'Akım sınırlama gibi işlerde güvenli taraf genellikle bir üstteki değerdir (akım biraz azalır).'],
      };
    },
  });

  H({
    id: 'led', ad: 'LED ön direnci', grup: 'Direnç', anahtar: 'led direnç akım sınırlama ön direnç',
    aciklama: 'LED\'e seri bağlanacak direnci ve gücünü hesaplar. Birden fazla LED seri bağlıysa sayısını gir.',
    girdiler: [
      { id: 'Vs', ad: 'Kaynak gerilimi', birim: 'V', v: '5' },
      { id: 'renk', ad: 'LED rengi', tip: 'secim', v: 'kirmizi', secenekler: Object.keys(DA.ledRenk).map((k) => [k, DA.ledRenk[k].ad]) },
      { id: 'Vf', ad: 'LED iletim gerilimi', birim: 'V', v: '2', ipucu: 'Renge göre dolar; datasheet değerini yazabilirsin' },
      { id: 'If', ad: 'İstenen akım', birim: 'A', v: '10m', ipucu: 'Gösterge LED\'i için 2 ile 10 mA çoğu zaman yeter' },
      { id: 'n', ad: 'Seri LED sayısı', v: '1' },
      seriSecim('E12'),
    ],
    kur(el, guncelle, on) {
      const r = el.querySelector('#' + on + 'renk'), vf = el.querySelector('#' + on + 'Vf');
      r.addEventListener('change', () => { vf.value = DA.sayi(DA.ledRenk[r.value].vf); guncelle(); });
    },
    hesapla(g) {
      const n = Math.max(1, Math.round(g.n || 1));
      if (!ok(g.Vs) || !poz(g.Vf) || !poz(g.If)) return { hata: 'Kaynak gerilimi, iletim gerilimi ve akım gerekli.' };
      const kalan = g.Vs - n * g.Vf;
      if (kalan <= 0) return { hata: 'Kaynak gerilimi (' + S(g.Vs, 'V') + '), ' + n + ' LED\'in toplam iletim gerilimini (' + S(n * g.Vf, 'V') + ') karşılamıyor. LED sayısını azalt ya da kaynağı yükselt.' };
      const R = kalan / g.If;
      const st = DA.eSeri(R, g.seri);
      const Rs = st.ust, I = kalan / Rs, P = I * I * Rs;
      const gs = gucOner(P);
      const uy = [];
      if (g.If > 0.03) uy.push({ metin: 'Çoğu 5 mm LED en fazla 20 ile 30 mA dayanır. Datasheet\'teki en yüksek sürekli akıma (IF) bak.', kirmizi: true });
      if (kalan < 0.5) uy.push('Direnç üzerinde çok az gerilim kalıyor; kaynak ya da LED gerilimindeki küçük bir değişim akımı çok değiştirir.');
      return {
        sonuclar: [
          { ad: 'Hesaplanan direnç', deger: S(R, 'Ω', 4) },
          { ad: 'Kullanılacak standart direnç', deger: S(Rs, 'Ω'), ana: true, alt: `${g.seri} serisinde bir üstteki değer` },
          { ad: 'Gerçek LED akımı', deger: S(I, 'A') },
          { ad: 'Direnç gücü', deger: S(P, 'W'), alt: gs ? `${gucYaz(gs)} direnç yeterli` : 'Çok büyük güç' },
        ],
        adimlar: [
          'Direnç üzerindeki gerilim = V<sub>kaynak</sub> − n · Vf = ' + S(g.Vs, 'V') + ' − ' + n + ' · ' + S(g.Vf, 'V') + ' = ' + S(kalan, 'V'),
          'R = ' + S(kalan, 'V') + ' / ' + S(g.If, 'A') + ' = ' + S(R, 'Ω', 4),
          'Standart değerlerden bir üstteki seçilir: ' + S(Rs, 'Ω') + '. Akım biraz düşer: ' + S(kalan, 'V') + ' / ' + S(Rs, 'Ω') + ' = ' + S(I, 'A'),
          'Güç P = I² · R = ' + S(P, 'W') + '. Güvenlik için en az iki katı güçte direnç seçilir.',
        ],
        uyarilar: uy,
      };
    },
  });

  /* ======================= KONDANSATÖR VE BOBİN ======================= */
  const KTOL = { B: '±0,1 pF', C: '±0,25 pF', D: '±0,5 pF', F: '±%1', G: '±%2', J: '±%5', K: '±%10', M: '±%20', Z: '+%80 / −%20' };
  H({
    id: 'kkod', ad: 'Kondansatör kodu', grup: 'Kondansatör ve bobin', anahtar: '104 103 kod pf nf uf seramik',
    aciklama: 'Seramik ve film kondansatörlerin üzerindeki kodu (104, 472J gibi) çözer. Değer yazarsan kodunu verir.',
    girdiler: [{ id: 'kod', ad: 'Kod ya da değer', tip: 'metin', v: '104', ipucu: 'Örnek: 104, 472J, 22, 4n7 ya da 100n' }],
    hesapla(g) {
      const k = String(g.kod).trim().replace(',', '.');
      let m = k.toUpperCase().match(/^(\d)(\d)(\d)?([BCDFGJKMZ])?$/);
      if (m) {
        let pF;
        if (m[3] === undefined) pF = Number(m[1] + m[2]);
        else { const us = +m[3]; pF = Number(m[1] + m[2]) * (us === 8 ? 0.01 : us === 9 ? 0.1 : Math.pow(10, us)); }
        const F = pF * 1e-12;
        return {
          sonuclar: [{ ad: 'Kapasite', deger: S(F, 'F'), ana: true }, { ad: 'pF / nF / µF', deger: N(pF, 6) + ' pF = ' + N(pF / 1000, 6) + ' nF = ' + N(pF / 1e6, 6) + ' µF' }].concat(m[4] ? [{ ad: 'Tolerans (' + m[4] + ')', deger: KTOL[m[4]] }] : []),
          adimlar: m[3] === undefined ? ['İki haneli kod doğrudan pikofarad (pF) değeridir: ' + m[1] + m[2] + ' pF.'] : ['İlk iki hane rakam: ' + m[1] + m[2] + ', üçüncü hane sıfır sayısı: ' + m[3] + '. Sonuç pikofarad cinsindendir.', m[1] + m[2] + ' × 10^' + m[3] + ' pF = ' + N(pF, 6) + ' pF = ' + S(F, 'F')],
        };
      }
      const F = /^0[.,]\d+$/.test(k) ? DA.oku(k) * 1e-6 : DA.oku(k);
      if (poz(F)) {
        const pF = F / 1e-12;
        if (pF < 1) return { hata: '1 pF\'den küçük değerler kodlanmaz.' };
        const us = Math.floor(Math.log10(pF)) - 1;
        const kod = us < 0 ? String(Math.round(pF)) : String(Math.round(pF / Math.pow(10, us))) + us;
        return { sonuclar: [{ ad: 'Kod', deger: kod, ana: true }, { ad: 'Değer', deger: S(F, 'F') + ' = ' + N(pF, 6) + ' pF' }], adimlar: ['Değer pikofarada çevrilir: ' + N(pF, 6) + ' pF.', 'İlk iki rakam yazılır, ardına kaç sıfır geldiği eklenir: ' + kod] };
      }
      return { hata: 'Kodu ya da değeri anlayamadım. 104, 472J gibi bir kod ya da 100n gibi bir değer yaz.' };
    },
  });

  H({
    id: 'rc', ad: 'RC zaman sabiti ve şarj eğrisi', grup: 'Kondansatör ve bobin', anahtar: 'rc tau zaman sabiti şarj deşarj kesim frekansı',
    aciklama: 'Kondansatörün bir direnç üzerinden dolma ve boşalma süresini hesaplar, eğrisini çizer.',
    girdiler: [
      { id: 'R', ad: 'Direnç', birim: 'Ω', v: '10k' },
      { id: 'C', ad: 'Kapasite', birim: 'F', v: '100u' },
      { id: 'V', ad: 'Kaynak gerilimi', birim: 'V', v: '5' },
      { id: 'mod', ad: 'Durum', tip: 'secim', v: 'sarj', secenekler: [['sarj', 'Dolma (şarj)'], ['desarj', 'Boşalma (deşarj)']] },
      { id: 't', ad: 'Bu andaki gerilim (isteğe bağlı)', birim: 's', v: '', ipucu: 'Örneğin 0,5 ya da 200m' },
    ],
    hesapla(g) {
      if (!poz(g.R) || !poz(g.C) || !ok(g.V)) return { hata: 'R, C ve gerilim gerekli.' };
      const tau = g.R * g.C, sarj = g.mod === 'sarj';
      const v = (t) => (sarj ? g.V * (1 - Math.exp(-t / tau)) : g.V * Math.exp(-t / tau));
      const son = [{ ad: 'Zaman sabiti τ = R · C', deger: S(tau, 's'), ana: true }, { ad: 'Neredeyse tam dolma/boşalma (5τ)', deger: S(5 * tau, 's') }, { ad: 'Kesim frekansı 1/(2πRC)', deger: S(1 / (PI2 * tau), 'Hz') }];
      const ad = ['τ = R · C = ' + S(g.R, 'Ω') + ' · ' + S(g.C, 'F') + ' = ' + S(tau, 's'),
        sarj ? 'Dolarken v(t) = V · (1 − e^(−t/τ)). Bir τ sonra gerilim son değerin %63,2\'sine ulaşır.' : 'Boşalırken v(t) = V · e^(−t/τ). Bir τ sonra gerilim başlangıcın %36,8\'ine düşer.',
        '5τ sonra fark %1\'in altına iner; pratikte kondansatör dolmuş (ya da boşalmış) kabul edilir.'];
      const noktalar = [1, 2, 3, 4, 5].map((k) => [k, v(k * tau), DA.yuzde(N((v(k * tau) / g.V) * 100, 3))]);
      if (ok(g.t) && g.t >= 0) {
        son.splice(1, 0, { ad: `${S(g.t, 's')} anındaki gerilim`, deger: S(v(g.t), 'V'), ana: true });
        ad.push('t = ' + S(g.t, 's') + ' için t/τ = ' + N(g.t / tau) + ', v = ' + S(v(g.t), 'V'));
        if (g.t / tau <= 6) noktalar.push([g.t / tau, v(g.t), '']);
      }
      const egri = []; for (let i = 0; i <= 120; i++) { const x = (i / 120) * 6; egri.push([x, v(x * tau)]); }
      const ekstra = grafik({ xmax: 6, ymax: Math.abs(g.V) * 1.05 || 1, ymin: g.V < 0 ? g.V * 1.05 : 0, etiket: 'Kondansatör gerilimi zamanla', seriler: [{ noktalar: egri }],
        xIsaret: [0, 1, 2, 3, 4, 5, 6].map((k) => [k, k === 0 ? '0' : k + 'τ']), yIsaret: [0, 0.25, 0.5, 0.75, 1].map((k) => [k * g.V, S(k * g.V, 'V', 3)]), noktalar });
      return { sonuclar: son, adimlar: ad, ekstra };
    },
  });

  H({
    id: 'reaktans', ad: 'Reaktans ve rezonans', grup: 'Kondansatör ve bobin', anahtar: 'xc xl reaktans empedans rezonans frekans ac',
    aciklama: 'Bir frekansta kondansatörün ve bobinin AC\'ye gösterdiği direnci (reaktans) ve LC rezonans frekansını hesaplar.',
    girdiler: [{ id: 'f', ad: 'Frekans', birim: 'Hz', v: '1k' }, { id: 'C', ad: 'Kapasite', birim: 'F', v: '100n' }, { id: 'L', ad: 'Endüktans', birim: 'H', v: '10m' }],
    hesapla(g) {
      const son = [], ad = [];
      if (poz(g.f) && poz(g.C)) { const xc = 1 / (PI2 * g.f * g.C); son.push({ ad: 'Kondansatör reaktansı XC', deger: S(xc, 'Ω'), ana: true }); ad.push('XC = 1 / (2π · f · C) = 1 / (2π · ' + S(g.f, 'Hz') + ' · ' + S(g.C, 'F') + ') = ' + S(xc, 'Ω')); }
      if (poz(g.f) && poz(g.L)) { const xl = PI2 * g.f * g.L; son.push({ ad: 'Bobin reaktansı XL', deger: S(xl, 'Ω'), ana: true }); ad.push('XL = 2π · f · L = 2π · ' + S(g.f, 'Hz') + ' · ' + S(g.L, 'H') + ' = ' + S(xl, 'Ω')); }
      if (poz(g.C) && poz(g.L)) { const f0 = 1 / (PI2 * Math.sqrt(g.L * g.C)); son.push({ ad: 'Rezonans frekansı f₀', deger: S(f0, 'Hz') }); ad.push('f₀ = 1 / (2π · √(L · C)) = ' + S(f0, 'Hz') + '. Bu frekansta XL ve XC birbirine eşittir.'); }
      if (!son.length) return { hata: 'Frekans ile birlikte C ya da L gir.' };
      ad.push('Frekans arttıkça kondansatör AC\'yi daha kolay geçirir (XC düşer), bobin ise zorlaştırır (XL artar).');
      return { sonuclar: son, adimlar: ad };
    },
  });

  /* ======================= DİYOT VE GÜÇ ======================= */
  H({
    id: 'zener', ad: 'Zener regülatör tasarımı', grup: 'Diyot ve güç', anahtar: 'zener seri direnç regülatör',
    aciklama: 'Zener diyot ve seri dirençten oluşan basit regülatörün direncini ve en kötü durumdaki güçleri hesaplar.',
    girdiler: [
      { id: 'Vmin', ad: 'En düşük giriş', birim: 'V', v: '10' },
      { id: 'Vmax', ad: 'En yüksek giriş', birim: 'V', v: '14' },
      { id: 'Vz', ad: 'Zener gerilimi', birim: 'V', v: '5.1' },
      { id: 'IL', ad: 'En büyük yük akımı', birim: 'A', v: '20m' },
      { id: 'Izmin', ad: 'Zener en az akımı', birim: 'A', v: '5m', ipucu: 'Regülasyon için zenerde kalması gereken akım' },
      { id: 'Pz', ad: 'Zener güç değeri', birim: 'W', v: '0.5' },
    ],
    hesapla(g) {
      if (![g.Vmin, g.Vmax, g.Vz, g.IL, g.Izmin].every(ok) || g.Vmin <= g.Vz) return { hata: 'En düşük giriş, zener geriliminden büyük olmalı.' };
      const Rs = (g.Vmin - g.Vz) / (g.IL + g.Izmin);
      const st = DA.eSeri(Rs, 'E24').alt;
      const Izmax = (Math.max(g.Vmax, g.Vmin) - g.Vz) / st;
      const PzMax = g.Vz * Izmax, PR = Math.pow(Math.max(g.Vmax, g.Vmin) - g.Vz, 2) / st;
      const uy = [];
      if (poz(g.Pz) && PzMax > g.Pz) uy.push({ metin: 'Yük çıkarılırsa zener ' + S(PzMax, 'W') + ' harcar, bu da ' + S(g.Pz, 'W') + ' değerini aşar. Daha yüksek güçlü zener seç ya da bir transistörle akımı artır.', kirmizi: true });
      return {
        sonuclar: [
          { ad: 'Hesaplanan seri direnç', deger: S(Rs, 'Ω', 4) },
          { ad: 'Kullanılacak direnç (E24, bir alttaki)', deger: S(st, 'Ω'), ana: true },
          { ad: 'En kötü durumda zener akımı', deger: S(Izmax, 'A'), alt: 'En yüksek girişte ve yük yokken' },
          { ad: 'Zener gücü (en kötü)', deger: S(PzMax, 'W') },
          { ad: 'Seri direnç gücü (en kötü)', deger: S(PR, 'W'), alt: (gucOner(PR) ? `${gucYaz(gucOner(PR))} direnç seç` : '') },
        ],
        adimlar: [
          'En zor durum: giriş en düşük, yük akımı en büyük. Direnç hem yükü hem zenerin en az akımını beslemeli.',
          'Rs = (V<sub>giriş</sub>,min − Vz) / (IL + Iz,min) = (' + S(g.Vmin, 'V') + ' − ' + S(g.Vz, 'V') + ') / (' + S(g.IL, 'A') + ' + ' + S(g.Izmin, 'A') + ') = ' + S(Rs, 'Ω', 4),
          'Bir alttaki standart değer seçilir ki akım yetsin: ' + S(st, 'Ω'),
          'En kötü güç durumu: giriş en yüksek ve yük yok. Bütün akım zenerden geçer: (' + S(g.Vmax, 'V') + ' − ' + S(g.Vz, 'V') + ') / ' + S(st, 'Ω') + ' = ' + S(Izmax, 'A'),
          'Pz = Vz · Iz = ' + S(PzMax, 'W'),
        ],
        uyarilar: uy,
      };
    },
  });

  H({
    id: 'dogrultucu', ad: 'Doğrultucu ve filtre kondansatörü', grup: 'Diyot ve güç', anahtar: 'doğrultucu köprü ripple dalgalanma filtre kondansatör trafo',
    aciklama: 'Trafo çıkışını doğrultup kondansatörle süzen devrede tepe gerilimini, dalgalanmayı (ripple) ve gereken kondansatörü hesaplar.',
    girdiler: [
      { id: 'Vrms', ad: 'Trafo çıkışı (etkin)', birim: 'V', v: '12', ipucu: 'Trafo üzerinde yazan AC gerilim' },
      { id: 'f', ad: 'Şebeke frekansı', birim: 'Hz', v: '50' },
      { id: 'tip', ad: 'Doğrultucu', tip: 'secim', v: 'kopru', secenekler: [['yarim', 'Yarım dalga (1 diyot)'], ['kopru', 'Tam dalga köprü (4 diyot)']] },
      { id: 'IL', ad: 'Yük akımı', birim: 'A', v: '0.5' },
      { id: 'C', ad: 'Filtre kondansatörü', birim: 'F', v: '2200u' },
      { id: 'hedef', ad: 'İzin verilen dalgalanma (isteğe bağlı)', birim: 'V', v: '1' },
    ],
    hesapla(g) {
      if (!poz(g.Vrms) || !poz(g.f) || !ok(g.IL)) return { hata: 'Trafo gerilimi, frekans ve yük akımı gerekli.' };
      const Vp = g.Vrms * Math.SQRT2, dus = g.tip === 'kopru' ? 1.4 : 0.7, fr = g.tip === 'kopru' ? 2 * g.f : g.f;
      const Vpk = Vp - dus;
      const son = [{ ad: 'Trafo tepe gerilimi', deger: S(Vp, 'V') }, { ad: 'Kondansatör tepe gerilimi', deger: S(Vpk, 'V'), ana: true }];
      const ad = ['Tepe = etkin · √2 = ' + S(g.Vrms, 'V') + ' · 1,414 = ' + S(Vp, 'V'), (g.tip === 'kopru' ? 'Köprüde akım her an iki diyottan geçer: 2 · 0,7 V = 1,4 V düşer.' : 'Tek diyot 0,7 V düşürür.') + ' Kondansatördeki tepe = ' + S(Vpk, 'V'), 'Dalgalanma frekansı ' + (g.tip === 'kopru' ? 'şebekenin iki katıdır: ' : 'şebekeyle aynıdır: ') + S(fr, 'Hz')];
      if (poz(g.C) && g.IL > 0) {
        const dV = g.IL / (fr * g.C);
        son.push({ ad: 'Dalgalanma (tepeden tepeye)', deger: S(dV, 'V'), ana: true }, { ad: 'Ortalama DC çıkış', deger: S(Vpk - dV / 2, 'V') });
        ad.push('ΔV ≈ I / (f · C) = ' + S(g.IL, 'A') + ' / (' + S(fr, 'Hz') + ' · ' + S(g.C, 'F') + ') = ' + S(dV, 'V'));
      }
      if (poz(g.hedef) && g.IL > 0) { const Cg = g.IL / (fr * g.hedef); son.push({ ad: `${S(g.hedef, 'V')} dalgalanma için kondansatör`, deger: S(Cg, 'F'), alt: 'Çalışma gerilimi en az ' + S(Vp * 1.25, 'V') + ' olmalı' }); ad.push('Gerekli C = I / (f · ΔV) = ' + S(Cg, 'F')); }
      son.push({ ad: 'Diyot ters gerilim dayanımı (en az)', deger: S(g.tip === 'kopru' ? Vp : 2 * Vp, 'V'), alt: 'Pratikte bunun iki katı seçilir; 1N4007: 1000 V' });
      return { sonuclar: son, adimlar: ad };
    },
  });

  H({
    id: 'regulator', ad: 'Lineer regülatör ısısı', grup: 'Diyot ve güç', anahtar: '7805 ams1117 ldo regülatör ısı soğutucu verim',
    aciklama: '7805, AMS1117 gibi lineer regülatörlerin ısıya dönüştürdüğü gücü ve gövde sıcaklığını hesaplar.',
    girdiler: [
      { id: 'Vin', ad: 'Giriş gerilimi', birim: 'V', v: '12' }, { id: 'Vout', ad: 'Çıkış gerilimi', birim: 'V', v: '5' }, { id: 'I', ad: 'Yük akımı', birim: 'A', v: '0.5' },
      { id: 'Iq', ad: 'Boşta akım (Iq)', birim: 'A', v: '5m', ipucu: '7805 için birkaç mA, LDO\'larda daha az' },
      { id: 'Rth', ad: 'Isıl direnç RθJA', birim: '°C/W', v: '65', ipucu: 'Soğutucusuz TO-220 yaklaşık 65, SOT-223 yaklaşık 90' },
      { id: 'Ta', ad: 'Ortam sıcaklığı', birim: '°C', v: '25' },
    ],
    hesapla(g) {
      if (![g.Vin, g.Vout, g.I].every(ok) || g.Vin <= g.Vout) return { hata: 'Giriş gerilimi çıkıştan büyük olmalı.' };
      const Iq = ok(g.Iq) ? g.Iq : 0;
      const P = (g.Vin - g.Vout) * g.I + g.Vin * Iq;
      const verim = (g.Vout * g.I) / (g.Vin * (g.I + Iq));
      const Tj = (ok(g.Ta) ? g.Ta : 25) + P * (ok(g.Rth) ? g.Rth : 65);
      const uy = [];
      if (Tj > 125) uy.push({ metin: 'Eklem sıcaklığı ' + N(Tj, 3) + ' °C olur; çoğu regülatör 125 °C civarında kendini kapatır. Soğutucu kullan, girişi düşür ya da anahtarlamalı (buck) dönüştürücüye geç.', kirmizi: true });
      else if (Tj > 85) uy.push('Regülatör çok ısınacak (' + N(Tj, 3) + ' °C). Küçük bir soğutucu iyi olur.');
      return {
        sonuclar: [{ ad: 'Isıya dönüşen güç', deger: S(P, 'W'), ana: true }, { ad: 'Verim', deger: DA.yuzde(N(verim * 100, 3)) }, { ad: 'Tahmini eklem sıcaklığı', deger: N(Tj, 3) + ' °C', ana: true }],
        adimlar: ['P = (V<sub>giriş</sub> − V<sub>çıkış</sub>) · I + V<sub>giriş</sub> · Iq = (' + S(g.Vin, 'V') + ' − ' + S(g.Vout, 'V') + ') · ' + S(g.I, 'A') + ' + ' + S(g.Vin, 'V') + ' · ' + S(Iq, 'A') + ' = ' + S(P, 'W'),
          'Verim = P<sub>çıkış</sub> / P<sub>giriş</sub> = ' + S(g.Vout * g.I, 'W') + ' / ' + S(g.Vin * (g.I + Iq), 'W') + ' = ' + DA.yuzde(N(verim * 100, 3)),
          'Tj = T<sub>ortam</sub> + P · RθJA = ' + N(g.Ta) + ' + ' + N(P) + ' · ' + N(g.Rth) + ' = ' + N(Tj, 3) + ' °C',
          'Lineer regülatörde fazla gerilim her zaman ısıya dönüşür. Gerilim farkı büyükse anahtarlamalı regülatör çok daha verimlidir.'],
        uyarilar: uy,
      };
    },
  });

  H({
    id: 'pil', ad: 'Pil ömrü', grup: 'Diyot ve güç', anahtar: 'pil batarya mah ömür uyku akımı',
    aciklama: 'Pil kapasitesinden ve devrenin çektiği ortalama akımdan çalışma süresini tahmin eder. Uyku modlu cihazlar için aktif oran girilebilir.',
    girdiler: [
      { id: 'kap', ad: 'Pil kapasitesi', birim: 'mAh', v: '2000' },
      { id: 'Ia', ad: 'Çalışırken akım', birim: 'mA', v: '20' },
      { id: 'oran', ad: 'Çalışma oranı', birim: '%', v: '100', ipucu: 'Zamanın yüzde kaçında aktif? Sürekli çalışıyorsa 100' },
      { id: 'Iu', ad: 'Uyku akımı', birim: 'mA', v: '0.01' },
      { id: 'kul', ad: 'Kullanılabilir kapasite', birim: '%', v: '80', ipucu: 'Sıcaklık, yaşlanma ve kesim gerilimi payı' },
    ],
    hesapla(g) {
      if (!poz(g.kap) || !poz(g.Ia)) return { hata: 'Kapasite ve akım gerekli.' };
      const o = Math.min(100, Math.max(0, ok(g.oran) ? g.oran : 100)) / 100;
      const Iort = g.Ia * o + (ok(g.Iu) ? g.Iu : 0) * (1 - o);
      const saat = (g.kap * (ok(g.kul) ? g.kul : 80) / 100) / Iort;
      return {
        sonuclar: [{ ad: 'Ortalama akım', deger: N(Iort, 3) + ' mA' }, { ad: 'Çalışma süresi', deger: N(saat, 3) + ' saat', ana: true, alt: saat > 48 ? 'Yaklaşık ' + N(saat / 24, 3) + ' gün' : '' }],
        adimlar: ['Ortalama akım = I<sub>aktif</sub> · oran + I<sub>uyku</sub> · (1 − oran) = ' + N(g.Ia) + ' · ' + N(o) + ' + ' + N(g.Iu || 0) + ' · ' + N(1 - o) + ' = ' + N(Iort, 3) + ' mA',
          'Süre = kapasite · kullanılabilir oran / ortalama akım = ' + N(g.kap) + ' · ' + N((g.kul || 80) / 100) + ' / ' + N(Iort, 3) + ' = ' + N(saat, 3) + ' saat',
          'Uyku modu kullanan cihazlarda ömrü çoğu zaman uyku akımı belirler; mikroamper seviyesine inmek ömrü aylarca uzatır.'],
      };
    },
  });

  /* ======================= TRANSİSTÖR VE MOSFET ======================= */
  H({
    id: 'bjt-anahtar', ad: 'Transistörlü anahtar (beyz direnci)', grup: 'Transistör ve MOSFET', anahtar: 'npn pnp beyz direnci doyum anahtar mikrodenetleyici',
    aciklama: 'Bir yükü NPN (ya da PNP) transistörle anahtarlamak için gereken beyz direncini hesaplar.',
    girdiler: [
      { id: 'IC', ad: 'Yük akımı (IC)', birim: 'A', v: '100m' },
      { id: 'beta', ad: 'En küçük akım kazancı β (hFE min)', v: '100', ipucu: 'Datasheet\'teki en düşük hFE; BC547 için yaklaşık 110' },
      { id: 'Vs', ad: 'Sürme gerilimi', birim: 'V', v: '3.3', ipucu: 'Mikrodenetleyici pin gerilimi' },
      { id: 'VBE', ad: 'VBE', birim: 'V', v: '0.7' },
      { id: 'k', ad: 'Doyum katsayısı', v: '5', ipucu: 'IB, gereken en küçük değerin kaç katı olsun? 3 ile 10 arası yaygın' },
    ],
    hesapla(g) {
      if (!poz(g.IC) || !poz(g.beta) || !poz(g.Vs) || !ok(g.VBE) || g.Vs <= g.VBE) return { hata: 'Sürme gerilimi VBE değerinden büyük olmalı; diğer değerler pozitif.' };
      const k = poz(g.k) ? g.k : 5;
      const IBmin = g.IC / g.beta, IB = k * IBmin, RB = (g.Vs - g.VBE) / IB;
      const st = DA.eSeri(RB, 'E12').alt, IBst = (g.Vs - g.VBE) / st;
      const uy = [];
      if (IBst > 0.008) uy.push('Beyz akımı ' + S(IBst, 'A') + '. Bazı mikrodenetleyiciler pin başına 8 mA ile sınırlıdır; daha büyük akımlar için MOSFET ya da Darlington düşün.');
      if (g.IC > 0.5) uy.push('0,5 A üstündeki yüklerde MOSFET genellikle daha az ısınır ve sürmesi kolaydır.');
      return {
        sonuclar: [{ ad: 'Gereken en küçük IB', deger: S(IBmin, 'A') }, { ad: 'Hedef IB (' + N(k) + ' kat)', deger: S(IB, 'A') }, { ad: 'Hesaplanan RB', deger: S(RB, 'Ω', 4) },
          { ad: 'Kullanılacak RB (E12, bir alttaki)', deger: S(st, 'Ω'), ana: true, alt: 'Gerçek IB = ' + S(IBst, 'A') }, { ad: 'Doyumda transistör gücü', deger: S(0.2 * g.IC, 'W'), alt: 'VCE(doyum) ≈ 0,2 V kabulüyle' }],
        adimlar: ['Doyum için IB ≥ IC / β olmalı: ' + S(g.IC, 'A') + ' / ' + N(g.beta) + ' = ' + S(IBmin, 'A'),
          'β parçadan parçaya ve sıcaklıkla değişir; emin olmak için ' + N(k) + ' kat fazlası alınır: IB = ' + S(IB, 'A'),
          'RB = (V<sub>sürme</sub> − VBE) / IB = (' + S(g.Vs, 'V') + ' − ' + S(g.VBE, 'V') + ') / ' + S(IB, 'A') + ' = ' + S(RB, 'Ω', 4),
          'Bir alttaki standart değer seçilir (akım biraz artar, doyum garantilenir): ' + S(st, 'Ω'),
          'PNP\'de aynı hesap geçerlidir; yalnızca VBE yerine VEB kullanılır ve beyz toprağa doğru çekilir.'],
        uyarilar: uy,
      };
    },
  });

  H({
    id: 'bjt-polarma', ad: 'Gerilim bölücü polarması', grup: 'Transistör ve MOSFET', anahtar: 'polarma q noktası ortak emiter kazanç re',
    aciklama: 'Gerilim bölücüyle polarlanmış NPN yükseltecin çalışma noktasını (Q noktası) ve yaklaşık kazancını hesaplar.',
    girdiler: [
      { id: 'Vcc', ad: 'VCC', birim: 'V', v: '12' }, { id: 'R1', ad: 'R1 (VCC ile beyz arası)', birim: 'Ω', v: '47k' }, { id: 'R2', ad: 'R2 (beyz ile toprak arası)', birim: 'Ω', v: '10k' },
      { id: 'RC', ad: 'RC', birim: 'Ω', v: '4.7k' }, { id: 'RE', ad: 'RE', birim: 'Ω', v: '1k' }, { id: 'beta', ad: 'β', v: '100' }, { id: 'VBE', ad: 'VBE', birim: 'V', v: '0.7' },
    ],
    hesapla(g) {
      if (![g.Vcc, g.R1, g.R2, g.RC, g.RE, g.beta].every(poz)) return { hata: 'Bütün değerler pozitif olmalı.' };
      const VBE = ok(g.VBE) ? g.VBE : 0.7;
      const Vth = (g.Vcc * g.R2) / (g.R1 + g.R2), Rth = (g.R1 * g.R2) / (g.R1 + g.R2);
      let IB = (Vth - VBE) / (Rth + (g.beta + 1) * g.RE);
      if (IB < 0) IB = 0;
      let IC = g.beta * IB, IE = IC + IB;
      let VCE = g.Vcc - IC * g.RC - IE * g.RE, bolge = 'aktif';
      if (IB === 0) { bolge = 'kesim'; VCE = g.Vcc; }
      else if (VCE < 0.2) { bolge = 'doyum'; }
      const VE = IE * g.RE, VC = g.Vcc - IC * g.RC;
      const re = IE > 0 ? 0.025 / IE : Infinity;
      const son = [{ ad: 'IC', deger: S(IC, 'A'), ana: true }, { ad: 'VCE', deger: S(VCE, 'V'), ana: true, alt: 'Transistör ' + (bolge === 'aktif' ? 'aktif bölgede' : bolge === 'doyum' ? 'doyumda (bu değerlerle yükselteç olmaz)' : 'kesimde') },
        { ad: 'VB, VE, VC', deger: S(VE + VBE, 'V') + ', ' + S(VE, 'V') + ', ' + S(VC, 'V') }];
      const ad = ['Bölücünün Thevenin eşdeğeri: VTH = VCC · R2 / (R1 + R2) = ' + S(Vth, 'V') + ', RTH = R1 ∥ R2 = ' + S(Rth, 'Ω'),
        'Beyz çevresi: VTH = IB · RTH + VBE + (β + 1) · IB · RE → IB = (' + S(Vth, 'V') + ' − ' + S(VBE, 'V') + ') / (' + S(Rth, 'Ω') + ' + ' + N(g.beta + 1) + ' · ' + S(g.RE, 'Ω') + ') = ' + S(IB, 'A'),
        'IC = β · IB = ' + S(IC, 'A') + ', IE = IC + IB = ' + S(IE, 'A'),
        'VCE = VCC − IC · RC − IE · RE = ' + S(VCE, 'V'),
        'Kısa yol (IB ihmal): VB ≈ ' + S(Vth, 'V') + ', VE ≈ ' + S(Vth - VBE, 'V') + ', IC ≈ IE ≈ ' + S((Vth - VBE) / g.RE, 'A') + '. Fark, R2 çok büyük seçildiyse artar.'];
      if (bolge === 'aktif') {
        const Av1 = g.RC / (re + g.RE), Av2 = g.RC / re;
        son.push({ ad: 'Gerilim kazancı (RE köprülenmemiş)', deger: '−' + N(Av1, 3) }, { ad: 'Gerilim kazancı (RE kondansatörle köprülü)', deger: '−' + N(Av2, 3) });
        ad.push('Küçük sinyal emiter direnci re = 25 mV / IE = ' + S(re, 'Ω'), 'Kazanç ≈ −RC / (re + RE) = −' + N(Av1, 3) + '. RE bir kondansatörle köprülenirse ≈ −RC / re = −' + N(Av2, 3) + ' olur (eksi işareti çıkışın ters fazda olduğunu söyler).');
        if (VCE < 2 || VCE > g.Vcc - 2) ad.push('İyi bir yükselteçte VCE genellikle VCC\'nin yarısı civarında seçilir; böylece sinyal iki yöne de eşit salınabilir.');
      }
      return { sonuclar: son, adimlar: ad };
    },
  });

  H({
    id: 'mosfet', ad: 'MOSFET anahtar kayıpları', grup: 'Transistör ve MOSFET', anahtar: 'mosfet rdson iletim kaybı anahtarlama kaybı kapı yükü sıcaklık',
    aciklama: 'MOSFET\'in iletim ve anahtarlama kayıplarını, kapı sürme süresini ve sıcaklığını tahmin eder.',
    girdiler: [
      { id: 'ID', ad: 'Drain akımı', birim: 'A', v: '3' }, { id: 'Rds', ad: 'RDS(on)', birim: 'Ω', v: '25m', ipucu: 'Sürme gerilimindeki değer (datasheet)' },
      { id: 'Vgs', ad: 'Kapı sürme gerilimi', birim: 'V', v: '5' }, { id: 'Vth', ad: 'Eşik VGS(th) en büyük', birim: 'V', v: '2' },
      { id: 'Vds', ad: 'Kapalıyken VDS', birim: 'V', v: '12' }, { id: 'f', ad: 'PWM frekansı', birim: 'Hz', v: '20k', ipucu: 'Sadece aç kapa ise 0 yaz' },
      { id: 'Qg', ad: 'Toplam kapı yükü Qg', birim: 'C', v: '30n' }, { id: 'Rg', ad: 'Kapı direnci', birim: 'Ω', v: '100' },
      { id: 'Rth', ad: 'Isıl direnç RθJA', birim: '°C/W', v: '62' }, { id: 'Ta', ad: 'Ortam sıcaklığı', birim: '°C', v: '25' },
    ],
    hesapla(g) {
      if (!poz(g.ID) || !poz(g.Rds)) return { hata: 'Akım ve RDS(on) gerekli.' };
      const Pcond = g.ID * g.ID * g.Rds;
      const ad = ['İletim kaybı P = I² · RDS(on) = ' + S(g.ID, 'A') + '² · ' + S(g.Rds, 'Ω') + ' = ' + S(Pcond, 'W')];
      let Psw = 0, tsw = NaN;
      if (poz(g.f) && poz(g.Qg) && poz(g.Rg) && poz(g.Vgs) && poz(g.Vds)) {
        const Ig = g.Vgs / g.Rg; tsw = g.Qg / Ig;
        Psw = g.Vds * g.ID * tsw * g.f;
        ad.push('Kapı akımı ≈ V<sub>sürme</sub> / Rg = ' + S(Ig, 'A') + ', geçiş süresi ≈ Qg / Ig = ' + S(tsw, 's'), 'Anahtarlama kaybı ≈ VDS · ID · t<sub>geçiş</sub> · f = ' + S(Psw, 'W') + ' (her açma ve kapamada kısa süre hem akım hem gerilim vardır)');
      }
      const P = Pcond + Psw, Tj = (ok(g.Ta) ? g.Ta : 25) + P * (ok(g.Rth) ? g.Rth : 62);
      ad.push('Toplam güç ' + S(P, 'W') + '; Tj = T<sub>ortam</sub> + P · RθJA = ' + N(Tj, 3) + ' °C', 'Not: RDS(on) sıcaklıkla artar; 100 °C civarında oda sıcaklığındaki değerin yaklaşık 1,5 katıdır.');
      const uy = [];
      if (ok(g.Vgs) && ok(g.Vth) && g.Vgs < g.Vth + 2.5) uy.push({ metin: 'Kapı gerilimi eşiğe çok yakın. MOSFET tam açılmaz, RDS(on) datasheet değerinden çok büyük olur. "Logic level" bir MOSFET seç ya da kapıyı daha yüksek gerilimle sür.', kirmizi: true });
      if (Tj > 150) uy.push({ metin: 'Eklem sıcaklığı ' + N(Tj, 3) + ' °C: soğutucu şart ya da daha düşük RDS(on) değerli bir MOSFET seç.', kirmizi: true });
      else if (Tj > 100) uy.push('MOSFET çok ısınacak (' + N(Tj, 3) + ' °C). Soğutucu ya da daha geniş bakır alan düşün.');
      return { sonuclar: [{ ad: 'İletim kaybı', deger: S(Pcond, 'W') }, { ad: 'Anahtarlama kaybı', deger: S(Psw, 'W'), alt: ok(tsw) ? 'Geçiş süresi ' + S(tsw, 's') : 'PWM yok' }, { ad: 'Toplam güç', deger: S(P, 'W'), ana: true }, { ad: 'Tahmini eklem sıcaklığı', deger: N(Tj, 3) + ' °C', ana: true }], adimlar: ad, uyarilar: uy };
    },
  });

  /* ======================= OP-AMP VE ZAMANLAYICI ======================= */
  H({
    id: 'opamp', ad: 'Op-amp kazancı', grup: 'Op-amp ve zamanlayıcı', anahtar: 'op-amp eviren evirmeyen kazanç db doyum',
    aciklama: 'Eviren ve evirmeyen yükselteçlerin kazancını ve çıkış gerilimini hesaplar; çıkış besleme sınırını aşarsa uyarır.',
    girdiler: [
      { id: 'tur', ad: 'Bağlantı', tip: 'secim', v: 'eviren', secenekler: [['eviren', 'Eviren'], ['evirmeyen', 'Evirmeyen']] },
      { id: 'Rf', ad: 'Geri besleme direnci Rf', birim: 'Ω', v: '100k' }, { id: 'Rg', ad: 'Giriş ya da toprak direnci', birim: 'Ω', v: '10k', ipucu: 'Eviren: R<sub>giriş</sub>, evirmeyen: Rg (eksi girişten toprağa)' },
      { id: 'Vin', ad: 'Giriş gerilimi', birim: 'V', v: '0.5' }, { id: 'Vp', ad: 'Üst doyum', birim: 'V', v: '12' }, { id: 'Vn', ad: 'Alt doyum', birim: 'V', v: '-12' },
    ],
    hesapla(g) {
      if (!poz(g.Rf) || !poz(g.Rg)) return { hata: 'Dirençleri gir.' };
      const ev = g.tur === 'eviren';
      const A = ev ? -g.Rf / g.Rg : 1 + g.Rf / g.Rg;
      const son = [{ ad: 'Kazanç', deger: N(A, 4), ana: true, alt: N(20 * Math.log10(Math.abs(A)), 3) + ' dB' }];
      const ad = [ev ? 'Eviren: A = −Rf / R<sub>giriş</sub> = −' + S(g.Rf, 'Ω') + ' / ' + S(g.Rg, 'Ω') + ' = ' + N(A, 4) : 'Evirmeyen: A = 1 + Rf / Rg = 1 + ' + S(g.Rf, 'Ω') + ' / ' + S(g.Rg, 'Ω') + ' = ' + N(A, 4)];
      const uy = [];
      if (ok(g.Vin)) {
        const ideal = A * g.Vin, vp = ok(g.Vp) ? g.Vp : 12, vn = ok(g.Vn) ? g.Vn : -12;
        const Vo = Math.min(vp, Math.max(vn, ideal));
        son.push({ ad: 'Çıkış gerilimi', deger: S(Vo, 'V'), ana: true });
        ad.push('V<sub>çıkış</sub> = A · V<sub>giriş</sub> = ' + N(A, 4) + ' · ' + S(g.Vin, 'V') + ' = ' + S(ideal, 'V'));
        if (Vo !== ideal) uy.push({ metin: 'Hesaplanan çıkış (' + S(ideal, 'V') + ') besleme sınırını aşıyor; op-amp doyuma girer ve çıkış ' + S(Vo, 'V') + ' değerinde kalır (kırpılma).', kirmizi: true });
      }
      son.push({ ad: 'Giriş direnci', deger: ev ? S(g.Rg, 'Ω') : 'Çok yüksek (MΩ ile GΩ arası)' });
      ad.push(ev ? 'Eviren girişte kaynak R<sub>giriş</sub> direncini görür, çünkü eksi giriş sanal topraktır.' : 'Evirmeyen girişte sinyal doğrudan artı girişe gelir; op-amp girişi neredeyse hiç akım çekmez.');
      return { sonuclar: son, adimlar: ad, uyarilar: uy };
    },
  });

  H({
    id: 'ne555', ad: '555 zamanlayıcı', grup: 'Op-amp ve zamanlayıcı', anahtar: '555 astable monostable frekans görev oranı',
    aciklama: '555 entegresinin kararsız (astable) modda frekansını ve görev oranını, tek atımlı (monostable) modda süresini hesaplar.',
    girdiler: [
      { id: 'mod', ad: 'Mod', tip: 'secim', v: 'astable', secenekler: [['astable', 'Kararsız (astable): kare dalga'], ['mono', 'Tek atımlı (monostable)']] },
      { id: 'R1', ad: 'R1 (tek atımlıda R)', birim: 'Ω', v: '1k' }, { id: 'R2', ad: 'R2', birim: 'Ω', v: '10k' }, { id: 'C', ad: 'C', birim: 'F', v: '10u' },
    ],
    hesapla(g) {
      if (!poz(g.R1) || !poz(g.C)) return { hata: 'R1 ve C gerekli.' };
      if (g.mod === 'mono') {
        const t = 1.1 * g.R1 * g.C;
        return { sonuclar: [{ ad: 'Çıkış darbesinin süresi', deger: S(t, 's'), ana: true }], adimlar: ['t = 1,1 · R · C = 1,1 · ' + S(g.R1, 'Ω') + ' · ' + S(g.C, 'F') + ' = ' + S(t, 's'), 'Tetik girişi (pin 2) kısa süre 1/3 VCC altına çekildiğinde çıkış bu süre boyunca yüksekte kalır.'] };
      }
      if (!poz(g.R2)) return { hata: 'Kararsız modda R2 de gerekli.' };
      const tH = 0.693 * (g.R1 + g.R2) * g.C, tL = 0.693 * g.R2 * g.C, T = tH + tL, f = 1 / T, d = tH / T;
      const per = []; for (let k = 0; k < 2; k++) { const b = k * T; per.push([b, 0], [b, 1], [b + tH, 1], [b + tH, 0], [b + T, 0]); }
      const ekstra = grafik({ xmax: 2 * T, ymax: 1.25, ymin: -0.15, etiket: '555 çıkış dalga şekli', seriler: [{ noktalar: per }], xIsaret: [[0, '0'], [tH, 'tH'], [T, 'T'], [2 * T, '2T']], yIsaret: [[0, '0'], [1, 'VCC']] });
      return {
        sonuclar: [{ ad: 'Frekans', deger: S(f, 'Hz'), ana: true }, { ad: 'Görev oranı (yüksekte kalma)', deger: DA.yuzde(N(d * 100, 3)), ana: true }, { ad: 'Yüksek süre / düşük süre', deger: S(tH, 's') + ' / ' + S(tL, 's') }, { ad: 'Periyot', deger: S(T, 's') }],
        adimlar: ['tH = 0,693 · (R1 + R2) · C = ' + S(tH, 's'), 'tL = 0,693 · R2 · C = ' + S(tL, 's'), 'f = 1 / (tH + tL) = 1,44 / ((R1 + 2·R2) · C) = ' + S(f, 'Hz'), 'Görev oranı = tH / T = ' + DA.yuzde(N(d * 100, 3)) + '. Bu bağlantıda her zaman %50\'nin üstündedir; R1 küçüldükçe %50\'ye yaklaşır.'],
        ekstra,
      };
    },
  });

  /* ======================= DÖNÜŞÜMLER ======================= */
  H({
    id: 'db', ad: 'Desibel dönüşümü', grup: 'Dönüşümler', anahtar: 'desibel db kazanç oran',
    aciklama: 'Gerilim ya da güç oranını desibele (dB) çevirir, dB değerini orana çevirir.',
    girdiler: [
      { id: 'tur', ad: 'Oran türü', tip: 'secim', v: 'gerilim', secenekler: [['gerilim', 'Gerilim ya da akım oranı (20 log)'], ['guc', 'Güç oranı (10 log)']] },
      { id: 'oran', ad: 'Oran', v: '10' }, { id: 'db', ad: 'ya da dB', birim: 'dB', v: '' },
    ],
    hesapla(g) {
      const k = g.tur === 'gerilim' ? 20 : 10;
      const son = [], ad = [];
      if (poz(g.oran)) { const d = k * Math.log10(g.oran); son.push({ ad: N(g.oran, 4) + ' kat', deger: N(d, 4) + ' dB', ana: true }); ad.push('dB = ' + k + ' · log₁₀(' + N(g.oran, 4) + ') = ' + N(d, 4) + ' dB'); }
      if (ok(g.db)) { const o = Math.pow(10, g.db / k); son.push({ ad: N(g.db, 4) + ' dB', deger: N(o, 4) + ' kat', ana: true }); ad.push('Oran = 10^(' + N(g.db, 4) + ' / ' + k + ') = ' + N(o, 4)); }
      if (!son.length) return { hata: 'Bir oran ya da dB değeri gir.' };
      ad.push(k === 20 ? 'Gerilimde her 6 dB yaklaşık 2 kat, 20 dB tam 10 kat demektir.' : 'Güçte 3 dB yaklaşık 2 kat, 10 dB tam 10 kat demektir.');
      return { sonuclar: son, adimlar: ad };
    },
  });

  H({
    id: 'birim', ad: 'Birim ve ön ek çevirici', grup: 'Dönüşümler', anahtar: 'pf nf uf mikro nano piko kilo mega birim çevirme',
    aciklama: 'Bir değeri bütün ön eklerle yazar: 0,0047 µF = 4,7 nF = 4700 pF gibi.',
    girdiler: [{ id: 'x', ad: 'Değer', v: '0,1u', ipucu: 'Ön ekle yaz: 0,1u, 4n7, 2,2k' }, { id: 'b', ad: 'Birim', tip: 'secim', v: 'F', secenekler: [['F', 'Farad (F)'], ['Ω', 'Ohm (Ω)'], ['H', 'Henry (H)'], ['A', 'Amper (A)'], ['V', 'Volt (V)'], ['W', 'Watt (W)'], ['Hz', 'Hertz (Hz)'], ['s', 'Saniye (s)']] }],
    hesapla(g) {
      if (!ok(g.x)) return { hata: 'Bir sayı yaz.' };
      const on = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
      const son = on.filter(([c]) => Math.abs(g.x / c) >= 1e-6 && Math.abs(g.x / c) < 1e9).map(([c, o]) => ({ ad: (o || 'ön eksiz') + (o ? ' (×' + N(c, 3) + ')' : ''), deger: N(g.x / c, 6) + ' ' + o + g.b, ana: Math.abs(g.x / c) >= 1 && Math.abs(g.x / c) < 1000 }));
      return { sonuclar: son, adimlar: ['Ön ekler 1000\'er katla ilerler: p (10<sup>−12</sup>), n (10<sup>−9</sup>), µ (10<sup>−6</sup>), m (10<sup>−3</sup>), k (10³), M (10<sup>6</sup>), G (10<sup>9</sup>).', 'Bir alt ön eke geçerken sayıyı 1000 ile çarp, bir üstüne geçerken 1000\'e böl.'] };
    },
  });

  /* ---------- Çizim ---------- */
  let sayac = 0;
  function alanHtml(on, g) {
    const id = on + g.id;
    let k;
    if (g.tip === 'secim') k = '<select id="' + id + '">' + g.secenekler.map(([v, a]) => '<option value="' + v + '"' + (String(v) === String(g.v) ? ' selected' : '') + '>' + a + '</option>').join('') + '</select>';
    else k = '<input id="' + id + '" type="text" inputmode="' + (g.tip === 'metin' ? 'text' : 'decimal') + '" autocomplete="off" spellcheck="false" value="' + DA.esc(g.v === undefined ? '' : String(g.v).replace('.', ',')) + '">';
    return '<div class="alan"><label for="' + id + '">' + g.ad + '</label><div class="girdi">' + k + (g.birim ? '<span class="birim">' + g.birim + '</span>' : '') + '</div>' + (g.ipucu ? '<small>' + g.ipucu + '</small>' : '') + '</div>';
  }
  function sonucYaz(el, r) {
    const s = el.querySelector('.hesap-sonuc'), u = el.querySelector('.hesap-uyari'), a = el.querySelector('.hesap-adimlar'), x = el.querySelector('.hesap-ekstra');
    if (r.ekstra !== undefined) x.innerHTML = r.ekstra;
    if (r.hata) { s.innerHTML = '<div class="sonuc-bos">' + r.hata + '</div>'; u.innerHTML = ''; a.innerHTML = ''; return; }
    s.innerHTML = (r.sonuclar || []).map((o) => '<div class="sonuc-satir' + (o.ana ? ' ana' : '') + '"><span class="sonuc-ad">' + o.ad + '</span><span class="sonuc-deger">' + o.deger + (o.alt ? '<small>' + o.alt + '</small>' : '') + '</span></div>').join('');
    u.innerHTML = (r.uyarilar || []).map((m) => '<div class="uyari' + (m.kirmizi ? ' kirmizi' : '') + '">' + (m.metin || m) + '</div>').join('');
    a.innerHTML = r.adimlar && r.adimlar.length ? '<h3>Nasıl hesaplandı?</h3><ol>' + r.adimlar.map((y) => '<li>' + y + '</li>').join('') + '</ol>' : '';
  }
  function ciz(el, t, gomulu) {
    const on = 'h' + (++sayac) + '-';
    let h = '<div class="hesap">';
    if (!gomulu) h += '<h1>' + t.ad + '</h1><p class="hesap-aciklama">' + t.aciklama + '</p>';
    h += '<form class="hesap-form" novalidate>' + t.girdiler.map((g) => alanHtml(on, g)).join('') + '</form><div class="hesap-ekstra"></div><div class="hesap-sonuc" aria-live="polite"></div><div class="hesap-uyari"></div><div class="hesap-adimlar"></div></div>';
    el.innerHTML = h;
    const guncelle = () => {
      const g = {};
      for (const gd of t.girdiler) {
        const inp = el.querySelector('#' + on + gd.id);
        const metin = gd.tip === 'secim' || gd.tip === 'metin';
        g[gd.id] = metin ? inp.value : inp.value.trim() === '' ? NaN : DA.oku(inp.value);
        inp.closest('.alan').classList.toggle('hatali', !metin && inp.value.trim() !== '' && !ok(g[gd.id]));
      }
      let r;
      try { r = t.hesapla(g) || {}; } catch (e) { console.error(e); r = { hata: 'Bu değerlerle hesap yapılamadı.' }; }
      sonucYaz(el, r);
    };
    const form = el.querySelector('form');
    form.addEventListener('input', guncelle);
    form.addEventListener('change', guncelle);
    form.addEventListener('submit', (e) => e.preventDefault());
    if (t.kur) t.kur(el, guncelle, on);
    guncelle();
  }
  const bul = (id) => DA.hesaplar.find((h) => h.id === id);
  const GRUPLAR = ['Temel', 'Direnç', 'Kondansatör ve bobin', 'Diyot ve güç', 'Transistör ve MOSFET', 'Op-amp ve zamanlayıcı', 'Dönüşümler'];
  function sayfa(kok, [id]) {
    const t = id ? bul(id) : DA.hesaplar[0];
    if (!t) { kok.innerHTML = '<div class="kap sayfa"><h1>Hesaplayıcı bulunamadı</h1><p><a href="#/hesapla">Bütün hesaplayıcılar</a></p></div>'; return; }
    DA.baslik(t.ad);
    kok.innerHTML = '<div class="kap sayfa"><div class="hesap-duzen"><aside class="hesap-yan" aria-label="Hesaplayıcılar">' +
      '<label class="hesap-secim"><span class="gizli">Hesaplayıcı seç</span><select class="duz" id="hesap-sec">' + GRUPLAR.map((g) => '<optgroup label="' + g + '">' + DA.hesaplar.filter((x) => x.grup === g).map((x) => '<option value="' + x.id + '"' + (x === t ? ' selected' : '') + '>' + x.ad + '</option>').join('') + '</optgroup>').join('') + '</select></label>' +
      '<nav>' + GRUPLAR.map((g) => '<div><h3>' + g + '</h3><ul>' + DA.hesaplar.filter((x) => x.grup === g).map((x) => '<li><a href="#/hesapla/' + x.id + '"' + (x === t ? ' class="aktif" aria-current="page"' : '') + '>' + x.ad + '</a></li>').join('') + '</ul></div>').join('') + '</nav></aside><div id="hesap-alan"></div></div></div>';
    ciz(DA.$('#hesap-alan', kok), t, false);
    DA.$('#hesap-sec', kok).addEventListener('change', (e) => { location.hash = '#/hesapla/' + e.target.value; });
  }
  function gom(el, id) {
    const t = bul(id);
    if (!t) return;
    el.classList.add('gomulu-hesap');
    el.innerHTML = '<div class="gomulu-bas"><b>Dene: ' + t.ad + '</b><a href="#/hesapla/' + t.id + '">Tam sayfada aç</a></div><div></div>';
    ciz(el.lastElementChild, t, true);
  }
  DA.hesap = { sayfa, gom, bul, grafik };
})();
