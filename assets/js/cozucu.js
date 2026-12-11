/* Devre Atölyesi: bağlantı ağı ve DC çözücü
   Düğüm gerilimi yöntemi (MNA). Diyot, BJT, MOSFET ve op-amp parça parça doğrusal modelle çözülür:
   diyot iletimde 0,7 V, BJT için VBE = 0,7 V, VCE(doyum) = 0,2 V, IC = β·IB. Bu, ders kitaplarındaki el hesabıyla aynı yaklaşımdır. */
(function () {
  'use strict';
  const DA = window.DA;
  const GMIN = 1e-12;
  const GOFF = 1e-9;
  const VBE = 0.7, VCESAT = 0.2;

  /* ---------- Bağlantı ağı: hangi pin hangi düğümde ---------- */
  DA.ag = function (devre) {
    const ebeveyn = new Map();
    const bul = (k) => {
      let r = k;
      while (ebeveyn.get(r) !== r) r = ebeveyn.get(r);
      while (ebeveyn.get(k) !== r) { const n = ebeveyn.get(k); ebeveyn.set(k, r); k = n; }
      return r;
    };
    const ekle = (k) => { if (!ebeveyn.has(k)) ebeveyn.set(k, k); };
    const birles = (a, b) => { ekle(a); ekle(b); const ra = bul(a), rb = bul(b); if (ra !== rb) ebeveyn.set(ra, rb); };
    const A = (x, y) => x + ',' + y;
    const kablolar = (devre.kablolar || []).filter((w) => !(w[0] === w[2] && w[1] === w[3]));
    const derece = new Map();
    const artir = (k, n) => derece.set(k, (derece.get(k) || 0) + (n || 1));

    for (const w of kablolar) { const a = A(w[0], w[1]), b = A(w[2], w[3]); birles(a, b); artir(a); artir(b); }
    const pinler = [];
    for (const p of devre.parcalar) {
      const konum = DA.pinKonumlari(p);
      for (const ad in konum) { const [x, y] = konum[ad]; const k = A(x, y); ekle(k); artir(k); pinler.push({ p, ad, x, y, k }); }
    }
    const noktalar = Array.from(ebeveyn.keys()).map((k) => { const [x, y] = k.split(',').map(Number); return { k, x, y }; });
    for (const w of kablolar) {
      const [x1, y1, x2, y2] = w;
      for (const n of noktalar) {
        if ((n.x === x1 && n.y === y1) || (n.x === x2 && n.y === y2)) continue;
        if ((x2 - x1) * (n.y - y1) - (y2 - y1) * (n.x - x1) !== 0) continue;
        if (n.x < Math.min(x1, x2) || n.x > Math.max(x1, x2) || n.y < Math.min(y1, y2) || n.y > Math.max(y1, y2)) continue;
        birles(n.k, A(x1, y1)); artir(n.k, 2);
      }
    }
    const topraklar = pinler.filter((q) => q.p.t === 'GND');
    for (let i = 1; i < topraklar.length; i++) birles(topraklar[0].k, topraklar[i].k);
    const dugumNo = new Map();
    let N = 0;
    const topKok = topraklar.length ? bul(topraklar[0].k) : null;
    if (topKok !== null) dugumNo.set(topKok, 0);
    for (const q of pinler) { const r = bul(q.k); if (!dugumNo.has(r)) dugumNo.set(r, ++N); q.n = dugumNo.get(r); }
    const noktaDugum = new Map();
    for (const k of ebeveyn.keys()) { const r = bul(k); if (dugumNo.has(r)) noktaDugum.set(k, dugumNo.get(r)); }
    const parcaPin = new Map();
    for (const q of pinler) { if (!parcaPin.has(q.p)) parcaPin.set(q.p, {}); parcaPin.get(q.p)[q.ad] = q.n; }
    const bosPinler = pinler.filter((q) => (derece.get(q.k) || 0) <= 1);
    const kavsak = [];
    for (const [k, d] of derece) if (d >= 3) kavsak.push(k.split(',').map(Number));
    return { N, toprakVar: topKok !== null, pinler, parcaPin, noktaDugum, bosPinler, kavsak, kablolar };
  };

  function gauss(A, b) {
    const n = b.length;
    for (let c = 0; c < n; c++) {
      let m = c, mv = Math.abs(A[c][c]);
      for (let r = c + 1; r < n; r++) { const v = Math.abs(A[r][c]); if (v > mv) { mv = v; m = r; } }
      if (!(mv > 1e-15)) return null;
      if (m !== c) { const t = A[c]; A[c] = A[m]; A[m] = t; const tb = b[c]; b[c] = b[m]; b[m] = tb; }
      const Ac = A[c], piv = Ac[c];
      for (let r = c + 1; r < n; r++) {
        const Ar = A[r], k = Ar[c] / piv;
        if (k === 0) continue;
        for (let j = c; j < n; j++) Ar[j] -= k * Ac[j];
        b[r] -= k * b[c];
      }
    }
    const x = new Float64Array(n);
    for (let r = n - 1; r >= 0; r--) {
      let s = b[r];
      const Ar = A[r];
      for (let j = r + 1; j < n; j++) s -= Ar[j] * x[j];
      x[r] = s / Ar[r];
      if (!isFinite(x[r])) return null;
    }
    return x;
  }

  const sayiOku = (v, d) => { const x = DA.oku(v); return isFinite(x) ? x : d; };

  /* ---------- DC çözüm ---------- */
  DA.coz = function (devre) {
    const ag = DA.ag(devre);
    const uyarilar = [];
    let N = ag.N;
    const parcalar = devre.parcalar.filter((p) => p.t !== 'NOT' && p.t !== 'GND');
    const pinNo = (p) => ag.parcaPin.get(p) || {};

    /* Toprak yoksa ilk kaynağın eksi ucunu referans al */
    let esle = (n) => n;
    if (!ag.toprakVar) {
      const ilk = parcalar.find((p) => p.t === 'V');
      const vcc = parcalar.some((p) => p.t === 'VCC');
      if (ilk && !vcc) {
        const ref = pinNo(ilk)['-'];
        esle = (n) => (n === ref ? 0 : n > ref ? n - 1 : n);
        N -= 1;
        uyarilar.push({ tur: 'bilgi', metin: 'Devrede toprak (GND) yok. ' + ilk.id + ' kaynağının eksi ucu 0 V kabul edildi.' });
      } else if (!vcc) {
        uyarilar.push({ tur: 'bilgi', metin: 'Devrede toprak (GND) yok; gerilimler belirsiz olabilir.' });
      }
    }

    const el = [];
    for (const p of parcalar) {
      const n0 = pinNo(p);
      const n = {};
      for (const k in n0) n[k] = esle(n0[k]);
      switch (p.t) {
        case 'R': el.push({ tip: 'R', p, a: n[1], b: n[2], R: Math.max(sayiOku(p.v, 1e3), 1e-6) }); break;
        case 'POT': {
          const R = Math.max(sayiOku(p.v, 1e4), 1e-3), k = Math.min(1, Math.max(0, +p.k || 0));
          el.push({ tip: 'R', p, a: n[1], b: n.w, R: Math.max(R * k, 1e-3), parca: '1w' });
          el.push({ tip: 'R', p, a: n.w, b: n[2], R: Math.max(R * (1 - k), 1e-3), parca: 'w2' });
          break;
        }
        case 'C': el.push({ tip: 'C', p, a: n[1], b: n[2] }); break;
        case 'CE': el.push({ tip: 'C', p, a: n['+'], b: n['-'] }); break;
        case 'L': el.push({ tip: 'R', p, a: n[1], b: n[2], R: Math.max(sayiOku(p.rdc, 0), 1e-3) }); break;
        case 'S': if (p.kapali) el.push({ tip: 'R', p, a: n[1], b: n[2], R: 1e-3 }); else el.push({ tip: 'ACIK', p, a: n[1], b: n[2] }); break;
        case 'LAMBA': case 'MOTOR': el.push({ tip: 'R', p, a: n[1], b: n[2], R: Math.max(sayiOku(p.v, 10), 1e-3) }); break;
        case 'V': el.push({ tip: 'V', p, a: n['+'], b: n['-'], V: sayiOku(p.v, 0) }); break;
        case 'AC': el.push({ tip: 'V', p, a: n[1], b: n[2], V: sayiOku(p.v, 0) }); break;
        case 'REG': el.push({ tip: 'REG', p, IN: n.IN, OUT: n.OUT, GN: n.GND, V: sayiOku(p.v, 5), vd: Math.max(sayiOku(p.vd, 2), 0), durum: 'regule' }); break;
        case 'VCC': el.push({ tip: 'V', p, a: n[1], b: 0, V: sayiOku(p.v, 0) }); break;
        case 'I': el.push({ tip: 'I', p, a: n[1], b: n[2], I: sayiOku(p.v, 0) }); break;
        case 'D': el.push({ tip: 'D', p, a: n.A, b: n.K, vf: sayiOku(p.vf, 0.7), rs: 0.05, durum: 'kesim' }); break;
        case 'LED': { const r = DA.ledRenk[p.renk] || DA.ledRenk.kirmizi; el.push({ tip: 'D', p, a: n.A, b: n.K, vf: r.vf, rs: 1, durum: 'kesim', led: r }); break; }
        case 'Z': el.push({ tip: 'Z', p, a: n.A, b: n.K, vf: 0.7, vz: Math.abs(sayiOku(p.vz, 5.1)), rs: 0.05, rz: 1, durum: 'kesim' }); break;
        case 'NPN': case 'PNP': el.push({ tip: p.t, p, B: n.B, C: n.C, E: n.E, beta: Math.max(sayiOku(p.b, 100), 1), durum: 'kesim' }); break;
        case 'NMOS': case 'PMOS': el.push({ tip: p.t, p, G: n.G, D: n.D, S: n.S, vth: Math.abs(sayiOku(p.vth, 2)), rds: Math.max(sayiOku(p.rds, 0.05), 1e-4), durum: 'kesim', govde: 'kesim' }); break;
        case 'OPAMP': el.push({ tip: 'OP', p, P: n['+'], M: n['-'], O: n.o, vp: sayiOku(p.vp, 12), vn: sayiOku(p.vn, -12), A: 1e5, durum: 'lineer' }); break;
        default: break;
      }
    }

    for (const e of el) {
      if (e.tip === 'V' && e.a === e.b) {
        return { tamam: false, hata: e.p.id + ' kaynağının iki ucu aynı noktaya bağlı. Bu bir kısa devre; kablolarını kontrol et.', ag, uyarilar };
      }
    }
    if (N <= 0 && !el.some((e) => e.tip === 'V')) {
      return { tamam: false, hata: 'Çözülecek bir devre yok. Önce bir kaynak ve en az bir eleman ekleyip kablolarla bağla.', ag, uyarilar };
    }

    function kurCoz() {
      let M = 0;
      for (const e of el) {
        e.k = e.kb = e.kc = -1;
        if (e.tip === 'V' || e.tip === 'OP' || e.tip === 'REG') e.k = M++;
        else if (e.tip === 'NPN' || e.tip === 'PNP') {
          if (e.durum === 'aktif') e.kb = M++;
          else if (e.durum === 'doyum') { e.kb = M++; e.kc = M++; }
        }
      }
      const n = N + M;
      if (n === 0) return new Float64Array(0);
      const A = Array.from({ length: n }, () => new Float64Array(n));
      const b = new Float64Array(n);
      const Gs = (a, c, g) => {
        const i = a - 1, j = c - 1;
        if (i >= 0) A[i][i] += g;
        if (j >= 0) A[j][j] += g;
        if (i >= 0 && j >= 0) { A[i][j] -= g; A[j][i] -= g; }
      };
      const Is = (a, c, cur) => { if (a > 0) b[a - 1] -= cur; if (c > 0) b[c - 1] += cur; };
      const Vs = (pp, nn, val, k) => {
        const r = N + k;
        if (pp > 0) { A[pp - 1][r] += 1; A[r][pp - 1] += 1; }
        if (nn > 0) { A[nn - 1][r] -= 1; A[r][nn - 1] -= 1; }
        b[r] = val;
      };
      const Fs = (a, c, k, beta) => { const col = N + k; if (a > 0) A[a - 1][col] += beta; if (c > 0) A[c - 1][col] -= beta; };
      const diyot = (an, ka, iletim, vf, rs) => {
        if (iletim) { const g = 1 / rs; Gs(an, ka, g); Is(ka, an, g * vf); } else Gs(an, ka, GOFF);
      };
      for (let i = 0; i < N; i++) A[i][i] += GMIN;
      for (const e of el) {
        switch (e.tip) {
          case 'R': Gs(e.a, e.b, 1 / e.R); break;
          case 'V': Vs(e.a, e.b, e.V, e.k); break;
          case 'I': Is(e.a, e.b, e.I); break;
          case 'D': diyot(e.a, e.b, e.durum === 'iletim', e.vf, e.rs); break;
          case 'Z':
            if (e.durum === 'kirilma') { const g = 1 / e.rz; Gs(e.a, e.b, g); Is(e.a, e.b, g * e.vz); }
            else diyot(e.a, e.b, e.durum === 'iletim', e.vf, e.rs);
            break;
          case 'NPN':
            if (e.durum === 'kesim') Gs(e.B, e.E, GOFF);
            else if (e.durum === 'aktif') { Vs(e.B, e.E, VBE, e.kb); Fs(e.C, e.E, e.kb, e.beta); }
            else { Vs(e.B, e.E, VBE, e.kb); Vs(e.C, e.E, VCESAT, e.kc); }
            break;
          case 'PNP':
            if (e.durum === 'kesim') Gs(e.B, e.E, GOFF);
            else if (e.durum === 'aktif') { Vs(e.E, e.B, VBE, e.kb); Fs(e.E, e.C, e.kb, e.beta); }
            else { Vs(e.E, e.B, VBE, e.kb); Vs(e.E, e.C, VCESAT, e.kc); }
            break;
          case 'NMOS': case 'PMOS': {
            Gs(e.D, e.S, e.durum === 'iletim' ? 1 / e.rds : GOFF);
            const an = e.tip === 'NMOS' ? e.S : e.D, ka = e.tip === 'NMOS' ? e.D : e.S;
            diyot(an, ka, e.govde === 'iletim', 0.7, 0.05);
            break;
          }
          case 'OP':
            if (e.durum === 'lineer') {
              const r = N + e.k;
              if (e.O > 0) { A[e.O - 1][r] += 1; A[r][e.O - 1] += 1; }
              if (e.P > 0) A[r][e.P - 1] -= e.A;
              if (e.M > 0) A[r][e.M - 1] += e.A;
              b[r] = 0;
            } else Vs(e.O, 0, e.durum === 'doyum+' ? e.vp : e.vn, e.k);
            break;
          case 'REG':
            if (e.durum === 'regule') { Vs(e.OUT, e.GN, e.V, e.k); Fs(e.IN, e.GN, e.k, -1); }
            else Vs(e.IN, e.OUT, e.vd, e.k);
            break;
          default: break;
        }
      }
      return gauss(A, b);
    }

    let x = null;
    const v = (node) => (node > 0 ? x[node - 1] : 0);
    function kontrol() {
      const ih = [];
      for (const e of el) {
        if (e.tip === 'D' || e.tip === 'Z') {
          const vd = v(e.a) - v(e.b);
          if (e.durum === 'iletim') { const i = (vd - e.vf) / e.rs; if (i < -1e-12) ih.push([e, 'durum', 'kesim', -i]); }
          else if (e.durum === 'kirilma') { const i = (-vd - e.vz) / e.rz; if (i < -1e-12) ih.push([e, 'durum', 'kesim', -i]); }
          else if (vd > e.vf + 1e-9) ih.push([e, 'durum', 'iletim', vd - e.vf]);
          else if (e.tip === 'Z' && -vd > e.vz + 1e-9) ih.push([e, 'durum', 'kirilma', -vd - e.vz]);
        } else if (e.tip === 'NPN' || e.tip === 'PNP') {
          const s = e.tip === 'NPN' ? 1 : -1;
          const vbe = s * (v(e.B) - v(e.E)), vce = s * (v(e.C) - v(e.E));
          if (e.durum === 'kesim') { if (vbe > VBE + 1e-9) ih.push([e, 'durum', 'aktif', vbe - VBE]); }
          else if (e.durum === 'aktif') {
            const ib = x[N + e.kb];
            if (ib < -1e-12) ih.push([e, 'durum', 'kesim', -ib * 1e3]);
            else if (vce < VCESAT - 1e-9) ih.push([e, 'durum', 'doyum', VCESAT - vce]);
          } else {
            const ib = x[N + e.kb], ic = x[N + e.kc];
            if (ib < -1e-12) ih.push([e, 'durum', 'kesim', -ib * 1e3]);
            else if (ic > e.beta * ib + 1e-12) ih.push([e, 'durum', 'aktif', (ic - e.beta * ib) * 1e3]);
          }
        } else if (e.tip === 'NMOS' || e.tip === 'PMOS') {
          const vgs = e.tip === 'NMOS' ? v(e.G) - v(e.S) : v(e.S) - v(e.G);
          if (e.durum === 'kesim' && vgs > e.vth + 1e-9) ih.push([e, 'durum', 'iletim', vgs - e.vth]);
          else if (e.durum === 'iletim' && vgs < e.vth - 1e-9) ih.push([e, 'durum', 'kesim', e.vth - vgs]);
          const an = e.tip === 'NMOS' ? e.S : e.D, ka = e.tip === 'NMOS' ? e.D : e.S;
          const vd = v(an) - v(ka);
          if (e.govde === 'iletim') { const i = (vd - 0.7) / 0.05; if (i < -1e-12) ih.push([e, 'govde', 'kesim', -i]); }
          else if (vd > 0.7 + 1e-9) ih.push([e, 'govde', 'iletim', vd - 0.7]);
        } else if (e.tip === 'OP') {
          const vo = v(e.O), dv = e.A * (v(e.P) - v(e.M));
          if (e.durum === 'lineer') {
            if (vo > e.vp + 1e-9) ih.push([e, 'durum', 'doyum+', vo - e.vp]);
            else if (vo < e.vn - 1e-9) ih.push([e, 'durum', 'doyum-', e.vn - vo]);
          } else if (e.durum === 'doyum+') { if (dv < e.vp - 1e-9) ih.push([e, 'durum', 'lineer', e.vp - dv]); }
          else if (dv > e.vn + 1e-9) ih.push([e, 'durum', 'lineer', dv - e.vn]);
        } else if (e.tip === 'REG') {
          const giris = v(e.IN) - v(e.GN);
          if (e.durum === 'regule' && giris - e.V < e.vd - 1e-9) ih.push([e, 'durum', 'dusuk', e.vd - (giris - e.V)]);
          else if (e.durum === 'dusuk' && giris - e.vd > e.V + 1e-9) ih.push([e, 'durum', 'regule', giris - e.vd - e.V]);
        }
      }
      return ih;
    }

    let yakinsadi = false, tekli = false;
    const gorulen = new Set();
    for (let it = 0; it < 400; it++) {
      x = kurCoz();
      if (!x) {
        return { tamam: false, hata: 'Devre çözülemedi. Paralel bağlanmış gerilim kaynakları, kısa devre edilmiş bir kaynak ya da yalnızca kaynaklardan oluşan bir döngü olabilir.', ag, uyarilar };
      }
      const ih = kontrol();
      if (!ih.length) { yakinsadi = true; break; }
      const imza = el.map((e) => (e.durum || '') + '/' + (e.govde || '')).join('|');
      if (gorulen.has(imza)) tekli = true;
      gorulen.add(imza);
      if (tekli) { ih.sort((a, b) => b[3] - a[3]); const [e, k, yeni] = ih[0]; e[k] = yeni; }
      else for (const [e, k, yeni] of ih) e[k] = yeni;
    }
    if (!yakinsadi) uyarilar.push({ tur: 'uyari', metin: 'Çözüm tam olarak oturmadı; gösterilen değerler yaklaşıktır.' });

    /* ---------- Sonuçları topla ---------- */
    const gerilim = new Float64Array(ag.N + 1);
    for (let i = 1; i <= ag.N; i++) gerilim[i] = v(esle(i));
    const parca = {};
    const ekle = (p, nesne) => { parca[p.id] = Object.assign(parca[p.id] || {}, nesne); };
    for (const e of el) {
      const p = e.p;
      switch (e.tip) {
        case 'R': {
          const V = v(e.a) - v(e.b), I = V / e.R;
          if (p.t === 'POT') {
            const o = parca[p.id] || { P: 0 };
            o['I' + e.parca] = I; o.P = (o.P || 0) + V * I;
            ekle(p, o);
          } else ekle(p, { V, I, P: V * I });
          break;
        }
        case 'C': ekle(p, { V: v(e.a) - v(e.b), I: 0, P: 0 }); break;
        case 'ACIK': ekle(p, { V: v(e.a) - v(e.b), I: 0, P: 0 }); break;
        case 'V': { const I = -x[N + e.k]; ekle(p, { V: e.V, I, P: e.V * I }); break; }
        case 'I': ekle(p, { V: v(e.a) - v(e.b), I: e.I, P: (v(e.b) - v(e.a)) * e.I }); break;
        case 'D': case 'Z': {
          const V = v(e.a) - v(e.b);
          let I;
          if (e.durum === 'iletim') I = (V - e.vf) / e.rs;
          else if (e.durum === 'kirilma') I = -((-V - e.vz) / e.rz);
          else I = V * GOFF;
          ekle(p, { V, I, P: V * I, durum: e.durum });
          break;
        }
        case 'NPN': case 'PNP': {
          const s = e.tip === 'NPN' ? 1 : -1;
          let IB = 0, IC = 0;
          if (e.durum === 'aktif') { IB = x[N + e.kb]; IC = e.beta * IB; }
          else if (e.durum === 'doyum') { IB = x[N + e.kb]; IC = x[N + e.kc]; }
          const VBEo = s * (v(e.B) - v(e.E)), VCEo = s * (v(e.C) - v(e.E));
          ekle(p, { IB, IC, IE: IB + IC, VBE: VBEo, VCE: VCEo, P: VCEo * IC + VBEo * IB, durum: e.durum, beta: e.beta });
          break;
        }
        case 'NMOS': case 'PMOS': {
          const s = e.tip === 'NMOS' ? 1 : -1;
          const VGS = s * (v(e.G) - v(e.S)), VDS = s * (v(e.D) - v(e.S));
          let ID = e.durum === 'iletim' ? VDS / e.rds : VDS * GOFF;
          let Igovde = 0;
          if (e.govde === 'iletim') { const vd = -VDS; Igovde = (vd - 0.7) / 0.05; ID -= Igovde; }
          ekle(p, { VGS, VDS, ID, P: VDS * ID, durum: e.durum, govde: e.govde, Igovde, vth: e.vth, rds: e.rds });
          break;
        }
        case 'OP': ekle(p, { Vo: v(e.O), Io: -x[N + e.k], Vd: v(e.P) - v(e.M), durum: e.durum, vp: e.vp, vn: e.vn }); break;
        case 'REG': {
          const I = e.durum === 'regule' ? -x[N + e.k] : x[N + e.k];
          const Vin = v(e.IN) - v(e.GN), Vout = v(e.OUT) - v(e.GN);
          ekle(p, { Vin, Vout, I, P: (Vin - Vout) * I, durum: e.durum });
          break;
        }
        default: break;
      }
    }

    /* ---------- Uyarılar ---------- */
    for (const p of parcalar) {
      const r = parca[p.id];
      if (!r) continue;
      if (p.t === 'LED' && r.I > 0.03) uyarilar.push({ tur: 'hata', id: p.id, metin: p.id + ' (LED) üzerinden ' + DA.si(r.I, 'A') + ' geçiyor. Çoğu LED en fazla 20 ila 30 mA ister; seri direnç ekle ya da büyüt.' });
      if (p.t === 'R') {
        const pw = sayiOku(p.p, 0.25);
        if (Math.abs(r.P) > pw) uyarilar.push({ tur: 'uyari', id: p.id, metin: p.id + ' üzerinde ' + DA.si(Math.abs(r.P), 'W') + ' güç harcanıyor, direncin güç değeri ise ' + DA.si(pw, 'W') + '. Daha yüksek güçlü bir direnç seç.' });
      }
      if ((p.t === 'V' || p.t === 'VCC') && Math.abs(r.I) > 3) uyarilar.push({ tur: 'hata', id: p.id, metin: p.id + ' kaynağından ' + DA.si(Math.abs(r.I), 'A') + ' çekiliyor. Bu bir kısa devre olabilir.' });
      if ((p.t === 'NPN' || p.t === 'PNP') && /BC5/i.test(p.model || '') && r.IC > 0.1) uyarilar.push({ tur: 'uyari', id: p.id, metin: p.id + ' (' + p.model + ') en fazla 100 mA kolektör akımı taşır, devrede ' + DA.si(r.IC, 'A') + ' var.' });
      if ((p.t === 'NMOS' || p.t === 'PMOS') && r.durum === 'iletim' && r.VGS < r.vth + 2) uyarilar.push({ tur: 'uyari', id: p.id, metin: p.id + ' için VGS = ' + DA.si(r.VGS, 'V') + '. Eşik gerilimine çok yakın; gerçekte MOSFET tam açılmaz, RDS(on) büyür ve ısınır.' });
      if (p.t === 'REG' && r.P > 1.5) uyarilar.push({ tur: 'uyari', id: p.id, metin: p.id + ' üzerinde ' + DA.si(r.P, 'W') + ' ısı açığa çıkıyor. Bu güçte regülatöre soğutucu gerekir.' });
      if (p.t === 'REG' && r.durum === 'dusuk') uyarilar.push({ tur: 'uyari', id: p.id, metin: p.id + ' girişi çok düşük: regülasyon yapamıyor, çıkış girişi izliyor (' + DA.si(r.Vout, 'V') + ').' });
      if (p.t === 'Z' && Math.abs(r.P) > 0.5) uyarilar.push({ tur: 'uyari', id: p.id, metin: p.id + ' (zener) ' + DA.si(Math.abs(r.P), 'W') + ' harcıyor; 0,5 W zener için fazla.' });
    }
    for (const q of ag.bosPinler) {
      if (q.p.t === 'NOT') continue;
      uyarilar.push({ tur: 'bilgi', bos: true, id: q.p.id, metin: q.p.id + ' elemanının ' + q.ad + ' ucu hiçbir yere bağlı değil.' });
    }

    return { tamam: true, yakinsadi, gerilim, parca, uyarilar, ag };
  };

  /* ---------- Akım akışı: pinlerden parçaya giren akımlar ---------- */
  /* Her pin için parçanın İÇİNE akan akım (A). toprak: akımın toprağa dönen kısmı (VCC ve op-amp çıkışı için) */
  DA.pinAkim = function (p, r) {
    if (!r) return null;
    const z = (n) => (isFinite(n) ? n : 0);
    switch (p.t) {
      case 'R': case 'L': case 'S': case 'LAMBA': case 'MOTOR': case 'I': return { 1: z(r.I), 2: -z(r.I) };
      case 'POT': return { 1: z(r.I1w), w: z(r.Iw2) - z(r.I1w), 2: -z(r.Iw2) };
      case 'V': return { '+': -z(r.I), '-': z(r.I) };
      case 'AC': return { 1: -z(r.I), 2: z(r.I) };
      case 'VCC': return { 1: -z(r.I), toprak: z(r.I) };
      case 'D': case 'LED': case 'Z': return { A: z(r.I), K: -z(r.I) };
      case 'NPN': return { B: z(r.IB), C: z(r.IC), E: -z(r.IE) };
      case 'PNP': return { B: -z(r.IB), C: -z(r.IC), E: z(r.IE) };
      case 'NMOS': return { D: z(r.ID), S: -z(r.ID), G: 0 };
      case 'PMOS': return { S: z(r.ID), D: -z(r.ID), G: 0 };
      case 'OP': case 'OPAMP': return { o: -z(r.Io), toprak: z(r.Io) };
      case 'REG': return { IN: z(r.I), OUT: -z(r.I), GND: 0 };
      default: return null;
    }
  };

  /* Kablo parçalarındaki akımlar. Her düğümün kabloları küçük bir direnç ağı gibi çözülür;
     böylece dallanan kablolarda akımın nereden nereye gittiği bulunur. Sonuç ızgara birimindedir. */
  DA.kabloAkimlari = function (devre, sonuc) {
    if (!sonuc || !sonuc.tamam) return [];
    const ag = sonuc.ag;
    const A = (x, y) => x + ',' + y;
    const noktalar = new Map();
    const kablolar = (devre.kablolar || []).filter((w) => !(w[0] === w[2] && w[1] === w[3]));
    for (const w of kablolar) { noktalar.set(A(w[0], w[1]), [w[0], w[1]]); noktalar.set(A(w[2], w[3]), [w[2], w[3]]); }
    for (const q of ag.pinler) noktalar.set(q.k, [q.x, q.y]);
    const kenar = [];
    for (const w of kablolar) {
      const [x1, y1, x2, y2] = w;
      const L = Math.abs(x2 - x1) + Math.abs(y2 - y1);
      const uzerinde = [];
      for (const [k, [x, y]] of noktalar) {
        if ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) !== 0) continue;
        if (x < Math.min(x1, x2) || x > Math.max(x1, x2) || y < Math.min(y1, y2) || y > Math.max(y1, y2)) continue;
        uzerinde.push({ k, x, y, t: (Math.abs(x - x1) + Math.abs(y - y1)) / L });
      }
      uzerinde.sort((a, b) => a.t - b.t);
      for (let i = 0; i + 1 < uzerinde.length; i++) {
        const a = uzerinde[i], b = uzerinde[i + 1];
        if (a.k === b.k) continue;
        kenar.push({ a: a.k, b: b.k, g: 1 / Math.max(0.05, Math.abs(b.x - a.x) + Math.abs(b.y - a.y)), x1: a.x, y1: a.y, x2: b.x, y2: b.y });
      }
    }
    /* Toprak sembolleri kablosuz da birbirine bağlıdır: hepsini sanal bir T noktasına bağla */
    const enj = new Map();
    const ekle = (k, d) => enj.set(k, (enj.get(k) || 0) + d);
    for (const q of ag.pinler) {
      if (q.p.t === 'GND') { kenar.push({ a: 'T', b: q.k, g: 1e3, sanal: true }); continue; }
      const pa = DA.pinAkim(q.p, sonuc.parca[q.p.id]);
      if (pa && pa[q.ad]) ekle(q.k, -pa[q.ad]);
    }
    for (const p of devre.parcalar) {
      const pa = DA.pinAkim(p, sonuc.parca[p.id]);
      if (pa && pa.toprak) ekle('T', -pa.toprak);
    }
    /* Bağlı bileşenler */
    const komsu = new Map();
    const bag = (u, v, e) => { if (!komsu.has(u)) komsu.set(u, []); komsu.get(u).push([v, e]); };
    kenar.forEach((e) => { bag(e.a, e.b, e); bag(e.b, e.a, e); });
    const gorulen = new Set();
    for (const bas of komsu.keys()) {
      if (gorulen.has(bas)) continue;
      const bilesen = [];
      const yigin = [bas];
      gorulen.add(bas);
      while (yigin.length) {
        const u = yigin.pop();
        bilesen.push(u);
        for (const [v] of komsu.get(u)) if (!gorulen.has(v)) { gorulen.add(v); yigin.push(v); }
      }
      if (bilesen.length < 2) continue;
      const ref = bilesen.indexOf('T') >= 0 ? 'T' : bilesen[0];
      const dizin = new Map();
      bilesen.filter((k) => k !== ref).forEach((k, i) => dizin.set(k, i));
      const n = dizin.size;
      const M = Array.from({ length: n }, () => new Float64Array(n));
      const b = new Float64Array(n);
      const ekenar = new Set();
      for (const u of bilesen) for (const [, e] of komsu.get(u)) ekenar.add(e);
      for (const e of ekenar) {
        const i = dizin.has(e.a) ? dizin.get(e.a) : -1, j = dizin.has(e.b) ? dizin.get(e.b) : -1;
        if (i >= 0) M[i][i] += e.g;
        if (j >= 0) M[j][j] += e.g;
        if (i >= 0 && j >= 0) { M[i][j] -= e.g; M[j][i] -= e.g; }
      }
      for (const [k, i] of dizin) b[i] = enj.get(k) || 0;
      const phi = n ? gauss(M, b) : new Float64Array(0);
      if (!phi) continue;
      const fi = (k) => (dizin.has(k) ? phi[dizin.get(k)] : 0);
      for (const e of ekenar) e.I = e.g * (fi(e.a) - fi(e.b));
    }
    const sonucListe = [];
    for (const e of kenar) {
      if (e.sanal || !isFinite(e.I)) continue;
      if (e.I >= 0) sonucListe.push({ x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, I: e.I });
      else sonucListe.push({ x1: e.x2, y1: e.y2, x2: e.x1, y2: e.y1, I: -e.I });
    }
    return sonucListe;
  };

  /* Parça durumlarının Türkçe adları */
  DA.durumAdi = {
    kesim: 'kesimde', iletim: 'iletimde', kirilma: 'kırılmada', aktif: 'aktif bölgede', doyum: 'doyumda',
    lineer: 'doğrusal bölgede', 'doyum+': 'üst doyumda', 'doyum-': 'alt doyumda', regule: 'regüle ediyor', dusuk: 'giriş yetersiz',
  };
})();
