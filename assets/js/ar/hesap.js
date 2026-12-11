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
  const seriSecim = (v) => ({ id: 'seri', ad: 'السلسلة القياسية', tip: 'secim', v: v || 'E24', secenekler: [['E6', 'E6 (20%)'], ['E12', 'E12 (10%)'], ['E24', 'E24 (5%)'], ['E48', 'E48 (2%)'], ['E96', 'E96 (1%)']] });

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
    let s = '<svg class="grafik" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + DA.esc(o.etiket || 'رسم بياني') + '">';
    for (const [x, et] of o.xIsaret || []) s += '<line class="izgara" x1="' + gx(x) + '" y1="' + ust + '" x2="' + gx(x) + '" y2="' + (Hh - alt) + '"/><text x="' + gx(x) + '" y="' + (Hh - alt + 18) + '" text-anchor="middle">' + et + '</text>';
    for (const [y, et] of o.yIsaret || []) s += '<line class="izgara" x1="' + sol + '" y1="' + gy(y) + '" x2="' + (W - sag) + '" y2="' + gy(y) + '"/><text x="' + (sol - 8) + '" y="' + (gy(y) + 4) + '" text-anchor="end">' + et + '</text>';
    s += '<line class="eksen" x1="' + sol + '" y1="' + (Hh - alt) + '" x2="' + (W - sag) + '" y2="' + (Hh - alt) + '"/><line class="eksen" x1="' + sol + '" y1="' + ust + '" x2="' + sol + '" y2="' + (Hh - alt) + '"/>';
    for (const sr of o.seriler || []) s += '<path class="' + (sr.sinif || 'egri') + '" d="' + sr.noktalar.map(([x, y], i) => (i ? 'L' : 'M') + gx(x).toFixed(1) + ' ' + gy(y).toFixed(1)).join('') + '"/>';
    for (const [x, y, et] of o.noktalar || []) s += '<circle class="isaret" cx="' + gx(x) + '" cy="' + gy(y) + '" r="4"/>' + (et ? '<text x="' + (gx(x) + 7) + '" y="' + (gy(y) + 15) + '">' + et + '</text>' : '');
    return s + '</svg>';
  }

  /* ======================= TEMEL ======================= */
  H({
    id: 'ohm', ad: 'قانون أوم والقدرة', grup: 'أساسيات', anahtar: 'جهد تيار مقاومة قدرة واط voltage current resistance power',
    aciklama: 'أدخل أي قيمتين من الجهد والتيار والمقاومة والقدرة؛ وتُحسب القيمتان الأخريان.',
    girdiler: [
      { id: 'V', ad: 'الجهد (V)', birim: 'V', v: '12' },
      { id: 'I', ad: 'التيار (I)', birim: 'A', v: '', ipucu: 'اكتب 20m لـ 20 mA' },
      { id: 'R', ad: 'المقاومة (R)', birim: 'Ω', v: '4k', ipucu: 'اكتب 4.7k أو 4k7 لـ 4.7 kΩ' },
      { id: 'P', ad: 'القدرة (P)', birim: 'W', v: '' },
    ],
    hesapla(g) {
      const var_ = ['V', 'I', 'R', 'P'].filter((k) => ok(g[k]) && (k === 'V' || k === 'I' ? true : g[k] > 0));
      if (var_.length < 2) return { hata: 'أدخل قيمتين على الأقل، مثلًا الجهد والمقاومة.' };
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
      if (var_.length > 2) uy.push('أدخلت أكثر من قيمتين؛ أُجري الحساب من القيمتين ' + ikili.join(' و') + '.');
      const gs = gucOner(P);
      if (ok(R) && R > 0 && gs) ad.push('عند اختيار المقاومة يجب أن تكون قدرتها المقنّنة ضعف القدرة المحسوبة على الأقل: ' + S(Math.abs(P), 'W') + ' تحتاج ' + gucYaz(gs) + ' أو أكثر.');
      return {
        sonuclar: [
          { ad: 'الجهد', deger: S(V, 'V'), ana: !ikili.includes('V') },
          { ad: 'التيار', deger: S(I, 'A'), ana: !ikili.includes('I') },
          { ad: 'المقاومة', deger: S(R, 'Ω'), ana: !ikili.includes('R') },
          { ad: 'القدرة', deger: S(P, 'W'), ana: !ikili.includes('P'), alt: gs ? 'قدرة المقاومة المقترحة: ' + gucYaz(gs) : '' },
        ], adimlar: ad, uyarilar: uy,
      };
    },
  });

  H({
    id: 'seri-paralel', ad: 'التوصيل على التوالي والتوازي', grup: 'أساسيات', anahtar: 'مكافئ مقاومة مكثف ملف مجموع equivalent series parallel',
    aciklama: 'أدخل قيم المقاومات أو المكثّفات أو الملفات؛ وتُحسب المكافئات على التوالي والتوازي.',
    girdiler: [
      { id: 'tur', ad: 'المكوّن', tip: 'secim', v: 'R', secenekler: [['R', 'مقاومة (Ω)'], ['C', 'مكثّف (F)'], ['L', 'ملف (H)']] },
      { id: 'liste', ad: 'القيم', tip: 'metin', v: '1k 2.2k 4.7k', ipucu: 'افصل القيم بمسافة أو بفاصلة منقوطة' },
    ],
    hesapla(g) {
      const birim = { R: 'Ω', C: 'F', L: 'H' }[g.tur];
      const xs = String(g.liste).split(/[\s;]+/).filter(Boolean).map(DA.oku);
      if (!xs.length || xs.some((x) => !poz(x))) return { hata: 'أدخل القيم أعدادًا موجبة، مثلًا 1k 2.2k 4.7k.' };
      const top = xs.reduce((a, b) => a + b, 0);
      const ters = 1 / xs.reduce((a, b) => a + 1 / b, 0);
      const ser = g.tur === 'C' ? ters : top, par = g.tur === 'C' ? top : ters;
      const ad = [];
      const liste = xs.map((x) => S(x, birim)).join(' + ');
      const tersListe = xs.map((x) => '1/' + S(x, birim)).join(' + ');
      if (g.tur === 'C') {
        ad.push('في المكثّفات القاعدة عكس المقاومات: على التوازي تُجمع السعات.', 'على التوازي: C = ' + liste + ' = ' + S(par, 'F'), 'على التوالي: 1/C = ' + tersListe + '، ومنها C = ' + S(ser, 'F'));
      } else {
        ad.push('على التوالي: المجموع = ' + liste + ' = ' + S(ser, birim), 'على التوازي: 1/المكافئ = ' + tersListe + '، ومنها المكافئ = ' + S(par, birim));
        if (xs.length === 2) ad.push('طريق مختصر لعنصرين: (a · b) / (a + b) = ' + S((xs[0] * xs[1]) / (xs[0] + xs[1]), birim));
        ad.push('المكافئ على التوازي أصغر دائمًا من أصغر عنصر (' + S(Math.min(...xs), birim) + ').');
      }
      return { sonuclar: [{ ad: 'إذا وُصلت على التوالي', deger: S(ser, birim), ana: true }, { ad: 'إذا وُصلت على التوازي', deger: S(par, birim), ana: true }, { ad: 'عدد العناصر', deger: String(xs.length) }], adimlar: ad };
    },
  });

  H({
    id: 'bolucu', ad: 'مقسّم الجهد', grup: 'أساسيات', anahtar: 'مقسم جهد voltage divider خرج حمل',
    aciklama: 'اخفض جهدًا بمقاومتين. يمكنك أيضًا إدخال مقاومة حمل أو جهد خرج مستهدف.',
    girdiler: [
      { id: 'Vin', ad: 'جهد الدخل', birim: 'V', v: '5' },
      { id: 'R1', ad: 'R1 (العليا)', birim: 'Ω', v: '10k' },
      { id: 'R2', ad: 'R2 (السفلى)', birim: 'Ω', v: '20k' },
      { id: 'RL', ad: 'مقاومة الحمل (اختياري)', birim: 'Ω', v: '', ipucu: 'مقاومة الدائرة الموصولة بالخرج' },
      { id: 'hedef', ad: 'الخرج المستهدف (اختياري)', birim: 'V', v: '', ipucu: 'تبقى R2 ثابتة وتُقترح R1 المناسبة' },
    ],
    hesapla(g) {
      if (!ok(g.Vin) || !poz(g.R1) || !poz(g.R2)) return { hata: 'يلزم جهد الدخل وR1 وR2.' };
      const Vout = (g.Vin * g.R2) / (g.R1 + g.R2), I = g.Vin / (g.R1 + g.R2);
      const son = [{ ad: 'جهد الخرج (بلا حمل)', deger: S(Vout, 'V'), ana: true }, { ad: 'تيار المقسّم', deger: S(I, 'A') }, { ad: 'قدرة R1 وR2', deger: S(I * I * g.R1, 'W') + ' و' + S(I * I * g.R2, 'W') }];
      const ad = ['V<sub>out</sub> = V<sub>in</sub> · R2 / (R1 + R2) = ' + S(g.Vin, 'V') + ' · ' + S(g.R2, 'Ω') + ' / ' + S(g.R1 + g.R2, 'Ω') + ' = ' + S(Vout, 'V'), 'التيار المارّ في المقسّم I = V<sub>in</sub> / (R1 + R2) = ' + S(I, 'A')];
      const uy = [];
      if (poz(g.RL)) {
        const R2p = (g.R2 * g.RL) / (g.R2 + g.RL), VL = (g.Vin * R2p) / (g.R1 + R2p);
        son.push({ ad: 'جهد الخرج (مع الحمل)', deger: S(VL, 'V'), ana: true, alt: `أقل من القيمة بلا حمل بنسبة ${N(((Vout - VL) / Vout) * 100, 2)}%` });
        ad.push('يصبح الحمل على التوازي مع R2: R2 ∥ RL = ' + S(R2p, 'Ω'), 'الخرج مع الحمل = V<sub>in</sub> · (R2 ∥ RL) / (R1 + R2 ∥ RL) = ' + S(VL, 'V'));
        if ((Vout - VL) / Vout > 0.05) uy.push('الحمل يخفض الخرج بأكثر من 5%. اختر مقاومات المقسّم أصغر من الحمل بعشر مرات على الأقل، أو ضع عازلًا (تابع جهد) عند الخرج.');
      }
      if (ok(g.hedef) && g.hedef > 0 && g.hedef < g.Vin) {
        const R1g = (g.R2 * (g.Vin - g.hedef)) / g.hedef;
        const st = DA.eSeri(R1g, 'E24');
        const Vst = (g.Vin * g.R2) / (st.yakin + g.R2);
        son.push({ ad: 'R1 المطلوبة للهدف', deger: S(R1g, 'Ω'), alt: 'القيمة القياسية E24: ' + S(st.yakin, 'Ω') + '، الخرج ' + S(Vst, 'V', 4) });
        ad.push('R1 للهدف = R2 · (V<sub>in</sub> − V<sub>target</sub>) / V<sub>target</sub> = ' + S(R1g, 'Ω') + '. أقرب قيمة قياسية ' + S(st.yakin, 'Ω') + '.');
      }
      return { sonuclar: son, adimlar: ad, uyarilar: uy };
    },
  });

  /* ======================= DİRENÇ ======================= */
  const RENK_SEC = DA.renkKodu.map((r, i) => [i, r.ad]);
  const CARPAN_SEC = [[-2, 'فضي (×0.01)'], [-1, 'ذهبي (×0.1)']].concat(DA.renkKodu.map((r, i) => [i, r.ad + ' (×' + DA.si(Math.pow(10, i), '', 3).replace(/ /, '') + ')']));
  const TOL = { 1: 1, 2: 2, 5: 0.5, 6: 0.25, 7: 0.1, 8: 0.05, a: 5, g: 10, y: 20 };
  const TOL_SEC = [['a', 'ذهبي (±5%)'], ['g', 'فضي (±10%)'], [1, 'بني (±1%)'], [2, 'أحمر (±2%)'], [5, 'أخضر (±0.5%)'], [6, 'أزرق (±0.25%)'], [7, 'بنفسجي (±0.1%)'], [8, 'رمادي (±0.05%)'], ['y', 'بلا حلقة (±20%)']];
  const renkHex = (k) => (k === 'a' || k === -1 ? DA.altin.hex : k === 'g' || k === -2 ? DA.gumus.hex : k === 'y' ? null : DA.renkKodu[+k].hex);
  const renkAd = (k) => (k === -1 ? 'ذهبي' : k === -2 ? 'فضي' : DA.renkKodu[+k].ad);
  DA.direncSvg = function (bantlar, besBant) {
    const govde = besBant ? '#A8C6E5' : '#E3CFA3';
    const xs = besBant ? [92, 120, 148, 176, 222] : [100, 132, 164, 222];
    let s = '<svg class="direnc-gorsel" viewBox="0 0 320 90" role="img" aria-label="حلقات ألوان المقاومة"><path d="M0 45H44M276 45H320" stroke="#9AA1A6" stroke-width="6" stroke-linecap="round"/>' +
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
    id: 'renk', ad: 'رمز ألوان المقاومة', grup: 'المقاومة', anahtar: 'لون حلقة بني أسود أحمر سماحية color code',
    aciklama: 'اختر ألوان الحلقات لترى قيمة المقاومة. وإن كنت تعرف القيمة فاكتبها في الأسفل لنجد الألوان.',
    girdiler: [
      { id: 'sayi', ad: 'عدد الحلقات', tip: 'secim', v: '4', secenekler: [['4', '4 حلقات'], ['5', '5 حلقات (دقيقة)']] },
      { id: 'b1', ad: 'الحلقة 1 (رقم)', tip: 'secim', v: '1', secenekler: RENK_SEC },
      { id: 'b2', ad: 'الحلقة 2 (رقم)', tip: 'secim', v: '0', secenekler: RENK_SEC },
      { id: 'b3', ad: 'الحلقة 3 (رقم)', tip: 'secim', v: '0', secenekler: RENK_SEC },
      { id: 'c', ad: 'حلقة المضاعف', tip: 'secim', v: '2', secenekler: CARPAN_SEC },
      { id: 't', ad: 'حلقة السماحية', tip: 'secim', v: 'a', secenekler: TOL_SEC },
      { id: 'ters', ad: 'من القيمة إلى الألوان', birim: 'Ω', v: '4.7k', ipucu: 'اكتب قيمة لترى الألوان بترتيبي الحلقات' },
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
        'حلقات الأرقام: ' + rakamlar.map((r) => renkAd(+r) + ' = ' + r).join(', ') + ' → ' + taban,
        'المضاعف: ' + renkAd(c) + ' = 10^' + c + ' → ' + taban + ' × ' + N(Math.pow(10, c), 6) + ' = ' + S(R, 'Ω'),
        'السماحية ±' + DA.yuzde(N(tol)) + '%: القيمة الحقيقية قد تكون بين ' + S(R * (1 - tol / 100), 'Ω', 4) + ' و' + S(R * (1 + tol / 100), 'Ω', 4) + '.',
      ];
      const son = [{ ad: 'المقاومة', deger: R > 0 ? S(R, 'Ω', 4) : '0 Ω', ana: true, alt: '±' + DA.yuzde(N(tol)) + ' سماحية' }, { ad: 'المدى', deger: S(R * (1 - tol / 100), 'Ω', 4) + ' و' + S(R * (1 + tol / 100), 'Ω', 4) }];
      let ekstra = DA.direncSvg(bantlar, bes);
      if (poz(g.ters)) {
        const yaz = (b, hane) => b.rakam.map((r) => '<span class="renk-noktasi" style="background:' + DA.renkKodu[r].hex + '"></span>' + DA.renkKodu[r].ad).join(', ') +
          ', <span class="renk-noktasi" style="background:' + (b.us >= 0 && b.us <= 9 ? DA.renkKodu[b.us].hex : b.us === -1 ? DA.altin.hex : DA.gumus.hex) + '"></span>' + (b.us >= -2 && b.us <= 9 ? renkAd(b.us) : '?') + ' (مضاعف)' + (b.tam ? '' : ' <small>(مقرّبة)</small>');
        const d4 = bantBul(g.ters, 2), d5 = bantBul(g.ters, 3);
        son.push({ ad: S(g.ters, 'Ω', 4) + ' بأربع حلقات', deger: '<span style="font:600 1rem var(--yazi-metin)">' + yaz(d4, 2) + '، ذهبي</span>' });
        son.push({ ad: S(g.ters, 'Ω', 4) + ' بخمس حلقات', deger: '<span style="font:600 1rem var(--yazi-metin)">' + yaz(d5, 3) + '، بني</span>' });
      }
      return { sonuclar: son, adimlar: ad, ekstra };
    },
  });

  H({
    id: 'smd', ad: 'رمز مقاومة SMD', grup: 'المقاومة', anahtar: 'smd رمز 103 4r7 eia-96 تركيب سطحي surface mount',
    aciklama: 'يحلّ الرمز المكتوب على مقاومات التركيب السطحي (SMD): ثلاثة أرقام، أربعة أرقام، ترميز R، وEIA-96.',
    girdiler: [{ id: 'kod', ad: 'الرمز', tip: 'metin', v: '472', ipucu: 'مثال: 103، 4702، 4R7، R10، 01C' }],
    hesapla(g) {
      const k = String(g.kod).trim().toUpperCase();
      let R = NaN, tur = '', ad = [];
      let m;
      if ((m = k.match(/^(\d)(\d)(\d)$/))) { R = Number(m[1] + m[2]) * Math.pow(10, +m[3]); tur = 'رمز من ثلاثة أرقام (عادةً ±5%)'; ad.push('الرقمان الأولان: ' + m[1] + m[2] + '، والرقم الثالث عدد الأصفار: ' + m[3] + ' → ' + S(R, 'Ω')); if (k === '000') { tur = 'مقاومة قنطرة 0 Ω'; } }
      else if ((m = k.match(/^(\d{3})(\d)$/))) { R = Number(m[1]) * Math.pow(10, +m[2]); tur = 'رمز من أربعة أرقام (±1%)'; ad.push('الأرقام الثلاثة الأولى: ' + m[1] + '، والرقم الأخير عدد الأصفار: ' + m[2] + ' → ' + S(R, 'Ω')); }
      else if ((m = k.match(/^(\d*)R(\d*)$/)) && (m[1] || m[2])) { R = parseFloat((m[1] || '0') + '.' + (m[2] || '0')); tur = 'ترميز R (يحلّ R محل الفاصلة العشرية)'; ad.push(k + ' → ' + (m[1] || '0') + ',' + (m[2] || '0') + ' Ω'); }
      else if ((m = k.match(/^(\d\d)([ZYRXSABHCDEF])$/))) {
        const i = +m[1];
        const carp = { Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1000, E: 1e4, F: 1e5 }[m[2]];
        if (i >= 1 && i <= 96) { const t = ESERI.E96[i - 1]; R = t * carp; tur = 'رمز EIA-96 (±1%)'; ad.push(m[1] + ' هو رقم قيمة E96: ' + t, m[2] + ' حرف المضاعف: × ' + N(carp, 4), t + ' × ' + N(carp, 4) + ' = ' + S(R, 'Ω', 4)); }
      }
      if (!ok(R)) return { hata: 'لم يُفهم الرمز. اكتب 3 أو 4 أرقام، أو رمزًا فيه R (4R7)، أو رمز EIA-96 (01C).' };
      return { sonuclar: [{ ad: 'المقاومة', deger: S(R, 'Ω', 4), ana: true }, { ad: 'نوع الرمز', deger: '<span style="font:600 1rem var(--yazi-metin)">' + tur + '</span>' }], adimlar: ad };
    },
  });

  H({
    id: 'eseri', ad: 'باحث القيم القياسية', grup: 'المقاومة', anahtar: 'e12 e24 e96 قيمة قياسية أقرب مقاومة standard value',
    aciklama: 'يعطي أقرب قيمة قياسية متوفرة في السوق (لمقاومة أو مكثّف) إلى القيمة التي حسبتها.',
    girdiler: [{ id: 'x', ad: 'القيمة المحسوبة', birim: 'Ω', v: '4.5k' }, seriSecim('E24')],
    hesapla(g) {
      if (!poz(g.x)) return { hata: 'أدخل قيمة موجبة.' };
      const r = DA.eSeri(g.x, g.seri);
      const hata = (v) => (v ? (v >= g.x ? '+' : '−') + DA.yuzde(N(Math.abs((v - g.x) / g.x) * 100, 2)) : '');
      return {
        sonuclar: [
          { ad: 'الأقرب', deger: S(r.yakin, 'Ω', 4), ana: true, alt: 'الفرق ' + hata(r.yakin) },
          { ad: 'الأدنى منها', deger: S(r.alt, 'Ω', 4), alt: hata(r.alt) },
          { ad: 'الأعلى منها', deger: S(r.ust, 'Ω', 4), alt: hata(r.ust) },
        ],
        adimlar: [g.seri + ': في كل عقد من هذه السلسلة ' + ESERI[g.seri].length + ' قيمة: ' + ESERI[g.seri].map((x) => N(ESERI[g.seri][0] >= 100 ? x / 100 : x / 10, 3)).join('; '),
          'في أعمال مثل تحديد التيار يكون الجانب الآمن عادةً القيمة الأعلى (فيقلّ التيار قليلًا).'],
      };
    },
  });

  H({
    id: 'led', ad: 'مقاومة الحماية للـ LED', grup: 'المقاومة', anahtar: 'led مقاومة تحديد التيار current limiting resistor',
    aciklama: 'تحسب المقاومة التي توصل على التوالي مع الـ LED وقدرتها. إن كانت عدة LED على التوالي فأدخل عددها.',
    girdiler: [
      { id: 'Vs', ad: 'جهد المصدر', birim: 'V', v: '5' },
      { id: 'renk', ad: 'لون الـ LED', tip: 'secim', v: 'kirmizi', secenekler: Object.keys(DA.ledRenk).map((k) => [k, DA.ledRenk[k].ad]) },
      { id: 'Vf', ad: 'جهد التوصيل للـ LED', birim: 'V', v: '2', ipucu: 'يُملأ حسب اللون؛ يمكنك كتابة قيمة ورقة البيانات' },
      { id: 'If', ad: 'التيار المطلوب', birim: 'A', v: '10m', ipucu: 'لـ LED بيان يكفي غالبًا 2 إلى 10 mA' },
      { id: 'n', ad: 'عدد الـ LED على التوالي', v: '1' },
      seriSecim('E12'),
    ],
    kur(el, guncelle, on) {
      const r = el.querySelector('#' + on + 'renk'), vf = el.querySelector('#' + on + 'Vf');
      r.addEventListener('change', () => { vf.value = DA.sayi(DA.ledRenk[r.value].vf); guncelle(); });
    },
    hesapla(g) {
      const n = Math.max(1, Math.round(g.n || 1));
      if (!ok(g.Vs) || !poz(g.Vf) || !poz(g.If)) return { hata: 'يلزم جهد المصدر وجهد التوصيل والتيار.' };
      const kalan = g.Vs - n * g.Vf;
      if (kalan <= 0) return { hata: 'جهد المصدر (' + S(g.Vs, 'V') + '), ' + n + ') لا يغطي مجموع جهود التوصيل لـ ' + S(n * g.Vf, 'V') + ' LED. قلّل عدد الـ LED أو ارفع جهد المصدر.' };
      const R = kalan / g.If;
      const st = DA.eSeri(R, g.seri);
      const Rs = st.ust, I = kalan / Rs, P = I * I * Rs;
      const gs = gucOner(P);
      const uy = [];
      if (g.If > 0.03) uy.push({ metin: 'معظم LED مقاس 5 mm تتحمل 20 إلى 30 mA على الأكثر. راجع أعلى تيار مستمر (IF) في ورقة البيانات.', kirmizi: true });
      if (kalan < 0.5) uy.push('يبقى على المقاومة جهد قليل جدًا؛ أي تغيّر صغير في جهد المصدر أو الـ LED يغيّر التيار كثيرًا.');
      return {
        sonuclar: [
          { ad: 'المقاومة المحسوبة', deger: S(R, 'Ω', 4) },
          { ad: 'المقاومة القياسية المستخدمة', deger: S(Rs, 'Ω'), ana: true, alt: `القيمة الأعلى التالية في السلسلة ${g.seri}` },
          { ad: 'تيار الـ LED الفعلي', deger: S(I, 'A') },
          { ad: 'قدرة المقاومة', deger: S(P, 'W'), alt: gs ? `تكفي مقاومة ${gucYaz(gs)}` : 'قدرة كبيرة جدًا' },
        ],
        adimlar: [
          'الجهد على المقاومة = V<sub>S</sub> − n · Vf = ' + S(g.Vs, 'V') + ' − ' + n + ' · ' + S(g.Vf, 'V') + ' = ' + S(kalan, 'V'),
          'R = ' + S(kalan, 'V') + ' / ' + S(g.If, 'A') + ' = ' + S(R, 'Ω', 4),
          'تُختار القيمة القياسية الأعلى التالية: ' + S(Rs, 'Ω') + '. ينخفض التيار قليلًا: ' + S(kalan, 'V') + ' / ' + S(Rs, 'Ω') + ' = ' + S(I, 'A'),
          'القدرة P = I² · R = ' + S(P, 'W') + '. للأمان تُختار مقاومة بقدرة الضعف على الأقل.',
        ],
        uyarilar: uy,
      };
    },
  });

  /* ======================= KONDANSATÖR VE BOBİN ======================= */
  const KTOL = { B: '±0.1 pF', C: '±0.25 pF', D: '±0.5 pF', F: '±1%', G: '±2%', J: '±5%', K: '±10%', M: '±20%', Z: '+80% / −20%' };
  H({
    id: 'kkod', ad: 'رمز المكثّف', grup: 'المكثّف والملف', anahtar: '104 103 رمز pf nf uf سيراميك capacitor code',
    aciklama: 'يحلّ الرمز المكتوب على المكثّفات السيراميكية والفيلمية (مثل 104 و472J). وإن كتبت قيمة يعطيك رمزها.',
    girdiler: [{ id: 'kod', ad: 'الرمز أو القيمة', tip: 'metin', v: '104', ipucu: 'مثال: 104، 472J، 22، 4n7 أو 100n' }],
    hesapla(g) {
      const k = String(g.kod).trim().replace(',', '.');
      let m = k.toUpperCase().match(/^(\d)(\d)(\d)?([BCDFGJKMZ])?$/);
      if (m) {
        let pF;
        if (m[3] === undefined) pF = Number(m[1] + m[2]);
        else { const us = +m[3]; pF = Number(m[1] + m[2]) * (us === 8 ? 0.01 : us === 9 ? 0.1 : Math.pow(10, us)); }
        const F = pF * 1e-12;
        return {
          sonuclar: [{ ad: 'السعة', deger: S(F, 'F'), ana: true }, { ad: 'pF / nF / µF', deger: N(pF, 6) + ' pF = ' + N(pF / 1000, 6) + ' nF = ' + N(pF / 1e6, 6) + ' µF' }].concat(m[4] ? [{ ad: 'السماحية (' + m[4] + ')', deger: KTOL[m[4]] }] : []),
          adimlar: m[3] === undefined ? ['الرمز ذو الرقمين هو القيمة بالبيكوفاراد (pF) مباشرة: ' + m[1] + m[2] + ' pF.'] : ['الرقمان الأولان: ' + m[1] + m[2] + '، والرقم الثالث عدد الأصفار: ' + m[3] + '. النتيجة بالبيكوفاراد.', m[1] + m[2] + ' × 10^' + m[3] + ' pF = ' + N(pF, 6) + ' pF = ' + S(F, 'F')],
        };
      }
      const F = /^0[.,]\d+$/.test(k) ? DA.oku(k) * 1e-6 : DA.oku(k);
      if (poz(F)) {
        const pF = F / 1e-12;
        if (pF < 1) return { hata: 'القيم الأصغر من 1 pF لا تُرمَّز.' };
        const us = Math.floor(Math.log10(pF)) - 1;
        const kod = us < 0 ? String(Math.round(pF)) : String(Math.round(pF / Math.pow(10, us))) + us;
        return { sonuclar: [{ ad: 'الرمز', deger: kod, ana: true }, { ad: 'القيمة', deger: S(F, 'F') + ' = ' + N(pF, 6) + ' pF' }], adimlar: ['تُحوَّل القيمة إلى بيكوفاراد: ' + N(pF, 6) + ' pF.', 'يُكتب الرقمان الأولان ثم عدد الأصفار التي تليهما: ' + kod] };
      }
      return { hata: 'لم أفهم الرمز ولا القيمة. اكتب رمزًا مثل 104 أو 472J، أو قيمة مثل 100n.' };
    },
  });

  H({
    id: 'rc', ad: 'الثابت الزمني RC ومنحنى الشحن', grup: 'المكثّف والملف', anahtar: 'rc tau ثابت زمني شحن تفريغ تردد القطع time constant',
    aciklama: 'يحسب زمن شحن المكثّف وتفريغه عبر مقاومة، ويرسم المنحنى.',
    girdiler: [
      { id: 'R', ad: 'المقاومة', birim: 'Ω', v: '10k' },
      { id: 'C', ad: 'السعة', birim: 'F', v: '100u' },
      { id: 'V', ad: 'جهد المصدر', birim: 'V', v: '5' },
      { id: 'mod', ad: 'الحالة', tip: 'secim', v: 'sarj', secenekler: [['sarj', 'الشحن'], ['desarj', 'التفريغ']] },
      { id: 't', ad: 'الجهد في لحظة معيّنة (اختياري)', birim: 's', v: '', ipucu: 'مثلًا 0.5 أو 200m' },
    ],
    hesapla(g) {
      if (!poz(g.R) || !poz(g.C) || !ok(g.V)) return { hata: 'يلزم R وC والجهد.' };
      const tau = g.R * g.C, sarj = g.mod === 'sarj';
      const v = (t) => (sarj ? g.V * (1 - Math.exp(-t / tau)) : g.V * Math.exp(-t / tau));
      const son = [{ ad: 'الثابت الزمني τ = R · C', deger: S(tau, 's'), ana: true }, { ad: 'شحن أو تفريغ شبه كامل (5τ)', deger: S(5 * tau, 's') }, { ad: 'تردد القطع 1/(2πRC)', deger: S(1 / (PI2 * tau), 'Hz') }];
      const ad = ['τ = R · C = ' + S(g.R, 'Ω') + ' · ' + S(g.C, 'F') + ' = ' + S(tau, 's'),
        sarj ? 'أثناء الشحن v(t) = V · (1 − e^(−t/τ)). بعد τ واحدة يبلغ الجهد 63.2% من قيمته النهائية.' : 'أثناء التفريغ v(t) = V · e^(−t/τ). بعد τ واحدة يهبط الجهد إلى 36.8% من قيمته الابتدائية.',
        'بعد 5τ يصبح الفرق أقل من 1%؛ وعمليًا يُعدّ المكثّف مشحونًا (أو مفرّغًا).'];
      const noktalar = [1, 2, 3, 4, 5].map((k) => [k, v(k * tau), DA.yuzde(N((v(k * tau) / g.V) * 100, 3))]);
      if (ok(g.t) && g.t >= 0) {
        son.splice(1, 0, { ad: `الجهد عند ${S(g.t, 's')}`, deger: S(v(g.t), 'V'), ana: true });
        ad.push('t = ' + S(g.t, 's') + ': t/τ = ' + N(g.t / tau) + ', v = ' + S(v(g.t), 'V'));
        if (g.t / tau <= 6) noktalar.push([g.t / tau, v(g.t), '']);
      }
      const egri = []; for (let i = 0; i <= 120; i++) { const x = (i / 120) * 6; egri.push([x, v(x * tau)]); }
      const ekstra = grafik({ xmax: 6, ymax: Math.abs(g.V) * 1.05 || 1, ymin: g.V < 0 ? g.V * 1.05 : 0, etiket: 'جهد المكثّف مع الزمن', seriler: [{ noktalar: egri }],
        xIsaret: [0, 1, 2, 3, 4, 5, 6].map((k) => [k, k === 0 ? '0' : k + 'τ']), yIsaret: [0, 0.25, 0.5, 0.75, 1].map((k) => [k * g.V, S(k * g.V, 'V', 3)]), noktalar });
      return { sonuclar: son, adimlar: ad, ekstra };
    },
  });

  H({
    id: 'reaktans', ad: 'المفاعلة والرنين', grup: 'المكثّف والملف', anahtar: 'xc xl مفاعلة ممانعة رنين تردد ac reactance resonance',
    aciklama: 'يحسب المقاومة التي يبديها المكثّف والملف للتيار المتناوب عند تردد ما (المفاعلة)، وتردد الرنين LC.',
    girdiler: [{ id: 'f', ad: 'التردد', birim: 'Hz', v: '1k' }, { id: 'C', ad: 'السعة', birim: 'F', v: '100n' }, { id: 'L', ad: 'المحاثّة', birim: 'H', v: '10m' }],
    hesapla(g) {
      const son = [], ad = [];
      if (poz(g.f) && poz(g.C)) { const xc = 1 / (PI2 * g.f * g.C); son.push({ ad: 'مفاعلة المكثّف XC', deger: S(xc, 'Ω'), ana: true }); ad.push('XC = 1 / (2π · f · C) = 1 / (2π · ' + S(g.f, 'Hz') + ' · ' + S(g.C, 'F') + ') = ' + S(xc, 'Ω')); }
      if (poz(g.f) && poz(g.L)) { const xl = PI2 * g.f * g.L; son.push({ ad: 'مفاعلة الملف XL', deger: S(xl, 'Ω'), ana: true }); ad.push('XL = 2π · f · L = 2π · ' + S(g.f, 'Hz') + ' · ' + S(g.L, 'H') + ' = ' + S(xl, 'Ω')); }
      if (poz(g.C) && poz(g.L)) { const f0 = 1 / (PI2 * Math.sqrt(g.L * g.C)); son.push({ ad: 'تردد الرنين f₀', deger: S(f0, 'Hz') }); ad.push('f₀ = 1 / (2π · √(L · C)) = ' + S(f0, 'Hz') + '. عند هذا التردد تتساوى XL وXC.'); }
      if (!son.length) return { hata: 'أدخل C أو L مع التردد.' };
      ad.push('كلما زاد التردد مرّر المكثّف التيار المتناوب بسهولة أكبر (تقل XC)، بينما يعيقه الملف أكثر (تزيد XL).');
      return { sonuclar: son, adimlar: ad };
    },
  });

  /* ======================= DİYOT VE GÜÇ ======================= */
  H({
    id: 'zener', ad: 'تصميم منظّم بزينر', grup: 'الثنائي والقدرة', anahtar: 'زينر مقاومة توالي منظم zener regulator',
    aciklama: 'يحسب مقاومة المنظّم البسيط المكوّن من ثنائي زينر ومقاومة على التوالي، والقدرات في أسوأ الحالات.',
    girdiler: [
      { id: 'Vmin', ad: 'أدنى جهد دخل', birim: 'V', v: '10' },
      { id: 'Vmax', ad: 'أعلى جهد دخل', birim: 'V', v: '14' },
      { id: 'Vz', ad: 'جهد زينر', birim: 'V', v: '5.1' },
      { id: 'IL', ad: 'أكبر تيار حمل', birim: 'A', v: '20m' },
      { id: 'Izmin', ad: 'أدنى تيار للزينر', birim: 'A', v: '5m', ipucu: 'التيار الذي يجب أن يبقى في الزينر لكي يُنظّم' },
      { id: 'Pz', ad: 'القدرة المقنّنة للزينر', birim: 'W', v: '0.5' },
    ],
    hesapla(g) {
      if (![g.Vmin, g.Vmax, g.Vz, g.IL, g.Izmin].every(ok) || g.Vmin <= g.Vz) return { hata: 'يجب أن يكون أدنى جهد دخل أكبر من جهد زينر.' };
      const Rs = (g.Vmin - g.Vz) / (g.IL + g.Izmin);
      const st = DA.eSeri(Rs, 'E24').alt;
      const Izmax = (Math.max(g.Vmax, g.Vmin) - g.Vz) / st;
      const PzMax = g.Vz * Izmax, PR = Math.pow(Math.max(g.Vmax, g.Vmin) - g.Vz, 2) / st;
      const uy = [];
      if (poz(g.Pz) && PzMax > g.Pz) uy.push({ metin: 'إذا أُزيل الحمل يبدّد الزينر ' + S(PzMax, 'W') + '، وهذا يتجاوز ' + S(g.Pz, 'W') + '. اختر زينر بقدرة أعلى أو زد التيار بترانزستور.', kirmizi: true });
      return {
        sonuclar: [
          { ad: 'مقاومة التوالي المحسوبة', deger: S(Rs, 'Ω', 4) },
          { ad: 'المقاومة المستخدمة (E24، الأدنى التالية)', deger: S(st, 'Ω'), ana: true },
          { ad: 'تيار الزينر في أسوأ حالة', deger: S(Izmax, 'A'), alt: 'عند أعلى دخل ومن دون حمل' },
          { ad: 'قدرة الزينر (أسوأ حالة)', deger: S(PzMax, 'W') },
          { ad: 'قدرة مقاومة التوالي (أسوأ حالة)', deger: S(PR, 'W'), alt: (gucOner(PR) ? `اختر مقاومة ${gucYaz(gucOner(PR))}` : '') },
        ],
        adimlar: [
          'أصعب حالة: الدخل في أدناه وتيار الحمل في أعلاه. يجب أن تغذي المقاومة الحمل وأدنى تيار للزينر معًا.',
          'Rs = (V<sub>in,min</sub> − Vz) / (IL + Iz,min) = (' + S(g.Vmin, 'V') + ' − ' + S(g.Vz, 'V') + ') / (' + S(g.IL, 'A') + ' + ' + S(g.Izmin, 'A') + ') = ' + S(Rs, 'Ω', 4),
          'تُختار القيمة القياسية الأدنى التالية لكي يكفي التيار: ' + S(st, 'Ω'),
          'أسوأ حالة للقدرة: الدخل في أعلاه ولا حمل. يمرّ كل التيار في الزينر: (' + S(g.Vmax, 'V') + ' − ' + S(g.Vz, 'V') + ') / ' + S(st, 'Ω') + ' = ' + S(Izmax, 'A'),
          'Pz = Vz · Iz = ' + S(PzMax, 'W'),
        ],
        uyarilar: uy,
      };
    },
  });

  H({
    id: 'dogrultucu', ad: 'المقوّم ومكثّف التنعيم', grup: 'الثنائي والقدرة', anahtar: 'مقوم قنطرة تموج ripple مرشح مكثف محول rectifier',
    aciklama: 'يحسب الجهد الأعظمي والتموّج (ripple) والمكثّف اللازم في دائرة تقوّم خرج المحوّل وتنعّمه بمكثّف.',
    girdiler: [
      { id: 'Vrms', ad: 'خرج المحوّل (فعّال)', birim: 'V', v: '12', ipucu: 'جهد AC المكتوب على المحوّل' },
      { id: 'f', ad: 'تردد الشبكة', birim: 'Hz', v: '50' },
      { id: 'tip', ad: 'المقوّم', tip: 'secim', v: 'kopru', secenekler: [['yarim', 'نصف موجة (ثنائي واحد)'], ['kopru', 'موجة كاملة قنطرية (4 ثنائيات)']] },
      { id: 'IL', ad: 'تيار الحمل', birim: 'A', v: '0.5' },
      { id: 'C', ad: 'مكثّف التنعيم', birim: 'F', v: '2200u' },
      { id: 'hedef', ad: 'التموّج المسموح (اختياري)', birim: 'V', v: '1' },
    ],
    hesapla(g) {
      if (!poz(g.Vrms) || !poz(g.f) || !ok(g.IL)) return { hata: 'يلزم جهد المحوّل والتردد وتيار الحمل.' };
      const Vp = g.Vrms * Math.SQRT2, dus = g.tip === 'kopru' ? 1.4 : 0.7, fr = g.tip === 'kopru' ? 2 * g.f : g.f;
      const Vpk = Vp - dus;
      const son = [{ ad: 'الجهد الأعظمي للمحوّل', deger: S(Vp, 'V') }, { ad: 'الجهد الأعظمي على المكثّف', deger: S(Vpk, 'V'), ana: true }];
      const ad = ['الأعظمي = الفعّال · √2 = ' + S(g.Vrms, 'V') + ' · 1.414 = ' + S(Vp, 'V'), (g.tip === 'kopru' ? 'في القنطرة يمرّ التيار في كل لحظة عبر ثنائيين: يهبط 2 · 0.7 V = 1.4 V.' : 'الثنائي الواحد يُسقط 0.7 V.') + ' الجهد الأعظمي على المكثّف = ' + S(Vpk, 'V'), 'تردد التموّج ' + (g.tip === 'kopru' ? 'ضعف تردد الشبكة: ' : 'مساوٍ لتردد الشبكة: ') + S(fr, 'Hz')];
      if (poz(g.C) && g.IL > 0) {
        const dV = g.IL / (fr * g.C);
        son.push({ ad: 'التموّج (من القمة إلى القمة)', deger: S(dV, 'V'), ana: true }, { ad: 'متوسط خرج DC', deger: S(Vpk - dV / 2, 'V') });
        ad.push('ΔV ≈ I / (f · C) = ' + S(g.IL, 'A') + ' / (' + S(fr, 'Hz') + ' · ' + S(g.C, 'F') + ') = ' + S(dV, 'V'));
      }
      if (poz(g.hedef) && g.IL > 0) { const Cg = g.IL / (fr * g.hedef); son.push({ ad: `المكثّف اللازم لتموّج ${S(g.hedef, 'V')}`, deger: S(Cg, 'F'), alt: 'يجب أن يكون جهد التشغيل ' + S(Vp * 1.25, 'V') + ' على الأقل' }); ad.push('C اللازم = I / (f · ΔV) = ' + S(Cg, 'F')); }
      son.push({ ad: 'تحمّل الثنائي للجهد العكسي (على الأقل)', deger: S(g.tip === 'kopru' ? Vp : 2 * Vp, 'V'), alt: 'عمليًا يُختار ضعف هذه القيمة؛ 1N4007: 1000 V' });
      return { sonuclar: son, adimlar: ad };
    },
  });

  H({
    id: 'regulator', ad: 'حرارة المنظّم الخطي', grup: 'الثنائي والقدرة', anahtar: '7805 ams1117 ldo منظم حرارة مبدد كفاءة regulator heat',
    aciklama: 'يحسب القدرة التي تتحول إلى حرارة في المنظّمات الخطية مثل 7805 وAMS1117، ودرجة حرارة الجسم.',
    girdiler: [
      { id: 'Vin', ad: 'جهد الدخل', birim: 'V', v: '12' }, { id: 'Vout', ad: 'جهد الخرج', birim: 'V', v: '5' }, { id: 'I', ad: 'تيار الحمل', birim: 'A', v: '0.5' },
      { id: 'Iq', ad: 'تيار السكون (Iq)', birim: 'A', v: '5m', ipucu: 'بضعة mA للـ 7805، وأقل في منظّمات LDO' },
      { id: 'Rth', ad: 'المقاومة الحرارية RθJA', birim: '°C/W', v: '65', ipucu: 'TO-220 بلا مبدّد نحو 65، وSOT-223 نحو 90' },
      { id: 'Ta', ad: 'درجة حرارة المحيط', birim: '°C', v: '25' },
    ],
    hesapla(g) {
      if (![g.Vin, g.Vout, g.I].every(ok) || g.Vin <= g.Vout) return { hata: 'يجب أن يكون جهد الدخل أكبر من الخرج.' };
      const Iq = ok(g.Iq) ? g.Iq : 0;
      const P = (g.Vin - g.Vout) * g.I + g.Vin * Iq;
      const verim = (g.Vout * g.I) / (g.Vin * (g.I + Iq));
      const Tj = (ok(g.Ta) ? g.Ta : 25) + P * (ok(g.Rth) ? g.Rth : 65);
      const uy = [];
      if (Tj > 125) uy.push({ metin: 'ستصبح درجة حرارة الوصلة ' + N(Tj, 3) + ' °C؛ معظم المنظّمات تُطفئ نفسها قرب 125 °C. استخدم مبدّدًا حراريًا، أو اخفض الدخل، أو انتقل إلى محوّل تبديلي (buck).', kirmizi: true });
      else if (Tj > 85) uy.push('سيسخن المنظّم كثيرًا (' + N(Tj, 3) + ' °C). يُستحسن مبدّد حراري صغير.');
      return {
        sonuclar: [{ ad: 'القدرة المتحولة إلى حرارة', deger: S(P, 'W'), ana: true }, { ad: 'الكفاءة', deger: DA.yuzde(N(verim * 100, 3)) }, { ad: 'درجة حرارة الوصلة التقديرية', deger: N(Tj, 3) + ' °C', ana: true }],
        adimlar: ['P = (V<sub>in</sub> − V<sub>out</sub>) · I + V<sub>in</sub> · Iq = (' + S(g.Vin, 'V') + ' − ' + S(g.Vout, 'V') + ') · ' + S(g.I, 'A') + ' + ' + S(g.Vin, 'V') + ' · ' + S(Iq, 'A') + ' = ' + S(P, 'W'),
          'الكفاءة = P<sub>out</sub> / P<sub>in</sub> = ' + S(g.Vout * g.I, 'W') + ' / ' + S(g.Vin * (g.I + Iq), 'W') + ' = ' + DA.yuzde(N(verim * 100, 3)),
          'Tj = T<sub>amb</sub> + P · RθJA = ' + N(g.Ta) + ' + ' + N(P) + ' · ' + N(g.Rth) + ' = ' + N(Tj, 3) + ' °C',
          'في المنظّم الخطي يتحوّل الجهد الزائد دائمًا إلى حرارة. وإن كان فرق الجهد كبيرًا فالمنظّم التبديلي أكفأ بكثير.'],
        uyarilar: uy,
      };
    },
  });

  H({
    id: 'pil', ad: 'عمر البطارية', grup: 'الثنائي والقدرة', anahtar: 'بطارية mah عمر تيار السكون battery life',
    aciklama: 'يقدّر مدة التشغيل من سعة البطارية ومتوسط التيار الذي تسحبه الدائرة. للأجهزة ذات وضع السكون يمكن إدخال نسبة النشاط.',
    girdiler: [
      { id: 'kap', ad: 'سعة البطارية', birim: 'mAh', v: '2000' },
      { id: 'Ia', ad: 'التيار أثناء العمل', birim: 'mA', v: '20' },
      { id: 'oran', ad: 'نسبة العمل', birim: '%', v: '100', ipucu: 'كم بالمئة من الوقت يكون نشطًا؟ إن كان يعمل باستمرار فاكتب 100' },
      { id: 'Iu', ad: 'تيار السكون', birim: 'mA', v: '0.01' },
      { id: 'kul', ad: 'السعة القابلة للاستخدام', birim: '%', v: '80', ipucu: 'هامش لدرجة الحرارة والتقادم وجهد القطع' },
    ],
    hesapla(g) {
      if (!poz(g.kap) || !poz(g.Ia)) return { hata: 'تلزم السعة والتيار.' };
      const o = Math.min(100, Math.max(0, ok(g.oran) ? g.oran : 100)) / 100;
      const Iort = g.Ia * o + (ok(g.Iu) ? g.Iu : 0) * (1 - o);
      const saat = (g.kap * (ok(g.kul) ? g.kul : 80) / 100) / Iort;
      return {
        sonuclar: [{ ad: 'متوسط التيار', deger: N(Iort, 3) + ' mA' }, { ad: 'مدة التشغيل', deger: N(saat, 3) + ' ساعة', ana: true, alt: saat > 48 ? 'نحو ' + N(saat / 24, 3) + ' يومًا' : '' }],
        adimlar: ['متوسط التيار = I<sub>active</sub> · النسبة + I<sub>sleep</sub> · (1 − النسبة) = ' + N(g.Ia) + ' · ' + N(o) + ' + ' + N(g.Iu || 0) + ' · ' + N(1 - o) + ' = ' + N(Iort, 3) + ' mA',
          'المدة = السعة · النسبة القابلة للاستخدام / متوسط التيار = ' + N(g.kap) + ' · ' + N((g.kul || 80) / 100) + ' / ' + N(Iort, 3) + ' = ' + N(saat, 3) + ' ساعة',
          'في الأجهزة التي تستخدم وضع السكون يحدد تيار السكون العمر غالبًا؛ والنزول إلى مستوى الميكروأمبير يطيل العمر أشهرًا.'],
      };
    },
  });

  /* ======================= TRANSİSTÖR VE MOSFET ======================= */
  H({
    id: 'bjt-anahtar', ad: 'مفتاح ترانزستوري (مقاومة القاعدة)', grup: 'الترانزستور والموسفت', anahtar: 'npn pnp مقاومة قاعدة إشباع مفتاح متحكم base resistor',
    aciklama: 'يحسب مقاومة القاعدة اللازمة لتبديل حمل بترانزستور NPN (أو PNP).',
    girdiler: [
      { id: 'IC', ad: 'تيار الحمل (IC)', birim: 'A', v: '100m' },
      { id: 'beta', ad: 'أصغر كسب تيار β (hFE min)', v: '100', ipucu: 'أدنى hFE في ورقة البيانات؛ نحو 110 لـ BC547' },
      { id: 'Vs', ad: 'جهد التشغيل', birim: 'V', v: '3.3', ipucu: 'جهد طرف المتحكم الدقيق' },
      { id: 'VBE', ad: 'VBE', birim: 'V', v: '0.7' },
      { id: 'k', ad: 'معامل الإشباع', v: '5', ipucu: 'كم ضعفًا من أصغر قيمة لازمة يكون IB؟ الشائع بين 3 و10' },
    ],
    hesapla(g) {
      if (!poz(g.IC) || !poz(g.beta) || !poz(g.Vs) || !ok(g.VBE) || g.Vs <= g.VBE) return { hata: 'يجب أن يكون جهد التشغيل أكبر من VBE، وبقية القيم موجبة.' };
      const k = poz(g.k) ? g.k : 5;
      const IBmin = g.IC / g.beta, IB = k * IBmin, RB = (g.Vs - g.VBE) / IB;
      const st = DA.eSeri(RB, 'E12').alt, IBst = (g.Vs - g.VBE) / st;
      const uy = [];
      if (IBst > 0.008) uy.push('تيار القاعدة ' + S(IBst, 'A') + '. بعض المتحكمات محدودة بـ 8 mA لكل طرف؛ وللتيارات الأكبر فكّر في موسفت أو ترانزستور دارلنغتون.');
      if (g.IC > 0.5) uy.push('في الأحمال فوق 0.5 A يسخن الموسفت عادةً أقل ويسهل تشغيله.');
      return {
        sonuclar: [{ ad: 'أصغر IB لازم', deger: S(IBmin, 'A') }, { ad: 'IB المستهدف (' + N(k) + ' أضعاف)', deger: S(IB, 'A') }, { ad: 'RB المحسوبة', deger: S(RB, 'Ω', 4) },
          { ad: 'RB المستخدمة (E12، الأدنى التالية)', deger: S(st, 'Ω'), ana: true, alt: 'IB الفعلي = ' + S(IBst, 'A') }, { ad: 'قدرة الترانزستور في الإشباع', deger: S(0.2 * g.IC, 'W'), alt: 'باعتبار VCE(sat) ≈ 0.2 V' }],
        adimlar: ['للإشباع يجب أن يكون IB ≥ IC / β: ' + S(g.IC, 'A') + ' / ' + N(g.beta) + ' = ' + S(IBmin, 'A'),
          'تتغير β من قطعة لأخرى ومع درجة الحرارة؛ وللتأكد يؤخذ ' + N(k) + ' أضعاف: IB = ' + S(IB, 'A'),
          'RB = (V<sub>drive</sub> − VBE) / IB = (' + S(g.Vs, 'V') + ' − ' + S(g.VBE, 'V') + ') / ' + S(IB, 'A') + ' = ' + S(RB, 'Ω', 4),
          'تُختار القيمة القياسية الأدنى التالية (يزيد التيار قليلًا ويُضمن الإشباع): ' + S(st, 'Ω'),
          'الحساب نفسه صالح لـ PNP؛ إلا أن VEB تُستخدم بدل VBE وتُسحب القاعدة نحو الأرضي.'],
        uyarilar: uy,
      };
    },
  });

  H({
    id: 'bjt-polarma', ad: 'انحياز بمقسّم الجهد', grup: 'الترانزستور والموسفت', anahtar: 'انحياز نقطة q باعث مشترك كسب re biasing',
    aciklama: 'يحسب نقطة التشغيل (Q) لمضخّم NPN منحاز بمقسّم جهد، وكسبه التقريبي.',
    girdiler: [
      { id: 'Vcc', ad: 'VCC', birim: 'V', v: '12' }, { id: 'R1', ad: 'R1 (بين VCC والقاعدة)', birim: 'Ω', v: '47k' }, { id: 'R2', ad: 'R2 (بين القاعدة والأرضي)', birim: 'Ω', v: '10k' },
      { id: 'RC', ad: 'RC', birim: 'Ω', v: '4.7k' }, { id: 'RE', ad: 'RE', birim: 'Ω', v: '1k' }, { id: 'beta', ad: 'β', v: '100' }, { id: 'VBE', ad: 'VBE', birim: 'V', v: '0.7' },
    ],
    hesapla(g) {
      if (![g.Vcc, g.R1, g.R2, g.RC, g.RE, g.beta].every(poz)) return { hata: 'يجب أن تكون كل القيم موجبة.' };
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
      const son = [{ ad: 'IC', deger: S(IC, 'A'), ana: true }, { ad: 'VCE', deger: S(VCE, 'V'), ana: true, alt: 'الترانزستور ' + (bolge === 'aktif' ? 'في المنطقة الفعّالة' : bolge === 'doyum' ? 'في الإشباع (لا يصلح مضخّمًا بهذه القيم)' : 'kesimde') },
        { ad: 'VB, VE, VC', deger: S(VE + VBE, 'V') + ', ' + S(VE, 'V') + ', ' + S(VC, 'V') }];
      const ad = ['مكافئ ثيفنين للمقسّم: VTH = VCC · R2 / (R1 + R2) = ' + S(Vth, 'V') + ', RTH = R1 ∥ R2 = ' + S(Rth, 'Ω'),
        'حلقة القاعدة: VTH = IB · RTH + VBE + (β + 1) · IB · RE ← IB = (' + S(Vth, 'V') + ' − ' + S(VBE, 'V') + ') / (' + S(Rth, 'Ω') + ' + ' + N(g.beta + 1) + ' · ' + S(g.RE, 'Ω') + ') = ' + S(IB, 'A'),
        'IC = β · IB = ' + S(IC, 'A') + ', IE = IC + IB = ' + S(IE, 'A'),
        'VCE = VCC − IC · RC − IE · RE = ' + S(VCE, 'V'),
        'طريق مختصر (بإهمال IB): VB ≈ ' + S(Vth, 'V') + '، VE ≈ ' + S(Vth - VBE, 'V') + ', IC ≈ IE ≈ ' + S((Vth - VBE) / g.RE, 'A') + '. يكبر الفرق إذا اختيرت R2 كبيرة جدًا.'];
      if (bolge === 'aktif') {
        const Av1 = g.RC / (re + g.RE), Av2 = g.RC / re;
        son.push({ ad: 'كسب الجهد (RE غير مُتجاوَزة)', deger: '−' + N(Av1, 3) }, { ad: 'كسب الجهد (RE مُتجاوَزة بمكثّف)', deger: '−' + N(Av2, 3) });
        ad.push('مقاومة الباعث للإشارة الصغيرة re = 25 mV / IE = ' + S(re, 'Ω'), 'الكسب ≈ −RC / (re + RE) = −' + N(Av1, 3) + '. إذا تُجووزت RE بمكثّف يصبح ≈ −RC / re = −' + N(Av2, 3) + ' (الإشارة السالبة تعني أن الخرج معكوس الطور).');
        if (VCE < 2 || VCE > g.Vcc - 2) ad.push('في المضخّم الجيد يُختار VCE عادةً قرب نصف VCC؛ فتتأرجح الإشارة بالتساوي في الاتجاهين.');
      }
      return { sonuclar: son, adimlar: ad };
    },
  });

  H({
    id: 'mosfet', ad: 'خسائر الموسفت كمفتاح', grup: 'الترانزستور والموسفت', anahtar: 'موسفت rdson خسارة توصيل خسارة تبديل شحنة البوابة حرارة mosfet losses',
    aciklama: 'يقدّر خسائر التوصيل والتبديل في الموسفت، وزمن تشغيل البوابة، ودرجة حرارته.',
    girdiler: [
      { id: 'ID', ad: 'تيار المصرف (Drain)', birim: 'A', v: '3' }, { id: 'Rds', ad: 'RDS(on)', birim: 'Ω', v: '25m', ipucu: 'القيمة عند جهد التشغيل (ورقة البيانات)' },
      { id: 'Vgs', ad: 'جهد تشغيل البوابة', birim: 'V', v: '5' }, { id: 'Vth', ad: 'أكبر عتبة VGS(th)', birim: 'V', v: '2' },
      { id: 'Vds', ad: 'VDS وهو مطفأ', birim: 'V', v: '12' }, { id: 'f', ad: 'تردد PWM', birim: 'Hz', v: '20k', ipucu: 'اكتب 0 إن كان تشغيلًا وإطفاءً فقط' },
      { id: 'Qg', ad: 'شحنة البوابة الكلية Qg', birim: 'C', v: '30n' }, { id: 'Rg', ad: 'مقاومة البوابة', birim: 'Ω', v: '100' },
      { id: 'Rth', ad: 'المقاومة الحرارية RθJA', birim: '°C/W', v: '62' }, { id: 'Ta', ad: 'درجة حرارة المحيط', birim: '°C', v: '25' },
    ],
    hesapla(g) {
      if (!poz(g.ID) || !poz(g.Rds)) return { hata: 'يلزم التيار وRDS(on).' };
      const Pcond = g.ID * g.ID * g.Rds;
      const ad = ['خسارة التوصيل P = I² · RDS(on) = ' + S(g.ID, 'A') + '² · ' + S(g.Rds, 'Ω') + ' = ' + S(Pcond, 'W')];
      let Psw = 0, tsw = NaN;
      if (poz(g.f) && poz(g.Qg) && poz(g.Rg) && poz(g.Vgs) && poz(g.Vds)) {
        const Ig = g.Vgs / g.Rg; tsw = g.Qg / Ig;
        Psw = g.Vds * g.ID * tsw * g.f;
        ad.push('تيار البوابة ≈ V<sub>drive</sub> / Rg = ' + S(Ig, 'A') + '، زمن الانتقال ≈ Qg / Ig = ' + S(tsw, 's'), 'خسارة التبديل ≈ VDS · ID · t<sub>sw</sub> · f = ' + S(Psw, 'W') + ' (في كل تشغيل وإطفاء يوجد لوقت قصير تيار وجهد معًا)');
      }
      const P = Pcond + Psw, Tj = (ok(g.Ta) ? g.Ta : 25) + P * (ok(g.Rth) ? g.Rth : 62);
      ad.push('القدرة الكلية ' + S(P, 'W') + '؛ Tj = T<sub>amb</sub> + P · RθJA = ' + N(Tj, 3) + ' °C', 'ملاحظة: تزداد RDS(on) مع الحرارة؛ وعند نحو 100 °C تكون قرابة 1.5 ضعف قيمتها عند حرارة الغرفة.');
      const uy = [];
      if (ok(g.Vgs) && ok(g.Vth) && g.Vgs < g.Vth + 2.5) uy.push({ metin: 'جهد البوابة قريب جدًا من العتبة. لن ينفتح الموسفت تمامًا، وتصبح RDS(on) أكبر بكثير من قيمة ورقة البيانات. اختر موسفت "Logic level" أو شغّل البوابة بجهد أعلى.', kirmizi: true });
      if (Tj > 150) uy.push({ metin: 'ستصبح درجة حرارة الوصلة ' + N(Tj, 3) + ' °C: المبدّد الحراري ضروري، أو اختر موسفت بقيمة RDS(on) أقل.', kirmizi: true });
      else if (Tj > 100) uy.push('سيسخن الموسفت كثيرًا (' + N(Tj, 3) + ' °C). فكّر في مبدّد حراري أو مساحة نحاس أوسع.');
      return { sonuclar: [{ ad: 'خسارة التوصيل', deger: S(Pcond, 'W') }, { ad: 'خسارة التبديل', deger: S(Psw, 'W'), alt: ok(tsw) ? 'زمن الانتقال ' + S(tsw, 's') : 'لا PWM' }, { ad: 'القدرة الكلية', deger: S(P, 'W'), ana: true }, { ad: 'درجة حرارة الوصلة التقديرية', deger: N(Tj, 3) + ' °C', ana: true }], adimlar: ad, uyarilar: uy };
    },
  });

  /* ======================= OP-AMP VE ZAMANLAYICI ======================= */
  H({
    id: 'opamp', ad: 'كسب المضخّم العملياتي', grup: 'المضخّم العملياتي والمؤقّت', anahtar: 'op-amp مضخم عملياتي عاكس غير عاكس كسب db إشباع',
    aciklama: 'يحسب كسب المضخّمين العاكس وغير العاكس وجهد الخرج؛ وينبّه إذا تجاوز الخرج حدّ التغذية.',
    girdiler: [
      { id: 'tur', ad: 'التوصيل', tip: 'secim', v: 'eviren', secenekler: [['eviren', 'عاكس'], ['evirmeyen', 'غير عاكس']] },
      { id: 'Rf', ad: 'مقاومة التغذية الراجعة Rf', birim: 'Ω', v: '100k' }, { id: 'Rg', ad: 'مقاومة الدخل أو الأرضي', birim: 'Ω', v: '10k', ipucu: 'العاكس: R<sub>in</sub>، غير العاكس: Rg (من الدخل السالب إلى الأرضي)' },
      { id: 'Vin', ad: 'جهد الدخل', birim: 'V', v: '0.5' }, { id: 'Vp', ad: 'الإشباع العلوي', birim: 'V', v: '12' }, { id: 'Vn', ad: 'الإشباع السفلي', birim: 'V', v: '-12' },
    ],
    hesapla(g) {
      if (!poz(g.Rf) || !poz(g.Rg)) return { hata: 'أدخل المقاومات.' };
      const ev = g.tur === 'eviren';
      const A = ev ? -g.Rf / g.Rg : 1 + g.Rf / g.Rg;
      const son = [{ ad: 'الكسب', deger: N(A, 4), ana: true, alt: N(20 * Math.log10(Math.abs(A)), 3) + ' dB' }];
      const ad = [ev ? 'العاكس: A = −Rf / R<sub>in</sub> = −' + S(g.Rf, 'Ω') + ' / ' + S(g.Rg, 'Ω') + ' = ' + N(A, 4) : 'غير العاكس: A = 1 + Rf / Rg = 1 + ' + S(g.Rf, 'Ω') + ' / ' + S(g.Rg, 'Ω') + ' = ' + N(A, 4)];
      const uy = [];
      if (ok(g.Vin)) {
        const ideal = A * g.Vin, vp = ok(g.Vp) ? g.Vp : 12, vn = ok(g.Vn) ? g.Vn : -12;
        const Vo = Math.min(vp, Math.max(vn, ideal));
        son.push({ ad: 'جهد الخرج', deger: S(Vo, 'V'), ana: true });
        ad.push('V<sub>out</sub> = A · V<sub>in</sub> = ' + N(A, 4) + ' · ' + S(g.Vin, 'V') + ' = ' + S(ideal, 'V'));
        if (Vo !== ideal) uy.push({ metin: 'الخرج المحسوب (' + S(ideal, 'V') + ') يتجاوز حدّ التغذية؛ فيدخل المضخّم العملياتي في الإشباع ويبقى الخرج عند ' + S(Vo, 'V') + ' (قصّ الإشارة).', kirmizi: true });
      }
      son.push({ ad: 'مقاومة الدخل', deger: ev ? S(g.Rg, 'Ω') : 'عالية جدًا (بين MΩ وGΩ)' });
      ad.push(ev ? 'في العاكس يرى المصدر المقاومة R<sub>in</sub>، لأن الدخل السالب أرضي افتراضي.' : 'في غير العاكس تصل الإشارة إلى الدخل الموجب مباشرة؛ ولا يكاد دخل المضخّم يسحب تيارًا.');
      return { sonuclar: son, adimlar: ad, uyarilar: uy };
    },
  });

  H({
    id: 'ne555', ad: 'المؤقّت 555', grup: 'المضخّم العملياتي والمؤقّت', anahtar: '555 astable monostable تردد دورة العمل مؤقت timer',
    aciklama: 'يحسب تردد المؤقّت 555 ودورة عمله في الوضع غير المستقر (astable)، ومدة النبضة في الوضع أحادي الاستقرار (monostable).',
    girdiler: [
      { id: 'mod', ad: 'الوضع', tip: 'secim', v: 'astable', secenekler: [['astable', 'غير مستقر (astable): موجة مربعة'], ['mono', 'أحادي الاستقرار (monostable)']] },
      { id: 'R1', ad: 'R1 (أو R في أحادي الاستقرار)', birim: 'Ω', v: '1k' }, { id: 'R2', ad: 'R2', birim: 'Ω', v: '10k' }, { id: 'C', ad: 'C', birim: 'F', v: '10u' },
    ],
    hesapla(g) {
      if (!poz(g.R1) || !poz(g.C)) return { hata: 'يلزم R1 وC.' };
      if (g.mod === 'mono') {
        const t = 1.1 * g.R1 * g.C;
        return { sonuclar: [{ ad: 'مدة نبضة الخرج', deger: S(t, 's'), ana: true }], adimlar: ['t = 1.1 · R · C = 1.1 · ' + S(g.R1, 'Ω') + ' · ' + S(g.C, 'F') + ' = ' + S(t, 's'), 'عندما يُسحب دخل الزناد (الطرف 2) لحظةً تحت 1/3 VCC يبقى الخرج مرتفعًا طوال هذه المدة.'] };
      }
      if (!poz(g.R2)) return { hata: 'في الوضع غير المستقر يلزم R2 أيضًا.' };
      const tH = 0.693 * (g.R1 + g.R2) * g.C, tL = 0.693 * g.R2 * g.C, T = tH + tL, f = 1 / T, d = tH / T;
      const per = []; for (let k = 0; k < 2; k++) { const b = k * T; per.push([b, 0], [b, 1], [b + tH, 1], [b + tH, 0], [b + T, 0]); }
      const ekstra = grafik({ xmax: 2 * T, ymax: 1.25, ymin: -0.15, etiket: 'شكل موجة خرج 555', seriler: [{ noktalar: per }], xIsaret: [[0, '0'], [tH, 'tH'], [T, 'T'], [2 * T, '2T']], yIsaret: [[0, '0'], [1, 'VCC']] });
      return {
        sonuclar: [{ ad: 'التردد', deger: S(f, 'Hz'), ana: true }, { ad: 'دورة العمل (مدة البقاء مرتفعًا)', deger: DA.yuzde(N(d * 100, 3)), ana: true }, { ad: 'المدة المرتفعة / المدة المنخفضة', deger: S(tH, 's') + ' / ' + S(tL, 's') }, { ad: 'الدور', deger: S(T, 's') }],
        adimlar: ['tH = 0.693 · (R1 + R2) · C = ' + S(tH, 's'), 'tL = 0.693 · R2 · C = ' + S(tL, 's'), 'f = 1 / (tH + tL) = 1.44 / ((R1 + 2·R2) · C) = ' + S(f, 'Hz'), 'دورة العمل = tH / T = ' + DA.yuzde(N(d * 100, 3)) + '. في هذا التوصيل تكون دائمًا فوق 50%؛ وتقترب من 50% كلما صغرت R1.'],
        ekstra,
      };
    },
  });

  /* ======================= DÖNÜŞÜMLER ======================= */
  H({
    id: 'db', ad: 'تحويل الديسيبل', grup: 'تحويلات', anahtar: 'ديسيبل db كسب نسبة decibel',
    aciklama: 'يحوّل نسبة الجهد أو القدرة إلى ديسيبل (dB)، ويحوّل قيمة dB إلى نسبة.',
    girdiler: [
      { id: 'tur', ad: 'نوع النسبة', tip: 'secim', v: 'gerilim', secenekler: [['gerilim', 'نسبة جهد أو تيار (20 log)'], ['guc', 'نسبة قدرة (10 log)']] },
      { id: 'oran', ad: 'النسبة', v: '10' }, { id: 'db', ad: 'ya da dB', birim: 'dB', v: '' },
    ],
    hesapla(g) {
      const k = g.tur === 'gerilim' ? 20 : 10;
      const son = [], ad = [];
      if (poz(g.oran)) { const d = k * Math.log10(g.oran); son.push({ ad: N(g.oran, 4) + ' ضعفًا', deger: N(d, 4) + ' dB', ana: true }); ad.push('dB = ' + k + ' · log₁₀(' + N(g.oran, 4) + ') = ' + N(d, 4) + ' dB'); }
      if (ok(g.db)) { const o = Math.pow(10, g.db / k); son.push({ ad: N(g.db, 4) + ' dB', deger: N(o, 4) + ' ضعفًا', ana: true }); ad.push('النسبة = 10^(' + N(g.db, 4) + ' / ' + k + ') = ' + N(o, 4)); }
      if (!son.length) return { hata: 'أدخل نسبة أو قيمة dB.' };
      ad.push(k === 20 ? 'في الجهد كل 6 dB تساوي ضعفين تقريبًا، و20 dB تساوي 10 أضعاف تمامًا.' : 'في القدرة 3 dB تساوي ضعفين تقريبًا، و10 dB تساوي 10 أضعاف تمامًا.');
      return { sonuclar: son, adimlar: ad };
    },
  });

  H({
    id: 'birim', ad: 'محوّل الوحدات والبادئات', grup: 'تحويلات', anahtar: 'pf nf uf ميكرو نانو بيكو كيلو ميغا تحويل وحدات units prefix',
    aciklama: 'يكتب القيمة بكل البادئات: مثل 0.0047 µF = 4.7 nF = 4700 pF.',
    girdiler: [{ id: 'x', ad: 'القيمة', v: '0.1u', ipucu: 'اكتب بالبادئة: 0.1u، 4n7، 2.2k' }, { id: 'b', ad: 'الوحدة', tip: 'secim', v: 'F', secenekler: [['F', 'فاراد (F)'], ['Ω', 'أوم (Ω)'], ['H', 'هنري (H)'], ['A', 'أمبير (A)'], ['V', 'فولت (V)'], ['W', 'واط (W)'], ['Hz', 'هرتز (Hz)'], ['s', 'ثانية (s)']] }],
    hesapla(g) {
      if (!ok(g.x)) return { hata: 'اكتب عددًا.' };
      const on = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
      const son = on.filter(([c]) => Math.abs(g.x / c) >= 1e-6 && Math.abs(g.x / c) < 1e9).map(([c, o]) => ({ ad: (o || 'بلا بادئة') + (o ? ' (×' + N(c, 3) + ')' : ''), deger: N(g.x / c, 6) + ' ' + o + g.b, ana: Math.abs(g.x / c) >= 1 && Math.abs(g.x / c) < 1000 }));
      return { sonuclar: son, adimlar: ['تتقدم البادئات بمضاعفات 1000: p (10<sup>−12</sup>)، n (10<sup>−9</sup>)، µ (10<sup>−6</sup>)، m (10<sup>−3</sup>)، k (10<sup>3</sup>)، M (10<sup>6</sup>)، G (10<sup>9</sup>).', 'عند الانتقال إلى بادئة أصغر اضرب العدد في 1000، وعند الانتقال إلى أكبر اقسمه على 1000.'] };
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
    a.innerHTML = r.adimlar && r.adimlar.length ? '<h3>كيف حُسبت؟</h3><ol>' + r.adimlar.map((y) => '<li>' + y + '</li>').join('') + '</ol>' : '';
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
      try { r = t.hesapla(g) || {}; } catch (e) { console.error(e); r = { hata: 'تعذّر الحساب بهذه القيم.' }; }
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
  const GRUPLAR = ['أساسيات', 'المقاومة', 'المكثّف والملف', 'الثنائي والقدرة', 'الترانزستور والموسفت', 'المضخّم العملياتي والمؤقّت', 'تحويلات'];
  function sayfa(kok, [id]) {
    const t = id ? bul(id) : DA.hesaplar[0];
    if (!t) { kok.innerHTML = '<div class="kap sayfa"><h1>الحاسبة غير موجودة</h1><p><a href="#/hesapla">كل الحاسبات</a></p></div>'; return; }
    DA.baslik(t.ad);
    kok.innerHTML = '<div class="kap sayfa"><div class="hesap-duzen"><aside class="hesap-yan" aria-label="الحاسبات">' +
      '<label class="hesap-secim"><span class="gizli">اختر حاسبة</span><select class="duz" id="hesap-sec">' + GRUPLAR.map((g) => '<optgroup label="' + g + '">' + DA.hesaplar.filter((x) => x.grup === g).map((x) => '<option value="' + x.id + '"' + (x === t ? ' selected' : '') + '>' + x.ad + '</option>').join('') + '</optgroup>').join('') + '</select></label>' +
      '<nav>' + GRUPLAR.map((g) => '<div><h3>' + g + '</h3><ul>' + DA.hesaplar.filter((x) => x.grup === g).map((x) => '<li><a href="#/hesapla/' + x.id + '"' + (x === t ? ' class="aktif" aria-current="page"' : '') + '>' + x.ad + '</a></li>').join('') + '</ul></div>').join('') + '</nav></aside><div id="hesap-alan"></div></div></div>';
    ciz(DA.$('#hesap-alan', kok), t, false);
    DA.$('#hesap-sec', kok).addEventListener('change', (e) => { location.hash = '#/hesapla/' + e.target.value; });
  }
  function gom(el, id) {
    const t = bul(id);
    if (!t) return;
    el.classList.add('gomulu-hesap');
    el.innerHTML = '<div class="gomulu-bas"><b>جرّب: ' + t.ad + '</b><a href="#/hesapla/' + t.id + '">افتح في صفحة كاملة</a></div><div></div>';
    ciz(el.lastElementChild, t, true);
  }
  DA.hesap = { sayfa, gom, bul, grafik };
})();
