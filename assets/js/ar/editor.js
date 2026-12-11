/* Devre Atölyesi: devre çizim aracı
   Eleman yerleştir, kablola, taşı, döndür; DC çözüm sonuçlarını canlı gör. Çizim tarayıcıda saklanır, bağlantı olarak paylaşılabilir. */
(function () {
  'use strict';
  const DA = window.DA;
  const G = DA.IZGARA;
  const esc = DA.esc;
  const PALET = [
    ['المصادر', ['V', 'VCC', 'GND', 'AC', 'I']],
    ['مكوّنات خاملة', ['R', 'POT', 'C', 'CE', 'L']],
    ['أشباه الموصلات', ['D', 'LED', 'Z', 'NPN', 'PNP', 'NMOS', 'PMOS', 'OPAMP', 'REG']],
    ['أخرى', ['S', 'LAMBA', 'MOTOR', 'NOT']],
  ];
  const kisaAd = { V: 'بطارية', VCC: 'تغذية', GND: 'أرضي', AC: 'مصدر AC', I: 'مصدر تيار', R: 'مقاومة', POT: 'مقاومة متغيرة', C: 'مكثّف', CE: 'مكثّف كهرليّ', L: 'ملف', D: 'ثنائي', LED: 'LED', Z: 'زينر', NPN: 'NPN', PNP: 'PNP', NMOS: 'N-MOSFET', PMOS: 'P-MOSFET', OPAMP: 'Op-amp', REG: 'منظّم جهد', S: 'مفتاح', LAMBA: 'مصباح', MOTOR: 'محرك', NOT: 'ملاحظة' };

  const arasi = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
  const tipler = (d, t) => d.parcalar.filter((p) => p.t === t);
  const GOREVLER = [
    { id: 'led-yak', ad: 'أضئ LED بأمان', metin: 'استخدم تغذية 5 V ومقاومة وLED أحمر. ليكن تيار الـ LED بين 8 و15 mA.', ipucu: 'R = (5 − 2) / 0.01 أي نحو 300 Ω.',
      kontrol: (d, s) => tipler(d, 'LED').some((p) => s.parca[p.id] && arasi(s.parca[p.id].I, 0.008, 0.015)) },
    { id: 'bolucu-33', ad: 'من 5 V إلى 3.3 V', metin: 'باستخدام المقاومات فقط احصل من 5 V على جهد بين 3.2 و3.4 V. ليكن التيار المسحوب من المصدر أقل من 1 mA.', ipucu: 'النسبة 3.3 / 5 = 0.66. يجب أن تساوي R2 / (R1 + R2) هذه النسبة؛ 10 kΩ و20 kΩ بداية جيدة.',
      kontrol: (d, s) => {
        if (d.parcalar.some((p) => !['R', 'V', 'VCC', 'GND', 'NOT', 'POT'].includes(p.t))) return false;
        const akim = d.parcalar.filter((p) => p.t === 'V' || p.t === 'VCC').reduce((t, p) => t + Math.max(0, (s.parca[p.id] || {}).I || 0), 0);
        return akim > 1e-6 && akim < 1e-3 && Array.from(s.gerilim).some((v) => arasi(v, 3.2, 3.4));
      } },
    { id: 'npn-doyum', ad: 'أدخل الترانزستور في الإشباع', metin: 'بدّل LED بترانزستور NPN. ليكن الترانزستور في الإشباع وتيار الـ LED 5 mA على الأقل.', ipucu: 'أعطِ القاعدة 3.3 أو 5 V عبر مقاومة؛ وصِل الـ LED ومقاومته بالمجمّع.',
      kontrol: (d, s) => tipler(d, 'NPN').some((p) => (s.parca[p.id] || {}).durum === 'doyum') && tipler(d, 'LED').some((p) => ((s.parca[p.id] || {}).I || 0) >= 0.005) },
    { id: 'pnp-yuksek', ad: 'PNP في الجانب المرتفع', metin: 'صِل باعث ترانزستور PNP بـ 5 V، وشغّل الـ LED من المجمّع إلى الأرضي. ليكن PNP في الإشباع.', ipucu: 'اسحب القاعدة إلى الأرضي عبر مقاومة.',
      kontrol: (d, s) => tipler(d, 'PNP').some((p) => (s.parca[p.id] || {}).durum === 'doyum') && tipler(d, 'LED').some((p) => ((s.parca[p.id] || {}).I || 0) >= 0.005) },
    { id: 'mosfet-motor', ad: 'محرك بموسفت', metin: 'شغّل محرك 12 V بموسفت قناة N. ليكن الموسفت في التوصيل وتيار المحرك 0.5 A على الأقل.', ipucu: 'المحرك بين 12 V والمصرف (Drain)، والمنبع (Source) إلى الأرضي. أعطِ البوابة 5 V.',
      kontrol: (d, s) => tipler(d, 'NMOS').some((p) => (s.parca[p.id] || {}).durum === 'iletim') && tipler(d, 'MOTOR').some((p) => Math.abs((s.parca[p.id] || {}).I || 0) >= 0.5) },
    { id: 'zener-51', ad: 'منظّم بزينر', metin: 'غذِّ حملًا قدره 1 kΩ من مصدر 12 V عبر مقاومة على التوالي وثنائي زينر 5.1 V. ليكن الزينر في الانهيار وجهد الحمل بين 5 و5.3 V.', ipucu: 'يجب أن يتجه مهبط الزينر (الطرف المخطّط) نحو الجانب الموجب.',
      kontrol: (d, s) => tipler(d, 'Z').some((p) => (s.parca[p.id] || {}).durum === 'kirilma') && tipler(d, 'R').some((p) => arasi(Math.abs((s.parca[p.id] || {}).V || 0), 5, 5.3)) },
    { id: 'kazanc-10', ad: 'كبّر عشر مرات', metin: 'ابنِ بمضخّم عملياتي مضخّمًا غير عاكس كسبه 10، وأعطِ الدخل الموجب جهدًا صغيرًا (مثلًا 0.3 V).', ipucu: 'الكسب 1 + Rf / Rg. Rf = 90 kΩ وRg = 10 kΩ.',
      kontrol: (d, s) => tipler(d, 'OPAMP').some((p) => {
        const r = s.parca[p.id]; const pin = s.ag.parcaPin.get(p) || {}; const vp = s.gerilim[pin['+']];
        return r && r.durum === 'lineer' && Math.abs(vp) > 0.01 && arasi(r.Vo / vp, 9.5, 10.5);
      }) },
  ];
  DA.gorevler = GOREVLER;

  function kopya(d) { return { parcalar: d.parcalar.map((p) => Object.assign({}, p)), kablolar: d.kablolar.map((w) => w.slice()) }; }
  function temizDevre(d) {
    if (!d || !Array.isArray(d.parcalar) || !Array.isArray(d.kablolar)) return null;
    const parcalar = d.parcalar.filter((p) => p && DA.semboller[p.t] && isFinite(p.x) && isFinite(p.y) && p.id).map((p) => Object.assign({}, DA.semboller[p.t].varsayilan, p));
    const kablolar = d.kablolar.filter((w) => Array.isArray(w) && w.length === 4 && w.every(isFinite)).map((w) => w.map(Number));
    return { parcalar, kablolar };
  }
  function kaydir(d, dx, dy) { d.parcalar.forEach((p) => { p.x += dx; p.y += dy; }); d.kablolar.forEach((w) => { w[0] += dx; w[1] += dy; w[2] += dx; w[3] += dy; }); return d; }
  function sinir(d) {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    d.parcalar.forEach((p) => { const k = DA.parcaKutu(p); x1 = Math.min(x1, k[0] / G); y1 = Math.min(y1, k[1] / G); x2 = Math.max(x2, k[2] / G); y2 = Math.max(y2, k[3] / G); });
    d.kablolar.forEach((w) => { x1 = Math.min(x1, w[0], w[2]); y1 = Math.min(y1, w[1], w[3]); x2 = Math.max(x2, w[0], w[2]); y2 = Math.max(y2, w[1], w[3]); });
    return isFinite(x1) ? [x1, y1, x2, y2] : null;
  }
  function ornekYukle(id) {
    const t = DA.devreBul ? DA.devreBul(id) : DA.devreler[id];
    if (!t) return null;
    const d = DA.devreKur(t);
    const b = sinir(d);
    return b ? kaydir(d, 4 - Math.floor(b[0]), 3 - Math.floor(b[1])) : d;
  }
  const b64 = { kodla: (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), coz: (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))) };
  const kucuk = (x, b) => (Math.abs(x) < 1e-9 ? '0' : DA.si(x, b, 3));

  function sayfa(kok, _, q) {
    DA.baslik('رسم الدوائر');
    const st = {
      devre: null, mod: 'sec', yerTip: null, hayalet: { r: 0, m: false }, secili: new Set(), seciliKablo: new Set(), kabloBas: null, imlec: [0, 0],
      surukle: null, kaydirma: null, gecmis: [], ileri: [], sonuc: null, canli: DA.depo.al('da-editor-canli', true), gerilimler: DA.depo.al('da-editor-gerilim', true), akim: DA.depo.al('da-editor-akim', true),
      izgara: { w: 56, h: 36 }, olcek: 1, gorev: null,
    };
    const odevAnahtar = q.get('odev');
    const odevTanim = odevAnahtar && DA.cizimOdevleri ? DA.cizimOdevleri[odevAnahtar] : null;
    const odevDers = odevTanim ? DA.dersBul.apply(null, odevAnahtar.split('/')) : null;
    st.odev = odevTanim ? { anahtar: odevAnahtar, tanim: odevTanim, url: odevDers ? DA.dersAdresi(odevDers.paket, odevDers.ders) : '#/paketler', dersAd: odevDers ? odevDers.ders.ad : '' } : null;
    const ODEV_DEPO = 'da-odev-cizim';
    const depoYaz = () => {
      if (st.odev) { const t = DA.depo.al(ODEV_DEPO, {}) || {}; t[st.odev.anahtar] = st.devre; DA.depo.yaz(ODEV_DEPO, t); } else DA.depo.yaz('da-editor', st.devre);
    };
    let yuklenen = null;
    if (st.odev) yuklenen = temizDevre((DA.depo.al(ODEV_DEPO, {}) || {})[st.odev.anahtar]) || { parcalar: [], kablolar: [] };
    else if (q.get('d')) { try { yuklenen = temizDevre(JSON.parse(b64.coz(q.get('d')))); } catch (e) { yuklenen = null; } }
    if (!yuklenen && q.get('ornek')) yuklenen = ornekYukle(q.get('ornek'));
    if (!yuklenen) yuklenen = temizDevre(DA.depo.al('da-editor', null));
    if (!st.odev && (!yuklenen || (!yuklenen.parcalar.length && !yuklenen.kablolar.length))) yuklenen = ornekYukle('npn-anahtar');
    st.devre = yuklenen;

    const palet = PALET.map(([g, ts]) => '<h3>' + g + '</h3>' + ts.map((t) => '<button type="button" class="palet-oge" data-tip="' + t + '" title="' + esc(DA.semboller[t].ad) + '">' + DA.sembolSvg(t, { pay: 6 }) + '<span>' + kisaAd[t] + '</span></button>').join('')).join('');
    const ornekSec = '<select class="duz" id="ed-ornek" aria-label="حمّل دائرة جاهزة"><option value="">حمّل دائرة جاهزة</option>' + DA.ornekSira.map((id) => '<option value="' + id + '">' + esc(DA.devreler[id].ad) + '</option>').join('') + '</select>';
    kok.innerHTML = '<div class="kap cizim-sayfa"><div class="cizim-bas">' + (st.odev
        ? '<div><h1>واجب الرسم: ' + esc(st.odev.tanim.ad) + '</h1><p><a href="' + st.odev.url + '">' + esc(st.odev.dersAd) + '</a>: واجب هذا الدرس. ابنِ الدائرة؛ تُفحص الشروط في اللوحة الجانبية أثناء رسمك.</p></div>'
        : '<div><h1>رسم الدوائر</h1><p>اختر مكوّنًا وانقر على اللوحة. في وضع السلك اربط الأطراف. تُحَلّ الدائرة بالتيار المستمر (DC) بعد كل تغيير.</p></div>') + ornekSec + '</div>' +
      '<div class="cizim-arac" role="toolbar" aria-label="أدوات الرسم">' +
      '<button type="button" class="arac-dugme" data-mod="sec" title="تحديد ونقل (V)">' + DA.ikon.imlec + 'تحديد <kbd>V</kbd></button>' +
      '<button type="button" class="arac-dugme" data-mod="kablo" title="رسم سلك (W)">' + DA.ikon.kablo + 'سلك <kbd>W</kbd></button><span class="ayrac"></span>' +
      '<button type="button" class="arac-dugme" data-is="dondur" title="تدوير (R)">' + DA.ikon.dondur + 'تدوير <kbd>R</kbd></button>' +
      '<button type="button" class="arac-dugme" data-is="aynala" title="انعكاس (F)">' + DA.ikon.aynala + 'انعكاس</button>' +
      '<button type="button" class="arac-dugme" data-is="sil" title="حذف (Delete)">' + DA.ikon.sil + 'حذف</button><span class="ayrac"></span>' +
      '<button type="button" class="arac-dugme" data-is="geri" title="تراجع (Ctrl+Z)" aria-label="تراجع">' + DA.ikon.geri + '</button>' +
      '<button type="button" class="arac-dugme" data-is="ileri" title="إعادة (Ctrl+Y)" aria-label="إعادة">' + DA.ikon.ileri + '</button>' +
      '<button type="button" class="arac-dugme" data-is="temizle" title="احذف الكل">' + DA.ikon.temizle + 'مسح الكل</button><span class="ayrac"></span>' +
      '<button type="button" class="arac-dugme" data-is="kucult" aria-label="تصغير" title="تصغير">−</button><button type="button" class="arac-dugme" data-is="buyut" aria-label="تكبير" title="تكبير">+</button><span class="ayrac"></span>' +
      '<label class="arac-dugme"><input type="checkbox" id="ed-canli"' + (st.canli ? ' checked' : '') + '> حلّ مباشر</label>' +
      '<label class="arac-dugme"><input type="checkbox" id="ed-gerilim"' + (st.gerilimler ? ' checked' : '') + '> جهود العقد</label>' +
      '<label class="arac-dugme" title="إظهار اتجاه التيار ومقداره في الأسلاك بنقاط متحركة"><input type="checkbox" id="ed-akim"' + (st.akim ? ' checked' : '') + '> سريان التيار</label>' +
      '<button type="button" class="arac-dugme coz" data-is="coz">' + DA.ikon.oynat + 'حلّ</button><span class="ayrac"></span>' +
      '<button type="button" class="arac-dugme" data-is="svg">' + DA.ikon.indir + 'SVG</button><button type="button" class="arac-dugme" data-is="png">' + DA.ikon.indir + 'PNG</button>' +
      '<button type="button" class="arac-dugme" data-is="json" title="احفظ الدائرة في ملف">' + DA.ikon.kaydet + 'حفظ</button>' +
      '<label class="arac-dugme" title="افتح ملف دائرة محفوظًا">فتح<input type="file" id="ed-dosya" accept=".json,application/json" class="gizli"></label>' +
      '<button type="button" class="arac-dugme" data-is="paylas" title="انسخ الدائرة رابطًا">انسخ الرابط</button></div>' +
      '<div class="cizim-govde"><div class="cizim-palet" aria-label="لوحة المكوّنات">' + palet + '</div>' +
      '<div><div class="cizim-tuval" id="ed-tuval" tabindex="0" aria-label="منطقة الرسم"></div><div class="cizim-durum" id="ed-durum"></div></div>' +
      '<div class="cizim-panel" id="ed-panel"><div id="ed-odev"></div><div id="ed-ozellik"></div><div id="ed-sonuc"></div><div id="ed-gorev"></div></div></div></div>';

    const tuval = DA.$('#ed-tuval', kok), durum = DA.$('#ed-durum', kok), panelOz = DA.$('#ed-ozellik', kok), panelSon = DA.$('#ed-sonuc', kok), panelGor = DA.$('#ed-gorev', kok), panelOdev = DA.$('#ed-odev', kok);
    if (tuval.clientWidth && tuval.clientWidth < 600) st.olcek = 0.75;

    const bul = (id) => st.devre.parcalar.find((p) => p.id === id);
    function yeniAd(t) {
      const on = DA.semboller[t].on;
      let n = 1;
      const re = new RegExp('^' + on + '(\\d+)$');
      st.devre.parcalar.forEach((p) => { const m = String(p.id).match(re); if (m) n = Math.max(n, +m[1] + 1); });
      return on + n;
    }
    function kaydet() { st.gecmis.push(JSON.stringify(st.devre)); if (st.gecmis.length > 80) st.gecmis.shift(); st.ileri = []; }
    function geriAl() { if (!st.gecmis.length) return; st.ileri.push(JSON.stringify(st.devre)); st.devre = JSON.parse(st.gecmis.pop()); st.secili.clear(); st.seciliKablo.clear(); degisti(true); }
    function yinele() { if (!st.ileri.length) return; st.gecmis.push(JSON.stringify(st.devre)); st.devre = JSON.parse(st.ileri.pop()); st.secili.clear(); st.seciliKablo.clear(); degisti(true); }

    function coz() {
      const kaynak = st.devre.parcalar.some((p) => ['V', 'VCC', 'I', 'AC'].includes(p.t));
      st.sonuc = kaynak ? DA.coz(st.devre) : null;
    }
    function degisti(panelDe) {
      if (st.canli) coz();
      depoYaz();
      ciz();
      if (panelDe) ozellikCiz();
      sonucCiz();
    }

    /* ---------- Çizim ---------- */
    function onizleme() {
      let s = '';
      const [ix, iy] = st.imlec;
      if (st.mod === 'kablo') {
        s += '<circle class="imlec" cx="' + ix * G + '" cy="' + iy * G + '" r="6"/>';
        if (st.kabloBas) {
          const [x1, y1] = st.kabloBas;
          const yatay = Math.abs(ix - x1) >= Math.abs(iy - y1);
          const kx = yatay ? ix : x1, ky = yatay ? y1 : iy;
          s += '<path class="onizleme" d="M' + x1 * G + ' ' + y1 * G + 'L' + kx * G + ' ' + ky * G + 'L' + ix * G + ' ' + iy * G + '"/>';
        }
      } else if (st.mod === 'yerlestir' && st.yerTip) {
        const sm = DA.semboller[st.yerTip];
        const p = Object.assign({ t: st.yerTip, x: ix, y: iy, r: st.hayalet.r, m: st.hayalet.m }, sm.varsayilan);
        s += '<g class="hayalet" transform="translate(' + ix * G + ',' + iy * G + ') rotate(' + 90 * p.r + ')' + (p.m ? ' scale(-1,1)' : '') + '">' + sm.ciz(p) + '</g>';
      }
      return s;
    }
    function ciz() {
      tuval.innerHTML = DA.cizimSvg(st.devre, {
        editor: true, izgara: st.izgara, olcek: st.olcek, secili: st.secili, seciliKablo: st.seciliKablo, sonuc: st.canli ? st.sonuc : null,
        gerilimler: st.gerilimler, akim: st.akim, bosGoster: true, ekstra: onizleme(), etiket: 'منطقة رسم الدائرة',
      });
      const ipucu = {
        sec: 'تحديد: انقر على مكوّن واسحبه. اسحب المساحة الفارغة للتمرير. النقر المزدوج يفتح المفتاح ويغلقه.',
        kablo: st.kabloBas ? 'السلك: انقر لعمل زاوية. ينتهي عند الوصول إلى طرف أو سلك. Esc أو النقر المزدوج ينهيه.' : 'السلك: انقر على نقطة البداية. تستقر الأسلاك على نقاط الشبكة.',
        yerlestir: (st.yerTip ? DA.semboller[st.yerTip].ad : '') + ': انقر لوضعه. R للتدوير، F للانعكاس، Esc للإلغاء.',
      }[st.mod];
      durum.innerHTML = '<span>' + ipucu + '</span><span style="margin-inline-start:auto">x ' + st.imlec[0] + ', y ' + st.imlec[1] + '</span>';
      DA.$$('[data-mod]', kok).forEach((b) => b.classList.toggle('aktif', b.dataset.mod === st.mod));
      DA.$$('.palet-oge', kok).forEach((b) => b.classList.toggle('aktif', st.mod === 'yerlestir' && b.dataset.tip === st.yerTip));
    }

    /* ---------- Panel: özellikler ---------- */
    function ozellikCiz() {
      if (st.secili.size !== 1) {
        panelOz.innerHTML = st.secili.size > 1
          ? '<div class="panel-bolum"><h3>' + st.secili.size + ' مكوّنات محددة</h3><p>دوّرها بـ R، واحذفها بـ Delete، واسحبها لنقلها.</p></div>'
          : st.seciliKablo.size ? '<div class="panel-bolum"><h3>سلك محدد</h3><p>يمكنك حذفه بمفتاح Delete أو بزر الحذف.</p></div>'
            : '<div class="panel-bolum"><h3>البداية</h3><p>اختر مكوّنًا من اليمين وانقر على اللوحة. ثم انتقل إلى وضع السلك واربط الأطراف. لا تنسَ إضافة أرضي (GND).</p><p>عند النقر على مكوّن يمكنك تغيير قيمته من هنا.</p></div>';
        return;
      }
      const p = bul(Array.from(st.secili)[0]);
      if (!p) { panelOz.innerHTML = ''; return; }
      const sm = DA.semboller[p.t];
      let h = '<div class="panel-bolum"><h3>' + esc(sm.ad) + '</h3>';
      if (p.t !== 'GND') h += '<div class="ozellik"><label for="oz-id">الاسم</label><input id="oz-id" value="' + esc(p.id) + '" maxlength="8"></div>';
      for (const o of sm.ozellikler) {
        const id = 'oz-' + o.k;
        if (o.tip === 'secim') h += '<div class="ozellik"><label for="' + id + '">' + o.ad + '</label><select id="' + id + '" data-k="' + o.k + '">' + o.secenekler.map(([v, a]) => '<option value="' + v + '"' + (p[o.k] === v ? ' selected' : '') + '>' + a + '</option>').join('') + '</select></div>';
        else if (o.tip === 'onay') h += '<div class="ozellik"><label for="' + id + '">' + o.ad + '</label><input type="checkbox" id="' + id + '" data-k="' + o.k + '"' + (p[o.k] ? ' checked' : '') + ' style="width:auto"></div>';
        else if (o.tip === 'surgu') h += '<div class="ozellik"><label for="' + id + '">' + o.ad + '</label><input type="range" min="0" max="1" step="0.01" id="' + id + '" data-k="' + o.k + '" value="' + (+p[o.k] || 0) + '"></div>';
        else h += '<div class="ozellik"><label for="' + id + '">' + o.ad + (o.birim ? ' (' + o.birim + ')' : '') + '</label><input id="' + id + '" data-k="' + o.k + '" data-metin="' + (o.tip === 'metin' ? 1 : 0) + '" value="' + esc(String(p[o.k] === undefined ? '' : p[o.k]).replace('.', ',')) + '" autocomplete="off"></div>';
      }
      h += '<div class="dugme-sira"><button type="button" class="dugme kucuk ikincil" data-is="dondur">تدوير</button><button type="button" class="dugme kucuk ikincil" data-is="aynala">انعكاس</button><button type="button" class="dugme kucuk ikincil" data-is="sil">حذف</button>' +
        (p.t === 'S' ? '<button type="button" class="dugme kucuk" data-is="anahtar">' + (p.kapali ? 'افتح المفتاح' : 'أغلق المفتاح') + '</button>' : '') + '</div></div>';
      panelOz.innerHTML = h;
      const idGir = DA.$('#oz-id', panelOz);
      if (idGir) idGir.addEventListener('change', () => {
        const yeni = idGir.value.trim().replace(/\s+/g, '');
        if (!yeni || st.devre.parcalar.some((x) => x !== p && x.id === yeni)) { idGir.value = p.id; DA.bildir('هذا الاسم فارغ أو مستخدم لمكوّن آخر'); return; }
        kaydet(); st.secili.delete(p.id); p.id = yeni; st.secili.add(yeni); degisti(false);
      });
      let kayitliDeger = false;
      DA.$$('[data-k]', panelOz).forEach((el) => {
        const olay = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(olay, () => {
          if (!kayitliDeger) { kaydet(); kayitliDeger = true; }
          const k = el.dataset.k;
          if (el.type === 'checkbox') p[k] = el.checked;
          else if (el.type === 'range') p[k] = +el.value;
          else if (el.tagName === 'SELECT') p[k] = el.value;
          else {
            const v = el.value.trim();
            if (el.dataset.metin === '1') p[k] = v;
            else { const x = DA.oku(v); el.style.borderColor = isFinite(x) ? '' : 'var(--hata)'; if (!isFinite(x)) return; p[k] = String(x); }
          }
          degisti(el.type === 'checkbox');
        });
        el.addEventListener('blur', () => { kayitliDeger = false; });
      });
    }

    /* ---------- Panel: sonuçlar ---------- */
    function satir(p, r) {
      const d = DA.durumAdi;
      const rz = (txt, renk) => '<span class="rozet ' + renk + '">' + txt + '</span>';
      switch (p.t) {
        case 'R': case 'L': case 'LAMBA': case 'MOTOR': return ['V = ' + kucuk(r.V, 'V') + ', I = ' + kucuk(r.I, 'A'), 'P = ' + kucuk(Math.abs(r.P), 'W')];
        case 'POT': return ['I = ' + kucuk(r.I1w, 'A'), 'P = ' + kucuk(r.P, 'W')];
        case 'S': return [p.kapali ? 'I = ' + kucuk(r.I, 'A') : 'V = ' + kucuk(r.V, 'V'), p.kapali ? rz('مغلق', 'yesil') : rz('مفتوح', '')];
        case 'C': case 'CE': return ['V = ' + kucuk(r.V, 'V'), 'لا تيار في DC'];
        case 'V': case 'VCC': case 'AC': return ['التيار المُعطى ' + kucuk(r.I, 'A'), 'P = ' + kucuk(r.P, 'W')];
        case 'I': return ['V = ' + kucuk(r.V, 'V'), ''];
        case 'D': case 'LED': case 'Z': return ['V = ' + kucuk(r.V, 'V') + ', I = ' + kucuk(r.I, 'A'), rz(d[r.durum], r.durum === 'kesim' ? '' : 'yesil')];
        case 'NPN': case 'PNP': return ['IB = ' + kucuk(r.IB, 'A') + ', IC = ' + kucuk(r.IC, 'A') + ', ' + (p.t === 'NPN' ? 'VCE' : 'VEC') + ' = ' + kucuk(r.VCE, 'V'), rz(d[r.durum], r.durum === 'doyum' ? 'yesil' : r.durum === 'aktif' ? 'sari' : '')];
        case 'NMOS': case 'PMOS': return [(p.t === 'NMOS' ? 'VGS' : 'VSG') + ' = ' + kucuk(r.VGS, 'V') + ', ID = ' + kucuk(r.ID, 'A'), rz(d[r.durum], r.durum === 'iletim' ? 'yesil' : '')];
        case 'OPAMP': return ['Vout = ' + kucuk(r.Vo, 'V'), rz(d[r.durum], r.durum === 'lineer' ? 'yesil' : 'sari')];
        case 'REG': return ['Vout = ' + kucuk(r.Vout, 'V') + ', I = ' + kucuk(r.I, 'A') + ', P = ' + kucuk(r.P, 'W'), rz(d[r.durum], r.durum === 'regule' ? 'yesil' : 'kirmizi')];
        default: return ['', ''];
      }
    }
    function sonucCiz() {
      let h = '<div class="panel-bolum"><h3>الحل</h3>';
      if (!st.canli) h += '<p>الحل المباشر متوقف. اضغط زر «حلّ» لرؤية النتائج.</p>';
      else if (!st.sonuc) h += '<p>لحلّ الدائرة يجب أن يكون فيها مصدر واحد على الأقل (بطارية أو تغذية أو مصدر تيار).</p>';
      else if (!st.sonuc.tamam) h += '<p class="panel-mesaj hata">' + st.sonuc.hata + '</p>';
      else {
        const s = st.sonuc;
        const uy = s.uyarilar.filter((u) => !u.bos);
        const bos = s.uyarilar.filter((u) => u.bos);
        h += uy.map((u) => '<p class="panel-mesaj ' + (u.tur === 'hata' ? 'hata' : u.tur === 'uyari' ? 'uyari' : '') + '">' + esc(u.metin) + '</p>').join('');
        if (bos.length) h += '<p class="panel-mesaj">' + bos.length + ' من الأطراف غير موصولة (الحلقات الحمراء). لا يمرّ تيار في الأطراف غير الموصولة.</p>';
        const sec = st.secili.size === 1 ? Array.from(st.secili)[0] : null;
        const sirali = st.devre.parcalar.filter((p) => s.parca[p.id] && p.t !== 'GND' && p.t !== 'NOT').sort((a, b) => (a.id === sec ? -1 : b.id === sec ? 1 : String(a.id).localeCompare(String(b.id), DA.dil, { numeric: true })));
        if (st.akim) h += '<p class="akis-aciklama"><span><i class="n"></i>التيار (من الموجب إلى السالب)؛ النقطة الأسرع تعني تيارًا أكبر</span><span><i style="background:#D63B2A"></i>جهد مرتفع</span><span><i style="background:currentColor;opacity:.6"></i>0 V</span><span><i style="background:#2F6BDE"></i>جهد سالب</span></p>';
        h += '<table class="sonuc-tablo"><thead><tr><th>المكوّن</th><th>القيم</th><th>الحالة</th></tr></thead><tbody>' +
          sirali.map((p) => { const [a, b] = satir(p, s.parca[p.id]); return '<tr' + (p.id === sec ? ' style="background:var(--vurgu-zemin)"' : '') + '><td><b>' + esc(p.id) + '</b></td><td>' + a + '</td><td class="dur">' + b + '</td></tr>'; }).join('') + '</tbody></table>';
      }
      h += '</div>';
      panelSon.innerHTML = h;
      gorevCiz();
    }
    function odevCiz() {
      if (!st.odev) { panelOdev.innerHTML = ''; return; }
      const o = st.odev.tanim;
      const r = DA.odevDegerlendir(o, st.devre);
      const onceden = DA.ilerleme.gorev('ders:' + st.odev.anahtar);
      const ornek = ornekYukle('odev:' + st.odev.anahtar);
      const kopya = !!ornek && JSON.stringify(ornek) === JSON.stringify(st.devre);
      panelOdev.innerHTML = '<div class="panel-bolum odev-panel' + (r.hepsi ? ' basarili' : '') + '"><h3>الواجب: ' + esc(o.ad) + '</h3><div class="odev-panel-metin">' + o.metin + '</div>' +
        '<h4>الشروط</h4><ul class="kosul-liste canli">' + r.kosullar.map((x) => '<li class="' + (x.ok ? 'ok' : 'yok') + '"><span class="kosul-isaret" aria-hidden="true">' + (x.ok ? '✓' : '') + '</span><span>' + x.ad +
          (x.olcum ? ' <small>(' + esc(x.olcum) + ')</small>' : '') + '<span class="gizli">: ' + (x.ok ? 'تحقق' : 'لم يتحقق بعد') + '</span></span></li>').join('') + '</ul>' +
        (r.hepsi ? (kopya && !onceden ? '<p class="panel-mesaj">هذا هو الحل النموذجي نفسه. لكي يُحتسب الواجب مكتملًا ابنِ الدائرة بنفسك، أو عدّل المثال مع بقاء الشروط محققة.</p>' : '<p class="panel-mesaj iyi">تحققت كل الشروط. اكتمل الواجب.</p>') : '') +
        '<details class="ipucu-kutu"><summary>تلميح</summary><p>' + o.ipucu + '</p></details>' +
        '<p class="dugme-sira"><a class="dugme kucuk ikincil" href="' + st.odev.url + '?b=b-cizim">العودة إلى الدرس</a><button type="button" class="dugme kucuk ikincil" data-odev-cozum>حمّل الحل النموذجي</button></p></div>';
      if (r.hepsi && !onceden && !kopya) { DA.ilerleme.gorev('ders:' + st.odev.anahtar, true); DA.bildir('اكتمل الواجب: ' + o.ad); }
    }
    panelOdev.addEventListener('click', (e) => {
      const b = e.target.closest('[data-odev-cozum]');
      if (!b || !st.odev) return;
      if (!b.dataset.onay) { b.dataset.onay = '1'; b.textContent = 'سيتغيّر رسمك (يمكنك الرجوع بالتراجع). اضغط مرة أخرى للتحميل'; return; }
      const d = ornekYukle('odev:' + st.odev.anahtar);
      if (!d) return;
      kaydet(); st.devre = d; st.secili.clear(); st.seciliKablo.clear(); degisti(true);
      DA.bildir('حُمّل الحل النموذجي');
    });
    function gorevCiz() {
      odevCiz();
      if (st.odev) { panelGor.innerHTML = ''; return; }
      let h = '<div class="panel-bolum"><h3>مهام الدوائر</h3><p>اختر مهمة، وابنِ الدائرة، ثم افحصها.</p>';
      h += GOREVLER.map((g) => {
        const tamam = DA.ilerleme.gorev(g.id);
        const aktif = st.gorev === g.id;
        return '<div class="gorev' + (tamam ? ' tamam' : '') + '"><b>' + (tamam ? '✓ ' : '') + g.ad + '</b>' + (aktif ? '<p>' + g.metin + '</p><p><small>تلميح: ' + g.ipucu + '</small></p><button type="button" class="dugme kucuk" data-kontrol="' + g.id + '">افحص</button> <span class="gorev-sonuc" aria-live="polite"></span>' : '<p>' + g.metin.split('. ')[0] + '.</p><button type="button" class="dugme kucuk ikincil" data-gorev="' + g.id + '">اختر هذه المهمة</button>') + '</div>';
      }).join('');
      panelGor.innerHTML = h + '</div>';
    }
    panelGor.addEventListener('click', (e) => {
      const g = e.target.closest('[data-gorev]');
      if (g) { st.gorev = g.dataset.gorev; gorevCiz(); return; }
      const k = e.target.closest('[data-kontrol]');
      if (k) {
        const gorev = GOREVLER.find((x) => x.id === k.dataset.kontrol);
        if (!st.sonuc) coz();
        const s = st.sonuc;
        const out = k.parentElement.querySelector('.gorev-sonuc');
        if (!s || !s.tamam) { out.textContent = 'تعذّر حلّ الدائرة؛ أصلح الأخطاء أولًا.'; return; }
        let basari = false;
        try { basari = gorev.kontrol(st.devre, s); } catch (err) { basari = false; }
        if (basari) { DA.ilerleme.gorev(gorev.id, true); DA.bildir('اكتملت المهمة: ' + gorev.ad); gorevCiz(); }
        else out.textContent = 'ليس بعد. راجع الشروط وجدول النتائج.';
      }
    });

    /* ---------- İşlemler ---------- */
    function yerlestir(x, y) {
      const sm = DA.semboller[st.yerTip];
      kaydet();
      const p = Object.assign({ t: st.yerTip, id: yeniAd(st.yerTip), x, y, r: st.hayalet.r, m: st.hayalet.m }, JSON.parse(JSON.stringify(sm.varsayilan)));
      st.devre.parcalar.push(p);
      st.secili = new Set([p.id]); st.seciliKablo.clear();
      degisti(true);
    }
    function noktaBagli(x, y) {
      const k = x + ',' + y;
      for (const p of st.devre.parcalar) for (const c of Object.values(DA.pinKonumlari(p))) if (c[0] + ',' + c[1] === k) return true;
      for (const w of st.devre.kablolar) {
        if ((w[0] === x && w[1] === y) || (w[2] === x && w[3] === y)) return true;
        if ((w[2] - w[0]) * (y - w[1]) - (w[3] - w[1]) * (x - w[0]) === 0 && x >= Math.min(w[0], w[2]) && x <= Math.max(w[0], w[2]) && y >= Math.min(w[1], w[3]) && y <= Math.max(w[1], w[3])) return true;
      }
      return false;
    }
    function kabloTik(x, y) {
      if (!st.kabloBas) { st.kabloBas = [x, y]; ciz(); return; }
      const [x1, y1] = st.kabloBas;
      if (x1 === x && y1 === y) { st.kabloBas = null; ciz(); return; }
      const bitir = noktaBagli(x, y);
      kaydet();
      if (x1 === x || y1 === y) st.devre.kablolar.push([x1, y1, x, y]);
      else if (Math.abs(x - x1) >= Math.abs(y - y1)) st.devre.kablolar.push([x1, y1, x, y1], [x, y1, x, y]);
      else st.devre.kablolar.push([x1, y1, x1, y], [x1, y, x, y]);
      st.kabloBas = bitir ? null : [x, y];
      degisti(false);
    }
    function pinTasi(p, eski) {
      const yeni = DA.pinKonumlari(p);
      for (const ad in eski) {
        const [ox, oy] = eski[ad], [nx, ny] = yeni[ad];
        st.devre.kablolar.forEach((w) => { if (w[0] === ox && w[1] === oy) { w[0] = nx; w[1] = ny; } if (w[2] === ox && w[3] === oy) { w[2] = nx; w[3] = ny; } });
      }
    }
    function dondur() {
      if (st.mod === 'yerlestir') { st.hayalet.r = (st.hayalet.r + 1) % 4; ciz(); return; }
      if (!st.secili.size) return;
      kaydet();
      st.secili.forEach((id) => { const p = bul(id); if (!p) return; const eski = DA.pinKonumlari(p); p.r = ((p.r || 0) + 1) % 4; pinTasi(p, eski); });
      degisti(false);
    }
    function aynala() {
      if (st.mod === 'yerlestir') { st.hayalet.m = !st.hayalet.m; ciz(); return; }
      if (!st.secili.size) return;
      kaydet();
      st.secili.forEach((id) => { const p = bul(id); if (!p) return; const eski = DA.pinKonumlari(p); p.m = !p.m; pinTasi(p, eski); });
      degisti(false);
    }
    function sil() {
      if (!st.secili.size && !st.seciliKablo.size) return;
      kaydet();
      st.devre.parcalar = st.devre.parcalar.filter((p) => !st.secili.has(p.id));
      st.devre.kablolar = st.devre.kablolar.filter((_, i) => !st.seciliKablo.has(i));
      st.secili.clear(); st.seciliKablo.clear();
      degisti(true);
    }
    function anahtar(p) { kaydet(); p.kapali = !p.kapali; degisti(true); }
    function modSec(m, tip) {
      st.mod = m; st.yerTip = tip || null; st.kabloBas = null;
      if (m === 'yerlestir') { st.hayalet = { r: tip === 'V' || tip === 'LED' || tip === 'D' ? 1 : 0, m: false }; st.secili.clear(); st.seciliKablo.clear(); ozellikCiz(); }
      tuval.style.cursor = m === 'sec' ? '' : 'crosshair';
      ciz();
    }
    function yakinlas(k) { st.olcek = Math.max(0.4, Math.min(2, Math.round((st.olcek * k) * 100) / 100)); ciz(); }
    function svgMetni(sonuclu) {
      let svg = DA.cizimSvg(st.devre, { sonuc: sonuclu ? st.sonuc : null, gerilimler: st.gerilimler, pay: 24 });
      svg = svg.replace(/^<svg([^>]*)>/, (m, a) => '<svg' + a + ' style="background:#fff">' + DA.disaAktarStili());
      return svg;
    }
    function indirSvg() { DA.indir('devre.svg', svgMetni(true), 'image/svg+xml'); }
    function indirPng() {
      const svg = svgMetni(true);
      const vb = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
      const img = new Image();
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = Math.ceil(vb[2] * 2); c.height = Math.ceil(vb[3] * 2);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => { if (b) DA.indir('devre.png', b); }, 'image/png');
      };
      img.onerror = () => { URL.revokeObjectURL(url); DA.bildir('تعذّر إنشاء PNG؛ جرّب التنزيل بصيغة SVG'); };
      img.src = url;
    }
    function paylas() {
      const url = location.href.split('#')[0] + '#/cizim?d=' + b64.kodla(JSON.stringify(st.devre));
      const bitti = () => DA.bildir('نُسخ الرابط');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(bitti, () => window.prompt('انسخ الرابط:', url));
      else window.prompt('انسخ الرابط:', url);
    }
    function isYap(is) {
      switch (is) {
        case 'dondur': dondur(); break;
        case 'aynala': aynala(); break;
        case 'sil': sil(); break;
        case 'geri': geriAl(); break;
        case 'ileri': yinele(); break;
        case 'temizle': if (st.devre.parcalar.length || st.devre.kablolar.length) { kaydet(); st.devre = { parcalar: [], kablolar: [] }; st.secili.clear(); st.seciliKablo.clear(); st.sonuc = null; degisti(true); DA.bildir('مُسحت اللوحة؛ يمكنك استعادتها بالتراجع'); } break;
        case 'kucult': yakinlas(1 / 1.2); break;
        case 'buyut': yakinlas(1.2); break;
        case 'coz': coz(); ciz(); sonucCiz(); break;
        case 'svg': indirSvg(); break;
        case 'png': indirPng(); break;
        case 'json': DA.indir('devre.json', JSON.stringify(st.devre, null, 1), 'application/json'); break;
        case 'paylas': paylas(); break;
        case 'anahtar': { const p = bul(Array.from(st.secili)[0]); if (p && p.t === 'S') anahtar(p); break; }
        default: break;
      }
    }

    /* ---------- Olaylar ---------- */
    kok.addEventListener('click', (e) => {
      const b = e.target.closest('[data-is]');
      if (b) { isYap(b.dataset.is); return; }
      const m = e.target.closest('[data-mod]');
      if (m) { modSec(m.dataset.mod); return; }
      const pal = e.target.closest('.palet-oge');
      if (pal) { if (st.mod === 'yerlestir' && st.yerTip === pal.dataset.tip) modSec('sec'); else modSec('yerlestir', pal.dataset.tip); tuval.focus({ preventScroll: true }); }
    });
    DA.$('#ed-ornek', kok).addEventListener('change', (e) => {
      const id = e.target.value; if (!id) return;
      kaydet(); st.devre = ornekYukle(id); st.secili.clear(); st.seciliKablo.clear(); modSec('sec'); degisti(true);
      e.target.value = ''; tuval.scrollTo(0, 0);
      DA.bildir(DA.devreler[id].ad + ' (تم التحميل)');
    });
    DA.$('#ed-canli', kok).addEventListener('change', (e) => { st.canli = e.target.checked; DA.depo.yaz('da-editor-canli', st.canli); if (st.canli) coz(); ciz(); sonucCiz(); });
    DA.$('#ed-akim', kok).addEventListener('change', (e) => { st.akim = e.target.checked; DA.depo.yaz('da-editor-akim', st.akim); ciz(); sonucCiz(); });
    DA.$('#ed-gerilim', kok).addEventListener('change', (e) => { st.gerilimler = e.target.checked; DA.depo.yaz('da-editor-gerilim', st.gerilimler); ciz(); });
    DA.$('#ed-dosya', kok).addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { const d = temizDevre(JSON.parse(r.result)); if (!d) throw new Error('biçim'); kaydet(); st.devre = d; st.secili.clear(); st.seciliKablo.clear(); degisti(true); DA.bildir('فُتحت الدائرة'); } catch (err) { DA.bildir('هذا الملف ليس رسمًا من ورشة الدوائر'); } };
      r.readAsText(f);
      e.target.value = '';
    });

    function nokta(e) {
      const svg = tuval.querySelector('svg');
      const m = svg && svg.getScreenCTM();
      if (!m) return st.imlec;
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(m.inverse());
      return [Math.max(0, Math.min(st.izgara.w, Math.round(p.x / G))), Math.max(0, Math.min(st.izgara.h, Math.round(p.y / G)))];
    }
    let sonTik = 0;
    tuval.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return;
      const [x, y] = nokta(e);
      st.imlec = [x, y];
      if (st.mod === 'yerlestir') { yerlestir(x, y); if (!e.shiftKey) modSec('sec'); return; }
      if (st.mod === 'kablo') {
        const simdi = Date.now();
        if (simdi - sonTik < 300 && st.kabloBas && st.kabloBas[0] === x && st.kabloBas[1] === y) { st.kabloBas = null; ciz(); sonTik = 0; return; }
        sonTik = simdi;
        kabloTik(x, y); return;
      }
      const g = e.target.closest('.parca');
      const k = e.target.closest('.kablo-isabet');
      if (g) {
        const id = g.dataset.id;
        /* Çift tıklama (dokunmatikte çift dokunma): anahtarı aç/kapat ya da değeri düzenle */
        const simdi = Date.now();
        if (!e.shiftKey && st.sonParca && st.sonParca.id === id && simdi - st.sonParca.t < 400) {
          st.sonParca = null;
          const p = bul(id);
          if (p && p.t === 'S') anahtar(p);
          else { const ilk = DA.$('[data-k]', panelOz); if (ilk) ilk.focus(); }
          return;
        }
        st.sonParca = { id, t: simdi };
        if (e.shiftKey) { if (st.secili.has(id)) st.secili.delete(id); else st.secili.add(id); }
        else if (!st.secili.has(id)) { st.secili = new Set([id]); }
        st.seciliKablo.clear();
        const ids = Array.from(st.secili);
        const pinler = new Set();
        ids.forEach((i) => { const p = bul(i); if (p) Object.values(DA.pinKonumlari(p)).forEach((c) => pinler.add(c[0] + ',' + c[1])); });
        const bagli = [];
        st.devre.kablolar.forEach((w, i) => { if (pinler.has(w[0] + ',' + w[1])) bagli.push([i, 0, w[0], w[1]]); if (pinler.has(w[2] + ',' + w[3])) bagli.push([i, 1, w[2], w[3]]); });
        st.surukle = { ids, bas: [x, y], orj: ids.map((i) => { const p = bul(i); return [p.x, p.y]; }), bagli, kayit: JSON.stringify(st.devre), oynadi: false };
        tuval.setPointerCapture(e.pointerId);
        ciz(); ozellikCiz(); sonucCiz();
      } else if (k) {
        const i = +k.dataset.k;
        if (e.shiftKey) { if (st.seciliKablo.has(i)) st.seciliKablo.delete(i); else st.seciliKablo.add(i); } else { st.seciliKablo = new Set([i]); st.secili.clear(); }
        ciz(); ozellikCiz(); sonucCiz();
      } else {
        st.kaydirma = { x: e.clientX, y: e.clientY, sl: tuval.scrollLeft, st: tuval.scrollTop, oynadi: false };
        tuval.setPointerCapture(e.pointerId);
      }
    });
    tuval.addEventListener('pointermove', (e) => {
      if (st.kaydirma) {
        const dx = e.clientX - st.kaydirma.x, dy = e.clientY - st.kaydirma.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) st.kaydirma.oynadi = true;
        tuval.scrollLeft = st.kaydirma.sl - dx; tuval.scrollTop = st.kaydirma.st - dy;
        return;
      }
      const [x, y] = nokta(e);
      if (x === st.imlec[0] && y === st.imlec[1]) return;
      st.imlec = [x, y];
      if (st.surukle) {
        const s = st.surukle, dx = x - s.bas[0], dy = y - s.bas[1];
        s.oynadi = true;
        s.ids.forEach((id, i) => { const p = bul(id); if (p) { p.x = s.orj[i][0] + dx; p.y = s.orj[i][1] + dy; } });
        s.bagli.forEach(([wi, uc, ox, oy]) => { const w = st.devre.kablolar[wi]; if (!w) return; if (uc === 0) { w[0] = ox + dx; w[1] = oy + dy; } else { w[2] = ox + dx; w[3] = oy + dy; } });
        st.sonuc = st.canli ? DA.coz(st.devre) : st.sonuc;
      }
      ciz();
    });
    const birak = () => {
      if (st.surukle) {
        if (st.surukle.oynadi) { st.gecmis.push(st.surukle.kayit); st.ileri = []; degisti(false); }
        st.surukle = null;
      }
      if (st.kaydirma) {
        if (!st.kaydirma.oynadi && (st.secili.size || st.seciliKablo.size)) { st.secili.clear(); st.seciliKablo.clear(); ciz(); ozellikCiz(); sonucCiz(); }
        st.kaydirma = null;
      }
    };
    tuval.addEventListener('pointerup', birak);
    tuval.addEventListener('pointercancel', birak);
    tuval.addEventListener('contextmenu', (e) => { if (st.mod !== 'sec') { e.preventDefault(); modSec('sec'); } });
    tuval.addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); yakinlas(e.deltaY < 0 ? 1.1 : 1 / 1.1); } }, { passive: false });

    const tus = (e) => {
      const yaziyor = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
      if (yaziyor || !document.body.contains(tuval) || !DA.$('#arama').hidden) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) yinele(); else geriAl(); return; }
      if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); yinele(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k === 'r') dondur();
      else if (k === 'f') aynala();
      else if (k === 'w') modSec('kablo');
      else if (k === 'v') modSec('sec');
      else if (k === 'delete' || k === 'backspace') { e.preventDefault(); sil(); }
      else if (k === 'escape') { if (st.kabloBas) { st.kabloBas = null; ciz(); } else if (st.mod !== 'sec') modSec('sec'); else { st.secili.clear(); st.seciliKablo.clear(); ciz(); ozellikCiz(); sonucCiz(); } }
      else if (k.startsWith('arrow') && st.secili.size) {
        e.preventDefault();
        const dx = k === 'arrowleft' ? -1 : k === 'arrowright' ? 1 : 0, dy = k === 'arrowup' ? -1 : k === 'arrowdown' ? 1 : 0;
        kaydet();
        st.secili.forEach((id) => { const p = bul(id); if (!p) return; const eski = DA.pinKonumlari(p); p.x += dx; p.y += dy; pinTasi(p, eski); });
        degisti(false);
      }
    };
    document.addEventListener('keydown', tus);

    modSec('sec');
    coz();
    ciz();
    ozellikCiz();
    sonucCiz();
    return () => { document.removeEventListener('keydown', tus); depoYaz(); };
  }

  DA.editor = { sayfa };
})();
