/* Devre Atölyesi: her dersin sonundaki devre çizimi ödevleri
   Her ödevde: görev metni, otomatik kontrol edilen koşullar, ipucu ve örnek çözüm devresi.
   Koşullar devreyi DC olarak çözer; anahtar, pot ve kaynak yönü değiştirilerek birkaç durum denenebilir. */
(function () {
  'use strict';
  const DA = window.DA;
  const h = String.raw;

  /* ---------- Yardımcılar ---------- */
  const arasi = (x, a, b) => typeof x === 'number' && isFinite(x) && x >= a && x <= b;
  const yakin = (x, hedef, tol) => typeof x === 'number' && isFinite(x) && Math.abs(x - hedef) <= Math.abs(hedef) * (tol || 0.01);
  const deger = (p, k) => DA.oku(p[k || 'v']);
  const olc = (x, b) => 'الآن ' + DA.si(typeof x === 'number' && Math.abs(x) < 1e-9 ? 0 : x, b, 3);
  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  const e12mi = (x) => {
    if (!(x > 0) || !isFinite(x)) return false;
    const m = x / Math.pow(10, Math.floor(Math.log10(x)) - 1);
    return E12.some((v) => Math.abs(m - v) / v < 0.005) || Math.abs(m - 100) < 0.5;
  };
  const kopyala = (d) => ({ parcalar: d.parcalar.map((p) => Object.assign({}, p)), kablolar: d.kablolar.map((w) => w.slice()) });

  /* Kontrol bağlamı: devreyi çözer, koşulların kullandığı yardımcıları verir */
  function baglam(d) {
    const kaynakVar = d.parcalar.some((p) => ['V', 'VCC', 'I', 'AC'].includes(p.t));
    let s = null;
    try { s = kaynakVar ? DA.coz(d) : null; } catch (e) { s = null; }
    const tamam = !!(s && s.tamam);
    const ag = tamam && s.ag ? s.ag : DA.ag(d);
    const onbellek = new Map();
    const c = {
      d, s, ag, tamam,
      tip: (...t) => d.parcalar.filter((p) => t.includes(p.t)),
      say: (...t) => d.parcalar.filter((p) => t.includes(p.t)).length,
      bul: (id) => d.parcalar.find((p) => p.id === id),
      r: (p) => (tamam && p && s.parca[p.id]) || {},
      dugum: (p, ad) => { const m = p && ag.parcaPin.get(p); return m ? m[ad] : undefined; },
      V: (p, ad) => { const n = c.dugum(p, ad); return tamam && n !== undefined ? s.gerilim[n] : NaN; },
      toprakta: (p, ad) => ag.toprakVar && c.dugum(p, ad) === 0,
      ayni: (p1, a1, p2, a2) => { const x = c.dugum(p1, a1); return x !== undefined && x === c.dugum(p2, a2); },
      pinSayisi: (n) => ag.pinler.filter((q) => q.n === n).length,
      yeni: (anahtar, f) => {
        if (!onbellek.has(anahtar)) { const d2 = kopyala(d); f(d2); onbellek.set(anahtar, baglam(d2)); }
        return onbellek.get(anahtar);
      },
      anahtar: (kapali) => c.yeni('S' + kapali, (d2) => d2.parcalar.forEach((p) => { if (p.t === 'S') p.kapali = kapali; })),
      pot: (k) => c.yeni('P' + k, (d2) => d2.parcalar.forEach((p) => { if (p.t === 'POT') p.k = k; })),
      ters: () => c.yeni('T', (d2) => d2.parcalar.forEach((p) => { if (p.t === 'V' || p.t === 'AC') { const v = DA.oku(p.v); p.v = String(isFinite(v) ? -v : 0); } })),
    };
    return c;
  }

  const kaynaklar = (c) => c.tip('V', 'VCC');
  const kaynakVar = (c, volt) => kaynaklar(c).some((p) => yakin(Math.abs(deger(p)), volt, 0.01));
  const kaynakAkimi = (c) => kaynaklar(c).reduce((t, p) => t + Math.max(0, c.r(p).I || 0), 0);
  const akim = (c, p) => Math.abs(c.r(p).I || 0);
  const enBuyuk = (c, ...t) => c.tip(...t).reduce((m, p) => Math.max(m, akim(c, p)), 0);
  const enBuyukV = (c, ...t) => c.tip(...t).reduce((m, p) => Math.max(m, Math.abs(c.r(p).V || 0)), 0);
  const enBuyukGuc = (c, ...t) => c.tip(...t).reduce((m, p) => Math.max(m, Math.abs(c.r(p).P || 0)), 0);
  const ikiUc = (c, p) => { const m = c.ag.parcaPin.get(p) || {}; return Object.values(m); };
  function paralelCiftVar(c, ...t) {
    const L = c.tip(...t);
    for (let i = 0; i < L.length; i++) {
      for (let j = i + 1; j < L.length; j++) {
        const a = ikiUc(c, L[i]), b = ikiUc(c, L[j]);
        if (a.length === 2 && b.length === 2 && a[0] !== a[1] && ((a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]))) return true;
      }
    }
    return false;
  }
  /* İki eleman ortak bir düğümde birleşiyor ve o düğümde başka uç yok */
  function seriCiftler(c, tA, tB) {
    const out = [];
    for (const a of c.tip(...tA)) {
      for (const b of c.tip(...tB)) {
        if (a === b) continue;
        const ortak = ikiUc(c, a).filter((n) => ikiUc(c, b).includes(n));
        if (ortak.some((n) => c.pinSayisi(n) === 2)) out.push([a, b]);
      }
    }
    return out;
  }
  /* Aynı akımı taşıyan ve bir düğümü paylaşan iki eleman (çalışırken seri) */
  function akimSeriCiftler(c, tA, tB) {
    const out = [];
    for (const a of c.tip(...tA)) {
      for (const b of c.tip(...tB)) {
        if (a === b) continue;
        const ortak = ikiUc(c, a).some((n) => ikiUc(c, b).includes(n));
        if (ortak && akim(c, a) > 1e-6 && yakin(akim(c, a), akim(c, b), 0.01)) out.push([a, b]);
      }
    }
    return out;
  }
  /* Bobin ya da motora ters paralel serbest geçiş diyotu: katot akımın girdiği uçta */
  function tersParalelDiyot(c, l) {
    const I = c.r(l).I || 0;
    if (Math.abs(I) < 1e-4) return false;
    const giris = c.dugum(l, I > 0 ? '1' : '2'), cikis = c.dugum(l, I > 0 ? '2' : '1');
    return c.tip('D').some((dy) => c.dugum(dy, 'K') === giris && c.dugum(dy, 'A') === cikis && c.r(dy).durum !== 'iletim');
  }
  /* Bir ucu verilen düğümde, öbür ucu toprakta olan direnç var mı? */
  const topragaDirenc = (c, p, pin) => c.tip('R').some((r) => (c.ayni(r, '1', p, pin) && c.toprakta(r, '2')) || (c.ayni(r, '2', p, pin) && c.toprakta(r, '1')));
  function esdegerR(c) {
    const L = kaynaklar(c);
    if (!L.length) return NaN;
    const k = L.reduce((a, b) => (akim(c, b) > akim(c, a) ? b : a));
    const I = akim(c, k);
    return I > 1e-12 ? Math.abs(deger(k)) / I : Infinity;
  }
  function esdegerC(c) {
    if (kaynaklar(c).length !== 1) return NaN;
    const c2 = c.yeni('esdegerC', (d2) => {
      d2.parcalar = d2.parcalar.map((p) => ((p.t === 'C' || p.t === 'CE') ? Object.assign({}, p, { t: 'R', v: String(1 / Math.max(DA.oku(p.v) || 0, 1e-15)), p: '1e12' }) : p));
    });
    const k = kaynaklar(c2)[0];
    const V = Math.abs(deger(k));
    return V > 0 ? akim(c2, k) / V : NaN;
  }
  function yukDirenci10k(c) {
    return c.tip('R').find((p) => yakin(deger(p), 10e3, 0.01) && (c.toprakta(p, '1') || c.toprakta(p, '2')));
  }
  function zincir555(c) {
    for (const k of c.tip('C', 'CE')) {
      const pinler = Object.keys(c.ag.parcaPin.get(k) || {});
      const alt = pinler.find((a) => c.toprakta(k, a));
      if (!alt) continue;
      const ust = pinler.find((a) => a !== alt);
      for (const r2 of c.tip('R')) {
        const a2 = ['1', '2'].find((a) => c.ayni(r2, a, k, ust));
        if (!a2) continue;
        const b2 = a2 === '1' ? '2' : '1';
        for (const r1 of c.tip('R')) {
          if (r1 === r2) continue;
          const a1 = ['1', '2'].find((a) => c.ayni(r1, a, r2, b2));
          if (!a1) continue;
          const b1 = a1 === '1' ? '2' : '1';
          if (c.V(r1, b1) > 2.5 && !c.toprakta(r1, b1)) return { R1: deger(r1), R2: deger(r2), C: deger(k) };
        }
      }
    }
    return null;
  }
  function butonGirisi(c) {
    for (const s of c.tip('S')) {
      if (c.toprakta(s, '2')) return { s, pin: '1' };
      if (c.toprakta(s, '1')) return { s, pin: '2' };
    }
    return null;
  }

  /* ---------- Ödevler ---------- */
  const O = {};
  const tanim = (anahtar, o) => { O[anahtar] = o; };
  DA.cizimOdevleri = O;

  /* Paket 1: Temel kavramlar */
  tanim('temel/gerilim-akim-direnc', {
    ad: 'دائرة مصباح بمفتاح',
    metin: h`<p>ابنِ أبسط دائرة كهربائية ببطارية ومفتاح ومصباح. عندما يكون المفتاح مغلقًا تكتمل الدائرة ويضيء المصباح؛ وعندما يكون مفتوحًا ينقطع المسار ويتوقف التيار.</p><p>لتكن البطارية 12 V. استخدم المصباح الافتراضي: مقاومته 24 Ω، ويسحب 0.5 A عند 12 V.</p>`,
    ipucu: h`ابنِ حلقة واحدة تخرج من الطرف الموجب للبطارية إلى المفتاح، ومن المفتاح إلى المصباح، ومن المصباح تعود إلى الطرف السالب للبطارية. يمكنك فتح المفتاح وإغلاقه بالنقر المزدوج عليه.`,
    kosullar: [
      { ad: 'في الدائرة بطارية ومفتاح ومصباح', f: (c) => c.say('V') >= 1 && c.say('S') >= 1 && c.say('LAMBA') >= 1 },
      { ad: 'جهد البطارية 12 V', f: (c) => c.tip('V').some((p) => yakin(Math.abs(deger(p)), 12)) },
      { ad: 'عندما يكون المفتاح مغلقًا يمرّ في المصباح تيار بين 0.4 و0.6 A', f: (c) => { const I = enBuyuk(c.anahtar(true), 'LAMBA'); return [arasi(I, 0.4, 0.6), olc(I, 'A')]; } },
      { ad: 'عندما يكون المفتاح مفتوحًا يكون المصباح مطفأً', f: (c) => { const I = enBuyuk(c.anahtar(false), 'LAMBA'); return [c.say('S') > 0 && c.say('LAMBA') > 0 && I < 1e-3, olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '12'], ['S', 'S1', 6, 2, 0, true], ['LAMBA', 'LA1', 10, 6, 1, { v: '24', p: '6' }], ['GND', 'GND1', 6, 10, 0]],
      w: [[2, 4, 2, 2, 4, 2], [8, 2, 10, 2, 10, 4], [2, 8, 2, 10, 10, 10, 10, 8]] },
    aciklama: [h`تتكوّن حلقة مغلقة من الطرف الموجب للبطارية إلى المفتاح، ومنه إلى المصباح، ثم إلى الطرف السالب للبطارية.`, h`عندما يكون المفتاح مغلقًا: I = V / R = 12 / 24 = 0.5 A؛ وقدرة المصباح P = V · I = 6 W.`, h`عند فتح المفتاح ينقطع المسار؛ فتصبح الدائرة مفتوحة وينزل التيار إلى الصفر.`],
  });

  tanim('temel/ohm-yasasi', {
    ad: 'اختر مقاومة لتيار 20 mA',
    metin: h`<p>اسحب من مصدر 12 V تيارًا قدره نحو 20 mA عبر مقاومة واحدة. افترض أن القدرة المقنّنة للمقاومة 0.25 W: يجب ألا تتجاوز القدرة التي تبدّدها هذا الحد.</p>`,
    ipucu: h`احسب المقاومة أولًا بالعلاقة R = V / I، ثم تحقّق من القدرة بالعلاقة P = V² / R. المقاومة 560 Ω تتجاوز حد القدرة؛ ويمكنك أن تنظر أيضًا في سلسلة E24.`,
    kosullar: [
      { ad: 'يوجد مصدر 12 V ومقاومة واحدة على الأقل', f: (c) => kaynakVar(c, 12) && c.say('R') >= 1 },
      { ad: 'يُسحب من المصدر تيار بين 18 و22 mA', f: (c) => { const I = kaynakAkimi(c); return [arasi(I, 0.018, 0.022), olc(I, 'A')]; } },
      { ad: "لا تتجاوز قدرة أي مقاومة 0.25 W", f: (c) => { const P = enBuyukGuc(c, 'R'); return [c.tamam && c.say('R') > 0 && kaynakAkimi(c) > 0 && P < 0.25, 'أكبر قدرة ' + DA.si(P, 'W', 3)]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 5, 1, '12'], ['R', 'R1', 8, 5, 1, '620'], ['GND', 'GND1', 5, 7, 0]], w: [[2, 3, 2, 2, 8, 2, 8, 3], [2, 7, 8, 7]] },
    aciklama: [h`R = V / I = 12 / 0,02 = 600 Ω.`, h`القدرة P = V² / R = 144 / 600 = 0.24 W، وهي قريبة جدًا من الحد. ولو اختيرت 560 Ω لكانت P = 0.257 W ولتجاوزت الحد.`, h`من سلسلة E24 القيمة 620 Ω: I = 19.4 mA وP = 0.232 W. يتحقق الشرطان كلاهما. وفي الواقع تُختار مقاومة 0.5 W لترك هامش أوسع.`],
  });

  tanim('temel/seri-paralel', {
    ad: 'توصيل مختلط',
    metin: h`<p>صِل بمصدر 10 V دائرة مختلطة من ثلاث مقاومات: مقاومة على التوالي مع المصدر، والأخريان على التوازي إحداهما مع الأخرى. وليكن التيار المسحوب من المصدر 5 mA.</p>`,
    ipucu: h`يجب أن تكون المقاومة الكلية 10 V / 5 mA = 2 kΩ. إذا بنيت الفرع المتوازي بمقاومتين متساويتين كان مكافئهما نصف إحداهما.`,
    kosullar: [
      { ad: 'يوجد مصدر 10 V وثلاث مقاومات على الأقل', f: (c) => kaynakVar(c, 10) && c.say('R') >= 3 },
      { ad: 'مقاومتان على التوازي (موصولتان بالنقطتين نفسيهما)', f: (c) => paralelCiftVar(c, 'R') },
      { ad: 'مقاومة على التوالي مع المصدر: يمرّ فيها كل تيار المصدر', f: (c) => { const I = kaynakAkimi(c); return I > 1e-6 && c.tip('R').some((p) => yakin(akim(c, p), I, 0.01)); } },
      { ad: 'يُسحب من المصدر تيار بين 4.8 و5.2 mA', f: (c) => { const I = kaynakAkimi(c); return [arasi(I, 0.0048, 0.0052), olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '10'], ['R', 'R1', 6, 2, 0, '1k'], ['R', 'R2', 10, 6, 1, '2k'], ['R', 'R3', 14, 6, 1, '2k'], ['GND', 'GND1', 6, 10, 0]],
      w: [[2, 4, 2, 2, 4, 2], [8, 2, 14, 2, 14, 4], [10, 2, 10, 4], [2, 8, 2, 10, 14, 10, 14, 8], [10, 8, 10, 10]] },
    aciklama: [h`الفرع المتوازي: R2 ∥ R3 = 2k · 2k / (2k + 2k) = 1 kΩ.`, h`المقاومة الكلية R1 + 1 kΩ = 2 kΩ؛ وI = 10 / 2000 = 5 mA.`, h`جهد R1 هو 5 V، وجهد الفرع المتوازي 5 V. ينقسم التيار في الفرع المتوازي إلى قسمين: يمرّ في كل فرع 2.5 mA.`],
  });

  tanim('temel/kirchhoff', {
    ad: 'مجموع التيارات',
    metin: h`<p>صِل بمصدر ثلاثة فروع على التوازي. لتكن تيارات الفروع نحو 1 mA و2 mA و3 mA (الترتيب غير مهم). وحسب قانون التيار يجب أن يكون التيار المسحوب من المصدر مجموع هذه الثلاثة.</p>`,
    ipucu: h`كل الفروع المتوازية ترى جهد المصدر. إذا اخترت 6 V كانت المقاومات 6 V / 1 mA و6 V / 2 mA و6 V / 3 mA.`,
    kosullar: [
      { ad: 'يوجد مصدر وثلاث مقاومات على الأقل', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 3 },
      { ad: 'يمرّ في أحد الفروع نحو 1 mA', f: (c) => c.tip('R').some((p) => yakin(akim(c, p), 0.001, 0.05)) },
      { ad: 'يمرّ في أحد الفروع نحو 2 mA', f: (c) => c.tip('R').some((p) => yakin(akim(c, p), 0.002, 0.05)) },
      { ad: 'يمرّ في أحد الفروع نحو 3 mA', f: (c) => c.tip('R').some((p) => yakin(akim(c, p), 0.003, 0.05)) },
      { ad: 'تيار المصدر هو مجموع تيارات الفروع: نحو 6 mA', f: (c) => { const I = kaynakAkimi(c); return [yakin(I, 0.006, 0.05), olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 5, 1, '6'], ['R', 'R1', 7, 5, 1, '6k'], ['R', 'R2', 11, 5, 1, '3k'], ['R', 'R3', 15, 5, 1, '2k'], ['GND', 'GND1', 4, 8, 0]],
      w: [[2, 3, 2, 2, 15, 2, 15, 3], [7, 2, 7, 3], [11, 2, 11, 3], [2, 7, 2, 8, 15, 8, 15, 7], [7, 7, 7, 8], [11, 7, 11, 8]] },
    aciklama: [h`كل فرع يرى جهد المصدر: I<sub>1</sub> = 6 / 6k = 1 mA، وI<sub>2</sub> = 6 / 3k = 2 mA، وI<sub>3</sub> = 6 / 2k = 3 mA.`, h`قانون التيار للعقدة العليا: التيار الآتي من المصدر يساوي 1 + 2 + 3 = 6 mA.`, h`إذا اخترت جهدًا آخر فغيّر المقاومات بالنسبة نفسها: مع 12 V تكون 12 kΩ و6 kΩ و4 kΩ.`],
  });

  tanim('temel/gerilim-bolucu', {
    ad: 'جهد 3.3 V تحت الحمل',
    metin: h`<p>ابنِ مقسّم جهد يعطي نحو 3.3 V من 5 V، وصِل بخرجه مقاومة حمل 10 kΩ. وليبقَ الخرج بين 3.0 و3.5 V والحمل موصول، وألا يتجاوز 3.6 V عند نزع الحمل.</p>`,
    ipucu: h`إذا كانت مقاومات المقسّم أصغر كثيرًا من الحمل قلّ تأثير الحمل في الخرج. جرّب قيمًا مثل 1 kΩ و2.2 kΩ.`,
    kosullar: [
      { ad: 'يوجد مصدر 5 V', f: (c) => kaynakVar(c, 5) },
      { ad: 'توجد ثلاث مقاومات على الأقل: مقاومتا المقسّم والحمل', f: (c) => c.say('R') >= 3 },
      { ad: "أحد طرفي مقاومة الحمل 10 kΩ موصول بالأرضي", f: (c) => !!yukDirenci10k(c) },
      { ad: 'والحمل موصول يكون جهد الحمل بين 3.0 و3.5 V', f: (c) => { const p = yukDirenci10k(c); const V = p ? Math.abs(c.r(p).V || 0) : NaN; return [!!p && arasi(V, 3.0, 3.5), p ? olc(V, 'V') : '']; } },
      { ad: "عند نزع الحمل لا يتجاوز الخرج 3.6 V", f: (c) => {
        const p = yukDirenci10k(c);
        if (!p) return false;
        const ust = c.toprakta(p, '1') ? '2' : '1';
        const [x, y] = DA.pinKonumlari(p)[ust];
        const c2 = c.yeni('yuksuz', (d2) => { d2.parcalar = d2.parcalar.filter((q) => q.id !== p.id); });
        const n = c2.ag.noktaDugum.get(x + ',' + y);
        const V = n !== undefined && c2.tamam ? c2.s.gerilim[n] : NaN;
        return [arasi(V, 3.0, 3.6), olc(V, 'V')];
      } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '1k'], ['R', 'R2', 3, 8, 1, '2.2k'], ['GND', 'GND1', 3, 11, 0], ['R', 'RL', 8, 8, 1, '10k'], ['GND', 'GND2', 8, 11, 0], ['NOT', 'N1', 11, 5, 0, 'Vout']],
      w: [[3, 1, 3, 2], [3, 10, 3, 11], [3, 6, 8, 6], [8, 10, 8, 11]] },
    aciklama: [h`المقسّم بلا حمل: 5 · 2.2k / (1k + 2.2k) = 3.44 V.`, h`عند وصل الحمل يصبح الفرع السفلي R2 ∥ RL = 2.2k ∥ 10k = 1.80 kΩ؛ والخرج 5 · 1.80 / 2.80 = 3.22 V.`, h`لأن مقاومات المقسّم أصغر كثيرًا من الحمل ينخفض الجهد قليلًا. أما مقسّم من 10 kΩ و20 kΩ فكان سيُنزل الخرج مع الحمل نفسه إلى 2.5 V.`],
  });

  /* Paket 2: Direnç */
  tanim('direnc/renk-kodlari', {
    ad: 'من الألوان إلى الدائرة',
    metin: h`<p>معك ثلاث مقاومات، حلقتها الرابعة ذهبية. ألوانها:</p><ul><li>بني، أسود، أحمر</li><li>أصفر، بنفسجي، بني</li><li>أحمر، أحمر، بني</li></ul><p>استخرج قيمها، وصِل الثلاث على التوالي ببطارية 9 V، وقِس تيار الدائرة.</p>`,
    ipucu: h`الحلقتان الأوليان رقمان، والثالثة هي المضاعف: البني 1، الأسود 0، الأحمر 2، الأصفر 4، البنفسجي 7. وفي المضاعف الأحمر 100 والبني 10.`,
    kosullar: [
      { ad: 'توجد بطارية 9 V', f: (c) => kaynakVar(c, 9) },
      { ad: 'توجد ثلاث مقاومات تطابق الألوان', f: (c) => [1000, 470, 220].every((v) => c.tip('R').some((p) => yakin(deger(p), v, 0.005))) },
      { ad: 'المقاومات الثلاث على التوالي: يمرّ فيها جميعًا التيار نفسه', f: (c) => {
        const L = [1000, 470, 220].map((v) => c.tip('R').find((p) => yakin(deger(p), v, 0.005)));
        if (L.some((x) => !x)) return false;
        const I = L.map((p) => akim(c, p));
        return I[0] > 1e-6 && I.every((x) => yakin(x, I[0], 0.01));
      } },
      { ad: 'تيار الدائرة بين 5.2 و5.5 mA', f: (c) => { const I = kaynakAkimi(c); return [arasi(I, 0.0052, 0.0055), olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '9'], ['R', 'R1', 6, 2, 0, '1k'], ['R', 'R2', 12, 2, 0, '470'], ['R', 'R3', 16, 6, 1, '220'], ['GND', 'GND1', 9, 8, 0]],
      w: [[2, 4, 2, 2, 4, 2], [8, 2, 10, 2], [14, 2, 16, 2, 16, 4], [16, 8, 2, 8]] },
    aciklama: [h`بني، أسود، أحمر: 1 و0 و10<sup>2</sup> → 1000 Ω = 1 kΩ.`, h`أصفر، بنفسجي، بني: 4 و7 و10<sup>1</sup> → 470 Ω. أحمر، أحمر، بني: 2 و2 و10<sup>1</sup> → 220 Ω.`, h`المجموع على التوالي 1690 Ω؛ وI = 9 / 1690 = 5.33 mA. والحلقة الذهبية تعني سماحية 5%.`],
  });

  tanim('direnc/standart-degerler', {
    ad: 'قيمة 1.6 kΩ من سلسلة E12',
    metin: h`<p>تحتاج إلى مقاومة 1.6 kΩ، لكن ليس معك إلا مقاومات من سلسلة E12: 10، 12، 15، 18، 22، 27، 33، 39، 47، 56، 68، 82 ومضاعفاتها العشرية. صِل مقاومتين أو أكثر من E12 على التوالي أو التوازي لتحصل على مقاومة مكافئة بين 1.57 و1.63 kΩ. ولترى المكافئ صِل المجموعة بمصدر 5 V.</p>`,
    ipucu: h`فكّر فيها هكذا: 1.6 kΩ = 1.2 kΩ + 400 Ω. ما أقرب قيمة في E12 إلى 400 Ω؟ أو: 1.5 kΩ + 100 Ω.`,
    kosullar: [
      { ad: 'يوجد مصدر ومقاومتان على الأقل', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 2 },
      { ad: 'كل المقاومات من سلسلة E12', f: (c) => c.say('R') > 0 && c.tip('R').every((p) => e12mi(deger(p))) },
      { ad: 'المقاومة المكافئة بين 1.57 و1.63 kΩ', f: (c) => { const R = esdegerR(c); return [arasi(R, 1570, 1630), isFinite(R) ? olc(R, 'Ω') : 'لا يوجد تيار']; } },
    ],
    cozum: { p: [['V', 'V1', 2, 5, 1, '5'], ['R', 'R1', 6, 2, 0, '1.2k'], ['R', 'R2', 10, 5, 1, '390'], ['GND', 'GND1', 6, 8, 0]],
      w: [[2, 3, 2, 2, 4, 2], [8, 2, 10, 2, 10, 3], [2, 7, 2, 8, 10, 8, 10, 7]] },
    aciklama: [h`القيمة 1.6 kΩ غير موجودة في E12؛ وأقرب القيم 1.5 kΩ و1.8 kΩ.`, h`على التوالي: 1.2 kΩ + 390 Ω = 1.59 kΩ (بفرق 0.6%). وطريقة أخرى: 1.5 kΩ + 100 Ω = 1.6 kΩ.`, h`ويمكن تجربة التوازي أيضًا: 3.3 kΩ ∥ 3.3 kΩ = 1.65 kΩ، لكنها تقع خارج المجال قليلًا.`],
  });

  tanim('direnc/ayarli-direncler', {
    ad: 'سطوع LED بمقاومة متغيرة',
    metin: h`<p>شغّل LED أحمر من مصدر 5 V بمقاومة متغيرة ومقاومة حماية ثابتة. عند تدوير المقاومة المتغيرة من طرف إلى الطرف الآخر ليتغيّر تيار الـ LED بين نحو 3 mA و20 mA؛ وألا يتجاوز التيار 20 mA حتى عندما تكون المقاومة المتغيرة في أصغر قيمة لها.</p>`,
    ipucu: h`إذا وصلت الطرف الأوسط للمقاومة المتغيرة بأحد طرفيها عملت كمقاومة قابلة للضبط. ويجب أن تحدّ مقاومة الحماية وحدها التيار عند 20 mA: (5 − 2) / 0.02.`,
    kosullar: [
      { ad: 'توجد مقاومة متغيرة وLED ومقاومة ثابتة واحدة على الأقل', f: (c) => c.say('POT') >= 1 && c.say('LED') >= 1 && c.say('R') >= 1 },
      { ad: "أيًّا كان وضع المقاومة المتغيرة لا يتجاوز تيار الـ LED 20 mA", f: (c) => { const a = enBuyuk(c.pot(0), 'LED'), b = enBuyuk(c.pot(1), 'LED'); const m = Math.max(a, b); return [m > 0 && m <= 0.0201, 'الأكبر ' + DA.si(m, 'A', 3)]; } },
      { ad: 'في أسطع وضع يكون تيار الـ LED 12 mA على الأقل', f: (c) => { const m = Math.max(enBuyuk(c.pot(0), 'LED'), enBuyuk(c.pot(1), 'LED')); return [m >= 0.012, olc(m, 'A')]; } },
      { ad: "في أخفت وضع يكون تيار الـ LED أقل من 5 mA", f: (c) => { const m = Math.min(enBuyuk(c.pot(0), 'LED'), enBuyuk(c.pot(1), 'LED')); return [c.say('POT') > 0 && c.say('LED') > 0 && m < 0.005, olc(m, 'A')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['POT', 'P1', 3, 4, 1, { v: '1k', k: 0.5 }], ['R', 'R1', 3, 8, 1, '150'], ['LED', 'D1', 3, 12, 1, 'kirmizi'], ['GND', 'GND1', 3, 15, 0]],
      w: [[3, 1, 3, 2], [5, 4, 5, 6, 3, 6], [3, 14, 3, 15]] },
    aciklama: [h`عندما تكون المقاومة المتغيرة في أصغر قيمة لا يحدّ التيار إلا المقاومة الثابتة: R = (5 − 2) / 0.02 = 150 Ω.`, h`وعندما تكون في أكبر قيمة (1 kΩ): I = 3 / (150 + 1000) = 2.6 mA.`, h`عند وصل الطرف الأوسط بأحد الطرفين تعمل المقاومة المتغيرة كمقاومة قابلة للضبط (ريوستات).`],
  });

  /* Paket 3: Kondansatör ve bobin */
  tanim('kondansator-bobin/kondansator-temelleri', {
    ad: "المكثّف في التيار المستمر",
    metin: h`<p>صِل على التوالي بطارية 9 V ومقاومة 10 kΩ ومكثّفًا كهرليًا 100 µF. يجب أن يكون الطرف الموجب للمكثّف الكهرلي في جهة الجهد الأعلى. انظر ماذا يحدث في الدائرة بعد أن يُشحن المكثّف.</p>`,
    ipucu: h`أداة الرسم تعرض الحالة المستقرة: يكون المكثّف قد شُحن منذ مدة. والطرف المخطّط في المكثّف الكهرلي هو الطرف السالب.`,
    kosullar: [
      { ad: 'توجد بطارية ومقاومة ومكثّف كهرلي', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 1 && c.say('CE') >= 1 },
      { ad: 'المكثّف الكهرلي في الاتجاه الصحيح: طرفه الموجب عند الجهد الأعلى', f: (c) => { const L = c.tip('CE'); return c.tamam && L.length > 0 && L.every((p) => (c.r(p).V || 0) > 0.1); } },
      { ad: 'في الحالة المستقرة لا يمرّ تيار في الدائرة', f: (c) => { const I = kaynakAkimi(c); return [c.tamam && c.say('CE', 'C') > 0 && I < 1e-6, olc(I, 'A')]; } },
      { ad: 'جهد المكثّف يساوي جهد البطارية', f: (c) => { const p = c.tip('CE')[0], k = kaynaklar(c)[0]; if (!p || !k) return false; const V = Math.abs(c.r(p).V || 0); return [yakin(V, Math.abs(deger(k)), 0.01), olc(V, 'V')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 5, 1, '9'], ['R', 'R1', 6, 2, 0, '10k'], ['CE', 'C1', 10, 5, 1, '100u'], ['GND', 'GND1', 6, 8, 0]],
      w: [[2, 3, 2, 2, 4, 2], [8, 2, 10, 2, 10, 3], [2, 7, 2, 8, 10, 8, 10, 7]] },
    aciklama: [h`أثناء شحن المكثّف يمرّ تيار؛ وعندما يُشحن يتساوى جهده مع جهد المصدر ويتوقف التيار.`, h`في الحالة المستقرة لا يوجد جهد على المقاومة (I = 0)، ويصبح جهد المكثّف 9 V.`, h`زمن الشحن τ = R · C = 10 kΩ · 100 µF = 1 s؛ ويُشحن تمامًا بعد نحو 5τ = 5 s.`],
  });

  tanim('kondansator-bobin/seri-paralel-kondansator', {
    ad: 'احصل على 15 µF',
    metin: h`<p>ليس معك إلا مكثّفات 10 µF. صِل ثلاثة منها على الأقل توصيلًا مختلطًا (على التوالي والتوازي) لتحصل على سعة مكافئة 15 µF. صِل المجموعة بمصدر واحد؛ ولا يكن في الدائرة غير المكثّفات عدا المصدر.</p>`,
    ipucu: h`مكافئ مكثّفين متساويين على التوالي نصف أحدهما. 15 = 10 + 5.`,
    kosullar: [
      { ad: 'توجد ثلاثة مكثّفات على الأقل وكلها 10 µF', f: (c) => c.say('C', 'CE') >= 3 && c.tip('C', 'CE').every((p) => yakin(deger(p), 10e-6, 0.01)) },
      { ad: 'يوجد مصدر واحد ولا مكوّنات أخرى', f: (c) => kaynaklar(c).length === 1 && c.d.parcalar.every((p) => ['V', 'VCC', 'GND', 'C', 'CE', 'NOT'].includes(p.t)) },
      { ad: 'السعة المكافئة بين 14.5 و15.5 µF', f: (c) => { const C = esdegerC(c); return [arasi(C, 14.5e-6, 15.5e-6), isFinite(C) ? olc(C, 'F') : '']; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '9'], ['C', 'C1', 7, 6, 1, '10u'], ['C', 'C2', 11, 4, 1, '10u'], ['C', 'C3', 11, 8, 1, '10u'], ['GND', 'GND1', 5, 10, 0]],
      w: [[2, 4, 2, 2, 11, 2], [7, 2, 7, 4], [2, 8, 2, 10, 11, 10], [7, 8, 7, 10]] },
    aciklama: [h`مكثّفان 10 µF على التوالي: 10 · 10 / (10 + 10) = 5 µF.`, h`وعند إضافة 10 µF على التوازي مع هذه المجموعة: 10 + 5 = 15 µF.`, h`في المكثّفات يجمع التوصيل على التوازي السعات؛ أما علاقة التوصيل على التوالي فتشبه علاقة المقاومات على التوازي.`],
  });

  tanim('kondansator-bobin/rc-devresi', {
    ad: 'دائرة RC بثابت زمني 1 s',
    metin: h`<p>ابنِ دائرة RC ثابتها الزمني نحو ثانية واحدة: مصدر 5 V ومقاومة ومكثّف على التوالي، وأحد طرفي المكثّف موصول بالأرضي. انظر إلى جهد المكثّف في الحالة المستقرة.</p>`,
    ipucu: h`τ = R · C. المقاومة 10 kΩ مع 100 µF، أو 100 kΩ مع 10 µF، تعطي ثانية واحدة.`,
    kosullar: [
      { ad: 'يوجد مصدر ومقاومة ومكثّف', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 1 && c.say('C', 'CE') >= 1 },
      { ad: 'المقاومة والمكثّف على التوالي', f: (c) => seriCiftler(c, ['R'], ['C', 'CE']).length > 0 },
      { ad: 'الثابت الزمني τ = R · C بين 0.9 و1.1 s', f: (c) => {
        const t = seriCiftler(c, ['R'], ['C', 'CE']).map(([r, k]) => deger(r) * deger(k));
        const iyi = t.find((x) => arasi(x, 0.9, 1.1));
        return [iyi !== undefined, t.length ? 'τ = ' + DA.si(iyi !== undefined ? iyi : t[0], 's', 3) : ''];
      } },
      { ad: 'أحد طرفي المكثّف موصول بالأرضي', f: (c) => c.tip('C', 'CE').some((p) => Object.keys(c.ag.parcaPin.get(p) || {}).some((a) => c.toprakta(p, a))) },
      { ad: 'في الحالة المستقرة يساوي جهد المكثّف جهد المصدر', f: (c) => { const p = c.tip('C', 'CE')[0], k = kaynaklar(c)[0]; if (!p || !k) return false; const V = Math.abs(c.r(p).V || 0); return [yakin(V, Math.abs(deger(k)), 0.01), olc(V, 'V')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '10k'], ['CE', 'C1', 3, 8, 1, '100u'], ['GND', 'GND1', 3, 11, 0], ['NOT', 'N1', 8, 6, 0, 'Vc']],
      w: [[3, 1, 3, 2], [3, 10, 3, 11], [3, 6, 5, 6]] },
    aciklama: [h`τ = R · C = 10 kΩ · 100 µF = 1 s.`, h`يُشحن المكثّف بعد 1τ إلى 63% من جهد المصدر، وبعد 5τ إلى كامله تقريبًا (99%).`, h`في الحالة المستقرة يكون التيار صفرًا ويصبح جهد المكثّف 5 V. وخيار آخر: 100 kΩ و10 µF.`],
  });

  tanim('kondansator-bobin/bobin-ve-ac', {
    ad: 'الملف وثنائي الإخماد',
    metin: h`<p>صِل بمصدر 12 V مقاومة 100 Ω وملفًا 10 mH على التوالي. لأن المقاومة ستبدّد نحو 1.4 W اجعل قدرتها المقنّنة 2 W. أضف ثنائيًا على التوازي مع الملف وبالاتجاه المعاكس للحماية من قفزة الجهد التي تنشأ عند انقطاع تيار الملف فجأة. وليكن الثابت الزمني للدائرة τ = L / R بين 50 و200 µs.</p>`,
    ipucu: h`يجب أن يكون مهبط الثنائي (الطرف المخطّط) نحو الجهة الموجبة للملف، ومصعده نحو الطرف الآخر. في التشغيل العادي لا يمرّ تيار في الثنائي.`,
    kosullar: [
      { ad: 'يوجد مصدر ومقاومة وملف وثنائي', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 1 && c.say('L') >= 1 && c.say('D') >= 1 },
      { ad: 'المقاومة والملف على التوالي', f: (c) => akimSeriCiftler(c, ['R'], ['L']).length > 0 },
      { ad: 'الثابت الزمني τ = L / R بين 50 و200 µs', f: (c) => {
        const t = akimSeriCiftler(c, ['R'], ['L']).map(([r, l]) => deger(l) / (deger(r) + (DA.oku(l.rdc) || 0)));
        const iyi = t.find((x) => arasi(x, 50e-6, 200e-6));
        return [iyi !== undefined, t.length ? 'τ = ' + DA.si(iyi !== undefined ? iyi : t[0], 's', 3) : ''];
      } },
      { ad: 'الثنائي على التوازي مع الملف ومعكوس: مهبطه في الجهة الموجبة', f: (c) => c.tip('L').some((l) => tersParalelDiyot(c, l)) },
      { ad: 'في الحالة المستقرة تيار الملف بين 100 و130 mA', f: (c) => { const I = enBuyuk(c, 'L'); return [arasi(I, 0.1, 0.13), olc(I, 'A')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '12'], ['R', 'R1', 3, 4, 1, { v: '100', p: '2' }], ['L', 'L1', 3, 9, 1, { v: '10m', rdc: '0' }], ['D', 'D1', 7, 9, 3, { model: '1N4148' }], ['GND', 'GND1', 3, 13, 0]],
      w: [[3, 1, 3, 2], [3, 6, 3, 7, 7, 7], [3, 11, 3, 13], [3, 11, 7, 11]] },
    aciklama: [h`في التيار المستمر وفي الحالة المستقرة يكون الملف كدائرة قصر: I = 12 / 100 = 120 mA.`, h`τ = L / R = 10 mH / 100 Ω = 100 µs؛ ويبلغ التيار قيمته النهائية خلال نحو 5τ = 0.5 ms.`, h`إذا انقطع التيار فجأة يولّد الملف جهدًا كبيرًا في الاتجاه المعاكس ليحافظ على التيار. والثنائي يفتح لهذا التيار مسارًا؛ وفي التشغيل العادي لا يمرّر تيارًا لأنه في انحياز عكسي.`],
  });

  /* Paket 4: Diyotlar */
  tanim('diyotlar/diyot-temelleri', {
    ad: 'التوصيل والقطع',
    metin: h`<p>صِل فرعين بتغذية 5 V نفسها. في كل فرع ثنائي ومقاومة 1 kΩ. ليوصل ثنائي الفرع الأول في الاتجاه الأمامي (في التوصيل)، وثنائي الفرع الثاني في الاتجاه العكسي (في القطع).</p>`,
    ipucu: h`إذا كان مصعد الثنائي نحو الجهة الموجبة فإنه يوصل. ولتوصيله معكوسًا دوّر الثنائي مرتين.`,
    kosullar: [
      { ad: 'يوجد ثنائيان ومقاومتان على الأقل', f: (c) => c.say('D') >= 2 && c.say('R') >= 2 },
      { ad: 'أحد الثنائيين في التوصيل وتياره بين 3 و6 mA', f: (c) => {
        const I = c.tip('D').filter((p) => c.r(p).durum === 'iletim').map((p) => akim(c, p));
        const iyi = I.find((x) => arasi(x, 0.003, 0.006));
        return [iyi !== undefined, I.length ? olc(iyi !== undefined ? iyi : I[0], 'A') : 'لا يوجد ثنائي في التوصيل'];
      } },
      { ad: 'أحد الثنائيين في انحياز عكسي وفي القطع', f: (c) => c.tip('D').some((p) => c.r(p).durum === 'kesim' && (c.r(p).V || 0) < -1) },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['D', 'D1', 3, 4, 1], ['R', 'R1', 3, 8, 1, '1k'], ['GND', 'GND1', 3, 11, 0],
      ['VCC', 'VCC2', 10, 1, 0, '5'], ['D', 'D2', 10, 4, 3], ['R', 'R2', 10, 8, 1, '1k'], ['GND', 'GND2', 10, 11, 0]],
    w: [[3, 1, 3, 2], [3, 10, 3, 11], [10, 1, 10, 2], [10, 10, 10, 11]] },
    aciklama: [h`في الاتجاه الأمامي يكون المصعد في الجهة الموجبة: I = (5 − 0.7) / 1000 = 4.3 mA.`, h`في الاتجاه العكسي يكون المهبط في الجهة الموجبة. الثنائي في القطع، وعليه جهد عكسي 5 V ولا يمرّ تيار؛ فلا يكون على المقاومة جهد.`, h`الخط على جسم الثنائي يدل على المهبط.`],
  });

  tanim('diyotlar/led-ve-on-direnc', {
    ad: 'ثنائيا LED على التوالي',
    metin: h`<p>صِل ثنائيي LED أحمرين على التوالي وشغّلهما من مصدر 12 V بمقاومة حماية واحدة. ليكن تيار الـ LED بين 9 و11 mA، وألا تتجاوز قدرة المقاومة 0.25 W.</p>`,
    ipucu: h`جهود توصيل ثنائيات LED الموصولة على التوالي تُجمع: يبقى للمقاومة 12 − 2 − 2 = 8 V.`,
    kosullar: [
      { ad: 'يوجد مصدر 12 V وثنائيا LED ومقاومة حماية', f: (c) => kaynakVar(c, 12) && c.say('LED') >= 2 && c.say('R') >= 1 },
      { ad: 'ثنائيا الـ LED على التوالي: يمرّ فيهما التيار نفسه', f: (c) => { const L = c.tip('LED').filter((p) => c.r(p).durum === 'iletim'); return L.length >= 2 && L.every((p) => yakin(akim(c, p), akim(c, L[0]), 0.01)); } },
      { ad: 'تيار الـ LED بين 9 و11 mA', f: (c) => { const I = enBuyuk(c, 'LED'); return [arasi(I, 0.009, 0.011), olc(I, 'A')]; } },
      { ad: "قدرة المقاومة أقل من 0.25 W", f: (c) => { const P = enBuyukGuc(c, 'R'); return [c.tamam && c.say('R') > 0 && enBuyuk(c, 'LED') > 0 && P < 0.25, olc(P, 'W')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '12'], ['R', 'R1', 3, 4, 1, '820'], ['LED', 'D1', 3, 8, 1, 'kirmizi'], ['LED', 'D2', 3, 12, 1, 'kirmizi'], ['GND', 'GND1', 3, 15, 0]],
      w: [[3, 1, 3, 2], [3, 14, 3, 15]] },
    aciklama: [h`مجموع جهدي التوصيل لثنائيي الـ LED هو 2 + 2 = 4 V؛ ويبقى للمقاومة 12 − 4 = 8 V.`, h`R = 8 / 0.01 = 800 Ω؛ ومع القيمة القياسية 820 Ω يكون I = 9.8 mA.`, h`قدرة المقاومة P = I² · R = 0.0098² · 820 = 0.08 W؛ فتكفي مقاومة 0.25 W.`],
  });

  tanim('diyotlar/zener-diyot', {
    ad: 'جهد 5.1 V بثنائي زينر',
    metin: h`<p>غذِّ حملًا 1 kΩ من دخل 12 V بثنائي زينر 5.1 V ومقاومة على التوالي. وليبقَ الزينر في منطقة الانهيار وتياره بين 5 و20 mA.</p>`,
    ipucu: h`يسحب الحمل 5.1 mA. وليمرّ في الزينر نحو 10 mA أيضًا: فيجب أن يمرّ في المقاومة الموصولة على التوالي 15 mA إجمالًا. ومهبط الزينر يكون نحو الجهة الموجبة.`,
    kosullar: [
      { ad: 'يوجد مصدر 12 V وثنائي زينر ومقاومتان على الأقل', f: (c) => kaynakVar(c, 12) && c.say('Z') >= 1 && c.say('R') >= 2 },
      { ad: 'الزينر في منطقة الانهيار (يوصل في الاتجاه العكسي)', f: (c) => c.tip('Z').some((p) => c.r(p).durum === 'kirilma') },
      { ad: 'تيار الزينر بين 5 و20 mA', f: (c) => { const I = enBuyuk(c, 'Z'); return [arasi(I, 0.005, 0.02), olc(I, 'A')]; } },
      { ad: "جهد الحمل 1 kΩ بين 4.9 و5.3 V", f: (c) => { const p = c.tip('R').find((q) => yakin(deger(q), 1000, 0.01)); const V = p ? Math.abs(c.r(p).V || 0) : NaN; return [!!p && arasi(V, 4.9, 5.3), p ? olc(V, 'V') : 'لا يوجد حمل 1 kΩ']; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '12'], ['R', 'R1', 3, 4, 1, '470'], ['Z', 'Z1', 3, 8, 3, '5.1'], ['R', 'RL', 8, 8, 1, '1k'], ['GND', 'GND1', 3, 11, 0], ['GND', 'GND2', 8, 11, 0]],
      w: [[3, 1, 3, 2], [3, 10, 3, 11], [3, 6, 8, 6], [8, 10, 8, 11]] },
    aciklama: [h`تيار الحمل 5.1 / 1000 = 5.1 mA. وليمرّ في الزينر نحو 10 mA: فالمجموع 15 mA.`, h`R = (12 − 5.1) / 0.015 = 460 Ω؛ والقيمة القياسية 470 Ω.`, h`مع 470 Ω يكون تيار المقاومة الموصولة على التوالي 14.7 mA، وتيار الزينر 14.7 − 5.1 = 9.6 mA. وقدرة الزينر 5.1 · 0.0096 = 49 mW.`],
  });

  tanim('diyotlar/dogrultucular', {
    ad: 'مقوّم الجسر',
    metin: h`<p>ابنِ مقوّم جسر (كامل الموجة) بمصدر AC قيمته العظمى 12 V وأربعة ثنائيات وحمل 1 kΩ. يجب أن يكون جهد الحمل في الاتجاه نفسه عند القمة الموجبة وعند القمة السالبة للتيار المتناوب.</p>`,
    ipucu: h`أداة الرسم تحلّ مصدر AC عند لحظة القمة الموجبة؛ والتحقق يجرّب القمة السالبة أيضًا. مهابط الثنائيات الأربعة تتجه نحو الخرج الموجب، ومصاعدها نحو الخرج السالب.`,
    kosullar: [
      { ad: 'يوجد مصدر AC وأربعة ثنائيات ومقاومة حمل', f: (c) => c.say('AC') >= 1 && c.say('D') >= 4 && c.say('R') >= 1 },
      { ad: 'عند القمة الموجبة يكون على الحمل بين 10 و11 V', f: (c) => { const V = enBuyukV(c, 'R'); return [arasi(V, 10, 11), olc(V, 'V')]; } },
      { ad: 'وعند القمة السالبة يكون جهد الحمل في الاتجاه نفسه وبالمقدار نفسه', f: (c) => {
        const p = c.tip('R').reduce((a, b) => (a && Math.abs(c.r(a).V || 0) >= Math.abs(c.r(b).V || 0) ? a : b), null);
        if (!p) return false;
        const t = c.ters();
        const V1 = c.r(p).V || 0, V2 = t.r(t.bul(p.id)).V || 0;
        return [Math.abs(V1) > 1 && yakin(V2, V1, 0.05), 'عند الموجبة ' + DA.si(V1, 'V', 3) + '، وعند السالبة ' + DA.si(V2, 'V', 3)];
      } },
      { ad: 'في كل نصف موجة يوصل ثنائيان', f: (c) => { const t = c.ters(); const n1 = c.tip('D').filter((p) => c.r(p).durum === 'iletim').length, n2 = t.tip('D').filter((p) => t.r(p).durum === 'iletim').length; return [n1 === 2 && n2 === 2, `ثنائيات في التوصيل: ${n1} و${n2}`]; } },
    ],
    cozum: { p: [['AC', 'V1', 8, 6, 0, { v: '12' }], ['D', 'D1', 5, 4, 3, { degerGizle: true }], ['D', 'D3', 5, 8, 3, { degerGizle: true }],
      ['D', 'D2', 11, 4, 3, { degerGizle: true }], ['D', 'D4', 11, 8, 3, { degerGizle: true }], ['CE', 'C1', 14, 6, 1, '1000u'],
      ['R', 'RL', 17, 6, 1, '1k'], ['GND', 'GND1', 16, 10, 0]],
    w: [[5, 6, 6, 6], [10, 6, 11, 6], [5, 2, 17, 2, 17, 4], [14, 2, 14, 4], [5, 10, 17, 10, 17, 8], [14, 8, 14, 10]] },
    aciklama: [h`في نصف الموجة الموجب يوصل D1 وD4، وفي نصف الموجة السالب يوصل D2 وD3؛ ويمرّ التيار في الحمل في الحالتين بالاتجاه نفسه.`, h`الجهد الأعظمي على الحمل: 12 − 2 · 0.7 = 10.6 V (هبوط ثنائيين في كل لحظة).`, h`المكثّف الموصول على التوازي مع الحمل (C1) يقلّل التموّج بين القمم؛ وفي حل DC يظهر كدائرة مفتوحة.`],
  });

  /* Paket 5: BJT */
  tanim('bjt/bjt-yapisi', {
    ad: "شغّل NPN وPNP",
    metin: h`<p>ابنِ دائرتين منفصلتين: في إحداهما يضيء ترانزستور NPN ثنائي LED، وفي الأخرى يضيء ترانزستور PNP ثنائي LED. ليكن باعث NPN موصولًا بالأرضي، وباعث PNP عند 5 V. وليمرّ في كلا الـ LED تيار 5 mA على الأقل.</p>`,
    ipucu: h`في NPN: القاعدة بمقاومة إلى 5 V، والـ LED إلى المجمّع. وفي PNP: القاعدة بمقاومة إلى الأرضي، والـ LED من المجمّع إلى الأرضي.`,
    kosullar: [
      { ad: 'يوجد ترانزستور NPN وترانزستور PNP', f: (c) => c.say('NPN') >= 1 && c.say('PNP') >= 1 },
      { ad: 'الترانزستور NPN يوصل (في المنطقة الفعّالة أو الإشباع)', f: (c) => c.tip('NPN').some((p) => ['aktif', 'doyum'].includes(c.r(p).durum)) },
      { ad: 'الترانزستور PNP يوصل (في المنطقة الفعّالة أو الإشباع)', f: (c) => c.tip('PNP').some((p) => ['aktif', 'doyum'].includes(c.r(p).durum)) },
      { ad: "باعث NPN موصول بالأرضي", f: (c) => c.tip('NPN').some((p) => c.toprakta(p, 'E')) },
      { ad: "باعث PNP عند 5 V", f: (c) => c.tip('PNP').some((p) => yakin(c.V(p, 'E'), 5, 0.02)) },
      { ad: 'كلا الـ LED يضيء بتيار 5 mA على الأقل', f: (c) => { const L = c.tip('LED').map((p) => akim(c, p)).sort((a, b) => b - a); return [L.length >= 2 && L[1] >= 0.005, L.map((x) => DA.si(x, 'A', 3)).join(', ')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 9, 1, 0, '5'], ['R', 'R2', 9, 4, 1, '220'], ['LED', 'D1', 9, 9, 1, 'kirmizi'], ['NPN', 'Q1', 8, 14, 0], ['GND', 'GND1', 9, 17, 0],
      ['R', 'R1', 4, 14, 0, '10k'], ['VCC', 'VCC2', 2, 11, 0, '5'],
      ['VCC', 'VCC3', 19, 1, 0, '5'], ['PNP', 'Q2', 18, 4, 0], ['LED', 'D2', 19, 9, 1, 'yesil'], ['R', 'R4', 19, 14, 1, '220'], ['GND', 'GND2', 19, 17, 0],
      ['R', 'R3', 12, 4, 0, '10k'], ['GND', 'GND3', 10, 7, 0]],
    w: [[9, 1, 9, 2], [9, 6, 9, 7], [9, 11, 9, 12], [9, 16, 9, 17], [2, 11, 2, 14], [19, 1, 19, 2], [19, 6, 19, 7], [19, 11, 19, 12], [19, 16, 19, 17], [14, 4, 16, 4], [10, 4, 10, 7]] },
    aciklama: [h`يوصل NPN عندما تكون قاعدته أعلى من الباعث بنحو 0.7 V؛ ويجري التيار من المجمّع إلى الباعث.`, h`يوصل PNP عندما تكون قاعدته أخفض من الباعث بنحو 0.7 V؛ ويجري التيار من الباعث إلى المجمّع.`, h`في الدائرتين تيار القاعدة (5 − 0.7) / 10k = 0.43 mA. يدخل الترانزستوران الإشباع؛ وتيار الـ LED الأحمر (5 − 2 − 0.2) / 220 = 12.7 mA.`],
  });

  tanim('bjt/calisma-bolgeleri', {
    ad: 'ثلاث مناطق وثلاثة ترانزستورات',
    metin: h`<p>ابنِ ثلاث دوائر بثلاثة ترانزستورات NPN. في كل دائرة التغذية 12 V ومقاومة المجمّع 1 kΩ. اختر توصيل القاعدة بحيث يعمل أحد الترانزستورات في القطع، وآخر في المنطقة الفعّالة، والثالث في الإشباع.</p>`,
    ipucu: h`للقطع اسحب القاعدة إلى الأرضي. وللمنطقة الفعّالة صِل القاعدة بـ 5 V عبر مقاومة كبيرة (مثل 100 kΩ)، وللإشباع عبر مقاومة صغيرة (مثل 10 kΩ).`,
    kosullar: [
      { ad: 'توجد ثلاثة ترانزستورات NPN على الأقل', f: (c) => c.say('NPN') >= 3 },
      { ad: 'مجمّع كل ترانزستور يتغذى عبر مقاومة', f: (c) => c.tip('NPN').filter((q) => c.tip('R').some((r) => c.ayni(r, '1', q, 'C') || c.ayni(r, '2', q, 'C'))).length >= 3 },
      { ad: 'أحدها في القطع', f: (c) => c.tip('NPN').some((p) => c.r(p).durum === 'kesim') },
      { ad: 'أحدها في المنطقة الفعّالة وVCE بين 3 و9 V', f: (c) => c.tip('NPN').some((p) => c.r(p).durum === 'aktif' && arasi(c.r(p).VCE, 3, 9)) },
      { ad: 'أحدها في الإشباع', f: (c) => c.tip('NPN').some((p) => c.r(p).durum === 'doyum') },
    ],
    cozum: { p: [['VCC', 'VCC1', 8, 1, 0, '12'], ['R', 'RC1', 8, 4, 1, '1k'], ['NPN', 'Q1', 7, 8, 0], ['GND', 'GND1', 8, 11, 0], ['R', 'RB1', 3, 8, 0, '10k'], ['GND', 'GND2', 1, 11, 0],
      ['VCC', 'VCC2', 20, 1, 0, '12'], ['R', 'RC2', 20, 4, 1, '1k'], ['NPN', 'Q2', 19, 8, 0], ['GND', 'GND3', 20, 11, 0], ['R', 'RB2', 15, 8, 0, '100k'], ['VCC', 'VCC3', 13, 5, 0, '5'],
      ['VCC', 'VCC4', 32, 1, 0, '12'], ['R', 'RC3', 32, 4, 1, '1k'], ['NPN', 'Q3', 31, 8, 0], ['GND', 'GND4', 32, 11, 0], ['R', 'RB3', 27, 8, 0, '10k'], ['VCC', 'VCC5', 25, 5, 0, '5'],
      ['NOT', 'N1', 4, 13, 0, 'kesim'], ['NOT', 'N2', 16, 13, 0, 'aktif'], ['NOT', 'N3', 28, 13, 0, 'doyum']],
    w: [[8, 1, 8, 2], [8, 10, 8, 11], [1, 8, 1, 11], [20, 1, 20, 2], [20, 10, 20, 11], [13, 5, 13, 8], [32, 1, 32, 2], [32, 10, 32, 11], [25, 5, 25, 8]] },
    aciklama: [h`القطع: القاعدة مسحوبة إلى الأرضي، ولا تيار قاعدة. تيار المجمّع صفر، وVCE = 12 V.`, h`الفعّالة: مع RB = 100 kΩ يكون I<sub>B</sub> = 4.3 / 100k = 43 µA، وI<sub>C</sub> = β · I<sub>B</sub> = 4.3 mA، وVCE = 12 − 4.3 = 7.7 V.`, h`الإشباع: مع RB = 10 kΩ يكون I<sub>B</sub> = 0.43 mA؛ وكان β · I<sub>B</sub> سيبلغ 43 mA، لكن مقاومة المجمّع لا تسمح بأكثر من 12 / 1k = 12 mA. فيوصل الترانزستور توصيلًا كاملًا، ويكون VCE نحو 0.2 V.`],
  });

  tanim('bjt/transistorle-anahtarlama', {
    ad: 'مصباح 12 V بإشارة 3.3 V',
    metin: h`<p>مثّل طرف متحكّم دقيق بمصدر 3.3 V ومفتاح. وبهذه الإشارة شغّل مصباح 12 V عبر ترانزستور NPN؛ اجعل مقاومة المصباح 120 Ω (يسحب 100 mA). ضع مقاومة على التوالي مع القاعدة، ومقاومة خفض من القاعدة إلى الأرضي.</p>`,
    ipucu: h`إذا كان β = 100 فإن 100 mA تحتاج إلى تيار قاعدة 1 mA على الأقل؛ وللإشباع الآمن أعطِ ضعفين إلى ثلاثة أضعاف، لكن لا تتجاوز حد الطرف وهو 3 mA.`,
    kosullar: [
      { ad: 'يوجد ترانزستور NPN ومصباح ومفتاح ومقاومتان على الأقل', f: (c) => c.say('NPN') >= 1 && c.say('LAMBA') >= 1 && c.say('S') >= 1 && c.say('R') >= 2 },
      { ad: 'عندما يكون المفتاح مغلقًا يكون الترانزستور في الإشباع وتيار المصباح 90 mA على الأقل', f: (c) => { const k = c.anahtar(true); const I = enBuyuk(k, 'LAMBA'); return [k.tip('NPN').some((p) => k.r(p).durum === 'doyum') && I >= 0.09, olc(I, 'A')]; } },
      { ad: 'عندما يكون المفتاح مفتوحًا يكون الترانزستور في القطع والمصباح مطفأً', f: (c) => { const a = c.anahtar(false); const I = enBuyuk(a, 'LAMBA'); return [c.say('S') > 0 && a.say('NPN') > 0 && a.tip('NPN').every((p) => a.r(p).durum === 'kesim') && I < 1e-3, olc(I, 'A')]; } },
      { ad: "تيار القاعدة لا يتجاوز 3 mA", f: (c) => { const k = c.anahtar(true); const IB = k.tip('NPN').reduce((m, p) => Math.max(m, k.r(p).IB || 0), 0); return [IB > 0 && IB <= 0.003, olc(IB, 'A')]; } },
      { ad: 'توجد مقاومة خفض من القاعدة إلى الأرضي', f: (c) => c.tip('NPN').some((q) => topragaDirenc(c, q, 'B')) },
    ],
    cozum: { p: [['VCC', 'VCC1', 11, 1, 0, '12'], ['LAMBA', 'LA1', 11, 4, 1, { v: '120', p: '1.2' }], ['NPN', 'Q1', 10, 8, 0], ['GND', 'GND1', 11, 11, 0],
      ['R', 'R1', 5, 8, 0, '1k'], ['R', 'R2', 8, 11, 1, '10k'], ['GND', 'GND2', 8, 14, 0], ['S', 'S1', 3, 5, 1, true], ['VCC', 'VCC2', 3, 1, 0, '3.3']],
    w: [[11, 1, 11, 2], [11, 10, 11, 11], [7, 8, 8, 8], [8, 8, 8, 9], [8, 13, 8, 14], [3, 7, 3, 8], [3, 1, 3, 3]] },
    aciklama: [h`تيار المصباح I = 12 / 120 = 100 mA. ومع β = 100 يلزم تيار قاعدة 1 mA على الأقل؛ وللإشباع الآمن يُعطى ضعفان إلى ثلاثة أضعاف.`, h`R<sub>B</sub> = (3.3 − 0.7) / 0.0025 ≈ 1 kΩ: تيار القاعدة نحو 2.5 mA، وهو تحت حد الطرف.`, h`مقاومة الخفض 10 kΩ تُبقي الترانزستور في القطع عندما يكون الطرف عائمًا (عند بدء التشغيل مثلًا).`],
  });

  tanim('bjt/polarma-ve-yukseltec', {
    ad: 'الانحياز بمقسّم جهد',
    metin: h`<p>ابنِ مضخّمًا بباعث مشترك وانحياز بمقسّم جهد وتغذية 12 V. ليكن تيار مجمّع الترانزستور نحو 1 mA، وVCE نحو 6 V، وضع مقاومة بين الباعث والأرضي.</p>`,
    ipucu: h`R<sub>C</sub> + R<sub>E</sub> = (12 − 6) / 1 mA = 6 kΩ. اجعل جهد الباعث نحو 1 V؛ ويكون جهد القاعدة أعلى منه بـ 0.7 V.`,
    kosullar: [
      { ad: 'يوجد ترانزستور NPN وأربع مقاومات على الأقل', f: (c) => c.say('NPN') >= 1 && c.say('R') >= 4 },
      { ad: 'الترانزستور في المنطقة الفعّالة', f: (c) => c.tip('NPN').some((p) => c.r(p).durum === 'aktif') },
      { ad: 'تيار المجمّع بين 0.8 و1.2 mA', f: (c) => { const p = c.tip('NPN')[0]; const I = p ? c.r(p).IC : NaN; return [arasi(I, 0.0008, 0.0012), olc(I, 'A')]; } },
      { ad: 'قيمة VCE بين 5 و7 V', f: (c) => { const p = c.tip('NPN')[0]; const V = p ? c.r(p).VCE : NaN; return [arasi(V, 5, 7), olc(V, 'V')]; } },
      { ad: 'توجد مقاومة بين الباعث والأرضي', f: (c) => c.tip('NPN').some((q) => topragaDirenc(c, q, 'E')) },
      { ad: 'القاعدة تتغذى من مقسّم جهد', f: (c) => c.tip('NPN').some((q) => {
        const rs = c.tip('R').filter((r) => c.ayni(r, '1', q, 'B') || c.ayni(r, '2', q, 'B'));
        const obur = (r) => (c.ayni(r, '1', q, 'B') ? '2' : '1');
        return rs.some((r) => c.toprakta(r, obur(r))) && rs.some((r) => !c.toprakta(r, obur(r)) && c.V(r, obur(r)) > 5);
      }) },
    ],
    cozum: { p: [['VCC', 'VCC1', 6, 1, 0, '12'], ['R', 'R1', 3, 4, 1, '47k'], ['R', 'R2', 3, 10, 1, '8.2k'], ['R', 'RC', 10, 4, 1, '4.7k'],
      ['NPN', 'Q1', 9, 8, 0], ['R', 'RE', 10, 12, 1, '1k'], ['GND', 'GND1', 6, 14, 0]],
    w: [[6, 1, 6, 2], [3, 2, 10, 2], [3, 6, 3, 8], [3, 8, 7, 8], [3, 12, 3, 14, 10, 14]] },
    aciklama: [h`لكي يكون VCE = 6 V: R<sub>C</sub> + R<sub>E</sub> = (12 − 6) / 1 mA = 6 kΩ، فنختار R<sub>C</sub> = 4.7 kΩ وR<sub>E</sub> = 1 kΩ (V<sub>E</sub> ≈ 1 V).`, h`جهد القاعدة V<sub>B</sub> = V<sub>E</sub> + 0.7 = 1.7 V. وليكن تيار المقسّم أكبر كثيرًا من تيار القاعدة: مع R1 = 47 kΩ وR2 = 8.2 kΩ يكون V<sub>B</sub> ≈ 1.78 V.`, h`النتيجة: I<sub>C</sub> ≈ 1.0 mA وVCE ≈ 6.3 V. ومقاومة الباعث تُبقي التيار ثابتًا حتى لو تغيّر β.`],
  });

  /* Paket 6: MOSFET */
  tanim('mosfet/mosfet-yapisi', {
    ad: 'شاهد جهد العتبة',
    metin: h`<p>أعطِ بوابة موسفت N جهدًا قابلًا للضبط من مصدر 5 V بمقاومة متغيرة. صِل بمصرف الموسفت ثنائي LED ومقاومة حماية. عندما تكون المقاومة المتغيرة في أحد الطرفين ليكن الموسفت في القطع، وفي الطرف الآخر في التوصيل.</p>`,
    ipucu: h`صِل طرفي المقاومة المتغيرة بـ 5 V وبالأرضي، وطرفها الأوسط بالبوابة. ومنبع (source) الموسفت يذهب إلى الأرضي.`,
    kosullar: [
      { ad: 'يوجد موسفت N ومقاومة متغيرة وLED', f: (c) => c.say('NMOS') >= 1 && c.say('POT') >= 1 && c.say('LED') >= 1 },
      { ad: "بوابة الموسفت موصولة بالطرف الأوسط للمقاومة المتغيرة", f: (c) => c.tip('NMOS').some((q) => c.tip('POT').some((p) => c.ayni(q, 'G', p, 'w'))) },
      { ad: 'في أحد طرفي المقاومة المتغيرة يكون الموسفت في القطع والـ LED مطفأً', f: (c) => {
        const ks = (x) => x.say('NMOS') > 0 && x.tip('NMOS').every((q) => x.r(q).durum === 'kesim') && enBuyuk(x, 'LED') < 1e-4;
        return ks(c.pot(0)) || ks(c.pot(1));
      } },
      { ad: 'وفي الطرف الآخر يكون الموسفت في التوصيل وتيار الـ LED 5 mA على الأقل', f: (c) => {
        const ks = (x) => x.say('NMOS') > 0 && x.tip('NMOS').every((q) => x.r(q).durum === 'kesim') && enBuyuk(x, 'LED') < 1e-4;
        const il = (x) => x.tip('NMOS').some((q) => x.r(q).durum === 'iletim') && enBuyuk(x, 'LED') >= 0.005;
        const a = c.pot(0), b = c.pot(1);
        return [(il(a) && ks(b)) || (il(b) && ks(a)), DA.si(enBuyuk(a, 'LED'), 'A', 2) + ' و' + DA.si(enBuyuk(b, 'LED'), 'A', 2)];
      } },
    ],
    cozum: { p: [['VCC', 'VCC2', 9, 1, 0, '5'], ['R', 'R1', 9, 4, 1, '220'], ['LED', 'D1', 9, 9, 1, 'kirmizi'], ['NMOS', 'Q1', 8, 14, 0], ['GND', 'GND2', 9, 17, 0],
      ['VCC', 'VCC1', 3, 10, 0, '5'], ['POT', 'P1', 3, 14, 1, { v: '10k', k: 0 }], ['GND', 'GND1', 3, 17, 0]],
    w: [[9, 1, 9, 2], [9, 6, 9, 7], [9, 11, 9, 12], [9, 16, 9, 17], [3, 10, 3, 12], [5, 14, 6, 14], [3, 16, 3, 17]] },
    aciklama: [h`المقاومة المتغيرة تضبط جهد البوابة بين 0 و5 V. لا يمرّ تيار مستمر في بوابة الموسفت؛ فالمقاومة المتغيرة تحدد الجهد فقط.`, h`عندما يكون V<sub>GS</sub> تحت جهد العتبة (هنا 2 V) يكون الموسفت في القطع؛ وعندما يتجاوزه تتكوّن قناة بين المصرف والمنبع ويضيء الـ LED.`, h`عندما يوصل الموسفت توصيلًا كاملًا يكون تيار الـ LED (5 − 2) / 220 = 13.6 mA.`],
  });

  tanim('mosfet/n-mosfet-anahtar', {
    ad: 'محرك 12 V بموسفت',
    metin: h`<p>شغّل محرك 12 V عبر موسفت N بإشارة تحكم 3.3 V (مصدر 3.3 V ومفتاح)؛ وخذ مقاومة المحرك 12 Ω. أضف ثنائيًا على التوازي مع المحرك ومعكوسًا، ومقاومة على التوالي مع البوابة، ومقاومة خفض من البوابة إلى الأرضي.</p><p>ولكي يوصل توصيلًا كاملًا بـ 3.3 V اختر موسفت جهد عتبته منخفض: من خصائص المكوّن اجعل V<sub>th</sub> يساوي 1 V (مثل AO3400).</p>`,
    ipucu: h`المحرك بين المصرف و12 V، والمنبع إلى الأرضي. ومهبط الثنائي نحو جهة 12 V.`,
    kosullar: [
      { ad: 'يوجد موسفت N ومحرك وثنائي ومفتاح', f: (c) => c.say('NMOS') >= 1 && c.say('MOTOR') >= 1 && c.say('D') >= 1 && c.say('S') >= 1 },
      { ad: 'عندما يكون المفتاح مغلقًا يكون الموسفت في التوصيل وتيار المحرك 0.9 A على الأقل', f: (c) => { const k = c.anahtar(true); const I = enBuyuk(k, 'MOTOR'); return [k.tip('NMOS').some((q) => k.r(q).durum === 'iletim') && I >= 0.9, olc(I, 'A')]; } },
      { ad: 'عندما يكون المفتاح مفتوحًا يكون الموسفت في القطع والمحرك متوقفًا', f: (c) => { const a = c.anahtar(false); const I = enBuyuk(a, 'MOTOR'); return [c.say('S') > 0 && a.say('NMOS') > 0 && a.tip('NMOS').every((q) => a.r(q).durum === 'kesim') && I < 1e-3, olc(I, 'A')]; } },
      { ad: 'يوجد ثنائي على التوازي مع المحرك ومعكوس', f: (c) => { const k = c.anahtar(true); return k.tip('MOTOR').some((m) => tersParalelDiyot(k, m)); } },
      { ad: 'توجد مقاومة خفض من البوابة إلى الأرضي', f: (c) => c.tip('NMOS').some((q) => topragaDirenc(c, q, 'G')) },
    ],
    cozum: { p: [['VCC', 'VCC1', 9, 3, 0, '12'], ['MOTOR', 'M1', 9, 5, 1, '12'], ['D', 'D1', 13, 5, 3, { model: '1N5819', vf: '0.4' }], ['NMOS', 'Q1', 8, 9, 0, { model: 'AO3400', vth: '1', rds: '0.03' }],
      ['GND', 'GND1', 9, 11, 0], ['R', 'R1', 4, 9, 0, '100'], ['R', 'R2', 6, 13, 1, '10k'], ['GND', 'GND2', 6, 15, 0],
      ['S', 'S1', 2, 7, 1, true], ['VCC', 'VCC2', 2, 5, 0, '3.3']],
    w: [[9, 3, 13, 3], [9, 7, 13, 7], [6, 9, 6, 11]] },
    aciklama: [h`لا يمرّ تيار مستمر في البوابة؛ والمقاومة 100 Ω الموصولة على التوالي لا تحدّ إلا التيار الذي يشحن سعة البوابة لحظة التبديل.`, h`عندما يكون المفتاح مغلقًا يكون V<sub>GS</sub> ≈ 3.3 V؛ والموسفت منخفض العتبة يوصل عند هذا الجهد توصيلًا كاملًا، فيصبح تيار المحرك نحو 12 / 12 = 1 A. وفقد الموسفت P = I² · R<sub>DS(on)</sub> = 1 · 0.03 = 0.03 W.`, h`المحرك ملف: والثنائي يخمد الجهد العكسي الناشئ عند إطفاء الموسفت. ومقاومة الخفض 10 kΩ تُبقي الموسفت مطفأً عند غياب إشارة التحكم.`],
  });

  tanim('mosfet/p-mosfet-yuksek-taraf', {
    ad: 'الحماية من عكس القطبية',
    metin: h`<p>احمِ مركمًا 12 V (بطارية) من الوصل المعكوس بموسفت P: عند تركيب المركم صحيحًا يتغذى الحمل 100 Ω، وعند تركيبه معكوسًا لا يصل تيار إلى الحمل. يبدّد الحمل نحو 1.4 W؛ فاجعل قدرته المقنّنة 2 W. صِل بوابة الموسفت بالأرضي عبر مقاومة.</p>`,
    ipucu: h`يوضع الموسفت على الخط الموجب: المصرف نحو المركم، والمنبع نحو الحمل. والتحقق يجرّب أيضًا عكس المركم.`,
    kosullar: [
      { ad: 'توجد بطارية وموسفت P ومقاومة حمل', f: (c) => c.say('V') >= 1 && c.say('PMOS') >= 1 && c.say('R') >= 1 },
      { ad: "بوابة الموسفت موصولة بالأرضي (مباشرة أو عبر مقاومة)", f: (c) => c.tip('PMOS').some((q) => c.toprakta(q, 'G') || topragaDirenc(c, q, 'G')) },
      { ad: "عندما يكون المركم موصولًا صحيحًا يكون على الحمل أكثر من 11.5 V", f: (c) => { const V = enBuyukV(c, 'R'); return [V > 11.5, olc(V, 'V')]; } },
      { ad: "عندما يوصل المركم معكوسًا يمرّ في الحمل أقل من 1 mA", f: (c) => { const t = c.ters(); const I = enBuyuk(t, 'R'); return [c.say('PMOS') > 0 && c.say('R') > 0 && t.tamam && I < 1e-3, olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '12'], ['PMOS', 'Q1', 8, 3, 1, { m: true }], ['R', 'R1', 8, 7, 1, '100k'], ['R', 'RL', 14, 6, 1, { v: '100', p: '2' }], ['GND', 'GND1', 5, 9, 0]],
      w: [[2, 4, 2, 2, 6, 2], [10, 2, 14, 2, 14, 4], [2, 8, 2, 9, 14, 9, 14, 8]] },
    aciklama: [h`في الوصل الصحيح يوصل الثنائي الداخلي أولًا فيرتفع المنبع إلى نحو 11.3 V. ولأن البوابة موصولة بالأرضي يصبح V<sub>SG</sub> ≈ 11 V فيوصل الموسفت توصيلًا كاملًا: يكون على الحمل نحو 12 V، والفقد صغير جدًا.`, h`في الوصل المعكوس يكون الثنائي الداخلي في انحياز عكسي، ويصبح V<sub>SG</sub> صفرًا أو سالبًا فيبقى الموسفت مطفأً: فيكون الحمل محميًا.`, h`يمكن الحماية أيضًا بثنائي على التوالي، لكن الثنائي يُهبط 0.7 V ويسخن؛ أما فقد الموسفت فلا يتجاوز I² · R<sub>DS(on)</sub>.`],
  });

  tanim('mosfet/bjt-mi-mosfet-mi', {
    ad: 'الحمل نفسه بمفتاحين',
    metin: h`<p>شغّل حملًا يسحب 1 A من 12 V (مقاومة 12 Ω وقدرتها 25 W) في دائرتين منفصلتين: في إحداهما ترانزستور NPN، وفي الأخرى موسفت N. وليكن المفتاح في الدائرتين في التوصيل الكامل وتيار الحمل 0.9 A على الأقل. ثم قارن القدرة التي يبدّدها كل مفتاح.</p><p>استخدم لهذا التيار ترانزستور قدرة: اجعل طراز NPN هو TIP31C وقيمة β تساوي 50.</p>`,
    ipucu: h`مع β = 50 يحتاج 1 A إلى تيار قاعدة 20 mA على الأقل. ومقاومة قاعدة 100 Ω من 5 V تعطي نحو 43 mA. ويمكنك أن تعطي بوابة الموسفت 5 V مباشرة.`,
    kosullar: [
      { ad: 'يوجد ترانزستور NPN وموسفت N', f: (c) => c.say('NPN') >= 1 && c.say('NMOS') >= 1 },
      { ad: 'الترانزستور NPN في الإشباع وتيار المجمّع 0.9 A على الأقل', f: (c) => { const L = c.tip('NPN').map((p) => c.r(p)); const I = L.reduce((m, r) => Math.max(m, r.IC || 0), 0); return [L.some((r) => r.durum === 'doyum' && r.IC >= 0.9), olc(I, 'A')]; } },
      { ad: 'الموسفت في التوصيل وتياره 0.9 A على الأقل', f: (c) => { const L = c.tip('NMOS').map((p) => c.r(p)); const I = L.reduce((m, r) => Math.max(m, r.ID || 0), 0); return [L.some((r) => r.durum === 'iletim' && r.ID >= 0.9), olc(I, 'A')]; } },
      { ad: "القدرة التي يبدّدها الموسفت أقل من التي يبدّدها NPN", f: (c) => {
        const pn = c.tip('NPN').map((p) => c.r(p).P || 0), pm = c.tip('NMOS').map((p) => c.r(p).P || 0);
        if (!pn.length || !pm.length || !c.tamam) return false;
        const a = Math.max(...pn), b = Math.max(...pm);
        return [b < a && a > 0.01, 'NPN ' + DA.si(a, 'W', 2) + ', MOSFET ' + DA.si(b, 'W', 2)];
      } },
    ],
    cozum: { p: [['VCC', 'VCC1', 10, 1, 0, '12'], ['R', 'RL1', 10, 4, 1, { v: '12', p: '25' }], ['NPN', 'Q1', 9, 8, 0, { model: 'TIP31C', b: '50' }], ['GND', 'GND1', 10, 11, 0],
      ['R', 'RB', 5, 8, 0, '100'], ['VCC', 'VCC2', 3, 5, 0, '5'],
      ['VCC', 'VCC3', 22, 1, 0, '12'], ['R', 'RL2', 22, 4, 1, { v: '12', p: '25' }], ['NMOS', 'Q2', 21, 8, 0], ['GND', 'GND2', 22, 11, 0],
      ['R', 'RG', 17, 8, 0, '100'], ['VCC', 'VCC4', 15, 5, 0, '5']],
    w: [[10, 1, 10, 2], [10, 10, 10, 11], [3, 5, 3, 8], [22, 1, 22, 2], [22, 10, 22, 11], [15, 5, 15, 8]] },
    aciklama: [h`حتى في الإشباع يُهبط BJT نحو V<sub>CE</sub> = 0.2 V: P ≈ 0.2 · 1 = 0.2 W؛ ويحتاج فوق ذلك إلى نحو 40 mA للقاعدة.`, h`الموسفت في التوصيل يشبه مقاومة: P = I² · R<sub>DS(on)</sub> = 1² · 0.03 = 0.03 W، أي أقل بنحو 7 مرات. أما تيار البوابة فصفر.`, h`مع التيارات الكبيرة يسخن الموسفت أقل وتشغيله أسهل؛ أما BJT فحل رخيص وبسيط للتيارات الصغيرة.`],
  });

  /* Paket 7: Op-amp */
  tanim('op-amp/ideal-op-amp', {
    ad: 'تنبيه ضوئي بمقارِن',
    metin: h`<p>ابنِ مقارِنًا بمضخّم عملياتي. كوّن بمقسّم جهد مرجعًا 2.5 V، وبمقاومة متغيرة دخلًا قابلًا للضبط بين 0 و5 V. عندما يتجاوز الدخلُ المرجعَ ليضئ الـ LED الموصول بخرج المضخّم. غذِّ المضخّم بين 5 V و0 V: من خصائصه اجعل V+ = 5 وV− = 0.</p>`,
    ipucu: h`صِل المرجع بالدخل السالب، وجهد المقاومة المتغيرة بالدخل الموجب. لا تضع مقاومة تغذية راجعة؛ فالخرج يذهب دائمًا إلى إحدى التغذيتين.`,
    kosullar: [
      { ad: 'يوجد مضخّم عملياتي ومقاومة متغيرة وLED', f: (c) => c.say('OPAMP') >= 1 && c.say('POT') >= 1 && c.say('LED') >= 1 },
      { ad: 'على أحد الدخلين مرجع ثابت بين 2.4 و2.6 V', f: (c) => {
        const a = c.pot(0), b = c.pot(1);
        return c.tip('OPAMP').some((q) => ['+', '-'].some((g) => arasi(a.V(a.bul(q.id), g), 2.4, 2.6) && arasi(b.V(b.bul(q.id), g), 2.4, 2.6)));
      } },
      { ad: 'في أحد طرفي المقاومة المتغيرة يكون الـ LED مطفأً، وفي الطرف الآخر يضيء بتيار 5 mA على الأقل', f: (c) => { const a = enBuyuk(c.pot(0), 'LED'), b = enBuyuk(c.pot(1), 'LED'); return [Math.min(a, b) < 1e-4 && Math.max(a, b) >= 0.005, DA.si(a, 'A', 2) + ' و' + DA.si(b, 'A', 2)]; } },
      { ad: 'المضخّم يعمل بلا تغذية راجعة: في الإشباع عند الطرفين كليهما', f: (c) => { const a = c.pot(0), b = c.pot(1); return a.say('OPAMP') > 0 && a.tamam && b.tamam && a.tip('OPAMP').every((q) => a.r(q).durum !== 'lineer') && b.tip('OPAMP').every((q) => b.r(q).durum !== 'lineer'); } },
    ],
    cozum: { p: [['OPAMP', 'U1', 12, 8, 0, { vp: '5', vn: '0' }], ['VCC', 'VCC1', 4, 1, 0, '5'], ['R', 'R1', 4, 4, 1, '10k'], ['R', 'R2', 4, 8, 1, '10k'], ['GND', 'GND1', 4, 11, 0],
      ['VCC', 'VCC2', 8, 11, 0, '5'], ['POT', 'P1', 8, 14, 1, { v: '10k', k: 0.3 }], ['GND', 'GND2', 8, 17, 0],
      ['R', 'R3', 17, 8, 0, '330'], ['LED', 'D1', 19, 10, 1, 'kirmizi'], ['GND', 'GND3', 19, 13, 0]],
    w: [[4, 1, 4, 2], [4, 10, 4, 11], [4, 6, 8, 6, 8, 7, 10, 7], [8, 11, 8, 12], [10, 14, 10, 9], [8, 16, 8, 17], [19, 12, 19, 13]] },
    aciklama: [h`المقسّم المكوّن من R1 = R2 = 10 kΩ يعطي الدخل السالب مرجعًا 2.5 V.`, h`إذا كان الدخل الموجب أكبر من المرجع ذهب الخرج إلى التغذية الموجبة (5 V)، وإن كان أصغر ذهب إلى 0 V. ولأنه لا توجد تغذية راجعة فالمضخّم دائمًا في الإشباع.`, h`عندما يكون الخرج 5 V يكون تيار الـ LED (5 − 2) / 330 = 9.1 mA.`],
  });

  tanim('op-amp/temel-yukseltecler', {
    ad: 'مضخّم كسبه −4.7',
    metin: h`<p>ابنِ بمضخّم عملياتي مضخّمًا عاكسًا كسبه نحو −4.7. طبّق على الدخل 1 V: يجب أن يكون الخرج نحو −4.7 V. وليتغذَّ المضخّم بـ ±12 V (الإعداد الافتراضي).</p>`,
    ipucu: h`في المضخّم العاكس يكون الكسب −R<sub>f</sub> / R<sub>g</sub>. ويوصل الدخل الموجب بالأرضي.`,
    kosullar: [
      { ad: 'يوجد مضخّم عملياتي ومقاومتان على الأقل', f: (c) => c.say('OPAMP') >= 1 && c.say('R') >= 2 },
      { ad: 'الدخل الموجب موصول بالأرضي', f: (c) => c.tip('OPAMP').some((q) => c.toprakta(q, '+')) },
      { ad: "على الدخل مصدر 1 V", f: (c) => kaynaklar(c).some((p) => yakin(deger(p), 1, 0.01)) },
      { ad: 'المضخّم في المنطقة الخطية (ليس في الإشباع)', f: (c) => c.tip('OPAMP').some((q) => c.r(q).durum === 'lineer') },
      { ad: 'الخرج بين −4.9 و−4.5 V', f: (c) => { const q = c.tip('OPAMP')[0]; const V = q ? c.r(q).Vo : NaN; return [arasi(V, -4.9, -4.5), olc(V, 'V')]; } },
    ],
    cozum: { p: [['OPAMP', 'U1', 10, 6, 0], ['R', 'R1', 5, 5, 0, '10k'], ['R', 'R2', 10, 2, 0, '47k'], ['VCC', 'VIN', 3, 5, 0, '1'], ['GND', 'GND1', 8, 8, 0], ['NOT', 'N1', 17, 6, 0, 'Vout']],
      w: [[7, 5, 8, 5], [8, 2, 7, 2, 7, 5], [12, 2, 13, 2, 13, 6], [8, 7, 8, 8], [13, 6, 15, 6]] },
    aciklama: [h`في المضخّم العاكس يكون الكسب −R<sub>f</sub> / R<sub>g</sub>. وللحصول على −4.7: R<sub>f</sub> = 47 kΩ وR<sub>g</sub> = 10 kΩ.`, h`الخرج −4.7 · 1 V = −4.7 V؛ ولأنه يبقى ضمن تغذية ±12 V لا يدخل المضخّم الإشباع.`, h`الدخل السالب أرضي افتراضي: لأن الدخل الموجب موصول بالأرضي يُبقي المضخّم الدخل السالب أيضًا عند نحو 0 V.`],
  });

  tanim('op-amp/toplayici-ve-fark', {
    ad: 'جامع موزون',
    metin: h`<p>ابنِ جامعًا عاكسًا بدخلين. ليكن الدخلان V<sub>1</sub> = 1 V وV<sub>2</sub> = 2 V. يجب أن يكون الخرج V<sub>out</sub> = −(V<sub>1</sub> + 2 · V<sub>2</sub>): أي أن وزن الدخل الثاني ضعف وزن الأول. والخرج المتوقع نحو −5 V.</p>`,
    ipucu: h`وزن كل دخل R<sub>f</sub> / R<sub>in</sub>. إذا كانت R<sub>f</sub> = 10 kΩ فيجب أن تكون مقاومة الدخل الثاني نحو 5 kΩ.`,
    kosullar: [
      { ad: 'يوجد مضخّم عملياتي وثلاث مقاومات على الأقل', f: (c) => c.say('OPAMP') >= 1 && c.say('R') >= 3 },
      { ad: "على الدخلين مصدران 1 V و2 V", f: (c) => [1, 2].every((v) => kaynaklar(c).some((p) => yakin(deger(p), v, 0.01))) },
      { ad: 'المضخّم في المنطقة الخطية', f: (c) => c.tip('OPAMP').some((q) => c.r(q).durum === 'lineer') },
      { ad: 'وزن الدخل الأول 1، ووزن الثاني 2', f: (c) => {
        const k1 = kaynaklar(c).find((p) => yakin(deger(p), 1, 0.01)), k2 = kaynaklar(c).find((p) => yakin(deger(p), 2, 0.01));
        const q = c.tip('OPAMP')[0];
        if (!k1 || !k2 || !q) return false;
        const a = c.yeni('a1', (d2) => d2.parcalar.forEach((p) => { if (p.id === k2.id) p.v = '0'; }));
        const b = c.yeni('a2', (d2) => d2.parcalar.forEach((p) => { if (p.id === k1.id) p.v = '0'; }));
        const w1 = -(a.r(a.bul(q.id)).Vo) / 1, w2 = -(b.r(b.bul(q.id)).Vo) / 2;
        return [yakin(w1, 1, 0.05) && yakin(w2, 2, 0.05), 'الأوزان ' + DA.sayi(w1, 3) + ' و' + DA.sayi(w2, 3)];
      } },
      { ad: 'الخرج بين −5.25 و−4.75 V', f: (c) => { const q = c.tip('OPAMP')[0]; const V = q ? c.r(q).Vo : NaN; return [arasi(V, -5.25, -4.75), olc(V, 'V')]; } },
    ],
    cozum: { p: [['OPAMP', 'U1', 10, 6, 0], ['R', 'R1', 5, 5, 2, '10k'], ['R', 'R2', 5, 3, 0, '5.1k'], ['R', 'R3', 10, 1, 0, '10k'], ['VCC', 'V1', 3, 5, 0, '1'], ['VCC', 'V2', 3, 3, 0, '2'],
      ['GND', 'GND1', 8, 8, 0], ['NOT', 'N1', 17, 6, 0, 'Vout']],
    w: [[7, 5, 8, 5], [7, 3, 7, 5], [8, 1, 7, 1, 7, 3], [12, 1, 13, 1, 13, 6], [8, 7, 8, 8], [13, 6, 15, 6]] },
    aciklama: [h`V<sub>out</sub> = −(R<sub>f</sub> / R<sub>1</sub> · V<sub>1</sub> + R<sub>f</sub> / R<sub>2</sub> · V<sub>2</sub>). إذا كانت R<sub>f</sub> = R<sub>1</sub> = 10 kΩ فوزن V<sub>1</sub> هو 1.`, h`وليكن وزن V<sub>2</sub> هو 2: R<sub>2</sub> = R<sub>f</sub> / 2 = 5 kΩ؛ والقيمة القياسية 5.1 kΩ (الوزن 1.96).`, h`النتيجة: −(1 + 1.96 · 2) ≈ −4.9 V.`],
  });

  /* Paket 8: Uygulamalı devreler */
  tanim('uygulama/gerilim-regulatorleri', {
    ad: "حافظ على برودة 7805",
    metin: h`<p>غذِّ بـ 5 V من 7805 حملًا يسحب 250 mA (مقاومة 20 Ω وقدرتها 2 W). يجب ألا تتجاوز القدرة التي يبدّدها المنظّم 1.5 W، وألا يدخل المنظّم منطقة الهبوط: اختر جهد الدخل على هذا الأساس.</p>`,
    ipucu: h`فقد المنظّم (V<sub>in</sub> − 5) · 0.25. ولأن جهد الهبوط 2 V يجب أن يكون الدخل 7 V على الأقل.`,
    kosullar: [
      { ad: 'يوجد منظّم ومصدر وحمل', f: (c) => c.say('REG') >= 1 && kaynaklar(c).length >= 1 && c.say('R', 'LAMBA', 'MOTOR') >= 1 },
      { ad: 'المنظّم يعمل على التنظيم (الدخل كافٍ)', f: (c) => c.tip('REG').some((q) => c.r(q).durum === 'regule') },
      { ad: 'الخرج بين 4.9 و5.1 V', f: (c) => { const q = c.tip('REG')[0]; const V = q ? c.r(q).Vout : NaN; return [arasi(V, 4.9, 5.1), olc(V, 'V')]; } },
      { ad: 'تيار الحمل بين 225 و275 mA', f: (c) => { const q = c.tip('REG')[0]; const I = q ? c.r(q).I : NaN; return [arasi(I, 0.225, 0.275), olc(I, 'A')]; } },
      { ad: "قدرة المنظّم أقل من 1.5 W", f: (c) => { const q = c.tip('REG')[0]; const P = q ? c.r(q).P : NaN; return [arasi(P, 0, 1.5) && P > 0, olc(P, 'W')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '9'], ['REG', 'U1', 8, 2, 0, { model: '7805', v: '5', vd: '2' }], ['C', 'C1', 4, 6, 1, '330n'], ['C', 'C2', 13, 6, 1, '100n'],
      ['R', 'RL', 17, 6, 1, { v: '20', p: '2' }], ['GND', 'GND1', 10, 8, 0]],
    w: [[2, 4, 2, 2, 5, 2], [4, 2, 4, 4], [8, 4, 8, 8], [11, 2, 17, 2, 17, 4], [13, 2, 13, 4], [2, 8, 17, 8]] },
    aciklama: [h`تيار الحمل 5 / 20 = 250 mA.`, h`مع دخل 12 V كان الفقد سيبلغ (12 − 5) · 0.25 = 1.75 W: فيُتجاوز الحد. وبسبب الهبوط يجب أن يكون الدخل 5 + 2 = 7 V على الأقل.`, h`مع 9 V يكون P = (9 − 5) · 0.25 = 1 W. ولحد القدرة يمكن أن يبلغ الدخل 5 + 1.5 / 0.25 = 11 V على الأكثر.`],
  });

  tanim('uygulama/zamanlayici-555', {
    ad: 'شبكة توقيت 1 kHz للمؤقّت 555',
    metin: h`<p>لا توجد الدائرة المتكاملة 555 في أداة الرسم، لكن يمكنك بناء شبكة التوقيت التي تحدد التردد: سلسلة من التغذية إلى R1، ومن R1 إلى R2، ومن R2 إلى المكثّف، ومن المكثّف إلى الأرضي. اختر القيم بحيث يعمل 555 في الوضع غير المستقر عند نحو 1 kHz (بين 950 و1050 Hz) وتبقى نسبة التشغيل تحت 60%.</p>`,
    ipucu: h`f = 1.44 / ((R1 + 2 · R2) · C). ولإبقاء نسبة التشغيل منخفضة اختر R1 أصغر من R2. ابدأ بـ C = 100 nF.`,
    kosullar: [
      { ad: 'توجد تغذية ومقاومتان ومكثّف', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 2 && c.say('C', 'CE') >= 1 },
      { ad: 'السلسلة صحيحة: التغذية، R1، R2، المكثّف، الأرضي', f: (c) => !!zincir555(c) },
      { ad: 'التردد بين 950 و1050 Hz', f: (c) => { const z = zincir555(c); if (!z) return false; const f = 1.44 / ((z.R1 + 2 * z.R2) * z.C); return [arasi(f, 950, 1050), olc(f, 'Hz')]; } },
      { ad: "نسبة التشغيل أقل من 60%", f: (c) => { const z = zincir555(c); if (!z) return false; const D = (z.R1 + z.R2) / (z.R1 + 2 * z.R2); return [D < 0.6, `الآن ${DA.sayi(D * 100, 3)}%`]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '1k'], ['R', 'R2', 3, 8, 1, '6.8k'], ['C', 'C1', 3, 12, 1, '100n'], ['GND', 'GND1', 3, 15, 0],
      ['NOT', 'N1', 9, 6, 0, '555: الطرف 7'], ['NOT', 'N2', 9, 10, 0, '555: الطرفان 2 و6']],
    w: [[3, 1, 3, 2], [3, 14, 3, 15], [3, 6, 5, 6], [3, 10, 5, 10]] },
    aciklama: [h`f = 1.44 / ((R1 + 2 · R2) · C). إذا اختير C = 100 nF وجب أن يكون R1 + 2 · R2 = 1.44 / (1000 · 100 · 10<sup>−9</sup>) = 14.4 kΩ.`, h`لتكون نسبة التشغيل منخفضة تُختار R1 صغيرة: R1 = 1 kΩ وR2 = 6.8 kΩ (من E12). f = 1.44 / (14.6k · 100n) = 986 Hz.`, h`نسبة التشغيل (R1 + R2) / (R1 + 2 · R2) = 7.8 / 14.6 = 53%. وفي الدائرة الحقيقية يوصل الطرف 7 من 555 بنقطة التقاء R1 وR2، والطرفان 2 و6 بالطرف العلوي للمكثّف.`],
  });

  tanim('uygulama/mcu-girisleri', {
    ad: 'الزر وخفض المستوى',
    metin: h`<p>ابنِ دائرتي دخل:</p><ol><li>زر (مفتاح) بمقاومة رفع لدخل متحكّم دقيق يعمل بـ 3.3 V. عندما يكون الزر غير مضغوط يكون الدخل 3.3 V، وعند الضغط 0 V؛ وعند الضغط يجري تيار أقل من 0.5 mA.</li><li>مقسّم بمقاومتين يُنزل خرج حسّاس 5 V إلى ما بين 3.0 و3.4 V.</li></ol>`,
    ipucu: h`أحد طرفي الزر إلى الأرضي، والطرف الآخر إلى الدخل؛ ومقاومة من الدخل إلى 3.3 V. وللمقسّم جرّب 1.8 kΩ و3.3 kΩ.`,
    kosullar: [
      { ad: 'يوجد مفتاح (زر) وثلاث مقاومات على الأقل', f: (c) => c.say('S') >= 1 && c.say('R') >= 3 },
      { ad: 'عندما يكون الزر غير مضغوط يقرأ الدخل 3.3 V', f: (c) => { const g = butonGirisi(c); if (!g) return false; const a = c.anahtar(false); const V = a.V(a.bul(g.s.id), g.pin); return [arasi(V, 3.2, 3.4), olc(V, 'V')]; } },
      { ad: "عند الضغط على الزر يكون الدخل 0 V والتيار أقل من 0.5 mA", f: (c) => { const g = butonGirisi(c); if (!g) return false; const k = c.anahtar(true); const s = k.bul(g.s.id); const V = k.V(s, g.pin), I = akim(k, s); return [V < 0.1 && I > 1e-6 && I < 0.0005, olc(I, 'A')]; } },
      { ad: 'خرج مقسّم 5 V بين 3.0 و3.4 V', f: (c) => {
        for (const r of c.tip('R')) {
          for (const [a, b] of [['1', '2'], ['2', '1']]) {
            if (!yakin(c.V(r, a), 5, 0.02)) continue;
            const V = c.V(r, b);
            if (arasi(V, 3.0, 3.4) && c.tip('R').some((q) => q !== r && ((c.ayni(q, '1', r, b) && c.toprakta(q, '2')) || (c.ayni(q, '2', r, b) && c.toprakta(q, '1'))))) return [true, olc(V, 'V')];
          }
        }
        return false;
      } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '3.3'], ['R', 'R1', 3, 4, 1, '10k'], ['S', 'S1', 3, 9, 1, false], ['GND', 'GND1', 3, 12, 0], ['NOT', 'N1', 9, 6, 0, 'دخل GPIO'],
      ['VCC', 'VCC2', 15, 1, 0, '5'], ['R', 'R2', 15, 4, 1, '1.8k'], ['R', 'R3', 15, 8, 1, '3.3k'], ['GND', 'GND2', 15, 11, 0], ['NOT', 'N2', 21, 6, 0, 'إلى دخل MCU']],
    w: [[3, 1, 3, 2], [3, 6, 3, 7], [3, 11, 3, 12], [3, 6, 5, 6], [15, 1, 15, 2], [15, 10, 15, 11], [15, 6, 17, 6]] },
    aciklama: [h`عندما يكون الزر غير مضغوط لا يمرّ تيار في مقاومة الرفع، ويقرأ الدخل 3.3 V. وعند الضغط يتصل الدخل بالأرضي: 0 V.`, h`عند الضغط يكون التيار 3.3 / 10k = 0.33 mA. ولو اختيرت 4.7 kΩ لكان 0.7 mA ولما تحقق الشرط.`, h`خفض المستوى: 5 · 3.3k / (1.8k + 3.3k) = 3.24 V؛ فيمكن وصله بأمان بدخل 3.3 V.`],
  });

  tanim('uygulama/mcu-cikislari', {
    ad: 'تشغيل مرحّل من طرف المتحكّم',
    metin: h`<p>شغّل ملف مرحّل 5 V عبر ترانزستور NPN من طرف متحكّم دقيق 3.3 V (مصدر 3.3 V ومفتاح). ارسم ملف المرحّل بمكوّن الملف واجعل مقاومته المستمرة 70 Ω (يسحب نحو 70 mA عند 5 V). ضع ثنائيًا على التوازي مع الملف ومعكوسًا؛ وألا يتجاوز التيار المسحوب من الطرف 5 mA.</p>`,
    ipucu: h`يأتي الملف بين 5 V والمجمّع. ضع مقاومة نحو 1 kΩ على التوالي مع القاعدة، و10 kΩ من القاعدة إلى الأرضي.`,
    kosullar: [
      { ad: 'يوجد ترانزستور NPN وملف وثنائي ومفتاح', f: (c) => c.say('NPN') >= 1 && c.say('L') >= 1 && c.say('D') >= 1 && c.say('S') >= 1 },
      { ad: 'عندما يكون المفتاح مغلقًا يكون تيار الملف بين 60 و75 mA والترانزستور في الإشباع', f: (c) => { const k = c.anahtar(true); const I = enBuyuk(k, 'L'); return [k.tip('NPN').some((q) => k.r(q).durum === 'doyum') && arasi(I, 0.06, 0.075), olc(I, 'A')]; } },
      { ad: 'عندما يكون المفتاح مفتوحًا لا يمرّ تيار في الملف', f: (c) => { const a = c.anahtar(false); const I = enBuyuk(a, 'L'); return [c.say('S') > 0 && c.say('L') > 0 && I < 1e-3, olc(I, 'A')]; } },
      { ad: "التيار المسحوب من الطرف (من مصدر 3.3 V) أقل من 5 mA", f: (c) => { const k = c.anahtar(true); const p = kaynaklar(k).find((q) => yakin(deger(q), 3.3, 0.02)); const I = p ? akim(k, p) : NaN; return [!!p && I > 1e-5 && I < 0.005, p ? olc(I, 'A') : 'لا يوجد مصدر 3.3 V']; } },
      { ad: 'يوجد ثنائي على التوازي مع الملف ومعكوس', f: (c) => { const k = c.anahtar(true); return k.tip('L').some((l) => tersParalelDiyot(k, l)); } },
    ],
    cozum: { p: [['VCC', 'VCC1', 11, 1, 0, '5'], ['L', 'L1', 11, 5, 1, { v: '100m', rdc: '70' }], ['D', 'D1', 15, 5, 3, { model: '1N4148' }], ['NPN', 'Q1', 10, 9, 0], ['GND', 'GND1', 11, 12, 0],
      ['R', 'R1', 5, 9, 0, '1k'], ['R', 'R2', 8, 12, 1, '10k'], ['GND', 'GND2', 8, 15, 0], ['S', 'S1', 3, 6, 1, true], ['VCC', 'VCC2', 3, 2, 0, '3.3'], ['NOT', 'N1', 19, 5, 0, 'ملف المرحّل']],
    w: [[11, 1, 11, 3], [11, 3, 15, 3], [11, 7, 15, 7], [11, 11, 11, 12], [7, 9, 8, 9], [8, 9, 8, 10], [8, 14, 8, 15], [3, 2, 3, 4], [3, 8, 3, 9]] },
    aciklama: [h`تيار الملف (5 − 0.2) / 70 = 69 mA. معظم أطراف المتحكّمات الدقيقة لا تستطيع إعطاءه؛ فيلزم ترانزستور.`, h`مع β = 100 يكفي تيار قاعدة 0.7 mA على الأقل؛ وللإشباع الآمن يُعطى نحو 2.5 mA: R<sub>B</sub> = (3.3 − 0.7) / 0.0025 ≈ 1 kΩ. ولا يُسحب من الطرف إلا 2.6 mA.`, h`عندما يُطفأ الترانزستور يخمد تيار الملف عبر الثنائي. ولولا الثنائي لظهرت على المجمّع قفزة بعشرات الفولتات قد تتلف الترانزستور.`],
  });

  /* ---------- Dış arayüz ---------- */
  DA.odevBaglam = baglam;
  DA.odevDegerlendir = function (odev, d) {
    const c = baglam(d);
    const kosullar = odev.kosullar.map((k) => {
      let ok = false, olcum = '';
      try {
        const x = k.f(c);
        if (Array.isArray(x)) { ok = !!x[0]; olcum = x[1] || ''; } else ok = !!x;
      } catch (e) { ok = false; }
      return { ad: k.ad, ok, olcum };
    });
    return { kosullar, hepsi: kosullar.length > 0 && kosullar.every((k) => k.ok), tamam: c.tamam, hata: c.tamam ? '' : ((c.s && c.s.hata) || '') };
  };
  DA.devreBul = function (id) {
    if (DA.devreler && DA.devreler[id]) return DA.devreler[id];
    const m = /^odev:(.+)$/.exec(id || '');
    if (m && O[m[1]]) { const o = O[m[1]]; return Object.assign({ id, ad: 'الحل النموذجي: ' + o.ad, aciklama: o.ad }, o.cozum); }
    return null;
  };
})();
