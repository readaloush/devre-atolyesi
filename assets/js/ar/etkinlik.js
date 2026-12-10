/* Devre Atölyesi: etkinlikler (kısa oyunlar ve devre görevleri) */
(function () {
  'use strict';
  const DA = window.DA;
  const esc = DA.esc;
  const S = (x, b) => DA.si(x, b, 3);

  function secenekKur(dogru, digerleri, n) {
    const set = [dogru];
    for (const d of DA.karistir(digerleri)) { if (set.length >= (n || 4)) break; if (!set.includes(d)) set.push(d); }
    const k = DA.karistir(set);
    return { secenekler: k, dogru: k.indexOf(dogru) };
  }

  /* ---------- Renk kodu avı ---------- */
  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  function renkSoru() {
    const m = DA.sec(E12), us = DA.sec([0, 1, 2, 3, 4, 5]);
    const R = m * Math.pow(10, us);
    const d1 = Math.floor(m / 10), d2 = m % 10;
    const bantlar = [DA.renkKodu[d1].hex, DA.renkKodu[d2].hex, DA.renkKodu[us].hex, DA.altin.hex];
    const komsu = E12[(E12.indexOf(m) + (Math.random() < 0.5 ? 1 : E12.length - 1)) % E12.length];
    const ters = d2 * 10 + d1;
    const adaylar = [m * Math.pow(10, us + 1), m * Math.pow(10, us - 1), komsu * Math.pow(10, us)];
    if (d2 > 0 && ters !== m) adaylar.push(ters * Math.pow(10, us));
    const sk = secenekKur(S(R, 'Ω'), adaylar.map((x) => S(x, 'Ω')));
    return {
      sahne: DA.direncSvg(bantlar, false), soru: 'ما قيمة هذه المقاومة؟ (الحلقة الذهبية على اليمين)', secenekler: sk.secenekler, dogru: sk.dogru,
      aciklama: DA.renkKodu[d1].ad + ' = ' + d1 + '، ' + DA.renkKodu[d2].ad + ' = ' + d2 + '، الحلقة الثالثة ' + DA.renkKodu[us].ad + ' ومضاعفها ×' + DA.sayi(Math.pow(10, us), 7) + '. ' + m + ' × ' + DA.sayi(Math.pow(10, us), 7) + ' = ' + S(R, 'Ω') + '، والذهبية ±5%.',
    };
  }

  /* ---------- Sembol tanıma ---------- */
  const SEMBOL = [['R', 'مقاومة'], ['C', 'مكثّف'], ['CE', 'مكثّف كهرلي'], ['L', 'ملف'], ['D', 'ثنائي'], ['LED', 'LED'], ['Z', 'ثنائي زينر'], ['NPN', 'ترانزستور NPN'],
    ['PNP', 'ترانزستور PNP'], ['NMOS', 'موسفت قناة N'], ['PMOS', 'موسفت قناة P'], ['OPAMP', 'Op-amp'], ['V', 'بطارية'], ['GND', 'أرضي'], ['S', 'مفتاح'], ['POT', 'مقاومة متغيرة'],
    ['LAMBA', 'مصباح'], ['MOTOR', 'محرك DC'], ['I', 'مصدر تيار'], ['AC', 'مصدر جهد AC']];
  const BENZER = { D: ['LED', 'Z'], LED: ['D', 'Z'], Z: ['D', 'LED'], NPN: ['PNP', 'NMOS'], PNP: ['NPN', 'PMOS'], NMOS: ['PMOS', 'NPN'], PMOS: ['NMOS', 'PNP'], C: ['CE', 'V'], CE: ['C', 'V'], V: ['C', 'AC'], AC: ['I', 'V'], I: ['AC', 'V'], R: ['POT', 'L'], POT: ['R', 'L'], L: ['R', 'C'], LAMBA: ['MOTOR', 'AC'], MOTOR: ['LAMBA', 'I'] };
  const ACIKLAMA = {
    R: 'الخط المتعرّج (المستطيل في الرسوم الأوروبية) مقاومة.', C: 'لوحان مستقيمان متوازيان: مكثّف.', CE: 'أحد اللوحين منحنٍ وبجانبه إشارة زائد: مكثّف كهرلي له قطبية.',
    L: 'الأقواس المتتالية تمثّل اللفات: ملف.', D: 'المثلث والخط ثنائي؛ يمرّ التيار في الاتجاه الذي يشير إليه المثلث.', LED: 'أُضيف إلى رمز الثنائي سهمان متجهان إلى الخارج: ثنائي باعث للضوء.',
    Z: 'خط الثنائي منثنٍ من طرفيه: ثنائي زينر.', NPN: 'السهم في الباعث متجه إلى الخارج: NPN.', PNP: 'السهم في الباعث متجه إلى الداخل نحو القاعدة: PNP.',
    NMOS: 'البوابة منفصلة عن القناة والسهم متجه نحو القناة: موسفت قناة N.', PMOS: 'السهم متجه من القناة إلى الخارج: موسفت قناة P.', OPAMP: 'مثلث ودخلان موجب وسالب: مضخّم عملياتي.',
    V: 'الخط الطويل هو الطرف الموجب، والخط القصير السميك هو السالب: بطارية.', GND: 'خطوط أفقية تقصر تدريجيًا: الأرضي (0 V).', S: 'خط مرفوع من أحد طرفيه: مفتاح.', POT: 'مقاومة وسهم يشير إليها (المنزلق): مقاومة متغيرة.',
    LAMBA: 'علامة × داخل دائرة: مصباح.', MOTOR: 'الحرف M داخل دائرة: محرك.', I: 'سهم داخل دائرة: مصدر تيار.', AC: 'موجة جيبية داخل دائرة: مصدر AC.',
  };
  let sonSembol = null;
  function sembolSoru() {
    let s;
    do { s = DA.sec(SEMBOL); } while (s[0] === sonSembol);
    sonSembol = s[0];
    const r = s[0] === 'GND' || s[0] === 'OPAMP' ? 0 : DA.sec([0, 0, 1, 2, 3]);
    const ad = (t) => SEMBOL.find((x) => x[0] === t)[1];
    const diger = (BENZER[s[0]] || []).map(ad).concat(DA.karistir(SEMBOL.filter((x) => x[0] !== s[0]).map((x) => x[1])).slice(0, 3));
    const sk = secenekKur(s[1], diger.filter((x) => x !== s[1]));
    return { sahne: DA.sembolSvg(s[0], { r, pay: 8 }), soru: 'لأي مكوّن هذا الرمز؟', secenekler: sk.secenekler, dogru: sk.dogru, aciklama: ACIKLAMA[s[0]] };
  }

  /* ---------- NPN mi PNP mi ---------- */
  function transistorSoru() {
    const liste = [['NPN', 'NPN'], ['PNP', 'PNP'], ['NMOS', 'موسفت قناة N'], ['PMOS', 'موسفت قناة P']];
    const s = DA.sec(liste);
    const r = DA.sec([0, 0, 1, 2, 3]), m = Math.random() < 0.35;
    return {
      sahne: DA.sembolSvg(s[0], { r, m, pay: 8 }), soru: 'أيّها هذا؟', secenekler: liste.map((x) => x[1]), dogru: liste.indexOf(s),
      aciklama: ACIKLAMA[s[0]] + (s[0] === 'NPN' || s[0] === 'PNP' ? ' في BJT تتصل القاعدة عموديًا بخط مستقيم.' : ' في الموسفت يكون خط البوابة منفصلًا عن القناة لأن البوابة معزولة.'),
    };
  }

  /* ---------- Hızlı Ohm ---------- */
  function ohmSoru() {
    const Vs = [3.3, 5, 9, 12, 24], Rs = [100, 220, 330, 470, 1000, 2200, 4700, 10000], Is = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05];
    const tur = DA.sec(['I', 'R', 'V', 'P']);
    let soru, dogru, ac, birim;
    if (tur === 'I') { const V = DA.sec(Vs), R = DA.sec(Rs); dogru = V / R; birim = 'A'; soru = `إذا كان V = ${S(V, 'V')} وR = ${S(R, 'Ω')}، فكم التيار؟`; ac = 'I = V / R = ' + S(V, 'V') + ' / ' + S(R, 'Ω') + ' = ' + S(dogru, 'A'); }
    else if (tur === 'R') { const V = DA.sec(Vs), I = DA.sec(Is); dogru = V / I; birim = 'Ω'; soru = `إذا كان الجهد V = ${S(V, 'V')} ويمرّ تيار ${S(I, 'A')}، فكم المقاومة؟`; ac = 'R = V / I = ' + S(V, 'V') + ' / ' + S(I, 'A') + ' = ' + S(dogru, 'Ω'); }
    else if (tur === 'V') { const I = DA.sec(Is), R = DA.sec(Rs.slice(0, 6)); dogru = I * R; birim = 'V'; soru = `يمرّ تيار ${S(I, 'A')} في مقاومة ${S(R, 'Ω')}. فكم الجهد عليها؟`; ac = 'V = I · R = ' + S(I, 'A') + ' · ' + S(R, 'Ω') + ' = ' + S(dogru, 'V'); }
    else { const V = DA.sec(Vs), I = DA.sec(Is); dogru = V * I; birim = 'W'; soru = `كم قدرة دائرة تعمل على ${S(V, 'V')} وتسحب ${S(I, 'A')}؟`; ac = 'P = V · I = ' + S(V, 'V') + ' · ' + S(I, 'A') + ' = ' + S(dogru, 'W'); }
    const sk = secenekKur(S(dogru, birim), [S(dogru * 10, birim), S(dogru / 10, birim), S(dogru * 2, birim), S(dogru / 2, birim), S(dogru * 100, birim)]);
    return { soru, secenekler: sk.secenekler, dogru: sk.dogru, aciklama: ac };
  }

  /* ---------- Doğru mu yanlış mı ---------- */
  const IFADELER = [
    ['يمرّ التيار نفسه في كل مقاومة من المقاومات الموصولة على التوالي.', true, 'في التوصيل على التوالي ليس للتيار إلا مسار واحد.'],
    ['المقاومة المكافئة لمقاومتين على التوازي أكبر من الصغرى بينهما.', false, 'المكافئ على التوازي أصغر دائمًا حتى من أصغر مقاومة.'],
    ['وصل الـ LED مباشرة بـ 5 V من دون مقاومة آمن.', false, 'لا شيء يحدّ التيار، فيكبر التيار كثيرًا ويتلف الـ LED.'],
    ['المكثّف المشحون يستمر في تمرير التيار المستمر.', false, 'بعد أن يُشحن المكثّف لا يمرّ التيار المستمر.'],
    ['الملف يقاوم التغيّر المفاجئ في التيار.', true, 'V = L · di/dt: إذا تغيّر التيار بسرعة ولّد الملف جهدًا كبيرًا.'],
    ['يهبط على ثنائي السيليكون في التوصيل نحو 0.7 V.', true, 'في الحسابات يؤخذ بين 0.6 و0.7 V؛ وفي ثنائي شوتكي أقل.'],
    ['يوصل ثنائي زينر منظّمًا في الاتجاه الأمامي.', false, 'يوصل الزينر معكوسًا، بحيث يكون مهبطه نحو الجانب الموجب.'],
    ['ترانزستور NPN بلا تيار قاعدة لا يمرّ فيه تيار مجمّع (تقريبًا).', true, 'في القطع لا يكون تيار المجمّع إلا تيار تسرّب صغيرًا جدًا.'],
    ['في ترانزستور NPN في الإشباع يكون VCE نحو 0.2 V.', true, 'في الإشباع يكون الترانزستور كمفتاح مغلق (يوصل)؛ ويبقى عليه 0.1 إلى 0.3 V.'],
    ['بوابة الموسفت تسحب تيارًا كبيرًا باستمرار.', false, 'البوابة معزولة؛ ولا تسحب تيارًا إلا لحظيًا عند التشغيل والإطفاء لشحن سعة البوابة.'],
    ['VGS(th) هو جهد البوابة الذي يدخل عنده الموسفت التوصيل الكامل.', false, 'جهد العتبة هو النقطة التي يبدأ عندها التوصيل؛ وللتوصيل الكامل يلزم جهد بوابة أعلى بكثير.'],
    ['لتشغيل موسفت قناة P نسحب البوابة تحت جهد المنبع (source).', true, 'في قناة P يجب أن يكون VGS سالبًا.'],
    ['دخلا المضخّم العملياتي المثالي لا يسحبان تيارًا.', true, 'وفي المضخّمات العملياتية الحقيقية أيضًا يكون تيار الدخل بمستوى nA أو pA.'],
    ['في المضخّم العاكس يكون الكسب +Rf / Rin.', false, 'الكسب −Rf / Rin؛ والخرج في طور معاكس للدخل.'],
    ['كسب تابع الجهد (العازل) يساوي 1.', true, 'الخرج يتبع الدخل؛ والغاية ليست تكبير الجهد، بل عدم تحميل المصدر.'],
    ['عندما يولّد 7805 جهد 5 V من دخل 12 V يحوّل فرق الجهد بينهما إلى حرارة.', true, 'في المنظّم الخطي تتحول إلى حرارة قدرةٌ مقدارها P = (Vin − Vout) · I.'],
    ['مجموع التيارات الداخلة إلى عقدة يساوي مجموع التيارات الخارجة منها.', true, 'هذا قانون كيرشوف للتيار؛ فالشحنة لا تتراكم في العقدة.'],
    ['عند وصل حمل بمقسّم الجهد يرتفع جهد الخرج.', false, 'يتصل الحمل على التوازي مع المقاومة السفلى، فيقل المكافئ وينخفض جهد الخرج.'],
    ['رقم اللون الأحمر في رمز الألوان هو 2.', true, 'أسود 0، بني 1، أحمر 2، برتقالي 3، أصفر 4...'],
    ['المكثّف ذو الرمز 104 قيمته 100 nF.', true, '10 × 10<sup>4</sup> pF = 100 000 pF = 100 nF.'],
    ['في دائرة RC يُشحن المكثّف تمامًا بعد ثابت زمني واحد.', false, 'بعد τ واحد يبلغ 63%؛ وبعد 5τ يُعدّ مشحونًا.'],
    ['الثنائي الموصول على التوازي ومعكوسًا مع ملف المرحّل يخمد الجهد العكسي الناشئ عند انقطاع تيار الملف.', true, 'من دون هذا الثنائي قد يتلف ترانزستور التشغيل بالجهد العالي.'],
    ['عند الضغط على زر موصول بمقاومة رفع يقرأ دخل المتحكّم الدقيق 0.', true, 'الزر يصل الدخل بالأرضي؛ وعند تركه ترفع المقاومة الدخل إلى المستوى 1.'],
    ['وصل المكثّف الكهرلي معكوسًا لا يسبب مشكلة.', false, 'له قطبية؛ إذا وُصل معكوسًا يسخن وينتفخ وقد ينفجر.'],
    ['يمكن حساب القدرة أيضًا بالعلاقة P = I² · R.', true, 'بالتعويض عن V = I · R نحصل على P = V · I = I² · R.'],
    ['يجب أن تُختار القدرة المقنّنة للمقاومة مساوية تمامًا للقدرة التي تبدّدها.', false, 'تُختار ضعفها على الأقل لترك هامش أمان.'],
    ['في مقوّم الجسر يمرّ التيار في كل لحظة عبر ثنائيين.', true, 'لذلك يضيع على الخرج نحو 1.4 V.'],
    ['موسفت المستوى المنطقي يمكن أن يوصل جيدًا بجهد بوابة 3.3 أو 5 V.', true, 'تُعطى RDS(on) في ورقة البيانات عند 4.5 V أو 2.5 V.'],
  ];
  let dyListe = [];
  function dyBaslat() { dyListe = DA.karistir(IFADELER).slice(0, 12); }
  function dySoru(i) {
    if (i === 0) dyBaslat();
    const [m, d, a] = dyListe[i];
    return { soru: m, secenekler: ['صحيح', 'خطأ'], dogru: d ? 0 : 1, aciklama: a };
  }

  DA.etkinlikler = [
    { id: 'renk-avi', ad: 'صيد رموز الألوان', aciklama: 'اعرف قيمة المقاومة من حلقاتها. 10 أسئلة.', uret: renkSoru, toplam: 10, simge: 'R' },
    { id: 'sembol', ad: 'التعرّف على الرموز', aciklama: 'لأي مكوّن هذا الرمز في المخطط؟ انتبه للرموز المدوّرة. 10 أسئلة.', uret: sembolSoru, toplam: 10, simge: 'LED' },
    { id: 'npn-pnp', ad: 'NPN mi PNP mi?', aciklama: 'ميّز رموز الترانزستور والموسفت من اتجاه السهم. 10 أسئلة.', uret: transistorSoru, toplam: 10, simge: 'PNP' },
    { id: 'hizli-ohm', ad: 'أوم السريع', aciklama: 'حساب ذهني بقانون أوم وعلاقة القدرة. 10 أسئلة.', uret: ohmSoru, toplam: 10, simge: 'V' },
    { id: 'dogru-yanlis', ad: 'صح أم خطأ؟', aciklama: 'عبارات قصيرة من كل الحزم؛ لكل منها شرح. 12 سؤالًا.', uret: dySoru, toplam: 12, simge: 'Z' },
    { id: 'gorevler', ad: 'مهام الدوائر', aciklama: 'ابنِ في أداة الرسم الدائرة التي تحقق الشروط المعطاة؛ والأداة تتحقق من النتيجة.', simge: 'NMOS' },
  ];

  DA.etkinlikSayfa = function (kok) {
    DA.baslik('الأنشطة');
    kok.innerHTML = '<div class="kap sayfa"><div class="sayfa-bas"><h1>الأنشطة</h1><p>راجع بألعاب قصيرة. أفضل نتيجة لك تُحفظ في هذا المتصفح.</p></div><div class="etkinlik-liste">' +
      DA.etkinlikler.map((e) => {
        let alt;
        if (e.id === 'gorevler') { const n = (DA.gorevler || []).filter((g) => DA.ilerleme.gorev(g.id)).length; alt = n + ' / ' + (DA.gorevler || []).length + ' مهام مكتملة'; }
        else { const r = DA.ilerleme.oyunRekor(e.id); alt = r ? 'أفضل نتيجة: ' + r + ' / ' + e.toplam : 'لم تُلعب بعد'; }
        return '<a class="etkinlik-kart" href="#/etkinlik/' + e.id + '">' + DA.sembolSvg(e.simge, { pay: 6 }) + '<h3>' + e.ad + '</h3><p>' + e.aciklama + '</p><span class="rekor">' + alt + '</span></a>';
      }).join('') + '</div></div>';
  };

  DA.etkinlikOyna = function (kok, [id]) {
    const t = DA.etkinlikler.find((e) => e.id === id);
    if (!t) { kok.innerHTML = '<div class="kap sayfa"><h1>النشاط غير موجود</h1><p><a href="#/etkinlikler">العودة إلى الأنشطة</a></p></div>'; return; }
    DA.baslik(t.ad);
    const ust = '<div class="kap sayfa"><nav class="kirinti" aria-label="الموضع"><a href="#/etkinlikler">الأنشطة</a><span aria-hidden="true">/</span><span>' + t.ad + '</span></nav><div class="sayfa-bas"><h1>' + t.ad + '</h1><p>' + t.aciklama + '</p></div>';
    if (id === 'gorevler') {
      kok.innerHTML = ust + '<div class="oyun">' + (DA.gorevler || []).map((g) => '<div class="gorev' + (DA.ilerleme.gorev(g.id) ? ' tamam' : '') + '"><b>' + (DA.ilerleme.gorev(g.id) ? '✓ ' : '') + g.ad + '</b><p>' + g.metin + '</p></div>').join('') +
        '<p style="margin-top:16px">يمكنك اختيار المهام والتحقق منها من اللوحة الجانبية في أداة الرسم.</p><a class="dugme" href="#/cizim">افتح أداة الرسم</a></div></div>';
      return;
    }
    kok.innerHTML = ust + '<div class="oyun" id="oyun"></div></div>';
    const kutu = DA.$('#oyun', kok);
    let i = 0, puan = 0, seri = 0, enSeri = 0, soru = null, cevaplandi = false;
    function yeni() {
      soru = t.uret(i);
      cevaplandi = false;
      kutu.innerHTML = '<div class="oyun-bas"><span>السؤال <span class="ltr"><b>' + (i + 1) + '</b> / ' + t.toplam + '</span></span><span>النقاط <b>' + puan + '</b></span><span>إجابات صحيحة متتالية <b>' + seri + '</b></span></div>' +
        (soru.sahne ? '<div class="oyun-sahne">' + soru.sahne + '</div>' : '') + '<div class="oyun-soru">' + soru.soru + '</div><div class="oyun-secenekler">' +
        soru.secenekler.map((s, j) => '<button class="secenek-dugme" type="button" data-j="' + j + '"><small style="color:var(--metin-3);margin-inline-end:8px">' + (j + 1) + '</small>' + s + '</button>').join('') +
        '</div><p class="oyun-aciklama" aria-live="polite"></p><div class="oyun-alt"><small>يمكنك الاختيار أيضًا بمفاتيح لوحة المفاتيح من 1 إلى ' + soru.secenekler.length + '.</small><button class="dugme" type="button" id="oyun-sonraki" hidden>' + (i + 1 < t.toplam ? 'السؤال التالي' : 'اعرض النتيجة') + '</button></div>';
    }
    function sec(j) {
      if (cevaplandi) return;
      cevaplandi = true;
      const dogru = j === soru.dogru;
      if (dogru) { puan++; seri++; enSeri = Math.max(enSeri, seri); } else seri = 0;
      DA.$$('.secenek-dugme', kutu).forEach((b, x) => { b.disabled = true; if (x === soru.dogru) b.classList.add('dogru'); else if (x === j) b.classList.add('yanlis'); });
      DA.$('.oyun-aciklama', kutu).innerHTML = '<b style="color:var(--' + (dogru ? 'basari' : 'hata') + ')">' + (dogru ? 'صحيح.' : 'خطأ.') + '</b> ' + soru.aciklama;
      const n = DA.$('#oyun-sonraki', kutu); n.hidden = false; n.focus();
      DA.$('.oyun-bas', kutu).innerHTML = '<span>السؤال <span class="ltr"><b>' + (i + 1) + '</b> / ' + t.toplam + '</span></span><span>النقاط <b>' + puan + '</b></span><span>إجابات صحيحة متتالية <b>' + seri + '</b></span>';
    }
    function bitir() {
      const eski = DA.ilerleme.oyunRekor(t.id);
      DA.ilerleme.oyunRekor(t.id, puan);
      const yorum = puan === t.toplam ? 'كلها صحيحة. رائع.' : puan >= t.toplam * 0.7 ? 'جيد جدًا. ألقِ نظرة أخرى على شرح ما أخطأت فيه.' : 'راجع الدروس المتعلقة ثم حاول من جديد؛ ستلاحظ الفرق في الجولة الثانية.';
      kutu.innerHTML = '<div class="oyun-soru">' + `${puan} إجابات صحيحة من ${t.toplam}` + '</div><p>' + yorum + ' أطول سلسلة إجابات صحيحة: ' + enSeri + '.' + (puan > eski ? ' رقم قياسي جديد!' : eski ? ' أفضل نتيجة لك: ' + eski + '.' : '') + '</p>' +
        '<div class="dugme-sira"><button class="dugme" type="button" id="tekrar">العب مرة أخرى</button><a class="dugme ikincil" href="#/etkinlikler">العودة إلى الأنشطة</a></div>';
      DA.$('#tekrar', kutu).addEventListener('click', () => { i = 0; puan = 0; seri = 0; enSeri = 0; yeni(); });
    }
    kutu.addEventListener('click', (e) => {
      const b = e.target.closest('.secenek-dugme');
      if (b) { sec(+b.dataset.j); return; }
      if (e.target.id === 'oyun-sonraki') { i++; if (i < t.toplam) yeni(); else bitir(); }
    });
    const tus = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') || !DA.$('#arama').hidden) return;
      const n = parseInt(e.key, 10);
      if (soru && n >= 1 && n <= soru.secenekler.length && !cevaplandi) sec(n - 1);
    };
    document.addEventListener('keydown', tus);
    yeni();
    return () => document.removeEventListener('keydown', tus);
  };
})();
