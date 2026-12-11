/* Devre Atölyesi: devre sembolleri
   Izgara birimi 20 piksel. Pin konumları ızgara biriminde, çizimler piksel cinsinden yerel koordinattadır.
   Döndürme saat yönünde 90 derecelik adımlarla yapılır, aynalama döndürmeden önce x eksenini çevirir. */
(function () {
  'use strict';
  const DA = window.DA;
  const G = (DA.IZGARA = 20);
  const f = (n) => Math.round(n * 100) / 100;

  /* (x1,y1) noktasından (x2,y2) yönüne bakan dolu ok başı; uç t oranındaki noktada */
  function okBasi(x1, y1, x2, y2, t, boy, gen) {
    boy = boy || 8; gen = gen || 4.5;
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const tx = x1 + dx * t, ty = y1 + dy * t, bx = tx - ux * boy, by = ty - uy * boy;
    const px = -uy * gen, py = ux * gen;
    return '<path class="dolu" d="M' + f(tx) + ' ' + f(ty) + 'L' + f(bx + px) + ' ' + f(by + py) + 'L' + f(bx - px) + ' ' + f(by - py) + 'Z"/>';
  }
  DA.okBasi = okBasi;

  const yol = (d, sinif) => '<path class="' + (sinif || 'parca-cizim') + '" d="' + d + '"/>';
  const direncGovde = () => DA.ayar.direncIEC
    ? yol('M-40 0H-22M22 0H40') + '<rect class="parca-cizim" x="-22" y="-8" width="44" height="16" rx="1"/>'
    : yol('M-40 0H-24L-20 -8L-12 8L-4 -8L4 8L12 -8L20 8L24 0H40');
  const diyotGovde = () => yol('M-40 0H-10M10 0H40') + yol('M-10 -10L10 0L-10 10Z', 'dolu') + yol('M10 -11V11');

  DA.ledRenk = {
    kirmizi: { ad: 'أحمر', vf: 2.0, hex: '#FF3B30' },
    sari: { ad: 'أصفر', vf: 2.1, hex: '#FFC400' },
    yesil: { ad: 'أخضر', vf: 2.2, hex: '#22D36A' },
    mavi: { ad: 'أزرق', vf: 3.1, hex: '#3D8BFF' },
    beyaz: { ad: 'أبيض', vf: 3.1, hex: '#EEF2FF' },
  };

  const si = (v, b) => DA.si(DA.oku(v), b);

  DA.semboller = {
    R: {
      ad: 'مقاومة', on: 'R', grup: 'مكوّنات خاملة', pinler: { 1: [-2, 0], 2: [2, 0] }, kutu: [-40, -11, 40, 11], etiketYer: [0, -16],
      varsayilan: { v: '1k', p: '0.25' },
      ozellikler: [{ k: 'v', ad: 'مقاومة', birim: 'Ω' }, { k: 'p', ad: 'القدرة المقنّنة', birim: 'W' }],
      ciz: direncGovde, deger: (p) => si(p.v, 'Ω'),
    },
    POT: {
      ad: 'مقاومة متغيرة', on: 'P', grup: 'مكوّنات خاملة', pinler: { 1: [-2, 0], 2: [2, 0], w: [0, -2] }, kutu: [-40, -40, 40, 11], etiketYer: [0, 22],
      varsayilan: { v: '10k', k: 0.5 },
      ozellikler: [{ k: 'v', ad: 'المقاومة الكلية', birim: 'Ω' }, { k: 'k', ad: 'موضع المنزلق', tip: 'surgu' }],
      ciz: () => direncGovde() + yol('M0 -40V-14') + okBasi(0, -30, 0, -9, 1, 8, 5),
      deger: (p) => si(p.v, 'Ω') + ', ' + DA.yuzde(Math.round((+p.k || 0) * 100)),
    },
    C: {
      ad: 'مكثّف', on: 'C', grup: 'مكوّنات خاملة', pinler: { 1: [-2, 0], 2: [2, 0] }, kutu: [-40, -16, 40, 16], etiketYer: [0, -20],
      varsayilan: { v: '100n' }, ozellikler: [{ k: 'v', ad: 'السعة', birim: 'F' }],
      ciz: () => yol('M-40 0H-5M5 0H40M-5 -14V14M5 -14V14'), deger: (p) => si(p.v, 'F'),
    },
    CE: {
      ad: 'مكثّف كهرليّ', on: 'C', grup: 'مكوّنات خاملة', pinler: { '+': [-2, 0], '-': [2, 0] }, kutu: [-40, -16, 40, 16], etiketYer: [0, -20],
      varsayilan: { v: '100u' }, ozellikler: [{ k: 'v', ad: 'السعة', birim: 'F' }],
      ciz: () => yol('M-40 0H-5M6 0H40M-5 -14V14M9 -14Q2 0 9 14M-17 -12H-11M-14 -15V-9'), deger: (p) => si(p.v, 'F'),
    },
    L: {
      ad: 'ملف', on: 'L', grup: 'مكوّنات خاملة', pinler: { 1: [-2, 0], 2: [2, 0] }, kutu: [-40, -10, 40, 6], etiketYer: [0, -14],
      varsayilan: { v: '10m', rdc: '0' },
      ozellikler: [{ k: 'v', ad: 'المحاثّة', birim: 'H' }, { k: 'rdc', ad: 'مقاومة DC', birim: 'Ω' }],
      ciz: () => yol('M-40 0H-24a6 6 0 0 1 12 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0H40'),
      deger: (p) => si(p.v, 'H') + (DA.oku(p.rdc) > 0 ? ', ' + si(p.rdc, 'Ω') : ''),
    },
    D: {
      ad: 'ثنائي', on: 'D', grup: 'أشباه الموصلات', pinler: { A: [-2, 0], K: [2, 0] }, kutu: [-40, -12, 40, 12], etiketYer: [0, -16],
      varsayilan: { vf: '0.7', model: '1N4007' },
      ozellikler: [{ k: 'model', ad: 'الطراز', tip: 'metin' }, { k: 'vf', ad: 'جهد التوصيل', birim: 'V' }],
      ciz: diyotGovde, deger: (p) => p.model || 'ثنائي',
    },
    LED: {
      ad: 'LED', on: 'D', grup: 'أشباه الموصلات', pinler: { A: [-2, 0], K: [2, 0] }, kutu: [-40, -26, 40, 12], etiketYer: [0, -30],
      varsayilan: { renk: 'kirmizi' },
      ozellikler: [{ k: 'renk', ad: 'اللون', tip: 'secim', secenekler: Object.keys(DA.ledRenk).map((k) => [k, DA.ledRenk[k].ad + ' (' + DA.sayi(DA.ledRenk[k].vf) + ' V)']) }],
      ciz: () => diyotGovde() + yol('M-3 -14L5 -22M4 -12L12 -20') + okBasi(-3, -14, 7, -24, 1, 6, 3.5) + okBasi(4, -12, 14, -22, 1, 6, 3.5),
      deger: (p) => (DA.ledRenk[p.renk] || DA.ledRenk.kirmizi).ad + ' LED',
    },
    Z: {
      ad: 'ثنائي زينر', on: 'D', grup: 'أشباه الموصلات', pinler: { A: [-2, 0], K: [2, 0] }, kutu: [-40, -15, 40, 15], etiketYer: [0, -19],
      varsayilan: { vz: '5.1' }, ozellikler: [{ k: 'vz', ad: 'جهد زينر', birim: 'V' }],
      ciz: () => yol('M-40 0H-10M10 0H40') + yol('M-10 -10L10 0L-10 10Z', 'dolu') + yol('M5 -14L10 -11V11L15 14'),
      deger: (p) => si(p.vz, 'V'),
    },
    NPN: {
      ad: 'ترانزستور NPN', on: 'Q', grup: 'أشباه الموصلات', pinler: { B: [-2, 0], C: [1, -2], E: [1, 2] }, kutu: [-40, -40, 28, 40], etiketYer: [32, 0],
      varsayilan: { b: '100', model: 'BC547' },
      ozellikler: [{ k: 'model', ad: 'الطراز', tip: 'metin' }, { k: 'b', ad: 'كسب التيار β' }],
      ciz: () => '<circle class="parca-cizim" cx="5" cy="0" r="22"/>' + yol('M-40 0H-9') + yol('M-9 -15V15', 'parca-cizim k3') + yol('M-9 -7L20 -21V-40M-9 7L20 21V40') + okBasi(-9, 7, 20, 21, 0.8),
      deger: (p) => (p.model ? p.model + ', ' : '') + 'β=' + p.b,
    },
    PNP: {
      ad: 'ترانزستور PNP', on: 'Q', grup: 'أشباه الموصلات', pinler: { B: [-2, 0], E: [1, -2], C: [1, 2] }, kutu: [-40, -40, 28, 40], etiketYer: [32, 0],
      varsayilan: { b: '100', model: 'BC557' },
      ozellikler: [{ k: 'model', ad: 'الطراز', tip: 'metin' }, { k: 'b', ad: 'كسب التيار β' }],
      ciz: () => '<circle class="parca-cizim" cx="5" cy="0" r="22"/>' + yol('M-40 0H-9') + yol('M-9 -15V15', 'parca-cizim k3') + yol('M-9 -7L20 -21V-40M-9 7L20 21V40') + okBasi(20, -21, -9, -7, 0.62),
      deger: (p) => (p.model ? p.model + ', ' : '') + 'β=' + p.b,
    },
    NMOS: {
      ad: 'موسفت قناة N', on: 'Q', grup: 'أشباه الموصلات', pinler: { G: [-2, 0], D: [1, -2], S: [1, 2] }, kutu: [-40, -40, 30, 40], etiketYer: [33, 0],
      varsayilan: { vth: '2', rds: '0.03', model: 'IRLZ44N' },
      ozellikler: [{ k: 'model', ad: 'الطراز', tip: 'metin' }, { k: 'vth', ad: 'العتبة VGS(th)', birim: 'V' }, { k: 'rds', ad: 'RDS(on)', birim: 'Ω' }],
      ciz: () => '<circle class="parca-cizim" cx="6" cy="0" r="22"/>' + yol('M-40 0H-11M-11 -14V14') + yol('M-5 -16V-9M-5 -4V4M-5 9V16', 'parca-cizim k3') + yol('M-5 -12H20V-40M-5 12H20V40M-5 0H20V12') + '<path class="dolu" d="M-3 0L6 -4.5L6 4.5Z"/>',
      deger: (p) => p.model || 'N-MOSFET',
    },
    PMOS: {
      ad: 'موسفت قناة P', on: 'Q', grup: 'أشباه الموصلات', pinler: { G: [-2, 0], S: [1, -2], D: [1, 2] }, kutu: [-40, -40, 30, 40], etiketYer: [33, 0],
      varsayilan: { vth: '2', rds: '0.06', model: 'IRF9540N' },
      ozellikler: [{ k: 'model', ad: 'الطراز', tip: 'metin' }, { k: 'vth', ad: 'العتبة |VGS(th)|', birim: 'V' }, { k: 'rds', ad: 'RDS(on)', birim: 'Ω' }],
      ciz: () => '<circle class="parca-cizim" cx="6" cy="0" r="22"/>' + yol('M-40 0H-11M-11 -14V14') + yol('M-5 -16V-9M-5 -4V4M-5 9V16', 'parca-cizim k3') + yol('M-5 -12H20V-40M-5 12H20V40M-5 0H20V-12') + '<path class="dolu" d="M14 0L5 -4.5L5 4.5Z"/>',
      deger: (p) => p.model || 'P-MOSFET',
    },
    OPAMP: {
      ad: 'مضخّم عملياتي', on: 'U', grup: 'أشباه الموصلات', pinler: { '-': [-2, -1], '+': [-2, 1], o: [3, 0] }, kutu: [-40, -33, 60, 33], etiketYer: [6, -40],
      varsayilan: { vp: '12', vn: '-12', model: 'LM358' },
      ozellikler: [{ k: 'model', ad: 'الطراز', tip: 'metin' }, { k: 'vp', ad: 'الإشباع العلوي', birim: 'V' }, { k: 'vn', ad: 'الإشباع السفلي', birim: 'V' }],
      ciz: () => yol('M-28 -32L-28 32L40 0Z') + yol('M-40 -20H-28M-40 20H-28M40 0H60M-24 -20H-16M-24 20H-16M-20 16V24'),
      deger: (p) => p.model || 'Op-amp',
    },
    V: {
      ad: 'بطارية (مصدر DC)', on: 'V', grup: 'المصادر', pinler: { '+': [-2, 0], '-': [2, 0] }, kutu: [-40, -16, 40, 16], etiketYer: [0, -21],
      varsayilan: { v: '9' }, ozellikler: [{ k: 'v', ad: 'الجهد', birim: 'V' }],
      ciz: () => yol('M-40 0H-4M4 0H40M-4 -15V15') + yol('M4 -8V8', 'parca-cizim k4') + yol('M-17 -13H-11M-14 -16V-10'),
      deger: (p) => si(p.v, 'V'),
    },
    VCC: {
      ad: 'خط التغذية', on: 'VCC', grup: 'المصادر', pinler: { 1: [0, 0] }, kutu: [-12, -14, 12, 0], etiketYer: [0, -18], tekEtiket: true,
      varsayilan: { v: '5' }, ozellikler: [{ k: 'v', ad: 'الجهد', birim: 'V' }],
      ciz: () => yol('M0 0V-12M-11 -12H11'),
      deger: (p) => { const v = DA.oku(p.v); return (v >= 0 ? '+' : '') + DA.si(v, 'V'); },
    },
    GND: {
      ad: 'الأرضي (GND)', on: 'GND', grup: 'المصادر', pinler: { 1: [0, 0] }, kutu: [-13, 0, 13, 20], etiketYer: null, etiketYok: true,
      varsayilan: {}, ozellikler: [],
      ciz: () => yol('M0 0V8M-12 8H12M-7 13H7M-2.5 18H2.5'), deger: () => '',
    },
    I: {
      ad: 'مصدر تيار', on: 'I', grup: 'المصادر', pinler: { 1: [-2, 0], 2: [2, 0] }, kutu: [-40, -16, 40, 16], etiketYer: [0, -20],
      varsayilan: { v: '10m' }, ozellikler: [{ k: 'v', ad: 'التيار', birim: 'A' }],
      ciz: () => '<circle class="parca-cizim" cx="0" cy="0" r="14"/>' + yol('M-40 0H-14M14 0H40M-8 0H4') + '<path class="dolu" d="M9 0L2 -4.5L2 4.5Z"/>',
      deger: (p) => si(p.v, 'A'),
    },
    S: {
      ad: 'مفتاح', on: 'S', grup: 'أخرى', pinler: { 1: [-2, 0], 2: [2, 0] }, kutu: [-40, -18, 40, 8], etiketYer: [0, -22],
      varsayilan: { kapali: false }, ozellikler: [{ k: 'kapali', ad: 'مغلق', tip: 'onay' }],
      ciz: (p) => yol('M-40 0H-17.5M17.5 0H40') + '<circle class="parca-cizim" cx="-15" cy="0" r="2.6"/><circle class="parca-cizim" cx="15" cy="0" r="2.6"/>' + yol(p && p.kapali ? 'M-13 -1L13 -2' : 'M-13 -1.5L12 -15'),
      deger: (p) => (p.kapali ? 'مغلق' : 'مفتوح'),
    },
    LAMBA: {
      ad: 'مصباح', on: 'LA', grup: 'أخرى', pinler: { 1: [-2, 0], 2: [2, 0] }, kutu: [-40, -15, 40, 15], etiketYer: [0, -19],
      varsayilan: { v: '24', p: '6' },
      ozellikler: [{ k: 'v', ad: 'المقاومة وهو ساخن', birim: 'Ω' }, { k: 'p', ad: 'القدرة الاسمية', birim: 'W' }],
      ciz: () => '<circle class="parca-cizim" cx="0" cy="0" r="13"/>' + yol('M-40 0H-13M13 0H40M-9.2 -9.2L9.2 9.2M9.2 -9.2L-9.2 9.2'),
      deger: (p) => si(p.v, 'Ω'),
    },
    MOTOR: {
      ad: 'محرك DC', on: 'M', grup: 'أخرى', pinler: { 1: [-2, 0], 2: [2, 0] }, kutu: [-40, -16, 40, 16], etiketYer: [0, -20], icYazi: 'M',
      varsayilan: { v: '12' }, ozellikler: [{ k: 'v', ad: 'مقاومة الملف', birim: 'Ω' }],
      ciz: () => '<circle class="parca-cizim" cx="0" cy="0" r="14"/>' + yol('M-40 0H-14M14 0H40'),
      deger: (p) => si(p.v, 'Ω'),
    },
    AC: {
      ad: 'مصدر AC', on: 'V', grup: 'المصادر', pinler: { 1: [-2, 0], 2: [2, 0] }, kutu: [-40, -16, 40, 16], etiketYer: [0, -21],
      varsayilan: { v: '17', f: '50' },
      ozellikler: [{ k: 'v', ad: 'القيمة العظمى', birim: 'V' }, { k: 'f', ad: 'التردد', birim: 'Hz' }],
      ciz: () => '<circle class="parca-cizim" cx="0" cy="0" r="14"/>' + yol('M-40 0H-14M14 0H40M-8 0C-6 -9 -2 -9 0 0S6 9 8 0'),
      deger: (p) => si(p.v, 'V') + ' ذروة',
    },
    REG: {
      ad: 'منظّم جهد', on: 'U', grup: 'أشباه الموصلات', pinler: { IN: [-3, 0], OUT: [3, 0], GND: [0, 2] }, kutu: [-60, -22, 60, 40], etiketYer: [0, -27],
      varsayilan: { v: '5', vd: '2', model: '7805' },
      ozellikler: [{ k: 'model', ad: 'الطراز', tip: 'metin' }, { k: 'v', ad: 'جهد الخرج', birim: 'V' }, { k: 'vd', ad: 'جهد الهبوط (dropout)', birim: 'V' }],
      ciz: () => '<rect class="parca-cizim" x="-36" y="-20" width="72" height="40" rx="3"/>' + yol('M-60 0H-36M36 0H60M0 20V40'),
      icMetin: (p) => p.model || 'REG',
      deger: (p) => si(p.v, 'V') + ' خرج',
    },
    NOT: {
      ad: 'ملاحظة', on: 'N', grup: 'أخرى', pinler: {}, kutu: [-40, -12, 40, 12], etiketYer: null, etiketYok: true,
      varsayilan: { metin: 'ملاحظة' }, ozellikler: [{ k: 'metin', ad: 'النص', tip: 'metin' }],
      ciz: () => '', deger: (p) => p.metin || '',
    },
  };

  /* Yerel noktayı parçanın dönüşüne göre çevir */
  DA.don = function (x, y, r, m) {
    if (m) x = -x;
    r = ((r || 0) % 4 + 4) % 4;
    for (let i = 0; i < r; i++) { const t = x; x = -y; y = t; }
    return [x, y];
  };
  /* Parçanın pinlerinin ızgara konumları */
  DA.pinKonumlari = function (p) {
    const s = DA.semboller[p.t];
    const sonuc = {};
    if (!s) return sonuc;
    for (const ad in s.pinler) {
      const [px, py] = s.pinler[ad];
      const [dx, dy] = DA.don(px, py, p.r, p.m);
      sonuc[ad] = [p.x + dx, p.y + dy];
    }
    return sonuc;
  };
  /* Parçanın kapladığı alan (piksel, genel koordinat) */
  DA.parcaKutu = function (p) {
    const s = DA.semboller[p.t];
    const k = s.kutu;
    const koseler = [[k[0], k[1]], [k[2], k[1]], [k[0], k[3]], [k[2], k[3]]].map(([x, y]) => DA.don(x, y, p.r, p.m));
    const xs = koseler.map((c) => c[0] + p.x * G), ys = koseler.map((c) => c[1] + p.y * G);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  /* Küçük simge (palet, etkinlik, eleman kartı) */
  DA.sembolSvg = function (t, ops) {
    ops = ops || {};
    const s = DA.semboller[t];
    if (!s) return '';
    const p = Object.assign({ t, x: 0, y: 0, r: ops.r || 0, m: !!ops.m }, s.varsayilan, ops.ozellik || {});
    const k = DA.parcaKutu(p);
    const pay = ops.pay === undefined ? 4 : ops.pay;
    const vb = [k[0] - pay, k[1] - pay, k[2] - k[0] + 2 * pay, k[3] - k[1] + 2 * pay].map(f).join(' ');
    const don = 'rotate(' + 90 * (p.r || 0) + ')' + (p.m ? ' scale(-1,1)' : '');
    let ic = '';
    if (s.icYazi) ic = '<text class="ic" x="0" y="5.5" text-anchor="middle">' + s.icYazi + '</text>';
    if (s.icMetin) ic = '<text class="ic" x="0" y="5" text-anchor="middle">' + DA.esc(s.icMetin(p)) + '</text>';
    return '<svg class="sema' + (ops.sinif ? ' ' + ops.sinif : '') + '" viewBox="' + vb + '" aria-hidden="true"><g transform="' + don + '">' + s.ciz(p) + '</g>' + ic + '</svg>';
  };
})();
