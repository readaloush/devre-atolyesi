/* Devre Atölyesi: devre şemasını SVG olarak çizer (ders figürleri, ana sayfa, çizim aracı) */
(function () {
  'use strict';
  const DA = window.DA;
  const G = DA.IZGARA;
  const f = (n) => Math.round(n * 10) / 10;
  let sayac = 0;
  const yaziGen = (m) => String(m).length * 6.7;

  /* ---------- Akım akışı ---------- */
  /* Noktalar 20 px aralıklı (ızgara adımı): kablo parçaları birleşince dizi kesintisiz görünür */
  const AKIM_ADIM = 20, AKIM_ESIK = 5e-7;
  /* Hız akımla büyür (1 mA için saniyede 40 px); üs 0,35 küçük ve büyük akımları aynı ekranda ayırt ettirir */
  const akimStil = (I) => {
    const hiz = Math.max(5, Math.min(220, 40 * Math.pow(Math.abs(I) / 1e-3, 0.35)));
    const sure = AKIM_ADIM / hiz;
    const t = (typeof performance !== 'undefined' && performance.now ? performance.now() : 0) / 1000;
    /* Gecikme ortak saatten hesaplanır: şema yeniden çizilse de noktalar zıplamaz */
    return 'animation-duration:' + sure.toFixed(3) + 's;animation-delay:-' + (t % sure).toFixed(3) + 's';
  };
  /* Parçanın içinden geçen akım yolları (yerel piksel koordinatı, akımın pozitif yönünde) */
  const YATAY = [[-40, 0], [40, 0]];
  const BJT_CE = [[20, -40], [20, -21], [-9, -7], [-9, 7], [20, 21], [20, 40]];
  const FET_DS = [[20, -40], [20, -12], [-5, -12], [-5, 12], [20, 12], [20, 40]];
  function icYollar(p, r) {
    switch (p.t) {
      case 'R': case 'L': case 'LAMBA': case 'MOTOR': case 'I': case 'D': case 'LED': case 'Z': return [[YATAY, r.I]];
      case 'S': return p.kapali ? [[YATAY, r.I]] : [];
      case 'V': case 'AC': return [[[[40, 0], [-40, 0]], r.I]];
      case 'POT': return [[[[-40, 0], [0, 0], [0, -40]], r.I1w], [[[0, -40], [0, 0], [40, 0]], r.Iw2]];
      case 'NPN': return [[BJT_CE, r.IC], [[[-40, 0], [-9, 0], [-9, 7], [20, 21], [20, 40]], r.IB]];
      case 'PNP': return [[BJT_CE, r.IC], [[[20, -40], [20, -21], [-9, -7], [-9, 0], [-40, 0]], r.IB]];
      case 'NMOS': case 'PMOS': return [[FET_DS, r.ID]];
      case 'REG': return [[[[-60, 0], [60, 0]], r.I]];
      default: return [];
    }
  }
  /* Fare üstüne gelince görünen kısa bilgi */
  function akimBilgi(p, r) {
    const A = (x) => DA.si(Math.abs(x || 0), 'A'), V = (x) => DA.si(x || 0, 'V');
    switch (p.t) {
      case 'NPN': case 'PNP': return 'IB = ' + A(r.IB) + ', IC = ' + A(r.IC) + ', VCE = ' + V(r.VCE) + ' (' + DA.durumAdi[r.durum] + ')';
      case 'NMOS': case 'PMOS': return 'ID = ' + A(r.ID) + ', VGS = ' + V(r.VGS) + ', VDS = ' + V(r.VDS) + ' (' + DA.durumAdi[r.durum] + ')';
      case 'OPAMP': return 'Vo = ' + V(r.Vo) + ', Io = ' + A(r.Io);
      case 'REG': return 'Vin = ' + V(r.Vin) + ', Vout = ' + V(r.Vout) + ', I = ' + A(r.I);
      case 'POT': return 'P = ' + DA.si(Math.abs(r.P || 0), 'W');
      default: return r.I === undefined ? '' : 'I = ' + A(r.I) + ', V = ' + V(r.V) + ', P = ' + DA.si(Math.abs(r.P || 0), 'W');
    }
  }

  /* Parça etiketlerinin konumu: etiket yönüne göre sola, sağa, üste ya da alta yaslanır */
  DA.etiketler = function (p, o) {
    o = o || {};
    const s = DA.semboller[p.t];
    if (!s || s.etiketYok || !s.etiketYer) return [];
    const [lx, ly] = DA.don(s.etiketYer[0], s.etiketYer[1], p.r, p.m);
    const ax = p.x * G + lx, ay = p.y * G + ly;
    const satir = [];
    if (!s.tekEtiket && !o.adGizle) satir.push({ m: p.id, c: 'ad' });
    const dv = s.deger(p);
    if (dv && !o.degerGizle && !p.degerGizle) satir.push({ m: dv, c: 'deger' });
    if (!satir.length) return [];
    let anchor, ys;
    if (Math.abs(lx) >= Math.abs(ly)) {
      anchor = lx >= 0 ? 'start' : 'end';
      const y0 = ay - (satir.length - 1) * 7.5 + 4.5;
      ys = satir.map((_, i) => y0 + i * 15);
    } else if (ly < 0) {
      anchor = 'middle';
      ys = satir.map((_, i) => ay - (satir.length - 1 - i) * 15);
    } else {
      anchor = 'middle';
      ys = satir.map((_, i) => ay + 10 + i * 15);
    }
    return satir.map((sx, i) => ({ x: ax, y: ys[i], metin: sx.m, sinif: sx.c, anchor }));
  };

  DA.cizimSvg = function (devre, o) {
    o = o || {};
    const sonuc = o.sonuc && o.sonuc.tamam ? o.sonuc : null;
    const ag = (sonuc && sonuc.ag) || o.ag || DA.ag(devre);
    const id = 'sm' + (++sayac);
    let bx1 = Infinity, by1 = Infinity, bx2 = -Infinity, by2 = -Infinity;
    const genis = (a, b, c, d) => { if (a < bx1) bx1 = a; if (b < by1) by1 = b; if (c > bx2) bx2 = c; if (d > by2) by2 = d; };
    const arka = [], parcalar = [], yazilar = [], akimIc = [], ustler = [];
    const akis = !!(o.akim && sonuc);
    const dolu = [];

    for (const p of devre.parcalar) {
      const s = DA.semboller[p.t];
      if (!s) continue;
      const k = DA.parcaKutu(p);
      if (p.t !== 'NOT') { genis(k[0], k[1], k[2], k[3]); dolu.push([k[0] + 2, k[1] + 2, k[2] - 2, k[3] - 2]); }
      const don = 'translate(' + p.x * G + ',' + p.y * G + ') rotate(' + 90 * (p.r || 0) + ')' + (p.m ? ' scale(-1,1)' : '');
      const sec = o.secili && o.secili.has(p.id);
      const tik = o.tiklanir && o.tiklanir.indexOf(p.t) >= 0;
      const kt = s.kutu;
      let alan = '<rect class="parca-alan" x="' + kt[0] + '" y="' + kt[1] + '" width="' + (kt[2] - kt[0]) + '" height="' + (kt[3] - kt[1]) + '" rx="4"/>';
      if (p.t === 'NOT') {
        const w = Math.max(40, yaziGen(p.metin || '') + 12);
        alan = '<rect class="parca-alan" x="' + f(-w / 2) + '" y="-12" width="' + f(w) + '" height="24" rx="4"/>';
        genis(p.x * G - w / 2, p.y * G - 12, p.x * G + w / 2, p.y * G + 12);
        dolu.push([p.x * G - w / 2, p.y * G - 12, p.x * G + w / 2, p.y * G + 12]);
      }
      const ipucu = tik && p.t === 'S' ? '<rect class="anahtar-ipucu" x="-24" y="-22" width="48" height="32" rx="6"/>' : '';
      const bilgi = akis && sonuc.parca[p.id] ? akimBilgi(p, sonuc.parca[p.id]) : '';
      parcalar.push('<g class="parca' + (sec ? ' secili' : '') + (tik ? ' tiklanir' : '') + '" data-id="' + DA.esc(p.id) + '" transform="' + don + '">' + (bilgi ? '<title>' + DA.esc(p.id + ': ' + bilgi) + '</title>' : '') + alan + ipucu + s.ciz(p) + '</g>');
      if (s.icYazi) yazilar.push('<text class="ic" x="' + p.x * G + '" y="' + (p.y * G + 5.5) + '" text-anchor="middle">' + s.icYazi + '</text>');
      if (s.icMetin) yazilar.push('<text class="ic" x="' + p.x * G + '" y="' + (p.y * G + 5) + '" text-anchor="middle">' + DA.esc(s.icMetin(p)) + '</text>');
      if (p.t === 'NOT') yazilar.push('<text class="not-metin" x="' + p.x * G + '" y="' + (p.y * G + 4.5) + '" text-anchor="middle">' + DA.esc(p.metin || '') + '</text>');

      if (sonuc && sonuc.parca[p.id]) {
        const r = sonuc.parca[p.id];
        if (p.t === 'LED' && r.I > 2e-4) {
          const renk = (DA.ledRenk[p.renk] || DA.ledRenk.kirmizi).hex;
          const op = Math.min(1, r.I / 0.012);
          arka.push('<circle class="parlama" cx="' + p.x * G + '" cy="' + p.y * G + '" r="24" fill="' + renk + '" opacity="' + f(0.3 + 0.6 * op) + '" filter="url(#' + id + '-p)"/>');
        }
        if (p.t === 'LAMBA') {
          const pn = DA.oku(p.p) || 1;
          const op = Math.min(1, Math.abs(r.P) / pn);
          if (op > 0.03) arka.push('<circle class="parlama" cx="' + p.x * G + '" cy="' + p.y * G + '" r="26" fill="#FFD54A" opacity="' + f(0.25 + 0.65 * op) + '" filter="url(#' + id + '-p)"/>');
        }
        if (akis) {
          const cx = p.x * G, cy = p.y * G;
          /* Direnç ısınması: harcanan gücün direncin güç değerine oranı */
          if (p.t === 'R' || p.t === 'POT') {
            const op = Math.min(1, Math.abs(r.P || 0) / (DA.oku(p.p) || 0.25));
            if (op > 0.04) arka.push('<circle class="parlama" cx="' + cx + '" cy="' + cy + '" r="24" fill="#FF6A1F" opacity="' + f(0.15 + 0.6 * op) + '" filter="url(#' + id + '-p)"/>');
          }
          /* Transistörün durumu: iletimde ya da doyumda yeşil, aktif bölgede sarı */
          if (p.t === 'NMOS' || p.t === 'PMOS' || p.t === 'NPN' || p.t === 'PNP') {
            const renk = r.durum === 'iletim' || r.durum === 'doyum' ? '#21B36B' : r.durum === 'aktif' ? '#E8B33A' : '';
            if (renk) arka.push('<circle class="parlama" cx="' + cx + '" cy="' + cy + '" r="24" fill="' + renk + '" opacity="0.4" filter="url(#' + id + '-p)"/>');
          }
          /* Motor döner: hız akımla, yön akımın işaretiyle */
          if (p.t === 'MOTOR' && Math.abs(r.I) > 1e-4) {
            const tur = Math.min(2.5, 0.25 + Math.abs(r.I) * 2);
            ustler.push('<circle class="motor-don" cx="' + cx + '" cy="' + cy + '" r="10" style="animation-duration:' + (1 / tur).toFixed(2) + 's' + (r.I < 0 ? ';animation-direction:reverse' : '') + '"/>');
          }
          for (const [yol, I] of icYollar(p, r)) {
            if (!(Math.abs(I) > AKIM_ESIK)) continue;
            const nk = yol.map(([x, y]) => { const [dx, dy] = DA.don(x, y, p.r, p.m); return f(cx + dx) + ' ' + f(cy + dy); });
            if (I < 0) nk.reverse();
            akimIc.push('<path class="akim ic" d="M' + nk.join('L') + '" style="' + akimStil(I) + '"/>');
          }
        }
      }
      for (const e of DA.etiketler(p, o)) {
        const w = yaziGen(e.metin);
        const x0 = e.anchor === 'start' ? e.x : e.anchor === 'end' ? e.x - w : e.x - w / 2;
        genis(x0, e.y - 12, x0 + w, e.y + 4);
        dolu.push([x0, e.y - 12, x0 + w, e.y + 4]);
        yazilar.push('<text class="' + e.sinif + '" x="' + f(e.x) + '" y="' + f(e.y) + '" text-anchor="' + e.anchor + '">' + DA.esc(e.metin) + '</text>');
      }
    }

    const kablolar = [];
    let vmaks = 0;
    if (akis) for (let i = 1; i < sonuc.gerilim.length; i++) vmaks = Math.max(vmaks, Math.abs(sonuc.gerilim[i]));
    (devre.kablolar || []).forEach((w, i) => {
      const [x1, y1, x2, y2] = w.map((n) => n * G);
      genis(Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2));
      const sec = o.seciliKablo && o.seciliKablo.has(i);
      /* Akış açıkken kablo rengi gerilimi gösterir: artı kırmızıya, eksi maviye çalar, 0 V nötr kalır */
      let vrenk = '';
      if (akis && vmaks > 1e-6 && !sec) {
        const n = ag.noktaDugum.get(w[0] + ',' + w[1]);
        const g = n ? sonuc.gerilim[n] / vmaks : 0;
        if (Math.abs(g) > 0.01) vrenk = ' v-' + (g > 0 ? 'arti' : 'eksi') + '" style="--g:' + f(0.3 + Math.abs(g) * 0.6);
      }
      kablolar.push('<line class="kablo' + (sec ? ' secili' : '') + vrenk + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>');
      if (o.editor) kablolar.push('<line class="kablo-isabet" data-k="' + i + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>');
    });
    const akimKablo = [];
    if (akis) {
      for (const e of DA.kabloAkimlari(devre, sonuc)) {
        if (!(e.I > AKIM_ESIK)) continue;
        akimKablo.push('<line class="akim" x1="' + e.x1 * G + '" y1="' + e.y1 * G + '" x2="' + e.x2 * G + '" y2="' + e.y2 * G + '" style="' + akimStil(e.I) + '"/>');
      }
    }
    const dugumler = ag.kavsak.map(([x, y]) => '<circle class="dugum" cx="' + x * G + '" cy="' + y * G + '" r="3.4"/>').join('');
    const bosPin = o.bosGoster ? ag.bosPinler.filter((q) => q.p.t !== 'NOT').map((q) => '<circle class="pin-bos" cx="' + q.x * G + '" cy="' + q.y * G + '" r="3.2"/>').join('') : '';

    /* Düğüm gerilimi etiketleri: her düğümde en uzun (tercihen yatay) kablonun ortasına */
    if (sonuc && o.gerilimler !== false) {
      const pinSay = new Map();
      for (const q of ag.pinler) pinSay.set(q.n, (pinSay.get(q.n) || 0) + 1);
      /* Besleme sembolünün düğümü zaten kendi etiketinde yazıyor: tekrar etme */
      for (const q of ag.pinler) if (q.p.t === 'VCC') pinSay.set(q.n, 0);
      const adaylar = new Map();
      for (const w of ag.kablolar) {
        const n = ag.noktaDugum.get(w[0] + ',' + w[1]);
        if (!n || (pinSay.get(n) || 0) < 2) continue;
        if (o.gerilimSec && o.gerilimSec.indexOf(n) < 0) continue;
        const yatay = w[1] === w[3];
        const L = Math.abs(w[2] - w[0]) + Math.abs(w[3] - w[1]);
        if (!adaylar.has(n)) adaylar.set(n, []);
        adaylar.get(n).push({ puan: L * (yatay ? 1.6 : 1), x: (w[0] + w[2]) / 2 * G, y: (w[1] + w[3]) / 2 * G, yatay });
      }
      /* Kablosuz, yalnızca pinleri üst üste gelen düğümler: etiketi pin noktasının yanına koy */
      for (const q of ag.pinler) {
        const n = q.n;
        if (!n || (pinSay.get(n) || 0) < 2 || q.p.t === 'NOT') continue;
        if (o.gerilimSec && o.gerilimSec.indexOf(n) < 0) continue;
        if (adaylar.has(n) && !adaylar.get(n)[0].nokta) continue;
        if (!adaylar.has(n)) adaylar.set(n, []);
        adaylar.get(n).push({ puan: 0, x: q.x * G, y: q.y * G, nokta: true });
      }
      const cakisir = (r) => dolu.some((d) => r[0] < d[2] && r[2] > d[0] && r[1] < d[3] && r[3] > d[1]);
      for (const [n, liste] of adaylar) {
        liste.sort((a, b) => b.puan - a.puan);
        const metin = DA.si(sonuc.gerilim[n], 'V', 3);
        const w = metin.replace(/[\u2066-\u2069]/g, '').length * 6.1 + 10;
        let sec = null;
        for (const e of liste) {
          const mx = e.x, my = e.y;
          const yerler = e.nokta
            ? [[mx + 9, my - 8.5], [mx - 9 - w, my - 8.5], [mx + 9, my - 27], [mx + 9, my + 10], [mx - 9 - w, my - 27], [mx - 9 - w, my + 10], [mx - w / 2, my - 30], [mx - w / 2, my + 13]]
            : e.yatay
            ? [[mx - w / 2, my - 23], [mx - w / 2, my + 6], [mx - w - 6, my - 23], [mx + 6, my - 23], [mx - w - 6, my + 6], [mx + 6, my + 6]]
            : [[mx + 7, my - 8.5], [mx - 7 - w, my - 8.5], [mx + 7, my - 30], [mx + 7, my + 13], [mx - 7 - w, my - 30], [mx - 7 - w, my + 13]];
          for (const a of yerler) { if (!cakisir([a[0], a[1], a[0] + w, a[1] + 17])) { sec = a; break; } }
          if (sec) break;
        }
        if (!sec) { const e = liste[0]; sec = e.yatay ? [e.x - w / 2, e.y - 23] : [e.x + (e.nokta ? 9 : 7), e.y - 8.5]; }
        const [tx, ty] = sec;
        dolu.push([tx, ty, tx + w, ty + 17]);
        genis(tx, ty, tx + w, ty + 17);
        yazilar.push('<g class="gerilim-etiket"><rect x="' + f(tx) + '" y="' + f(ty) + '" width="' + f(w) + '" height="17" rx="3"/><text x="' + f(tx + w / 2) + '" y="' + f(ty + 12.5) + '" text-anchor="middle">' + metin + '</text></g>');
      }
    }

    const pay = o.pay === undefined ? 14 : o.pay;
    let vb;
    if (o.izgara) vb = [0, 0, o.izgara.w * G, o.izgara.h * G];
    else {
      if (!isFinite(bx1)) { bx1 = 0; by1 = 0; bx2 = 200; by2 = 120; }
      vb = [bx1 - pay, by1 - pay, bx2 - bx1 + 2 * pay, by2 - by1 + 2 * pay];
    }
    const olcek = o.olcek || 1;
    let defs = '<filter id="' + id + '-p" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>';
    let izgara = '';
    if (o.izgara) {
      defs += '<pattern id="' + id + '-iz" x="-10" y="-10" width="20" height="20" patternUnits="userSpaceOnUse"><circle class="izgara-nokta" cx="10" cy="10" r="1.4"/></pattern>';
      izgara = '<rect class="izgara-zemin" x="0" y="0" width="' + vb[2] + '" height="' + vb[3] + '" fill="url(#' + id + '-iz)"/>';
    }
    const boyut = o.izgara ? ' width="' + f(vb[2] * olcek) + '" height="' + f(vb[3] * olcek) + '"' : ' width="' + f(vb[2] * olcek) + '"';
    return '<svg class="sema' + (o.sinif ? ' ' + o.sinif : '') + (o.editor ? ' editor' : '') + (akis ? ' akisli' : '') + '" xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(f).join(' ') + '"' + boyut + ' role="img" aria-label="' + DA.esc(o.etiket || 'Devre şeması') + '"><defs>' + defs + '</defs>' + izgara + arka.join('') + kablolar.join('') + akimKablo.join('') + parcalar.join('') + akimIc.join('') + ustler.join('') + dugumler + bosPin + yazilar.join('') + (o.ekstra || '') + '</svg>';
  };

  /* Dışa aktarma için CSS değişkenlerinden bağımsız stil */
  DA.disaAktarStili = function () {
    return '<style>.sema{color:#1B2420}.parca-cizim,.cizgi{fill:none;stroke:#1B2420;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.k3{stroke-width:3.2}.k4{stroke-width:4.2}.dolu{fill:#1B2420;stroke:#1B2420;stroke-width:1.2;stroke-linejoin:round}.kablo{stroke:#1B2420;stroke-width:2;stroke-linecap:round}.dugum{fill:#1B2420}text{font-family:"Barlow Semi Condensed","Arial Narrow",Arial,sans-serif;font-weight:600;font-size:13px;fill:#3E4B45}text.ad{fill:#1B2420;font-weight:700}text.ic{fill:#1B2420;font-size:15px;font-weight:700}.gerilim-etiket rect{fill:#FFF3C9;stroke:#C69320}.gerilim-etiket text{fill:#4A3A07;font-size:11.5px;font-weight:700}.parca-alan,.kablo-isabet,.pin-bos,.izgara-zemin,.anahtar-ipucu{display:none}</style>';
  };

  /* Bir devre tanımından (kısa yazımdan) çizilebilir devre üretir */
  DA.devreKur = function (t) {
    const parcalar = (t.p || t.parcalar || []).map((a) => {
      if (!Array.isArray(a)) return Object.assign({}, a);
      const [tip, ad, x, y, r, ozellik] = a;
      const s = DA.semboller[tip];
      const p = Object.assign({ t: tip, id: ad, x, y, r: r || 0, m: false }, s ? JSON.parse(JSON.stringify(s.varsayilan)) : {});
      if (ozellik !== undefined && ozellik !== null) {
        if (typeof ozellik === 'object') Object.assign(p, ozellik);
        else if (tip === 'NOT') p.metin = ozellik;
        else if (tip === 'LED') p.renk = ozellik;
        else if (tip === 'Z') p.vz = ozellik;
        else if (tip === 'S') p.kapali = !!ozellik;
        else p.v = String(ozellik);
      }
      return p;
    });
    const kablolar = [];
    for (const yol of t.w || t.kablolar || []) {
      if (yol.length === 4 && !Array.isArray(yol[0])) { kablolar.push(yol.slice()); continue; }
      for (let i = 0; i + 3 < yol.length; i += 2) kablolar.push([yol[i], yol[i + 1], yol[i + 2], yol[i + 3]]);
    }
    return { ad: t.ad || '', aciklama: t.aciklama || '', parcalar, kablolar };
  };
})();
