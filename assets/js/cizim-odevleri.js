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
  const olc = (x, b) => 'şu an ' + DA.si(typeof x === 'number' && Math.abs(x) < 1e-9 ? 0 : x, b, 3);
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
    ad: 'Anahtarlı lamba devresi',
    metin: h`<p>Bir pil, bir anahtar ve bir lambayla en basit elektrik devresini kur. Anahtar kapalıyken devre tamamlanır ve lamba yanar; anahtar açıkken yol kesilir, akım durur.</p><p>Pil 12 V olsun. Varsayılan lambayı kullan: direnci 24 Ω, 12 V'ta 0,5 A çeker.</p>`,
    ipucu: h`Pilin artı ucundan anahtara, anahtardan lambaya, lambadan pilin eksi ucuna dönen tek bir halka kur. Anahtarı çift tıklayarak açıp kapatabilirsin.`,
    kosullar: [
      { ad: 'Devrede bir pil, bir anahtar ve bir lamba var', f: (c) => c.say('V') >= 1 && c.say('S') >= 1 && c.say('LAMBA') >= 1 },
      { ad: 'Pilin gerilimi 12 V', f: (c) => c.tip('V').some((p) => yakin(Math.abs(deger(p)), 12)) },
      { ad: 'Anahtar kapalıyken lambadan 0,4 ile 0,6 A arası akım geçiyor', f: (c) => { const I = enBuyuk(c.anahtar(true), 'LAMBA'); return [arasi(I, 0.4, 0.6), olc(I, 'A')]; } },
      { ad: 'Anahtar açıkken lamba sönük', f: (c) => { const I = enBuyuk(c.anahtar(false), 'LAMBA'); return [c.say('S') > 0 && c.say('LAMBA') > 0 && I < 1e-3, olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '12'], ['S', 'S1', 6, 2, 0, true], ['LAMBA', 'LA1', 10, 6, 1, { v: '24', p: '6' }], ['GND', 'GND1', 6, 10, 0]],
      w: [[2, 4, 2, 2, 4, 2], [8, 2, 10, 2, 10, 4], [2, 8, 2, 10, 10, 10, 10, 8]] },
    aciklama: [h`Pilin artı ucundan anahtara, oradan lambaya ve pilin eksi ucuna dönen kapalı bir yol kurulur.`, h`Anahtar kapalıyken I = V / R = 12 / 24 = 0,5 A; lambanın gücü P = V · I = 6 W.`, h`Anahtar açılınca yol kesilir; devre açık devre olur ve akım sıfıra iner.`],
  });

  tanim('temel/ohm-yasasi', {
    ad: '20 mA için direnç seç',
    metin: h`<p>12 V'luk bir kaynaktan, tek bir direnç üzerinden yaklaşık 20 mA akım çek. Direncin 0,25 W'lık olduğunu varsay: harcadığı güç bu sınırı aşmamalı.</p>`,
    ipucu: h`Önce R = V / I ile direnci hesapla, sonra P = V² / R ile gücü kontrol et. 560 Ω güç sınırını aşar; E24 serisine de bakabilirsin.`,
    kosullar: [
      { ad: '12 V kaynak ve en az bir direnç var', f: (c) => kaynakVar(c, 12) && c.say('R') >= 1 },
      { ad: 'Kaynaktan 18 ile 22 mA arası akım çekiliyor', f: (c) => { const I = kaynakAkimi(c); return [arasi(I, 0.018, 0.022), olc(I, 'A')]; } },
      { ad: "Hiçbir direncin gücü 0,25 W'ı aşmıyor", f: (c) => { const P = enBuyukGuc(c, 'R'); return [c.tamam && c.say('R') > 0 && kaynakAkimi(c) > 0 && P < 0.25, 'en büyük güç ' + DA.si(P, 'W', 3)]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 5, 1, '12'], ['R', 'R1', 8, 5, 1, '620'], ['GND', 'GND1', 5, 7, 0]], w: [[2, 3, 2, 2, 8, 2, 8, 3], [2, 7, 8, 7]] },
    aciklama: [h`R = V / I = 12 / 0,02 = 600 Ω.`, h`Güç P = V² / R = 144 / 600 = 0,24 W, sınıra çok yakın. 560 Ω seçilirse P = 0,257 W olur ve sınır aşılır.`, h`E24 serisinden 620 Ω: I = 19,4 mA, P = 0,232 W. İki koşul da sağlanır. Gerçekte daha rahat olmak için 0,5 W'lık bir direnç seçilir.`],
  });

  tanim('temel/seri-paralel', {
    ad: 'Karışık bağlantı',
    metin: h`<p>10 V'luk bir kaynağa üç dirençli karışık bir devre bağla: bir direnç kaynakla seri, diğer ikisi birbirine paralel olsun. Kaynaktan çekilen akım 5 mA olsun.</p>`,
    ipucu: h`Toplam direnç 10 V / 5 mA = 2 kΩ olmalı. Paralel kolu eşit iki dirençle kurarsan eşdeğeri birinin yarısı olur.`,
    kosullar: [
      { ad: '10 V kaynak ve en az üç direnç var', f: (c) => kaynakVar(c, 10) && c.say('R') >= 3 },
      { ad: 'İki direnç birbirine paralel (aynı iki noktaya bağlı)', f: (c) => paralelCiftVar(c, 'R') },
      { ad: 'Bir direnç kaynakla seri: kaynağın bütün akımı ondan geçiyor', f: (c) => { const I = kaynakAkimi(c); return I > 1e-6 && c.tip('R').some((p) => yakin(akim(c, p), I, 0.01)); } },
      { ad: 'Kaynaktan 4,8 ile 5,2 mA arası akım çekiliyor', f: (c) => { const I = kaynakAkimi(c); return [arasi(I, 0.0048, 0.0052), olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '10'], ['R', 'R1', 6, 2, 0, '1k'], ['R', 'R2', 10, 6, 1, '2k'], ['R', 'R3', 14, 6, 1, '2k'], ['GND', 'GND1', 6, 10, 0]],
      w: [[2, 4, 2, 2, 4, 2], [8, 2, 14, 2, 14, 4], [10, 2, 10, 4], [2, 8, 2, 10, 14, 10, 14, 8], [10, 8, 10, 10]] },
    aciklama: [h`Paralel kol: R2 ∥ R3 = 2k · 2k / (2k + 2k) = 1 kΩ.`, h`Toplam direnç R1 + 1 kΩ = 2 kΩ; I = 10 / 2000 = 5 mA.`, h`R1'in gerilimi 5 V, paralel kolun gerilimi 5 V. Akım paralel kolda ikiye bölünür: her daldan 2,5 mA geçer.`],
  });

  tanim('temel/kirchhoff', {
    ad: 'Akımların toplamı',
    metin: h`<p>Bir kaynağa üç paralel kol bağla. Kol akımları yaklaşık 1 mA, 2 mA ve 3 mA olsun (sırası önemli değil). Akım yasasına göre kaynaktan çekilen akım bu üçünün toplamı olmalı.</p>`,
    ipucu: h`Paralel kolların hepsi kaynağın gerilimini görür. 6 V seçersen dirençler 6 V / 1 mA, 6 V / 2 mA ve 6 V / 3 mA olur.`,
    kosullar: [
      { ad: 'Bir kaynak ve en az üç direnç var', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 3 },
      { ad: 'Bir koldan yaklaşık 1 mA geçiyor', f: (c) => c.tip('R').some((p) => yakin(akim(c, p), 0.001, 0.05)) },
      { ad: 'Bir koldan yaklaşık 2 mA geçiyor', f: (c) => c.tip('R').some((p) => yakin(akim(c, p), 0.002, 0.05)) },
      { ad: 'Bir koldan yaklaşık 3 mA geçiyor', f: (c) => c.tip('R').some((p) => yakin(akim(c, p), 0.003, 0.05)) },
      { ad: 'Kaynak akımı kol akımlarının toplamı: yaklaşık 6 mA', f: (c) => { const I = kaynakAkimi(c); return [yakin(I, 0.006, 0.05), olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 5, 1, '6'], ['R', 'R1', 7, 5, 1, '6k'], ['R', 'R2', 11, 5, 1, '3k'], ['R', 'R3', 15, 5, 1, '2k'], ['GND', 'GND1', 4, 8, 0]],
      w: [[2, 3, 2, 2, 15, 2, 15, 3], [7, 2, 7, 3], [11, 2, 11, 3], [2, 7, 2, 8, 15, 8, 15, 7], [7, 7, 7, 8], [11, 7, 11, 8]] },
    aciklama: [h`Her kol kaynağın gerilimini görür: I<sub>1</sub> = 6 / 6k = 1 mA, I<sub>2</sub> = 6 / 3k = 2 mA, I<sub>3</sub> = 6 / 2k = 3 mA.`, h`Üst düğüm için akım yasası: kaynaktan gelen akım = 1 + 2 + 3 = 6 mA.`, h`Başka bir gerilim seçersen dirençleri aynı oranda değiştir: 12 V için 12 kΩ, 6 kΩ ve 4 kΩ.`],
  });

  tanim('temel/gerilim-bolucu', {
    ad: 'Yük altında 3,3 V',
    metin: h`<p>5 V'tan yaklaşık 3,3 V elde eden bir gerilim bölücü kur ve çıkışına 10 kΩ'luk bir yük direnci bağla. Yük bağlıyken çıkış 3,0 ile 3,5 V arasında kalsın; yük çıkarıldığında da 3,6 V'u geçmesin.</p>`,
    ipucu: h`Bölücünün dirençleri yükten çok küçük olursa yük çıkışı az etkiler. 1 kΩ ile 2,2 kΩ gibi değerler dene.`,
    kosullar: [
      { ad: '5 V kaynak var', f: (c) => kaynakVar(c, 5) },
      { ad: 'En az üç direnç var: bölücünün iki direnci ve yük', f: (c) => c.say('R') >= 3 },
      { ad: "10 kΩ'luk yük direncinin bir ucu toprakta", f: (c) => !!yukDirenci10k(c) },
      { ad: 'Yük bağlıyken yük gerilimi 3,0 ile 3,5 V arası', f: (c) => { const p = yukDirenci10k(c); const V = p ? Math.abs(c.r(p).V || 0) : NaN; return [!!p && arasi(V, 3.0, 3.5), p ? olc(V, 'V') : '']; } },
      { ad: "Yük çıkarılınca çıkış 3,6 V'u geçmiyor", f: (c) => {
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
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '1k'], ['R', 'R2', 3, 8, 1, '2.2k'], ['GND', 'GND1', 3, 11, 0], ['R', 'RL', 8, 8, 1, '10k'], ['GND', 'GND2', 8, 11, 0], ['NOT', 'N1', 11, 5, 0, 'Vçıkış']],
      w: [[3, 1, 3, 2], [3, 10, 3, 11], [3, 6, 8, 6], [8, 10, 8, 11]] },
    aciklama: [h`Yüksüz bölücü: 5 · 2,2k / (1k + 2,2k) = 3,44 V.`, h`Yük bağlanınca alt kol R2 ∥ RL = 2,2k ∥ 10k = 1,80 kΩ olur; çıkış 5 · 1,80 / 2,80 = 3,22 V.`, h`Bölücünün dirençleri yükten çok küçük olduğu için gerilim az düşer. 10 kΩ ve 20 kΩ'luk bir bölücü aynı yükle çıkışı 2,5 V'a düşürürdü.`],
  });

  /* Paket 2: Direnç */
  tanim('direnc/renk-kodlari', {
    ad: 'Renklerden devreye',
    metin: h`<p>Elinde üç direnç var, dördüncü bantları altın. Renkleri:</p><ul><li>kahverengi, siyah, kırmızı</li><li>sarı, mor, kahverengi</li><li>kırmızı, kırmızı, kahverengi</li></ul><p>Değerlerini çöz, üçünü 9 V'luk bir pile seri bağla ve devre akımını ölç.</p>`,
    ipucu: h`İlk iki bant rakam, üçüncüsü çarpandır: kahverengi 1, siyah 0, kırmızı 2, sarı 4, mor 7. Çarpanda kırmızı 100, kahverengi 10.`,
    kosullar: [
      { ad: '9 V pil var', f: (c) => kaynakVar(c, 9) },
      { ad: 'Renklere uyan üç direnç var', f: (c) => [1000, 470, 220].every((v) => c.tip('R').some((p) => yakin(deger(p), v, 0.005))) },
      { ad: 'Üç direnç seri: hepsinden aynı akım geçiyor', f: (c) => {
        const L = [1000, 470, 220].map((v) => c.tip('R').find((p) => yakin(deger(p), v, 0.005)));
        if (L.some((x) => !x)) return false;
        const I = L.map((p) => akim(c, p));
        return I[0] > 1e-6 && I.every((x) => yakin(x, I[0], 0.01));
      } },
      { ad: 'Devre akımı 5,2 ile 5,5 mA arası', f: (c) => { const I = kaynakAkimi(c); return [arasi(I, 0.0052, 0.0055), olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '9'], ['R', 'R1', 6, 2, 0, '1k'], ['R', 'R2', 12, 2, 0, '470'], ['R', 'R3', 16, 6, 1, '220'], ['GND', 'GND1', 9, 8, 0]],
      w: [[2, 4, 2, 2, 4, 2], [8, 2, 10, 2], [14, 2, 16, 2, 16, 4], [16, 8, 2, 8]] },
    aciklama: [h`Kahverengi, siyah, kırmızı: 1, 0 ve 10<sup>2</sup> → 1000 Ω = 1 kΩ.`, h`Sarı, mor, kahverengi: 4, 7 ve 10<sup>1</sup> → 470 Ω. Kırmızı, kırmızı, kahverengi: 2, 2 ve 10<sup>1</sup> → 220 Ω.`, h`Seri toplam 1690 Ω; I = 9 / 1690 = 5,33 mA. Altın bant %5 tolerans demektir.`],
  });

  tanim('direnc/standart-degerler', {
    ad: 'E12 ile 1,6 kΩ',
    metin: h`<p>1,6 kΩ'luk bir dirence ihtiyacın var ama elinde yalnızca E12 serisi dirençler var: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 ve bunların 10'un katları. İki ya da daha fazla E12 direnci seri ya da paralel bağlayarak 1,57 ile 1,63 kΩ arasında bir eşdeğer direnç elde et. Eşdeğeri görmek için grubu 5 V'luk bir kaynağa bağla.</p>`,
    ipucu: h`1,6 kΩ = 1,2 kΩ + 400 Ω gibi düşün: 400 Ω'a en yakın E12 değeri hangisi? Ya da 1,5 kΩ + 100 Ω.`,
    kosullar: [
      { ad: 'Bir kaynak ve en az iki direnç var', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 2 },
      { ad: 'Bütün dirençler E12 serisinden', f: (c) => c.say('R') > 0 && c.tip('R').every((p) => e12mi(deger(p))) },
      { ad: 'Eşdeğer direnç 1,57 ile 1,63 kΩ arası', f: (c) => { const R = esdegerR(c); return [arasi(R, 1570, 1630), isFinite(R) ? olc(R, 'Ω') : 'akım yok']; } },
    ],
    cozum: { p: [['V', 'V1', 2, 5, 1, '5'], ['R', 'R1', 6, 2, 0, '1.2k'], ['R', 'R2', 10, 5, 1, '390'], ['GND', 'GND1', 6, 8, 0]],
      w: [[2, 3, 2, 2, 4, 2], [8, 2, 10, 2, 10, 3], [2, 7, 2, 8, 10, 8, 10, 7]] },
    aciklama: [h`1,6 kΩ E12'de yok; en yakın değerler 1,5 kΩ ve 1,8 kΩ.`, h`Seri bağlantı: 1,2 kΩ + 390 Ω = 1,59 kΩ (%0,6 fark). Başka bir yol: 1,5 kΩ + 100 Ω = 1,6 kΩ.`, h`Paralel de denenebilir: 3,3 kΩ ∥ 3,3 kΩ = 1,65 kΩ, ama aralığın biraz dışında kalır.`],
  });

  tanim('direnc/ayarli-direncler', {
    ad: 'Pot ile LED parlaklığı',
    metin: h`<p>5 V'luk kaynaktan kırmızı bir LED'i bir potansiyometre ve sabit bir koruma direnciyle sür. Pot bir uçtan öbür uca çevrildiğinde LED akımı yaklaşık 3 mA ile 20 mA arasında değişsin; pot en küçük dirençteyken bile akım 20 mA'i geçmesin.</p>`,
    ipucu: h`Potun orta ucunu uçlarından birine bağlarsan pot ayarlı bir direnç gibi çalışır. Koruma direnci tek başına akımı 20 mA ile sınırlamalı: (5 − 2) / 0,02.`,
    kosullar: [
      { ad: 'Bir pot, bir LED ve en az bir sabit direnç var', f: (c) => c.say('POT') >= 1 && c.say('LED') >= 1 && c.say('R') >= 1 },
      { ad: "Pot hangi uçta olursa olsun LED akımı 20 mA'i geçmiyor", f: (c) => { const a = enBuyuk(c.pot(0), 'LED'), b = enBuyuk(c.pot(1), 'LED'); const m = Math.max(a, b); return [m > 0 && m <= 0.0201, 'en büyük ' + DA.si(m, 'A', 3)]; } },
      { ad: 'En parlak konumda LED akımı en az 12 mA', f: (c) => { const m = Math.max(enBuyuk(c.pot(0), 'LED'), enBuyuk(c.pot(1), 'LED')); return [m >= 0.012, olc(m, 'A')]; } },
      { ad: "En sönük konumda LED akımı 5 mA'in altında", f: (c) => { const m = Math.min(enBuyuk(c.pot(0), 'LED'), enBuyuk(c.pot(1), 'LED')); return [c.say('POT') > 0 && c.say('LED') > 0 && m < 0.005, olc(m, 'A')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['POT', 'P1', 3, 4, 1, { v: '1k', k: 0.5 }], ['R', 'R1', 3, 8, 1, '150'], ['LED', 'D1', 3, 12, 1, 'kirmizi'], ['GND', 'GND1', 3, 15, 0]],
      w: [[3, 1, 3, 2], [5, 4, 5, 6, 3, 6], [3, 14, 3, 15]] },
    aciklama: [h`Pot en küçük dirençteyken akımı yalnızca sabit direnç sınırlar: R = (5 − 2) / 0,02 = 150 Ω.`, h`Pot en büyük dirençteyken (1 kΩ): I = 3 / (150 + 1000) = 2,6 mA.`, h`Potun orta ucu bir uca bağlanınca pot ayarlı direnç (reosta) gibi çalışır.`],
  });

  /* Paket 3: Kondansatör ve bobin */
  tanim('kondansator-bobin/kondansator-temelleri', {
    ad: "Kondansatör DC'de",
    metin: h`<p>9 V'luk bir pil, 10 kΩ'luk bir direnç ve 100 µF'lik bir elektrolitik kondansatörü seri bağla. Elektrolitik kondansatörün artı ucu yüksek gerilim tarafında olmalı. Kondansatör dolduktan sonra devrede ne olduğuna bak.</p>`,
    ipucu: h`Çizim aracı kararlı durumu gösterir: kondansatör çoktan dolmuştur. Elektrolitik kondansatörün çizgili ucu eksi uçtur.`,
    kosullar: [
      { ad: 'Pil, direnç ve elektrolitik kondansatör var', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 1 && c.say('CE') >= 1 },
      { ad: 'Elektrolitik kondansatör doğru yönde: artı ucu yüksek gerilimde', f: (c) => { const L = c.tip('CE'); return c.tamam && L.length > 0 && L.every((p) => (c.r(p).V || 0) > 0.1); } },
      { ad: 'Kararlı durumda devreden akım geçmiyor', f: (c) => { const I = kaynakAkimi(c); return [c.tamam && c.say('CE', 'C') > 0 && I < 1e-6, olc(I, 'A')]; } },
      { ad: 'Kondansatörün gerilimi pilin gerilimine eşit', f: (c) => { const p = c.tip('CE')[0], k = kaynaklar(c)[0]; if (!p || !k) return false; const V = Math.abs(c.r(p).V || 0); return [yakin(V, Math.abs(deger(k)), 0.01), olc(V, 'V')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 5, 1, '9'], ['R', 'R1', 6, 2, 0, '10k'], ['CE', 'C1', 10, 5, 1, '100u'], ['GND', 'GND1', 6, 8, 0]],
      w: [[2, 3, 2, 2, 4, 2], [8, 2, 10, 2, 10, 3], [2, 7, 2, 8, 10, 8, 10, 7]] },
    aciklama: [h`Kondansatör dolarken akım geçer; dolunca gerilimi kaynağa eşitlenir ve akım durur.`, h`Kararlı durumda direnç üzerinde gerilim yoktur (I = 0), kondansatörün gerilimi 9 V olur.`, h`Dolma süresi τ = R · C = 10 kΩ · 100 µF = 1 s; yaklaşık 5τ = 5 s sonra tamamen dolar.`],
  });

  tanim('kondansator-bobin/seri-paralel-kondansator', {
    ad: '15 µF elde et',
    metin: h`<p>Elinde yalnızca 10 µF'lik kondansatörler var. Bunlardan en az üçünü seri ve paralel karışık bağlayarak 15 µF'lik bir eşdeğer kapasite elde et. Grubu tek bir kaynağa bağla; kaynak dışında devrede yalnızca kondansatörler olsun.</p>`,
    ipucu: h`Seri bağlı iki eşit kondansatörün eşdeğeri birinin yarısıdır. 15 = 10 + 5.`,
    kosullar: [
      { ad: 'En az üç kondansatör var ve hepsi 10 µF', f: (c) => c.say('C', 'CE') >= 3 && c.tip('C', 'CE').every((p) => yakin(deger(p), 10e-6, 0.01)) },
      { ad: 'Tek bir kaynak var ve başka eleman yok', f: (c) => kaynaklar(c).length === 1 && c.d.parcalar.every((p) => ['V', 'VCC', 'GND', 'C', 'CE', 'NOT'].includes(p.t)) },
      { ad: 'Eşdeğer kapasite 14,5 ile 15,5 µF arası', f: (c) => { const C = esdegerC(c); return [arasi(C, 14.5e-6, 15.5e-6), isFinite(C) ? olc(C, 'F') : '']; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '9'], ['C', 'C1', 7, 6, 1, '10u'], ['C', 'C2', 11, 4, 1, '10u'], ['C', 'C3', 11, 8, 1, '10u'], ['GND', 'GND1', 5, 10, 0]],
      w: [[2, 4, 2, 2, 11, 2], [7, 2, 7, 4], [2, 8, 2, 10, 11, 10], [7, 8, 7, 10]] },
    aciklama: [h`Seri bağlı iki 10 µF: 10 · 10 / (10 + 10) = 5 µF.`, h`Bu gruba paralel bir 10 µF eklenince: 10 + 5 = 15 µF.`, h`Kondansatörlerde paralel bağlantı kapasiteyi toplar; seri bağlantının formülü ise dirençlerin paralel formülüne benzer.`],
  });

  tanim('kondansator-bobin/rc-devresi', {
    ad: '1 saniyelik RC',
    metin: h`<p>Zaman sabiti yaklaşık 1 saniye olan bir RC devresi kur: 5 V'luk kaynak, bir direnç ve bir kondansatör seri bağlı olsun, kondansatörün bir ucu toprakta. Kararlı durumda kondansatörün gerilimine bak.</p>`,
    ipucu: h`τ = R · C. 10 kΩ ile 100 µF ya da 100 kΩ ile 10 µF bir saniye verir.`,
    kosullar: [
      { ad: 'Kaynak, direnç ve kondansatör var', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 1 && c.say('C', 'CE') >= 1 },
      { ad: 'Direnç ile kondansatör seri bağlı', f: (c) => seriCiftler(c, ['R'], ['C', 'CE']).length > 0 },
      { ad: 'Zaman sabiti τ = R · C 0,9 ile 1,1 s arası', f: (c) => {
        const t = seriCiftler(c, ['R'], ['C', 'CE']).map(([r, k]) => deger(r) * deger(k));
        const iyi = t.find((x) => arasi(x, 0.9, 1.1));
        return [iyi !== undefined, t.length ? 'τ = ' + DA.si(iyi !== undefined ? iyi : t[0], 's', 3) : ''];
      } },
      { ad: 'Kondansatörün bir ucu toprakta', f: (c) => c.tip('C', 'CE').some((p) => Object.keys(c.ag.parcaPin.get(p) || {}).some((a) => c.toprakta(p, a))) },
      { ad: 'Kararlı durumda kondansatörün gerilimi kaynağınkine eşit', f: (c) => { const p = c.tip('C', 'CE')[0], k = kaynaklar(c)[0]; if (!p || !k) return false; const V = Math.abs(c.r(p).V || 0); return [yakin(V, Math.abs(deger(k)), 0.01), olc(V, 'V')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '10k'], ['CE', 'C1', 3, 8, 1, '100u'], ['GND', 'GND1', 3, 11, 0], ['NOT', 'N1', 8, 6, 0, 'Vc']],
      w: [[3, 1, 3, 2], [3, 10, 3, 11], [3, 6, 5, 6]] },
    aciklama: [h`τ = R · C = 10 kΩ · 100 µF = 1 s.`, h`Kondansatör 1τ'da kaynağın %63'üne, 5τ'da yaklaşık tamamına (%99) dolar.`, h`Kararlı durumda akım sıfırdır ve kondansatörün gerilimi 5 V olur. Başka bir seçenek: 100 kΩ ve 10 µF.`],
  });

  tanim('kondansator-bobin/bobin-ve-ac', {
    ad: 'Bobin ve serbest geçiş diyotu',
    metin: h`<p>12 V'luk kaynağa 100 Ω'luk bir direnç ve 10 mH'lik bir bobini seri bağla. Direnç yaklaşık 1,4 W harcayacağı için güç değerini 2 W yap. Bobinin akımı aniden kesildiğinde oluşacak gerilim sıçramasına karşı bobine ters paralel bir diyot ekle. Devrenin zaman sabiti τ = L / R 50 ile 200 µs arasında olsun.</p>`,
    ipucu: h`Diyotun katodu (çizgili ucu) bobinin artı tarafına, anodu öbür ucuna gelmeli. Normal çalışmada diyottan akım geçmez.`,
    kosullar: [
      { ad: 'Kaynak, direnç, bobin ve diyot var', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 1 && c.say('L') >= 1 && c.say('D') >= 1 },
      { ad: 'Direnç ile bobin seri bağlı', f: (c) => akimSeriCiftler(c, ['R'], ['L']).length > 0 },
      { ad: 'Zaman sabiti τ = L / R 50 ile 200 µs arası', f: (c) => {
        const t = akimSeriCiftler(c, ['R'], ['L']).map(([r, l]) => deger(l) / (deger(r) + (DA.oku(l.rdc) || 0)));
        const iyi = t.find((x) => arasi(x, 50e-6, 200e-6));
        return [iyi !== undefined, t.length ? 'τ = ' + DA.si(iyi !== undefined ? iyi : t[0], 's', 3) : ''];
      } },
      { ad: 'Diyot bobine ters paralel: katodu artı tarafta', f: (c) => c.tip('L').some((l) => tersParalelDiyot(c, l)) },
      { ad: 'Kararlı durumda bobin akımı 100 ile 130 mA arası', f: (c) => { const I = enBuyuk(c, 'L'); return [arasi(I, 0.1, 0.13), olc(I, 'A')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '12'], ['R', 'R1', 3, 4, 1, { v: '100', p: '2' }], ['L', 'L1', 3, 9, 1, { v: '10m', rdc: '0' }], ['D', 'D1', 7, 9, 3, { model: '1N4148' }], ['GND', 'GND1', 3, 13, 0]],
      w: [[3, 1, 3, 2], [3, 6, 3, 7, 7, 7], [3, 11, 3, 13], [3, 11, 7, 11]] },
    aciklama: [h`DC'de kararlı durumda bobin kısa devre gibidir: I = 12 / 100 = 120 mA.`, h`τ = L / R = 10 mH / 100 Ω = 100 µs; akım yaklaşık 5τ = 0,5 ms içinde son değerine ulaşır.`, h`Akım aniden kesilirse bobin akımı sürdürmek için ters yönde büyük bir gerilim üretir. Diyot bu akıma bir yol açar; normal çalışmada ters kutuplu olduğu için akım geçirmez.`],
  });

  /* Paket 4: Diyotlar */
  tanim('diyotlar/diyot-temelleri', {
    ad: 'İletim ve kesim',
    metin: h`<p>Aynı 5 V'luk beslemeye iki kol bağla. Her kolda bir diyot ve 1 kΩ'luk bir direnç olsun. Birinci koldaki diyot doğru yönde (iletimde), ikinci koldaki ters yönde (kesimde) bağlansın.</p>`,
    ipucu: h`Diyotun anodu artı tarafa bakıyorsa iletir. Ters bağlamak için diyotu iki kez döndür.`,
    kosullar: [
      { ad: 'En az iki diyot ve iki direnç var', f: (c) => c.say('D') >= 2 && c.say('R') >= 2 },
      { ad: 'Bir diyot iletimde ve akımı 3 ile 6 mA arası', f: (c) => {
        const I = c.tip('D').filter((p) => c.r(p).durum === 'iletim').map((p) => akim(c, p));
        const iyi = I.find((x) => arasi(x, 0.003, 0.006));
        return [iyi !== undefined, I.length ? olc(iyi !== undefined ? iyi : I[0], 'A') : 'iletimde diyot yok'];
      } },
      { ad: 'Bir diyot ters kutuplanmış ve kesimde', f: (c) => c.tip('D').some((p) => c.r(p).durum === 'kesim' && (c.r(p).V || 0) < -1) },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['D', 'D1', 3, 4, 1], ['R', 'R1', 3, 8, 1, '1k'], ['GND', 'GND1', 3, 11, 0],
      ['VCC', 'VCC2', 10, 1, 0, '5'], ['D', 'D2', 10, 4, 3], ['R', 'R2', 10, 8, 1, '1k'], ['GND', 'GND2', 10, 11, 0]],
    w: [[3, 1, 3, 2], [3, 10, 3, 11], [10, 1, 10, 2], [10, 10, 10, 11]] },
    aciklama: [h`Doğru yönde anot artı taraftadır: I = (5 − 0,7) / 1000 = 4,3 mA.`, h`Ters yönde katot artı taraftadır. Diyot kesimdedir, üzerinde 5 V ters gerilim vardır ve akım geçmez; direnç üzerinde gerilim olmaz.`, h`Diyotun gövdesindeki çizgi katodu gösterir.`],
  });

  tanim('diyotlar/led-ve-on-direnc', {
    ad: 'İki LED seri',
    metin: h`<p>12 V'luk kaynaktan iki kırmızı LED'i seri bağlayıp tek bir ön dirençle sür. LED akımı 9 ile 11 mA arasında olsun ve direncin gücü 0,25 W'ı aşmasın.</p>`,
    ipucu: h`Seri LED'lerin iletim gerilimleri toplanır: dirence 12 − 2 − 2 = 8 V kalır.`,
    kosullar: [
      { ad: '12 V kaynak, iki LED ve bir ön direnç var', f: (c) => kaynakVar(c, 12) && c.say('LED') >= 2 && c.say('R') >= 1 },
      { ad: 'İki LED seri: ikisinden de aynı akım geçiyor', f: (c) => { const L = c.tip('LED').filter((p) => c.r(p).durum === 'iletim'); return L.length >= 2 && L.every((p) => yakin(akim(c, p), akim(c, L[0]), 0.01)); } },
      { ad: 'LED akımı 9 ile 11 mA arası', f: (c) => { const I = enBuyuk(c, 'LED'); return [arasi(I, 0.009, 0.011), olc(I, 'A')]; } },
      { ad: "Direncin gücü 0,25 W'ın altında", f: (c) => { const P = enBuyukGuc(c, 'R'); return [c.tamam && c.say('R') > 0 && enBuyuk(c, 'LED') > 0 && P < 0.25, olc(P, 'W')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '12'], ['R', 'R1', 3, 4, 1, '820'], ['LED', 'D1', 3, 8, 1, 'kirmizi'], ['LED', 'D2', 3, 12, 1, 'kirmizi'], ['GND', 'GND1', 3, 15, 0]],
      w: [[3, 1, 3, 2], [3, 14, 3, 15]] },
    aciklama: [h`İki LED'in toplam iletim gerilimi 2 + 2 = 4 V; dirence 12 − 4 = 8 V kalır.`, h`R = 8 / 0,01 = 800 Ω; standart 820 Ω ile I = 9,8 mA.`, h`Direncin gücü P = I² · R = 0,0098² · 820 = 0,08 W; 0,25 W'lık direnç yeterli.`],
  });

  tanim('diyotlar/zener-diyot', {
    ad: 'Zener ile 5,1 V',
    metin: h`<p>12 V'luk girişten 5,1 V'luk bir zener ve seri bir dirençle 1 kΩ'luk bir yükü besle. Zener kırılmada kalsın ve akımı 5 ile 20 mA arasında olsun.</p>`,
    ipucu: h`Yük 5,1 mA çeker. Zenerden de yaklaşık 10 mA geçsin: seri dirençten toplam 15 mA geçmeli. Zenerin katodu artı tarafa bakar.`,
    kosullar: [
      { ad: '12 V kaynak, zener ve en az iki direnç var', f: (c) => kaynakVar(c, 12) && c.say('Z') >= 1 && c.say('R') >= 2 },
      { ad: 'Zener kırılmada (ters yönde iletiyor)', f: (c) => c.tip('Z').some((p) => c.r(p).durum === 'kirilma') },
      { ad: 'Zener akımı 5 ile 20 mA arası', f: (c) => { const I = enBuyuk(c, 'Z'); return [arasi(I, 0.005, 0.02), olc(I, 'A')]; } },
      { ad: "1 kΩ'luk yükün gerilimi 4,9 ile 5,3 V arası", f: (c) => { const p = c.tip('R').find((q) => yakin(deger(q), 1000, 0.01)); const V = p ? Math.abs(c.r(p).V || 0) : NaN; return [!!p && arasi(V, 4.9, 5.3), p ? olc(V, 'V') : '1 kΩ yük yok']; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '12'], ['R', 'R1', 3, 4, 1, '470'], ['Z', 'Z1', 3, 8, 3, '5.1'], ['R', 'RL', 8, 8, 1, '1k'], ['GND', 'GND1', 3, 11, 0], ['GND', 'GND2', 8, 11, 0]],
      w: [[3, 1, 3, 2], [3, 10, 3, 11], [3, 6, 8, 6], [8, 10, 8, 11]] },
    aciklama: [h`Yük akımı 5,1 / 1000 = 5,1 mA. Zenerden yaklaşık 10 mA geçsin: toplam 15 mA.`, h`R = (12 − 5,1) / 0,015 = 460 Ω; standart 470 Ω.`, h`470 Ω ile seri direncin akımı 14,7 mA, zener akımı 14,7 − 5,1 = 9,6 mA. Zenerin gücü 5,1 · 0,0096 = 49 mW.`],
  });

  tanim('diyotlar/dogrultucular', {
    ad: 'Köprü doğrultucu',
    metin: h`<p>12 V tepe değerli bir AC kaynak, dört diyot ve 1 kΩ'luk bir yükle köprü (tam dalga) doğrultucu kur. AC'nin hem pozitif hem negatif tepesinde yük gerilimi aynı yönde olmalı.</p>`,
    ipucu: h`Çizim aracı AC kaynağı pozitif tepe anında çözer; kontrol ayrıca negatif tepeyi de dener. Dört diyotun katotları artı çıkışa, anotları eksi çıkışa doğru bakar.`,
    kosullar: [
      { ad: 'AC kaynak, dört diyot ve bir yük direnci var', f: (c) => c.say('AC') >= 1 && c.say('D') >= 4 && c.say('R') >= 1 },
      { ad: 'Pozitif tepede yükte 10 ile 11 V var', f: (c) => { const V = enBuyukV(c, 'R'); return [arasi(V, 10, 11), olc(V, 'V')]; } },
      { ad: 'Negatif tepede de yük gerilimi aynı yönde ve aynı büyüklükte', f: (c) => {
        const p = c.tip('R').reduce((a, b) => (a && Math.abs(c.r(a).V || 0) >= Math.abs(c.r(b).V || 0) ? a : b), null);
        if (!p) return false;
        const t = c.ters();
        const V1 = c.r(p).V || 0, V2 = t.r(t.bul(p.id)).V || 0;
        return [Math.abs(V1) > 1 && yakin(V2, V1, 0.05), 'pozitifte ' + DA.si(V1, 'V', 3) + ', negatifte ' + DA.si(V2, 'V', 3)];
      } },
      { ad: 'Her yarım dalgada iki diyot iletimde', f: (c) => { const t = c.ters(); const n1 = c.tip('D').filter((p) => c.r(p).durum === 'iletim').length, n2 = t.tip('D').filter((p) => t.r(p).durum === 'iletim').length; return [n1 === 2 && n2 === 2, n1 + ' ve ' + n2 + ' diyot']; } },
    ],
    cozum: { p: [['AC', 'V1', 8, 6, 0, { v: '12' }], ['D', 'D1', 5, 4, 3, { degerGizle: true }], ['D', 'D3', 5, 8, 3, { degerGizle: true }],
      ['D', 'D2', 11, 4, 3, { degerGizle: true }], ['D', 'D4', 11, 8, 3, { degerGizle: true }], ['CE', 'C1', 14, 6, 1, '1000u'],
      ['R', 'RL', 17, 6, 1, '1k'], ['GND', 'GND1', 16, 10, 0]],
    w: [[5, 6, 6, 6], [10, 6, 11, 6], [5, 2, 17, 2, 17, 4], [14, 2, 14, 4], [5, 10, 17, 10, 17, 8], [14, 8, 14, 10]] },
    aciklama: [h`Pozitif yarım dalgada D1 ve D4, negatif yarım dalgada D2 ve D3 iletir; yükten akım iki durumda da aynı yönde geçer.`, h`Yükteki tepe gerilim: 12 − 2 · 0,7 = 10,6 V (her an iki diyot düşümü).`, h`Yüke paralel kondansatör (C1) tepeler arasındaki dalgalanmayı azaltır; DC çözümde açık devre gibi görünür.`],
  });

  /* Paket 5: BJT */
  tanim('bjt/bjt-yapisi', {
    ad: "NPN ve PNP'yi iletime sok",
    metin: h`<p>İki ayrı devre kur: birinde NPN transistör, diğerinde PNP transistör birer LED'i yaksın. NPN'in emiteri toprakta, PNP'nin emiteri 5 V'ta olsun. İki LED'den de en az 5 mA geçsin.</p>`,
    ipucu: h`NPN: beyzi bir dirençle 5 V'a, LED'i kolektöre. PNP: beyzi bir dirençle toprağa, LED'i kolektörden toprağa.`,
    kosullar: [
      { ad: 'Bir NPN ve bir PNP transistör var', f: (c) => c.say('NPN') >= 1 && c.say('PNP') >= 1 },
      { ad: 'NPN iletimde (aktif ya da doyumda)', f: (c) => c.tip('NPN').some((p) => ['aktif', 'doyum'].includes(c.r(p).durum)) },
      { ad: 'PNP iletimde (aktif ya da doyumda)', f: (c) => c.tip('PNP').some((p) => ['aktif', 'doyum'].includes(c.r(p).durum)) },
      { ad: "NPN'in emiteri toprakta", f: (c) => c.tip('NPN').some((p) => c.toprakta(p, 'E')) },
      { ad: "PNP'nin emiteri 5 V'ta", f: (c) => c.tip('PNP').some((p) => yakin(c.V(p, 'E'), 5, 0.02)) },
      { ad: 'İki LED de en az 5 mA ile yanıyor', f: (c) => { const L = c.tip('LED').map((p) => akim(c, p)).sort((a, b) => b - a); return [L.length >= 2 && L[1] >= 0.005, L.map((x) => DA.si(x, 'A', 3)).join(', ')]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 9, 1, 0, '5'], ['R', 'R2', 9, 4, 1, '220'], ['LED', 'D1', 9, 9, 1, 'kirmizi'], ['NPN', 'Q1', 8, 14, 0], ['GND', 'GND1', 9, 17, 0],
      ['R', 'R1', 4, 14, 0, '10k'], ['VCC', 'VCC2', 2, 11, 0, '5'],
      ['VCC', 'VCC3', 19, 1, 0, '5'], ['PNP', 'Q2', 18, 4, 0], ['LED', 'D2', 19, 9, 1, 'yesil'], ['R', 'R4', 19, 14, 1, '220'], ['GND', 'GND2', 19, 17, 0],
      ['R', 'R3', 12, 4, 0, '10k'], ['GND', 'GND3', 10, 7, 0]],
    w: [[9, 1, 9, 2], [9, 6, 9, 7], [9, 11, 9, 12], [9, 16, 9, 17], [2, 11, 2, 14], [19, 1, 19, 2], [19, 6, 19, 7], [19, 11, 19, 12], [19, 16, 19, 17], [14, 4, 16, 4], [10, 4, 10, 7]] },
    aciklama: [h`NPN beyzi emiterden yaklaşık 0,7 V yüksek olunca iletir; akım kolektörden emitere akar.`, h`PNP beyzi emiterden yaklaşık 0,7 V düşük olunca iletir; akım emiterden kolektöre akar.`, h`İki devrede de beyz akımı (5 − 0,7) / 10k = 0,43 mA. Transistörler doyuma girer; kırmızı LED akımı (5 − 2 − 0,2) / 220 = 12,7 mA.`],
  });

  tanim('bjt/calisma-bolgeleri', {
    ad: 'Üç bölge, üç transistör',
    metin: h`<p>Üç NPN transistörlü devre kur. Her devrede besleme 12 V, kolektör direnci 1 kΩ olsun. Beyz bağlantısını öyle seç ki transistörlerden biri kesimde, biri aktif bölgede, biri doyumda çalışsın.</p>`,
    ipucu: h`Kesim için beyzi toprağa çek. Aktif bölge için beyze 5 V'tan büyük bir direnç (100 kΩ gibi), doyum için küçük bir direnç (10 kΩ gibi) bağla.`,
    kosullar: [
      { ad: 'En az üç NPN transistör var', f: (c) => c.say('NPN') >= 3 },
      { ad: 'Her transistörün kolektörü bir dirençle beslenmiş', f: (c) => c.tip('NPN').filter((q) => c.tip('R').some((r) => c.ayni(r, '1', q, 'C') || c.ayni(r, '2', q, 'C'))).length >= 3 },
      { ad: 'Biri kesimde', f: (c) => c.tip('NPN').some((p) => c.r(p).durum === 'kesim') },
      { ad: 'Biri aktif bölgede ve VCE 3 ile 9 V arası', f: (c) => c.tip('NPN').some((p) => c.r(p).durum === 'aktif' && arasi(c.r(p).VCE, 3, 9)) },
      { ad: 'Biri doyumda', f: (c) => c.tip('NPN').some((p) => c.r(p).durum === 'doyum') },
    ],
    cozum: { p: [['VCC', 'VCC1', 8, 1, 0, '12'], ['R', 'RC1', 8, 4, 1, '1k'], ['NPN', 'Q1', 7, 8, 0], ['GND', 'GND1', 8, 11, 0], ['R', 'RB1', 3, 8, 0, '10k'], ['GND', 'GND2', 1, 11, 0],
      ['VCC', 'VCC2', 20, 1, 0, '12'], ['R', 'RC2', 20, 4, 1, '1k'], ['NPN', 'Q2', 19, 8, 0], ['GND', 'GND3', 20, 11, 0], ['R', 'RB2', 15, 8, 0, '100k'], ['VCC', 'VCC3', 13, 5, 0, '5'],
      ['VCC', 'VCC4', 32, 1, 0, '12'], ['R', 'RC3', 32, 4, 1, '1k'], ['NPN', 'Q3', 31, 8, 0], ['GND', 'GND4', 32, 11, 0], ['R', 'RB3', 27, 8, 0, '10k'], ['VCC', 'VCC5', 25, 5, 0, '5'],
      ['NOT', 'N1', 4, 13, 0, 'kesim'], ['NOT', 'N2', 16, 13, 0, 'aktif'], ['NOT', 'N3', 28, 13, 0, 'doyum']],
    w: [[8, 1, 8, 2], [8, 10, 8, 11], [1, 8, 1, 11], [20, 1, 20, 2], [20, 10, 20, 11], [13, 5, 13, 8], [32, 1, 32, 2], [32, 10, 32, 11], [25, 5, 25, 8]] },
    aciklama: [h`Kesim: beyz toprağa çekilmiş, beyz akımı yok. Kolektör akımı sıfır, VCE = 12 V.`, h`Aktif: RB = 100 kΩ ile I<sub>B</sub> = 4,3 / 100k = 43 µA, I<sub>C</sub> = β · I<sub>B</sub> = 4,3 mA, VCE = 12 − 4,3 = 7,7 V.`, h`Doyum: RB = 10 kΩ ile I<sub>B</sub> = 0,43 mA; β · I<sub>B</sub> = 43 mA olurdu ama kolektör direnci en fazla 12 / 1k = 12 mA'e izin verir. Transistör tam açılır, VCE yaklaşık 0,2 V.`],
  });

  tanim('bjt/transistorle-anahtarlama', {
    ad: '3,3 V ile 12 V lamba',
    metin: h`<p>Bir mikrodenetleyici pinini 3,3 V'luk bir kaynak ve bir anahtarla temsil et. Bu sinyalle bir NPN transistör üzerinden 12 V'luk bir lambayı sür; lambanın direncini 120 Ω yap (100 mA çeker). Beyze seri bir direnç, beyzden toprağa da bir aşağı çekme direnci koy.</p>`,
    ipucu: h`β = 100 ise 100 mA için en az 1 mA beyz akımı gerekir; güvenli doyum için 2 ile 3 katını ver ama pinin sınırı olan 3 mA'i aşma.`,
    kosullar: [
      { ad: 'NPN transistör, lamba, anahtar ve en az iki direnç var', f: (c) => c.say('NPN') >= 1 && c.say('LAMBA') >= 1 && c.say('S') >= 1 && c.say('R') >= 2 },
      { ad: 'Anahtar kapalıyken transistör doyumda, lamba akımı en az 90 mA', f: (c) => { const k = c.anahtar(true); const I = enBuyuk(k, 'LAMBA'); return [k.tip('NPN').some((p) => k.r(p).durum === 'doyum') && I >= 0.09, olc(I, 'A')]; } },
      { ad: 'Anahtar açıkken transistör kesimde, lamba sönük', f: (c) => { const a = c.anahtar(false); const I = enBuyuk(a, 'LAMBA'); return [c.say('S') > 0 && a.say('NPN') > 0 && a.tip('NPN').every((p) => a.r(p).durum === 'kesim') && I < 1e-3, olc(I, 'A')]; } },
      { ad: "Beyz akımı 3 mA'i geçmiyor", f: (c) => { const k = c.anahtar(true); const IB = k.tip('NPN').reduce((m, p) => Math.max(m, k.r(p).IB || 0), 0); return [IB > 0 && IB <= 0.003, olc(IB, 'A')]; } },
      { ad: 'Beyzden toprağa aşağı çekme direnci var', f: (c) => c.tip('NPN').some((q) => topragaDirenc(c, q, 'B')) },
    ],
    cozum: { p: [['VCC', 'VCC1', 11, 1, 0, '12'], ['LAMBA', 'LA1', 11, 4, 1, { v: '120', p: '1.2' }], ['NPN', 'Q1', 10, 8, 0], ['GND', 'GND1', 11, 11, 0],
      ['R', 'R1', 5, 8, 0, '1k'], ['R', 'R2', 8, 11, 1, '10k'], ['GND', 'GND2', 8, 14, 0], ['S', 'S1', 3, 5, 1, true], ['VCC', 'VCC2', 3, 1, 0, '3.3']],
    w: [[11, 1, 11, 2], [11, 10, 11, 11], [7, 8, 8, 8], [8, 8, 8, 9], [8, 13, 8, 14], [3, 7, 3, 8], [3, 1, 3, 3]] },
    aciklama: [h`Lamba akımı I = 12 / 120 = 100 mA. β = 100 için en az 1 mA beyz akımı gerekir; güvenli doyum için 2 ile 3 katı verilir.`, h`R<sub>B</sub> = (3,3 − 0,7) / 0,0025 ≈ 1 kΩ: beyz akımı yaklaşık 2,5 mA, pinin sınırının altında.`, h`10 kΩ aşağı çekme direnci, pin boşta kaldığında (örneğin açılışta) transistörü kesimde tutar.`],
  });

  tanim('bjt/polarma-ve-yukseltec', {
    ad: 'Gerilim bölücü polarma',
    metin: h`<p>12 V beslemeli, gerilim bölücü polarmalı bir ortak emiterli yükselteç kur. Transistörün kolektör akımı yaklaşık 1 mA, VCE yaklaşık 6 V olsun ve emiterle toprak arasına bir direnç koy.</p>`,
    ipucu: h`R<sub>C</sub> + R<sub>E</sub> = (12 − 6) / 1 mA = 6 kΩ. Emiter gerilimini 1 V civarında tut; beyz gerilimi ondan 0,7 V yüksek olur.`,
    kosullar: [
      { ad: 'Bir NPN transistör ve en az dört direnç var', f: (c) => c.say('NPN') >= 1 && c.say('R') >= 4 },
      { ad: 'Transistör aktif bölgede', f: (c) => c.tip('NPN').some((p) => c.r(p).durum === 'aktif') },
      { ad: 'Kolektör akımı 0,8 ile 1,2 mA arası', f: (c) => { const p = c.tip('NPN')[0]; const I = p ? c.r(p).IC : NaN; return [arasi(I, 0.0008, 0.0012), olc(I, 'A')]; } },
      { ad: 'VCE 5 ile 7 V arası', f: (c) => { const p = c.tip('NPN')[0]; const V = p ? c.r(p).VCE : NaN; return [arasi(V, 5, 7), olc(V, 'V')]; } },
      { ad: 'Emiter ile toprak arasında bir direnç var', f: (c) => c.tip('NPN').some((q) => topragaDirenc(c, q, 'E')) },
      { ad: 'Beyz bir gerilim bölücüyle besleniyor', f: (c) => c.tip('NPN').some((q) => {
        const rs = c.tip('R').filter((r) => c.ayni(r, '1', q, 'B') || c.ayni(r, '2', q, 'B'));
        const obur = (r) => (c.ayni(r, '1', q, 'B') ? '2' : '1');
        return rs.some((r) => c.toprakta(r, obur(r))) && rs.some((r) => !c.toprakta(r, obur(r)) && c.V(r, obur(r)) > 5);
      }) },
    ],
    cozum: { p: [['VCC', 'VCC1', 6, 1, 0, '12'], ['R', 'R1', 3, 4, 1, '47k'], ['R', 'R2', 3, 10, 1, '8.2k'], ['R', 'RC', 10, 4, 1, '4.7k'],
      ['NPN', 'Q1', 9, 8, 0], ['R', 'RE', 10, 12, 1, '1k'], ['GND', 'GND1', 6, 14, 0]],
    w: [[6, 1, 6, 2], [3, 2, 10, 2], [3, 6, 3, 8], [3, 8, 7, 8], [3, 12, 3, 14, 10, 14]] },
    aciklama: [h`VCE = 6 V için R<sub>C</sub> + R<sub>E</sub> = (12 − 6) / 1 mA = 6 kΩ: R<sub>C</sub> = 4,7 kΩ, R<sub>E</sub> = 1 kΩ (V<sub>E</sub> ≈ 1 V).`, h`Beyz gerilimi V<sub>B</sub> = V<sub>E</sub> + 0,7 = 1,7 V. Bölücü akımı beyz akımından çok büyük olsun: R1 = 47 kΩ, R2 = 8,2 kΩ ile V<sub>B</sub> ≈ 1,78 V.`, h`Sonuç: I<sub>C</sub> ≈ 1,0 mA, VCE ≈ 6,3 V. Emiter direnci β değişse bile akımı sabit tutar.`],
  });

  /* Paket 6: MOSFET */
  tanim('mosfet/mosfet-yapisi', {
    ad: 'Eşik gerilimini gör',
    metin: h`<p>5 V'luk bir kaynaktan bir potansiyometreyle N-MOSFET'in kapısına ayarlanabilir bir gerilim ver. MOSFET'in drain'ine bir LED ve ön direnç bağla. Pot bir uçtayken MOSFET kesimde, öbür uçtayken iletimde olsun.</p>`,
    ipucu: h`Potun iki ucunu 5 V'a ve toprağa, orta ucunu kapıya bağla. MOSFET'in source'u toprağa gider.`,
    kosullar: [
      { ad: 'N-MOSFET, pot ve LED var', f: (c) => c.say('NMOS') >= 1 && c.say('POT') >= 1 && c.say('LED') >= 1 },
      { ad: "MOSFET'in kapısı potun orta ucuna bağlı", f: (c) => c.tip('NMOS').some((q) => c.tip('POT').some((p) => c.ayni(q, 'G', p, 'w'))) },
      { ad: 'Pot bir uçtayken MOSFET kesimde ve LED sönük', f: (c) => {
        const ks = (x) => x.say('NMOS') > 0 && x.tip('NMOS').every((q) => x.r(q).durum === 'kesim') && enBuyuk(x, 'LED') < 1e-4;
        return ks(c.pot(0)) || ks(c.pot(1));
      } },
      { ad: 'Pot öbür uçtayken MOSFET iletimde ve LED akımı en az 5 mA', f: (c) => {
        const ks = (x) => x.say('NMOS') > 0 && x.tip('NMOS').every((q) => x.r(q).durum === 'kesim') && enBuyuk(x, 'LED') < 1e-4;
        const il = (x) => x.tip('NMOS').some((q) => x.r(q).durum === 'iletim') && enBuyuk(x, 'LED') >= 0.005;
        const a = c.pot(0), b = c.pot(1);
        return [(il(a) && ks(b)) || (il(b) && ks(a)), DA.si(enBuyuk(a, 'LED'), 'A', 2) + ' ve ' + DA.si(enBuyuk(b, 'LED'), 'A', 2)];
      } },
    ],
    cozum: { p: [['VCC', 'VCC2', 9, 1, 0, '5'], ['R', 'R1', 9, 4, 1, '220'], ['LED', 'D1', 9, 9, 1, 'kirmizi'], ['NMOS', 'Q1', 8, 14, 0], ['GND', 'GND2', 9, 17, 0],
      ['VCC', 'VCC1', 3, 10, 0, '5'], ['POT', 'P1', 3, 14, 1, { v: '10k', k: 0 }], ['GND', 'GND1', 3, 17, 0]],
    w: [[9, 1, 9, 2], [9, 6, 9, 7], [9, 11, 9, 12], [9, 16, 9, 17], [3, 10, 3, 12], [5, 14, 6, 14], [3, 16, 3, 17]] },
    aciklama: [h`Pot kapı gerilimini 0 ile 5 V arasında ayarlar. MOSFET'in kapısından DC akım geçmez; pot yalnızca gerilimi belirler.`, h`V<sub>GS</sub> eşik geriliminin (burada 2 V) altındayken MOSFET kesimdedir; üstüne çıkınca drain ile source arasında kanal oluşur ve LED yanar.`, h`MOSFET tam açıkken LED akımı (5 − 2) / 220 = 13,6 mA.`],
  });

  tanim('mosfet/n-mosfet-anahtar', {
    ad: 'MOSFET ile 12 V motor',
    metin: h`<p>3,3 V'luk bir kontrol sinyaliyle (3,3 V kaynak ve anahtar) bir N-MOSFET üzerinden 12 V'luk bir motoru sür; motorun direncini 12 Ω al. Motora ters paralel bir diyot, kapıya seri bir direnç ve kapıdan toprağa bir aşağı çekme direnci ekle.</p><p>3,3 V ile tam açılması için eşik gerilimi düşük bir MOSFET seç: elemanın özelliklerinden V<sub>th</sub>'yi 1 V yap (AO3400 gibi).</p>`,
    ipucu: h`Motor drain ile 12 V arasına, source toprağa. Diyotun katodu 12 V tarafına bakar.`,
    kosullar: [
      { ad: 'N-MOSFET, motor, diyot ve anahtar var', f: (c) => c.say('NMOS') >= 1 && c.say('MOTOR') >= 1 && c.say('D') >= 1 && c.say('S') >= 1 },
      { ad: 'Anahtar kapalıyken MOSFET iletimde, motor akımı en az 0,9 A', f: (c) => { const k = c.anahtar(true); const I = enBuyuk(k, 'MOTOR'); return [k.tip('NMOS').some((q) => k.r(q).durum === 'iletim') && I >= 0.9, olc(I, 'A')]; } },
      { ad: 'Anahtar açıkken MOSFET kesimde, motor duruyor', f: (c) => { const a = c.anahtar(false); const I = enBuyuk(a, 'MOTOR'); return [c.say('S') > 0 && a.say('NMOS') > 0 && a.tip('NMOS').every((q) => a.r(q).durum === 'kesim') && I < 1e-3, olc(I, 'A')]; } },
      { ad: 'Motora ters paralel bir diyot var', f: (c) => { const k = c.anahtar(true); return k.tip('MOTOR').some((m) => tersParalelDiyot(k, m)); } },
      { ad: 'Kapıdan toprağa aşağı çekme direnci var', f: (c) => c.tip('NMOS').some((q) => topragaDirenc(c, q, 'G')) },
    ],
    cozum: { p: [['VCC', 'VCC1', 9, 3, 0, '12'], ['MOTOR', 'M1', 9, 5, 1, '12'], ['D', 'D1', 13, 5, 3, { model: '1N5819', vf: '0.4' }], ['NMOS', 'Q1', 8, 9, 0, { model: 'AO3400', vth: '1', rds: '0.03' }],
      ['GND', 'GND1', 9, 11, 0], ['R', 'R1', 4, 9, 0, '100'], ['R', 'R2', 6, 13, 1, '10k'], ['GND', 'GND2', 6, 15, 0],
      ['S', 'S1', 2, 7, 1, true], ['VCC', 'VCC2', 2, 5, 0, '3.3']],
    w: [[9, 3, 13, 3], [9, 7, 13, 7], [6, 9, 6, 11]] },
    aciklama: [h`Kapıdan DC akım geçmez; 100 Ω'luk seri direnç yalnızca anahtarlama anında kapı kapasitesini dolduran akımı sınırlar.`, h`Anahtar kapalıyken V<sub>GS</sub> ≈ 3,3 V; düşük eşikli MOSFET bu gerilimde tam açılır ve motor akımı yaklaşık 12 / 12 = 1 A olur. MOSFET'in kaybı P = I² · R<sub>DS(on)</sub> = 1 · 0,03 = 0,03 W.`, h`Motor bir bobindir: MOSFET kapanınca oluşan ters gerilimi diyot söndürür. 10 kΩ aşağı çekme, kontrol sinyali yokken MOSFET'i kapalı tutar.`],
  });

  tanim('mosfet/p-mosfet-yuksek-taraf', {
    ad: 'Ters polarite koruması',
    metin: h`<p>12 V'luk bir aküyü (pil) bir P-MOSFET ile ters bağlanmaya karşı koru: akü doğru takılınca 100 Ω'luk yük beslensin, ters takılınca yüke akım gitmesin. Yük yaklaşık 1,4 W harcar; güç değerini 2 W yap. MOSFET'in kapısını bir dirençle toprağa bağla.</p>`,
    ipucu: h`MOSFET artı hatta durur: drain aküye, source yüke bakar. Kontrol, aküyü ters çevirip de dener.`,
    kosullar: [
      { ad: 'Pil, P-MOSFET ve yük direnci var', f: (c) => c.say('V') >= 1 && c.say('PMOS') >= 1 && c.say('R') >= 1 },
      { ad: "MOSFET'in kapısı toprağa bağlı (doğrudan ya da dirençle)", f: (c) => c.tip('PMOS').some((q) => c.toprakta(q, 'G') || topragaDirenc(c, q, 'G')) },
      { ad: "Akü doğru bağlıyken yükte 11,5 V'tan fazla var", f: (c) => { const V = enBuyukV(c, 'R'); return [V > 11.5, olc(V, 'V')]; } },
      { ad: "Akü ters bağlanınca yükten 1 mA'den az akım geçiyor", f: (c) => { const t = c.ters(); const I = enBuyuk(t, 'R'); return [c.say('PMOS') > 0 && c.say('R') > 0 && t.tamam && I < 1e-3, olc(I, 'A')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '12'], ['PMOS', 'Q1', 8, 3, 1, { m: true }], ['R', 'R1', 8, 7, 1, '100k'], ['R', 'RL', 14, 6, 1, { v: '100', p: '2' }], ['GND', 'GND1', 5, 9, 0]],
      w: [[2, 4, 2, 2, 6, 2], [10, 2, 14, 2, 14, 4], [2, 8, 2, 9, 14, 9, 14, 8]] },
    aciklama: [h`Doğru bağlantıda önce gövde diyotu iletir ve source yaklaşık 11,3 V'a çıkar. Kapı toprakta olduğu için V<sub>SG</sub> ≈ 11 V olur ve MOSFET tamamen açılır: yükte yaklaşık 12 V vardır, kayıp çok küçüktür.`, h`Ters bağlantıda gövde diyotu ters kutuplanır, V<sub>SG</sub> sıfır ya da negatif olur ve MOSFET kapalı kalır: yük korunur.`, h`Seri bir diyotla da koruma yapılabilir ama diyot 0,7 V düşürür ve ısınır; MOSFET'in kaybı yalnızca I² · R<sub>DS(on)</sub> kadardır.`],
  });

  tanim('mosfet/bjt-mi-mosfet-mi', {
    ad: 'Aynı yük, iki anahtar',
    metin: h`<p>12 V ile 1 A çeken bir yükü (12 Ω'luk, 25 W'lık bir direnç) iki ayrı devrede sür: birinde NPN transistör, diğerinde N-MOSFET. İkisinde de anahtar tam açık olsun ve yük akımı en az 0,9 A. Sonra iki anahtarın harcadığı gücü karşılaştır.</p><p>Bu akım için güç transistörü kullan: NPN'in modelini TIP31C, β'sını 50 yap.</p>`,
    ipucu: h`β = 50 ile 1 A için en az 20 mA beyz akımı gerekir. 5 V'tan 100 Ω'luk bir beyz direnci yaklaşık 43 mA verir. MOSFET'in kapısına doğrudan 5 V verebilirsin.`,
    kosullar: [
      { ad: 'Bir NPN ve bir N-MOSFET var', f: (c) => c.say('NPN') >= 1 && c.say('NMOS') >= 1 },
      { ad: 'NPN doyumda ve kolektör akımı en az 0,9 A', f: (c) => { const L = c.tip('NPN').map((p) => c.r(p)); const I = L.reduce((m, r) => Math.max(m, r.IC || 0), 0); return [L.some((r) => r.durum === 'doyum' && r.IC >= 0.9), olc(I, 'A')]; } },
      { ad: 'MOSFET iletimde ve akımı en az 0,9 A', f: (c) => { const L = c.tip('NMOS').map((p) => c.r(p)); const I = L.reduce((m, r) => Math.max(m, r.ID || 0), 0); return [L.some((r) => r.durum === 'iletim' && r.ID >= 0.9), olc(I, 'A')]; } },
      { ad: "MOSFET'in harcadığı güç NPN'inkinden az", f: (c) => {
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
    aciklama: [h`BJT doyumda bile yaklaşık V<sub>CE</sub> = 0,2 V düşürür: P ≈ 0,2 · 1 = 0,2 W; ayrıca beyz için yaklaşık 40 mA gerekir.`, h`MOSFET açıkken bir direnç gibidir: P = I² · R<sub>DS(on)</sub> = 1² · 0,03 = 0,03 W, yani yaklaşık 7 kat az. Kapı akımı ise sıfırdır.`, h`Büyük akımlarda MOSFET daha az ısınır ve sürmesi kolaydır; BJT küçük akımlarda ucuz ve basit bir çözümdür.`],
  });

  /* Paket 7: Op-amp */
  tanim('op-amp/ideal-op-amp', {
    ad: 'Karşılaştırıcı ile ışık uyarısı',
    metin: h`<p>Bir op-amp ile karşılaştırıcı kur. Bir gerilim bölücüyle 2,5 V'luk bir referans, bir potansiyometreyle de 0 ile 5 V arası ayarlanabilir bir giriş oluştur. Giriş referansı geçince op-amp çıkışındaki LED yansın. Op-amp'ı 5 V ile 0 V arasında besle: özelliklerinden V+ = 5, V− = 0 yap.</p>`,
    ipucu: h`Referansı eksi girişe, pot gerilimini artı girişe bağla. Geri besleme direnci koyma; çıkış hep beslemelerden birine gider.`,
    kosullar: [
      { ad: 'Op-amp, pot ve LED var', f: (c) => c.say('OPAMP') >= 1 && c.say('POT') >= 1 && c.say('LED') >= 1 },
      { ad: 'Girişlerden birinde 2,4 ile 2,6 V arası sabit bir referans var', f: (c) => {
        const a = c.pot(0), b = c.pot(1);
        return c.tip('OPAMP').some((q) => ['+', '-'].some((g) => arasi(a.V(a.bul(q.id), g), 2.4, 2.6) && arasi(b.V(b.bul(q.id), g), 2.4, 2.6)));
      } },
      { ad: 'Pot bir uçtayken LED sönük, öbür uçtayken en az 5 mA ile yanıyor', f: (c) => { const a = enBuyuk(c.pot(0), 'LED'), b = enBuyuk(c.pot(1), 'LED'); return [Math.min(a, b) < 1e-4 && Math.max(a, b) >= 0.005, DA.si(a, 'A', 2) + ' ve ' + DA.si(b, 'A', 2)]; } },
      { ad: 'Op-amp geri beslemesiz çalışıyor: iki uçta da doyumda', f: (c) => { const a = c.pot(0), b = c.pot(1); return a.say('OPAMP') > 0 && a.tamam && b.tamam && a.tip('OPAMP').every((q) => a.r(q).durum !== 'lineer') && b.tip('OPAMP').every((q) => b.r(q).durum !== 'lineer'); } },
    ],
    cozum: { p: [['OPAMP', 'U1', 12, 8, 0, { vp: '5', vn: '0' }], ['VCC', 'VCC1', 4, 1, 0, '5'], ['R', 'R1', 4, 4, 1, '10k'], ['R', 'R2', 4, 8, 1, '10k'], ['GND', 'GND1', 4, 11, 0],
      ['VCC', 'VCC2', 8, 11, 0, '5'], ['POT', 'P1', 8, 14, 1, { v: '10k', k: 0.3 }], ['GND', 'GND2', 8, 17, 0],
      ['R', 'R3', 17, 8, 0, '330'], ['LED', 'D1', 19, 10, 1, 'kirmizi'], ['GND', 'GND3', 19, 13, 0]],
    w: [[4, 1, 4, 2], [4, 10, 4, 11], [4, 6, 8, 6, 8, 7, 10, 7], [8, 11, 8, 12], [10, 14, 10, 9], [8, 16, 8, 17], [19, 12, 19, 13]] },
    aciklama: [h`R1 = R2 = 10 kΩ'luk bölücü eksi girişe 2,5 V referans verir.`, h`Artı giriş referanstan büyükse çıkış pozitif beslemeye (5 V), küçükse 0 V'a gider. Geri besleme olmadığı için op-amp hep doyumdadır.`, h`Çıkış 5 V iken LED akımı (5 − 2) / 330 = 9,1 mA.`],
  });

  tanim('op-amp/temel-yukseltecler', {
    ad: 'Kazancı −4,7 olan yükselteç',
    metin: h`<p>Op-amp ile kazancı yaklaşık −4,7 olan bir eviren yükselteç kur. Girişe 1 V uygula: çıkış −4,7 V civarında olmalı. Op-amp ±12 V ile beslensin (varsayılan ayar).</p>`,
    ipucu: h`Eviren yükselteçte kazanç −R<sub>f</sub> / R<sub>g</sub>. Artı giriş toprağa bağlanır.`,
    kosullar: [
      { ad: 'Op-amp ve en az iki direnç var', f: (c) => c.say('OPAMP') >= 1 && c.say('R') >= 2 },
      { ad: 'Artı giriş toprakta', f: (c) => c.tip('OPAMP').some((q) => c.toprakta(q, '+')) },
      { ad: "Girişte 1 V'luk bir kaynak var", f: (c) => kaynaklar(c).some((p) => yakin(deger(p), 1, 0.01)) },
      { ad: 'Op-amp doğrusal bölgede (doyumda değil)', f: (c) => c.tip('OPAMP').some((q) => c.r(q).durum === 'lineer') },
      { ad: 'Çıkış −4,9 ile −4,5 V arası', f: (c) => { const q = c.tip('OPAMP')[0]; const V = q ? c.r(q).Vo : NaN; return [arasi(V, -4.9, -4.5), olc(V, 'V')]; } },
    ],
    cozum: { p: [['OPAMP', 'U1', 10, 6, 0], ['R', 'R1', 5, 5, 0, '10k'], ['R', 'R2', 10, 2, 0, '47k'], ['VCC', 'VIN', 3, 5, 0, '1'], ['GND', 'GND1', 8, 8, 0], ['NOT', 'N1', 17, 6, 0, 'Vçıkış']],
      w: [[7, 5, 8, 5], [8, 2, 7, 2, 7, 5], [12, 2, 13, 2, 13, 6], [8, 7, 8, 8], [13, 6, 15, 6]] },
    aciklama: [h`Eviren yükselteçte kazanç −R<sub>f</sub> / R<sub>g</sub>. −4,7 için R<sub>f</sub> = 47 kΩ, R<sub>g</sub> = 10 kΩ.`, h`Çıkış −4,7 · 1 V = −4,7 V; ±12 V beslemenin içinde kaldığı için op-amp doyuma girmez.`, h`Eksi giriş "sanal toprak"tır: artı giriş toprakta olduğu için op-amp eksi girişi de yaklaşık 0 V'ta tutar.`],
  });

  tanim('op-amp/toplayici-ve-fark', {
    ad: 'Ağırlıklı toplayıcı',
    metin: h`<p>İki girişli eviren bir toplayıcı kur. Girişler V<sub>1</sub> = 1 V ve V<sub>2</sub> = 2 V olsun. Çıkış V<sub>çıkış</sub> = −(V<sub>1</sub> + 2 · V<sub>2</sub>) olmalı: ikinci girişin ağırlığı iki kat. Beklenen çıkış yaklaşık −5 V.</p>`,
    ipucu: h`Her girişin ağırlığı R<sub>f</sub> / R<sub>giriş</sub>. R<sub>f</sub> = 10 kΩ ise ikinci girişin direnci 5 kΩ civarında olmalı.`,
    kosullar: [
      { ad: 'Op-amp ve en az üç direnç var', f: (c) => c.say('OPAMP') >= 1 && c.say('R') >= 3 },
      { ad: "Girişlerde 1 V ve 2 V'luk iki kaynak var", f: (c) => [1, 2].every((v) => kaynaklar(c).some((p) => yakin(deger(p), v, 0.01))) },
      { ad: 'Op-amp doğrusal bölgede', f: (c) => c.tip('OPAMP').some((q) => c.r(q).durum === 'lineer') },
      { ad: 'Birinci girişin ağırlığı 1, ikincinin 2', f: (c) => {
        const k1 = kaynaklar(c).find((p) => yakin(deger(p), 1, 0.01)), k2 = kaynaklar(c).find((p) => yakin(deger(p), 2, 0.01));
        const q = c.tip('OPAMP')[0];
        if (!k1 || !k2 || !q) return false;
        const a = c.yeni('a1', (d2) => d2.parcalar.forEach((p) => { if (p.id === k2.id) p.v = '0'; }));
        const b = c.yeni('a2', (d2) => d2.parcalar.forEach((p) => { if (p.id === k1.id) p.v = '0'; }));
        const w1 = -(a.r(a.bul(q.id)).Vo) / 1, w2 = -(b.r(b.bul(q.id)).Vo) / 2;
        return [yakin(w1, 1, 0.05) && yakin(w2, 2, 0.05), 'ağırlıklar ' + DA.sayi(w1, 3) + ' ve ' + DA.sayi(w2, 3)];
      } },
      { ad: 'Çıkış −5,25 ile −4,75 V arası', f: (c) => { const q = c.tip('OPAMP')[0]; const V = q ? c.r(q).Vo : NaN; return [arasi(V, -5.25, -4.75), olc(V, 'V')]; } },
    ],
    cozum: { p: [['OPAMP', 'U1', 10, 6, 0], ['R', 'R1', 5, 5, 2, '10k'], ['R', 'R2', 5, 3, 0, '5.1k'], ['R', 'R3', 10, 1, 0, '10k'], ['VCC', 'V1', 3, 5, 0, '1'], ['VCC', 'V2', 3, 3, 0, '2'],
      ['GND', 'GND1', 8, 8, 0], ['NOT', 'N1', 17, 6, 0, 'Vçıkış']],
    w: [[7, 5, 8, 5], [7, 3, 7, 5], [8, 1, 7, 1, 7, 3], [12, 1, 13, 1, 13, 6], [8, 7, 8, 8], [13, 6, 15, 6]] },
    aciklama: [h`V<sub>çıkış</sub> = −(R<sub>f</sub> / R<sub>1</sub> · V<sub>1</sub> + R<sub>f</sub> / R<sub>2</sub> · V<sub>2</sub>). R<sub>f</sub> = R<sub>1</sub> = 10 kΩ ise V<sub>1</sub>'in ağırlığı 1.`, h`V<sub>2</sub>'nin ağırlığı 2 olsun: R<sub>2</sub> = R<sub>f</sub> / 2 = 5 kΩ; standart değer 5,1 kΩ (ağırlık 1,96).`, h`Sonuç: −(1 + 1,96 · 2) ≈ −4,9 V.`],
  });

  /* Paket 8: Uygulamalı devreler */
  tanim('uygulama/gerilim-regulatorleri', {
    ad: "7805'i serin tut",
    metin: h`<p>7805 ile 250 mA çeken bir yükü (20 Ω'luk, 2 W'lık bir direnç) 5 V ile besle. Regülatörün harcadığı güç 1,5 W'ı aşmasın ve regülatör düşüm bölgesine girmesin: giriş gerilimini buna göre seç.</p>`,
    ipucu: h`Regülatörün kaybı (V<sub>giriş</sub> − 5) · 0,25. Düşüm gerilimi 2 V olduğu için giriş en az 7 V olmalı.`,
    kosullar: [
      { ad: 'Regülatör, kaynak ve yük var', f: (c) => c.say('REG') >= 1 && kaynaklar(c).length >= 1 && c.say('R', 'LAMBA', 'MOTOR') >= 1 },
      { ad: 'Regülatör regüle ediyor (giriş yeterli)', f: (c) => c.tip('REG').some((q) => c.r(q).durum === 'regule') },
      { ad: 'Çıkış 4,9 ile 5,1 V arası', f: (c) => { const q = c.tip('REG')[0]; const V = q ? c.r(q).Vout : NaN; return [arasi(V, 4.9, 5.1), olc(V, 'V')]; } },
      { ad: 'Yük akımı 225 ile 275 mA arası', f: (c) => { const q = c.tip('REG')[0]; const I = q ? c.r(q).I : NaN; return [arasi(I, 0.225, 0.275), olc(I, 'A')]; } },
      { ad: "Regülatörün gücü 1,5 W'ın altında", f: (c) => { const q = c.tip('REG')[0]; const P = q ? c.r(q).P : NaN; return [arasi(P, 0, 1.5) && P > 0, olc(P, 'W')]; } },
    ],
    cozum: { p: [['V', 'V1', 2, 6, 1, '9'], ['REG', 'U1', 8, 2, 0, { model: '7805', v: '5', vd: '2' }], ['C', 'C1', 4, 6, 1, '330n'], ['C', 'C2', 13, 6, 1, '100n'],
      ['R', 'RL', 17, 6, 1, { v: '20', p: '2' }], ['GND', 'GND1', 10, 8, 0]],
    w: [[2, 4, 2, 2, 5, 2], [4, 2, 4, 4], [8, 4, 8, 8], [11, 2, 17, 2, 17, 4], [13, 2, 13, 4], [2, 8, 17, 8]] },
    aciklama: [h`Yük akımı 5 / 20 = 250 mA.`, h`12 V girişte kayıp (12 − 5) · 0,25 = 1,75 W olurdu: sınır aşılır. Düşüm yüzünden giriş en az 5 + 2 = 7 V olmalı.`, h`9 V ile P = (9 − 5) · 0,25 = 1 W. Güç sınırı için giriş en fazla 5 + 1,5 / 0,25 = 11 V olabilir.`],
  });

  tanim('uygulama/zamanlayici-555', {
    ad: '555 için 1 kHz zamanlama ağı',
    metin: h`<p>Çizim aracında 555 entegresi yok, ama frekansı belirleyen zamanlama ağını kurabilirsin: beslemeden R1'e, R1'den R2'ye, R2'den kondansatöre ve kondansatörden toprağa giden bir zincir. Değerleri öyle seç ki 555 kararsız modda yaklaşık 1 kHz'te (950 ile 1050 Hz arası) çalışsın ve görev oranı %60'ın altında kalsın.</p>`,
    ipucu: h`f = 1,44 / ((R1 + 2 · R2) · C). Görev oranını düşük tutmak için R1'i R2'den küçük seç. C = 100 nF ile başla.`,
    kosullar: [
      { ad: 'Besleme, iki direnç ve bir kondansatör var', f: (c) => kaynaklar(c).length >= 1 && c.say('R') >= 2 && c.say('C', 'CE') >= 1 },
      { ad: 'Zincir doğru: besleme, R1, R2, kondansatör, toprak', f: (c) => !!zincir555(c) },
      { ad: 'Frekans 950 ile 1050 Hz arası', f: (c) => { const z = zincir555(c); if (!z) return false; const f = 1.44 / ((z.R1 + 2 * z.R2) * z.C); return [arasi(f, 950, 1050), olc(f, 'Hz')]; } },
      { ad: "Görev oranı %60'ın altında", f: (c) => { const z = zincir555(c); if (!z) return false; const D = (z.R1 + z.R2) / (z.R1 + 2 * z.R2); return [D < 0.6, 'şu an %' + DA.sayi(D * 100, 3)]; } },
    ],
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '1k'], ['R', 'R2', 3, 8, 1, '6.8k'], ['C', 'C1', 3, 12, 1, '100n'], ['GND', 'GND1', 3, 15, 0],
      ['NOT', 'N1', 9, 6, 0, '555: 7. bacak'], ['NOT', 'N2', 9, 10, 0, '555: 2. ve 6. bacak']],
    w: [[3, 1, 3, 2], [3, 14, 3, 15], [3, 6, 5, 6], [3, 10, 5, 10]] },
    aciklama: [h`f = 1,44 / ((R1 + 2 · R2) · C). C = 100 nF seçilirse R1 + 2 · R2 = 1,44 / (1000 · 100 · 10<sup>−9</sup>) = 14,4 kΩ olmalı.`, h`Görev oranı düşük olsun diye R1 küçük seçilir: R1 = 1 kΩ, R2 = 6,8 kΩ (E12). f = 1,44 / (14,6k · 100n) = 986 Hz.`, h`Görev oranı (R1 + R2) / (R1 + 2 · R2) = 7,8 / 14,6 = %53. Gerçek devrede 555'in 7. bacağı R1 ile R2'nin birleştiği noktaya, 2. ve 6. bacakları kondansatörün üst ucuna bağlanır.`],
  });

  tanim('uygulama/mcu-girisleri', {
    ad: 'Buton ve seviye düşürme',
    metin: h`<p>İki giriş devresi kur:</p><ol><li>3,3 V'luk bir mikrodenetleyici girişi için yukarı çekme dirençli bir buton (anahtar). Buton açıkken giriş 3,3 V, basılıyken 0 V olsun; basılıyken 0,5 mA'den az akım aksın.</li><li>5 V'luk bir sensör çıkışını iki dirençle 3,0 ile 3,4 V arasına düşüren bir bölücü.</li></ol>`,
    ipucu: h`Butonun bir ucu toprağa, öbür ucu girişe; girişten 3,3 V'a bir direnç. Bölücü için 1,8 kΩ ve 3,3 kΩ'u dene.`,
    kosullar: [
      { ad: 'Bir anahtar (buton) ve en az üç direnç var', f: (c) => c.say('S') >= 1 && c.say('R') >= 3 },
      { ad: 'Buton açıkken giriş 3,3 V okuyor', f: (c) => { const g = butonGirisi(c); if (!g) return false; const a = c.anahtar(false); const V = a.V(a.bul(g.s.id), g.pin); return [arasi(V, 3.2, 3.4), olc(V, 'V')]; } },
      { ad: "Buton basılıyken giriş 0 V ve akım 0,5 mA'den az", f: (c) => { const g = butonGirisi(c); if (!g) return false; const k = c.anahtar(true); const s = k.bul(g.s.id); const V = k.V(s, g.pin), I = akim(k, s); return [V < 0.1 && I > 1e-6 && I < 0.0005, olc(I, 'A')]; } },
      { ad: '5 V bölücünün çıkışı 3,0 ile 3,4 V arası', f: (c) => {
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
    cozum: { p: [['VCC', 'VCC1', 3, 1, 0, '3.3'], ['R', 'R1', 3, 4, 1, '10k'], ['S', 'S1', 3, 9, 1, false], ['GND', 'GND1', 3, 12, 0], ['NOT', 'N1', 9, 6, 0, 'GPIO girişi'],
      ['VCC', 'VCC2', 15, 1, 0, '5'], ['R', 'R2', 15, 4, 1, '1.8k'], ['R', 'R3', 15, 8, 1, '3.3k'], ['GND', 'GND2', 15, 11, 0], ['NOT', 'N2', 21, 6, 0, 'MCU girişine']],
    w: [[3, 1, 3, 2], [3, 6, 3, 7], [3, 11, 3, 12], [3, 6, 5, 6], [15, 1, 15, 2], [15, 10, 15, 11], [15, 6, 17, 6]] },
    aciklama: [h`Buton açıkken yukarı çekme direncinden akım geçmez, giriş 3,3 V okur. Basılınca giriş toprağa bağlanır: 0 V.`, h`Basılıyken akım 3,3 / 10k = 0,33 mA. 4,7 kΩ seçilseydi 0,7 mA olurdu ve koşul sağlanmazdı.`, h`Seviye düşürme: 5 · 3,3k / (1,8k + 3,3k) = 3,24 V; 3,3 V'luk girişe güvenle bağlanır.`],
  });

  tanim('uygulama/mcu-cikislari', {
    ad: 'Pinden röle sürme',
    metin: h`<p>3,3 V'luk bir mikrodenetleyici pini (3,3 V kaynak ve anahtar) ile bir NPN transistör üzerinden 5 V'luk bir röle bobinini sür. Röle bobinini bobin elemanıyla çiz ve DC direncini 70 Ω yap (5 V'ta yaklaşık 70 mA çeker). Bobine ters paralel bir diyot koy; pinden çekilen akım 5 mA'i geçmesin.</p>`,
    ipucu: h`Bobin 5 V ile kolektör arasına gelir. Beyze 1 kΩ civarında bir seri direnç ve beyzden toprağa 10 kΩ koy.`,
    kosullar: [
      { ad: 'NPN transistör, bobin, diyot ve anahtar var', f: (c) => c.say('NPN') >= 1 && c.say('L') >= 1 && c.say('D') >= 1 && c.say('S') >= 1 },
      { ad: 'Anahtar kapalıyken bobin akımı 60 ile 75 mA, transistör doyumda', f: (c) => { const k = c.anahtar(true); const I = enBuyuk(k, 'L'); return [k.tip('NPN').some((q) => k.r(q).durum === 'doyum') && arasi(I, 0.06, 0.075), olc(I, 'A')]; } },
      { ad: 'Anahtar açıkken bobinden akım geçmiyor', f: (c) => { const a = c.anahtar(false); const I = enBuyuk(a, 'L'); return [c.say('S') > 0 && c.say('L') > 0 && I < 1e-3, olc(I, 'A')]; } },
      { ad: "Pinden (3,3 V kaynaktan) çekilen akım 5 mA'den az", f: (c) => { const k = c.anahtar(true); const p = kaynaklar(k).find((q) => yakin(deger(q), 3.3, 0.02)); const I = p ? akim(k, p) : NaN; return [!!p && I > 1e-5 && I < 0.005, p ? olc(I, 'A') : '3,3 V kaynak yok']; } },
      { ad: 'Bobine ters paralel bir diyot var', f: (c) => { const k = c.anahtar(true); return k.tip('L').some((l) => tersParalelDiyot(k, l)); } },
    ],
    cozum: { p: [['VCC', 'VCC1', 11, 1, 0, '5'], ['L', 'L1', 11, 5, 1, { v: '100m', rdc: '70' }], ['D', 'D1', 15, 5, 3, { model: '1N4148' }], ['NPN', 'Q1', 10, 9, 0], ['GND', 'GND1', 11, 12, 0],
      ['R', 'R1', 5, 9, 0, '1k'], ['R', 'R2', 8, 12, 1, '10k'], ['GND', 'GND2', 8, 15, 0], ['S', 'S1', 3, 6, 1, true], ['VCC', 'VCC2', 3, 2, 0, '3.3'], ['NOT', 'N1', 19, 5, 0, 'röle bobini']],
    w: [[11, 1, 11, 3], [11, 3, 15, 3], [11, 7, 15, 7], [11, 11, 11, 12], [7, 9, 8, 9], [8, 9, 8, 10], [8, 14, 8, 15], [3, 2, 3, 4], [3, 8, 3, 9]] },
    aciklama: [h`Bobin akımı (5 − 0,2) / 70 = 69 mA. Çoğu mikrodenetleyici pini bunu veremez; transistör gerekir.`, h`β = 100 için en az 0,7 mA beyz akımı yeter; güvenli doyum için yaklaşık 2,5 mA verilir: R<sub>B</sub> = (3,3 − 0,7) / 0,0025 ≈ 1 kΩ. Pinden yalnızca 2,6 mA çekilir.`, h`Transistör kapanınca bobinin akımı diyot üzerinden söner. Diyot olmasaydı kolektörde onlarca voltluk bir sıçrama transistörü bozabilirdi.`],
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
    if (m && O[m[1]]) { const o = O[m[1]]; return Object.assign({ id, ad: 'Örnek çözüm: ' + o.ad, aciklama: o.ad }, o.cozum); }
    return null;
  };
})();
