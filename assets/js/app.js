/* Devre Atölyesi: sayfa yönlendirici ve ana sayfalar */
(function () {
  'use strict';
  const DA = window.DA;
  const esc = DA.esc;
  const main = document.getElementById('icerik');
  let temizle = null;
  const rotalar = [];
  DA.rota = (desen, fn) => rotalar.push([desen, fn]);
  DA.baslik = (t) => { document.title = t ? t + ' | Devre Atölyesi' : 'Devre Atölyesi: elektroniği paket paket öğren'; };

  /* ---------- Yönlendirme ---------- */
  function yonlendir() {
    const hash = decodeURIComponent(location.hash.replace(/^#/, '')) || '/';
    const [yol, sorgu] = hash.split('?');
    const q = new URLSearchParams(sorgu || '');
    if (temizle) { try { temizle(); } catch (e) { console.warn(e); } temizle = null; }
    menuKapat();
    let bulundu = false;
    for (const [desen, fn] of rotalar) {
      const m = yol.match(desen);
      if (!m) continue;
      main.innerHTML = '';
      try {
        const sonuc = fn(main, m.slice(1), q);
        if (typeof sonuc === 'function') temizle = sonuc;
      } catch (e) {
        console.error(e);
        main.innerHTML = '<div class="kap sayfa"><h1>Bir hata oluştu</h1><p>Bu sayfa yüklenirken bir sorun çıktı. Sayfayı yenilemeyi dene.</p></div>';
      }
      bulundu = true;
      break;
    }
    if (!bulundu) bulunamadi(main);
    menuIsaretle(yol);
    DA.matematik(main);
    window.scrollTo(0, 0);
  }

  function menuIsaretle(yol) {
    const ilk = (yol.split('/')[1] || '');
    const eslesme = { paket: 'paketler', ders: 'paketler', paketler: 'paketler', hesapla: 'hesapla', cizim: 'cizim', elemanlar: 'elemanlar', etkinlikler: 'etkinlikler', etkinlik: 'etkinlikler', formuller: 'formuller', sozluk: 'sozluk' };
    const bolum = eslesme[ilk] || '';
    DA.$$('.menu a').forEach((a) => a.classList.toggle('aktif', a.dataset.bolum === bolum));
  }
  function menuKapat() {
    const m = document.getElementById('menu');
    m.classList.remove('acik');
    document.getElementById('menu-dugme').setAttribute('aria-expanded', 'false');
  }

  function bulunamadi(kok) {
    DA.baslik('Sayfa bulunamadı');
    kok.innerHTML = '<div class="kap sayfa"><div class="sayfa-bas"><h1>Sayfa bulunamadı</h1><p>Aradığın sayfa taşınmış ya da hiç olmamış olabilir.</p></div><a class="dugme" href="#/">Ana sayfaya dön</a></div>';
  }

  /* ---------- Yardımcılar ---------- */
  const anahtar = (p, d) => p.id + '/' + d.id;
  function siradakiDers() {
    for (const { paket, ders } of DA.tumDersler()) if (!DA.ilerleme.dersBitti(anahtar(paket, ders))) return { paket, ders };
    return null;
  }
  const toplamDers = () => DA.tumDersler().length;
  const toplamBitti = () => DA.tumDersler().filter(({ paket, ders }) => DA.ilerleme.dersBitti(anahtar(paket, ders))).length;

  /* Ders içeriğindeki devre ve hesaplayıcı yer tutucularını doldur */
  DA.icerikIsle = function (kok) {
    DA.$$('[data-devre]', kok).forEach((el) => {
      const t = DA.devreBul ? DA.devreBul(el.dataset.devre) : DA.devreler[el.dataset.devre];
      if (!t) return;
      const d = DA.devreKur(t);
      if (el.dataset.ayar) { try { const a = JSON.parse(el.dataset.ayar); d.parcalar.forEach((p) => { if (a[p.id]) Object.assign(p, a[p.id]); }); } catch (e) { /* yoksay */ } }
      const s = DA.coz(d);
      el.classList.add('sema-figur');
      const yazi = el.dataset.yazi || t.aciklama;
      el.innerHTML = DA.cizimSvg(d, { sonuc: s, gerilimler: el.dataset.gerilim !== '0', etiket: t.ad }) +
        '<figcaption><span>' + yazi + '</span><a class="dugme kucuk ikincil" href="#/cizim?ornek=' + t.id + '">Çizim aracında aç</a></figcaption>';
    });
    DA.$$('[data-hesap]', kok).forEach((el) => { if (DA.hesap) DA.hesap.gom(el, el.dataset.hesap); });
  };

  /* ---------- Ana sayfa ---------- */
  const IZLER = '<svg class="kahraman-izler" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<path d="M-20 92H240L284 136H470"/><path d="M-20 560H150L206 504H410L452 546H640"/><path d="M620 -20V40L676 96H1240"/>' +
    '<path d="M1240 590H1010L962 638"/><path d="M890 640V560L940 510H1240"/><path d="M-20 330H60L100 290H170"/>' +
    '<circle cx="470" cy="136" r="9"/><circle cx="640" cy="546" r="9"/><circle cx="170" cy="290" r="9"/><circle cx="962" cy="638" r="9"/></svg>';

  function anaSayfa(kok) {
    DA.baslik('');
    const sira = siradakiDers();
    const bitti = toplamBitti();
    const ilkDugme = bitti > 0 && sira
      ? '<a class="dugme" href="' + DA.dersAdresi(sira.paket, sira.ders) + '">Kaldığın yerden devam et</a>'
      : '<a class="dugme" href="#/ders/temel/gerilim-akim-direnc">İlk derse başla</a>';
    const ornekSay = Object.keys(DA.devreler).length;
    let html = '<section class="kahraman">' + IZLER + '<div class="kap kahraman-ic"><div class="kahraman-metin">' +
      '<h1>Elektroniği devre kurarak öğren</h1>' +
      '<p class="giris">Ohm yasasından transistörlere, op-amp\'lere ve gerçek uygulama devrelerine kadar sekiz paket. Her derste konu anlatımı, formüller, çözümlü örnekler, ödevler ve çözümleri var. Öğrendiğini hesaplayıcılarla ve tarayıcıda çalışan devre çizim aracıyla hemen dene.</p>' +
      '<div class="dugme-sira">' + ilkDugme + '<a class="dugme ikincil" href="#/cizim">Devre çiz</a></div>' +
      '<ul class="kahraman-ozet"><li>' + toplamDers() + ' ders</li><li>' + (DA.hesaplar ? DA.hesaplar.length : 0) + ' hesaplayıcı</li><li>' + ornekSay + ' örnek devre</li></ul>' +
      '</div><div class="kart-pcb" id="kart-pcb"><span class="vida v1"></span><span class="vida v2"></span><span class="vida v3"></span><span class="vida v4"></span>' +
      '<div class="kart-pcb-ust"><span>Canlı devre: LED, NPN transistör, anahtar</span><button class="dugme kucuk" id="s1-dugme" type="button" aria-pressed="false">S1\'i kapat</button></div>' +
      '<div id="kahraman-devre"></div><dl class="canli-okuma" id="canli-okuma"></dl><p class="kahraman-not" id="kahraman-not"></p></div></div></section>';

    html += '<div class="kap"><section class="bolum"><div class="bolum-bas"><h2>Paketler</h2>' +
      '<div class="renk-cetveli">' + miniDirenc() + '<span>Paket renkleri direnç renk kodundaki rakamlardır.</span></div></div>' +
      paketListesi() + '</section>';

    html += '<section class="bolum"><div class="bolum-bas"><h2>Araçlar</h2><p>Derste öğrendiğini bir sayıyla, bir devreyle ya da bir oyunla dene.</p></div><div class="arac-izgara">' +
      arac('#/hesapla', 'R', 'Hesaplayıcılar', 'Renk kodu, LED direnci, gerilim bölücü, transistör ve MOSFET hesapları; her sonucun adımları yazılı.') +
      arac('#/cizim', 'NPN', 'Devre çizimi', 'Elemanları yerleştir, kablola, çöz: düğüm gerilimleri ve transistör bölgeleri anında görünür.') +
      arac('#/elemanlar', 'CE', 'Devre elemanları', 'Her elemanın sembolü, önemli değerleri, yaygın parça numaraları ve sık yapılan hatalar.') +
      arac('#/etkinlikler', 'LED', 'Etkinlikler', 'Renk kodu avı, sembol tanıma, hızlı hesap ve devre görevleri.') +
      '</div></section>';

    html += '<section class="bolum yontem"><div><h2>Nasıl çalışmalı?</h2><p>Her ders aynı düzende ilerler. Çözüme bakmadan önce kendin denemen, konuyu kalıcı yapan kısımdır.</p>' +
      '<p><a href="#/formuller">Bütün formüller tek sayfada</a> ve <a href="#/sozluk">terimler sözlüğü</a> her zaman elinin altında.</p></div>' +
      '<ol class="adim-sira">' +
      '<li><b>Anlatımı oku</b><span>Yeni terimler ilk geçtiği yerde açıklanır; şemaları çizim aracında açıp değerleri değiştir.</span></li>' +
      '<li><b>Çözümlü örneği takip et</b><span>Her adımda hangi formülün neden kullanıldığına bak.</span></li>' +
      '<li><b>Ödevi kendin çöz</b><span>Kâğıt kalemle ya da hesaplayıcıyla. Takılırsan formül listesine dön.</span></li>' +
      '<li><b>Çözümle karşılaştır, testi yap</b><span>Çözdüğün ödevleri işaretle; ilerlemen bu tarayıcıda saklanır.</span></li>' +
      '<li><b>Devreyi kendin kur</b><span>Her dersin sonundaki çizim ödevini çizim aracında kur; koşullar sen çizdikçe kontrol edilir.</span></li>' +
      '</ol></section></div>';
    kok.innerHTML = html;
    kahramanDevre();
  }

  function miniDirenc() {
    let b = '';
    for (let i = 1; i <= 8; i++) b += '<rect x="' + (16 + (i - 1) * 11) + '" y="3" width="6" height="20" fill="' + DA.renkKodu[i].hex + '"/>';
    return '<svg class="mini-direnc" viewBox="0 0 120 26" aria-hidden="true"><path d="M0 13H10M110 13H120" stroke="currentColor" stroke-width="2"/><rect x="10" y="3" width="100" height="20" rx="9" fill="#E3CFA3"/>' + b + '</svg>';
  }
  function arac(href, tip, baslik, metin) {
    return '<a class="arac" href="' + href + '">' + DA.sembolSvg(tip, { sinif: 'arac-sema' }) + '<h3>' + baslik + '</h3><p>' + metin + '</p></a>';
  }
  function paketListesi() {
    return '<ol class="paket-liste">' + DA.paketler.map((p) => {
      const d = DA.ilerleme.paketDurum(p);
      const yuzde = d.toplam ? Math.round((d.bitti / d.toplam) * 100) : 0;
      return '<li><a class="paket-satir" href="#/paket/' + p.id + '" style="--bant:var(--r' + p.no + ')"><span class="bant"></span><span class="paket-no">' + p.no + '</span>' +
        '<span class="paket-govde"><h3>' + esc(p.ad) + '</h3><p>' + esc(p.ozet) + '</p><ul class="ders-cipleri">' +
        p.dersler.map((ders) => '<li' + (DA.ilerleme.dersBitti(anahtar(p, ders)) ? ' class="bitti"' : '') + '>' + esc(ders.ad) + '</li>').join('') + '</ul></span>' +
        '<span class="paket-ilerleme">' + d.bitti + ' / ' + d.toplam + ' ders<span class="ilerleme-cubuk"><span style="width:' + yuzde + '%"></span></span></span></a></li>';
    }).join('') + '</ol>';
  }

  /* Ana sayfadaki canlı devre: anahtara tıklayınca yeniden çözülür */
  function kahramanDevre() {
    const kap = document.getElementById('kahraman-devre');
    if (!kap) return;
    const devre = DA.devreKur(DA.devreler.kahraman);
    const s1 = devre.parcalar.find((p) => p.id === 'S1');
    const dugme = document.getElementById('s1-dugme');
    function ciz() {
      const s = DA.coz(devre);
      kap.innerHTML = DA.cizimSvg(devre, { sonuc: s, sinif: 'pcb kahraman-sema', tiklanir: ['S'], gerilimler: true, akim: true, etiket: 'NPN transistörle LED sürme devresi' });
      const q = s.parca.Q1, led = s.parca.D1;
      document.getElementById('canli-okuma').innerHTML =
        '<div><dt>Beyz akımı</dt><dd>' + (q.IB > 1e-9 ? DA.si(q.IB, 'A') : '0 A') + '</dd></div>' +
        '<div><dt>LED akımı</dt><dd>' + (led.I > 1e-9 ? DA.si(led.I, 'A') : '0 A') + '</dd></div>' +
        '<div><dt>Q1</dt><dd>' + DA.durumAdi[q.durum] + '</dd></div>';
      document.getElementById('kahraman-not').innerHTML = s1.kapali
        ? '<b>S1 kapalı.</b> R1 üzerinden giden küçük beyz akımı transistörü doyuma sokar; kolektörden 30 kat büyük bir akım geçer ve LED yanar.'
        : '<b>S1 açık.</b> Beyze akım gitmiyor, transistör kesimde ve LED sönük. Şemadaki anahtara dokun.';
      dugme.textContent = s1.kapali ? 'S1\'i aç' : 'S1\'i kapat';
      dugme.setAttribute('aria-pressed', s1.kapali ? 'true' : 'false');
    }
    kap.addEventListener('click', (e) => { if (e.target.closest('.tiklanir')) { s1.kapali = !s1.kapali; ciz(); } });
    dugme.addEventListener('click', () => { s1.kapali = !s1.kapali; ciz(); });
    ciz();
  }

  /* ---------- Paketler ---------- */
  function paketlerSayfa(kok) {
    DA.baslik('Dersler');
    const bitti = toplamBitti(), toplam = toplamDers();
    kok.innerHTML = '<div class="kap sayfa"><div class="sayfa-bas"><h1>Dersler</h1><p>Sekiz paket, ' + toplam + ' ders. Paketler sırayla birbirinin üstüne kurulur; temel kavramlarla başlaman önerilir.' +
      (bitti ? ' Şu ana kadar ' + bitti + ' dersi tamamladın.' : '') + '</p></div>' + paketListesi() + '</div>';
  }

  function paketSayfa(kok, [id]) {
    const p = DA.paketBul(id);
    if (!p) return bulunamadi(kok);
    DA.baslik(p.ad);
    const sonraki = DA.paketler.find((x) => x.no === p.no + 1);
    kok.innerHTML = '<div class="kap sayfa"><nav class="kirinti" aria-label="Konum"><a href="#/paketler">Dersler</a><span aria-hidden="true">/</span><span>Paket ' + p.no + '</span></nav>' +
      '<div class="paket-kapak" style="--bant:var(--r' + p.no + ')"><span class="bant"></span><div><h1>' + esc(p.ad) + '</h1><p>' + esc(p.ozet) + '</p></div></div>' +
      '<ol class="ders-listesi">' + p.dersler.map((d, i) => {
        const b = DA.ilerleme.dersBitti(anahtar(p, d));
        return '<li><a class="ders-satir" href="' + DA.dersAdresi(p, d) + '"><span class="ders-no">' + p.no + '.' + (i + 1) + '</span><span class="ders-ad">' + esc(d.ad) +
          '<small>' + esc(d.kisa || (d.hedefler && d.hedefler[0]) || '') + '</small></span><span class="tik' + (b ? ' bitti' : '') + '" title="' + (b ? 'Tamamlandı' : 'Henüz tamamlanmadı') + '">' + DA.ikon.tik + '</span></a></li>';
      }).join('') + '</ol>' +
      '<p style="margin-top:28px"><a href="#/formuller?paket=' + p.id + '">Bu paketin formüllerini tek sayfada gör</a>' + (sonraki ? ' ya da <a href="#/paket/' + sonraki.id + '">sonraki pakete geç: ' + esc(sonraki.ad) + '</a>' : '') + '.</p></div>';
  }

  /* ---------- Ders ---------- */
  function dersSayfa(kok, [pid, did], q) {
    const bul = DA.dersBul(pid, did);
    if (!bul) return bulunamadi(kok);
    const { paket: p, ders: d, sira } = bul;
    DA.baslik(d.ad);
    const no = p.no + '.' + (sira + 1);
    const k = anahtar(p, d);
    const tum = DA.tumDersler();
    const idx = tum.findIndex((x) => x.paket === p && x.ders === d);
    const onceki = tum[idx - 1], sonraki = tum[idx + 1];
    const ornekler = d.ornekler || [], odevler = d.odevler || [], test = d.test || [], formuller = d.formuller || [];
    const cizimOdev = DA.cizimOdevleri && DA.cizimOdevleri[k];

    let h = '<div class="kap sayfa ders-duzen" style="--bant:var(--r' + p.no + ')">';
    h += '<aside class="ders-yan" aria-label="Paket dersleri"><a class="yan-paket" href="#/paket/' + p.id + '"><span class="bant"></span>Paket ' + p.no + ': ' + esc(p.ad) + '</a><ol class="yan-dersler">' +
      p.dersler.map((x, i) => '<li><a href="' + DA.dersAdresi(p, x) + '"' + (x === d ? ' class="aktif" aria-current="page"' : '') + '><span class="yan-no">' + p.no + '.' + (i + 1) + '</span><span>' + esc(x.ad) + '</span>' +
        (DA.ilerleme.dersBitti(anahtar(p, x)) ? '<span class="yan-tik" aria-label="tamamlandı">' + '✓' + '</span>' : '') + '</a></li>').join('') +
      '</ol><div class="yan-diger"><a href="#/formuller">Bütün formüller</a><a href="#/hesapla">Hesaplayıcılar</a><a href="#/cizim">Devre çizimi</a><a href="#/sozluk">Sözlük</a></div></aside>';

    h += '<article class="ders"><header class="ders-bas"><nav class="kirinti" aria-label="Konum"><a href="#/paketler">Dersler</a><span aria-hidden="true">/</span><a href="#/paket/' + p.id + '">' + esc(p.ad) + '</a></nav>' +
      '<h1>' + esc(d.ad) + '</h1><ul class="ders-meta"><li>Ders ' + no + '</li>' + (d.sure ? '<li>Yaklaşık ' + d.sure + ' dakika</li>' : '') +
      '<li>' + ornekler.length + ' çözümlü örnek</li><li>' + odevler.length + ' ödev</li>' + (cizimOdev ? '<li>Çizim ödevi</li>' : '') + '</ul></header>';
    h += '<nav class="ders-sekme" aria-label="Ders bölümleri"><button type="button" data-git="b-anlatim">Anlatım</button>' + (formuller.length ? '<button type="button" data-git="b-formuller">Formüller</button>' : '') +
      (ornekler.length ? '<button type="button" data-git="b-ornekler">Örnekler</button>' : '') + (odevler.length ? '<button type="button" data-git="b-odevler">Ödevler</button>' : '') +
      (test.length ? '<button type="button" data-git="b-test">Test</button>' : '') + (cizimOdev ? '<button type="button" data-git="b-cizim">Çizim ödevi</button>' : '') + '</nav>';

    h += '<section class="ders-bolum" id="b-anlatim"><h2>Konu anlatımı</h2>';
    if (d.hedefler && d.hedefler.length) h += '<ul class="hedefler" aria-label="Bu derste öğreneceklerin">' + d.hedefler.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
    h += '<div class="anlatim">' + d.anlatim + '</div></section>';

    if (formuller.length) {
      h += '<section class="ders-bolum" id="b-formuller"><h2>Formüller</h2><div class="formul-liste">' + formuller.map(formulKart).join('') + '</div></section>';
    }
    if (ornekler.length) {
      h += '<section class="ders-bolum" id="b-ornekler"><h2>Çözümlü örnekler</h2>' + ornekler.map((o, i) =>
        '<div class="ornek"><div class="ornek-bas"><h3>Örnek ' + (i + 1) + (o.baslik ? ': ' + o.baslik : '') + '</h3></div><div class="ornek-soru">' + o.soru + '</div>' +
        '<ol class="cozum-adim">' + (o.adimlar || []).map((a) => '<li>' + a + '</li>').join('') + '</ol>' + (o.sonuc ? '<div class="sonuc-kutu">' + o.sonuc + '</div>' : '') + '</div>').join('') + '</section>';
    }
    if (odevler.length) {
      h += '<section class="ders-bolum" id="b-odevler"><h2>Ödevler</h2><p>Önce kendin çöz, sonra çözümü açıp karşılaştır. Çözdüğün ödevleri işaretleyebilirsin.</p>' + odevler.map((o, i) => {
        const ok = k + '/' + i;
        return '<div class="odev"><div class="odev-bas"><h3>Ödev ' + (i + 1) + (o.zorluk ? ' <small class="rozet' + (o.zorluk === 'zor' ? ' kirmizi' : o.zorluk === 'orta' ? ' sari' : ' yesil') + '">' + ({ kolay: 'Kolay', orta: 'Orta', zor: 'Zor' }[o.zorluk] || o.zorluk) + '</small>' : '') + '</h3>' +
          '<label class="cozdum"><input type="checkbox" data-odev="' + esc(ok) + '"' + (DA.ilerleme.odevCozuldu(ok) ? ' checked' : '') + '> Çözdüm</label></div>' +
          '<div class="odev-soru">' + o.soru + '</div><details class="cozum"><summary>Çözümü göster</summary>' + (o.cevap ? '<p class="cevap">' + o.cevap + '</p>' : '') +
          (o.cozum && o.cozum.length ? '<ol class="cozum-adim">' + o.cozum.map((a) => '<li>' + a + '</li>').join('') + '</ol>' : '') + '</details></div>';
      }).join('') + '</section>';
    }
    if (test.length) {
      h += '<section class="ders-bolum test-bolum" id="b-test"><h2>Kendini dene</h2><p>Bir seçeneğe dokununca cevabın hemen kontrol edilir.</p>' + test.map((t, i) =>
        '<fieldset class="test-soru" data-test="' + i + '"><legend>' + (i + 1) + '. ' + t.s + '</legend><div class="secenekler">' +
        t.c.map((c, j) => '<label class="secenek"><input type="radio" name="t' + i + '" value="' + j + '"><span>' + c + '</span></label>').join('') +
        '</div><p class="geri-bildirim" aria-live="polite"></p></fieldset>').join('') + '<p class="test-skor" id="test-skor" aria-live="polite"></p></section>';
    }

    if (cizimOdev) {
      const odevBitti = DA.ilerleme.gorev('ders:' + k);
      h += '<section class="ders-bolum cizim-odev" id="b-cizim"><h2>Devre çizimi ödevi</h2><p>Dersi bitirmeden önce öğrendiklerini bir devre kurarak dene. Ödevi çizim aracında aç: sen devreyi kurdukça koşullar tek tek kontrol edilir.</p>' +
        '<div class="cizim-odev-kart' + (odevBitti ? ' tamam' : '') + '"><div class="cizim-odev-bas"><h3>' + esc(cizimOdev.ad) + '</h3>' + (odevBitti ? '<span class="rozet yesil">' + DA.ikon.tik + ' Tamamlandı</span>' : '') + '</div>' +
        '<div class="cizim-odev-metin">' + cizimOdev.metin + '</div><h4>Koşullar</h4><ul class="kosul-liste">' + cizimOdev.kosullar.map((x) => '<li>' + x.ad + '</li>').join('') + '</ul>' +
        '<details class="ipucu-kutu"><summary>İpucu</summary><p>' + cizimOdev.ipucu + '</p></details>' +
        '<p class="dugme-sira"><a class="dugme" href="#/cizim?odev=' + k + '">' + (odevBitti ? 'Çizimini aç' : 'Çizim aracında başla') + '</a></p>' +
        '<details class="cozum"><summary>Örnek çözümü göster</summary><figure data-devre="odev:' + k + '" data-yazi="Bu devre bütün koşulları sağlar; başka doğru çözümler de olabilir."></figure>' +
        '<ol class="cozum-adim">' + cizimOdev.aciklama.map((a) => '<li>' + a + '</li>').join('') + '</ol></details></div></section>';
    }

    const bitti = DA.ilerleme.dersBitti(k);
    h += '<footer class="ders-son"><div><button class="dugme' + (bitti ? ' ikincil' : '') + '" id="ders-bitir" type="button">' + (bitti ? DA.ikon.tik + ' Tamamlandı (geri al)' : 'Dersi tamamladım') + '</button></div><nav class="ders-gecis" aria-label="Dersler arası geçiş">' +
      (onceki ? '<a class="onceki" href="' + DA.dersAdresi(onceki.paket, onceki.ders) + '"><small>Önceki ders</small><b>' + esc(onceki.ders.ad) + '</b></a>' : '<span></span>') +
      (sonraki ? '<a class="sonraki" href="' + DA.dersAdresi(sonraki.paket, sonraki.ders) + '"><small>Sonraki ders</small><b>' + esc(sonraki.ders.ad) + '</b></a>' : '') + '</nav></footer>';
    h += '</article></div>';
    kok.innerHTML = h;
    DA.icerikIsle(kok);

    DA.$$('.ders-sekme button', kok).forEach((b) => b.addEventListener('click', () => {
      const hedef = document.getElementById(b.dataset.git);
      if (hedef) hedef.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }));
    DA.$$('input[data-odev]', kok).forEach((c) => c.addEventListener('change', () => DA.ilerleme.odevIsaretle(c.dataset.odev, c.checked)));
    const cevaplanan = new Map();
    DA.$$('.test-soru', kok).forEach((fs) => {
      const i = +fs.dataset.test, t = test[i];
      fs.addEventListener('change', (e) => {
        if (cevaplanan.has(i)) return;
        const j = +e.target.value;
        const dogru = j === t.d;
        cevaplanan.set(i, dogru);
        DA.$$('.secenek', fs).forEach((l, x) => {
          if (x === t.d) l.classList.add('dogru');
          else if (x === j) l.classList.add('yanlis');
          l.querySelector('input').disabled = true;
        });
        const gb = fs.querySelector('.geri-bildirim');
        gb.className = 'geri-bildirim ' + (dogru ? 'dogru' : 'yanlis');
        gb.innerHTML = '<b>' + (dogru ? 'Doğru.' : 'Yanlış.') + '</b> ' + (t.a || '');
        DA.matematik(gb);
        if (cevaplanan.size === test.length) {
          const puan = Array.from(cevaplanan.values()).filter(Boolean).length;
          DA.ilerleme.testYaz(k, puan, test.length);
          document.getElementById('test-skor').textContent = test.length + ' sorudan ' + puan + ' tanesini doğru cevapladın.' + (puan === test.length ? ' Bu dersi tamamladığını işaretleyebilirsin.' : ' Yanlış olanların açıklamasını okuyup ilgili bölüme dönebilirsin.');
        }
      });
    });
    document.getElementById('ders-bitir').addEventListener('click', () => {
      DA.ilerleme.dersIsaretle(k, !DA.ilerleme.dersBitti(k));
      dersSayfa(kok, [pid, did]);
      DA.matematik(kok);
      document.getElementById('ders-bitir').focus();
      if (DA.ilerleme.dersBitti(k)) DA.bildir('Ders tamamlandı olarak işaretlendi');
    });
    if (q && q.get('b')) {
      const hedef = document.getElementById(q.get('b'));
      if (hedef) setTimeout(() => hedef.scrollIntoView({ block: 'start' }), 30);
    }
  }

  function formulKart(f) {
    return '<div class="formul"><h3>' + f.ad + '</h3><div class="formul-tex">' + DA.tex(f.tex, true) + '</div>' +
      (f.degiskenler ? '<table class="degiskenler"><tbody>' + f.degiskenler.map(([s, a, b]) => '<tr><td>' + DA.tex(s) + '</td><td>' + a + (b ? ' <small>(' + b + ')</small>' : '') + '</td></tr>').join('') + '</tbody></table>' : '<div></div>') +
      (f.not ? '<p class="formul-not">' + f.not + '</p>' : '') + '</div>';
  }

  /* ---------- Formül özeti ---------- */
  function formullerSayfa(kok, _, q) {
    DA.baslik('Formüller');
    const secili = q.get('paket');
    let h = '<div class="kap sayfa"><div class="sayfa-bas"><h1>Formüller</h1><p>Bütün derslerdeki formüller paket paket. Bir formülün nerede kullanıldığını görmek için altındaki derse git.</p></div>' +
      '<div class="dugme-sira" style="margin-bottom:24px"><button class="dugme ikincil kucuk" type="button" id="yazdir">' + DA.ikon.yazdir + ' Yazdır ya da PDF kaydet</button></div>';
    for (const p of DA.paketler) {
      const liste = [];
      p.dersler.forEach((d) => (d.formuller || []).forEach((f) => liste.push({ f, d })));
      if (!liste.length) continue;
      h += '<section class="fo-paket" id="fo-' + p.id + '" style="--bant:var(--r' + p.no + ')"><h2><span class="bant"></span>' + p.no + '. ' + esc(p.ad) + '</h2><div class="fo-izgara">' +
        liste.map(({ f, d }) => '<div class="fo-kart"><h3>' + f.ad + '</h3>' + DA.tex(f.tex, true) + '<a href="' + DA.dersAdresi(p, d) + '">' + esc(d.ad) + '</a></div>').join('') + '</div></section>';
    }
    h += '</div>';
    kok.innerHTML = h;
    document.getElementById('yazdir').addEventListener('click', () => window.print());
    if (secili) { const el = document.getElementById('fo-' + secili); if (el) setTimeout(() => el.scrollIntoView(), 30); }
  }

  /* ---------- Sözlük ---------- */
  function sozlukSayfa(kok) {
    DA.baslik('Sözlük');
    const liste = (DA.sozluk || []).slice().sort((a, b) => a.t.localeCompare(b.t, DA.dil));
    const gruplar = new Map();
    for (const x of liste) { const h = x.t.charAt(0).toLocaleUpperCase(DA.dil).replace(/[أإآ]/, 'ا'); if (!gruplar.has(h)) gruplar.set(h, []); gruplar.get(h).push(x); }
    let h = '<div class="kap sayfa"><div class="sayfa-bas"><h1>Sözlük</h1><p>Derslerde geçen terimlerin kısa açıklamaları. İngilizce karşılıkları datasheet okurken işine yarar.</p></div>' +
      '<div class="harf-dizin">' + Array.from(gruplar.keys()).map((x) => '<button type="button" data-harf="' + x + '">' + x + '</button>').join('') + '</div>';
    for (const [harf, xs] of gruplar) {
      h += '<section class="sozluk-grup" id="harf-' + harf + '"><h2>' + harf + '</h2><dl class="sozluk-liste">' +
        xs.map((x) => '<dt id="terim-' + slug(x.t) + '">' + esc(x.t) + (x.e ? '<small>' + esc(x.e) + '</small>' : '') + '</dt><dd>' + x.a + '</dd>').join('') + '</dl></section>';
    }
    h += '</div>';
    kok.innerHTML = h;
    DA.$$('.harf-dizin button', kok).forEach((b) => b.addEventListener('click', () => document.getElementById('harf-' + b.dataset.harf).scrollIntoView()));
  }
  const slug = (s) => s.toLocaleLowerCase(DA.dil).replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9\u0621-\u064A]+/g, '-').replace(/^-|-$/g, '');
  DA.slug = slug;

  /* ---------- Arama ---------- */
  let dizin = null;
  function dizinKur() {
    const temiz = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\\\(|\\\)|\\\[|\\\]/g, ' ').replace(/\s+/g, ' ');
    dizin = [];
    for (const { paket, ders } of DA.tumDersler()) dizin.push({ tur: 'Ders', ad: ders.ad, alt: 'Paket ' + paket.no + ': ' + paket.ad, url: DA.dersAdresi(paket, ders), metin: temiz(ders.anlatim + ' ' + (ders.hedefler || []).join(' ')) });
    for (const x of DA.hesaplar || []) dizin.push({ tur: 'Hesaplayıcı', ad: x.ad, alt: x.aciklama, url: '#/hesapla/' + x.id, metin: x.ad + ' ' + (x.aciklama || '') + ' ' + (x.anahtar || '') });
    for (const x of DA.elemanlar || []) dizin.push({ tur: 'Eleman', ad: x.ad, alt: x.alt || '', url: '#/elemanlar?e=' + x.id, metin: x.ad + ' ' + (x.alt || '') + ' ' + temiz(x.ne) });
    for (const x of DA.sozluk || []) dizin.push({ tur: 'Sözlük', ad: x.t, alt: temiz(x.a).slice(0, 90), url: '#/sozluk', metin: x.t + ' ' + (x.e || '') + ' ' + temiz(x.a) });
    for (const x of DA.etkinlikler || []) dizin.push({ tur: 'Etkinlik', ad: x.ad, alt: x.aciklama, url: '#/etkinlik/' + x.id, metin: x.ad + ' ' + x.aciklama });
    for (const id of DA.ornekSira) { const t = DA.devreler[id]; dizin.push({ tur: 'Örnek devre', ad: t.ad, alt: t.aciklama, url: '#/cizim?ornek=' + id, metin: t.ad + ' ' + t.aciklama }); }
    for (const { paket, ders } of DA.tumDersler()) { const k = paket.id + '/' + ders.id, o = (DA.cizimOdevleri || {})[k]; if (o) dizin.push({ tur: 'Çizim ödevi', ad: o.ad, alt: ders.ad, url: '#/cizim?odev=' + k, metin: o.ad + ' ' + temiz(o.metin) }); }
  }
  const norm = (s) => String(s).toLocaleLowerCase(DA.dil).replace(/[ıi̇]/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْ]/g, '');
  function ara(sorgu) {
    if (!dizin) dizinKur();
    const kelimeler = norm(sorgu).split(/\s+/).filter(Boolean);
    if (!kelimeler.length) return [];
    const sonuc = [];
    for (const x of dizin) {
      const ad = norm(x.ad), metin = norm(x.metin);
      let puan = 0, hepsi = true;
      for (const k of kelimeler) {
        if (ad.includes(k)) puan += ad.startsWith(k) ? 12 : 8;
        else if (metin.includes(k)) puan += 2;
        else { hepsi = false; break; }
      }
      if (hepsi) sonuc.push([puan + (x.tur === 'Ders' ? 1 : 0), x]);
    }
    return sonuc.sort((a, b) => b[0] - a[0]).slice(0, 14).map((s) => s[1]);
  }
  function aramaKur() {
    const kutu = document.getElementById('arama'), girdi = document.getElementById('arama-girdi'), liste = document.getElementById('arama-sonuc'), ipucu = document.getElementById('arama-ipucu');
    let secim = -1, onceki = null;
    const ac = () => { onceki = document.activeElement; kutu.hidden = false; girdi.value = ''; liste.innerHTML = ''; ipucu.hidden = false; girdi.focus(); };
    const kapat = () => { kutu.hidden = true; if (onceki && onceki.focus) onceki.focus(); };
    DA.aramaAc = ac;
    document.getElementById('ara-ac').addEventListener('click', ac);
    kutu.addEventListener('click', (e) => { if (e.target === kutu) kapat(); });
    liste.addEventListener('click', (e) => { if (e.target.closest('a')) kapat(); });
    girdi.addEventListener('input', () => {
      const s = ara(girdi.value);
      secim = -1;
      ipucu.hidden = !!girdi.value.trim();
      liste.innerHTML = s.map((x) => '<li><a href="' + x.url + '"><span class="tur">' + x.tur + '</span><b>' + esc(x.ad) + '</b><small>' + esc(x.alt || '') + '</small></a></li>').join('') ||
        (girdi.value.trim() ? '<li class="arama-ipucu">Sonuç yok. Başka bir kelime dene.</li>' : '');
    });
    girdi.addEventListener('keydown', (e) => {
      const linkler = DA.$$('a', liste);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!linkler.length) return;
        secim = (secim + (e.key === 'ArrowDown' ? 1 : -1) + linkler.length) % linkler.length;
        linkler.forEach((a, i) => a.classList.toggle('secili', i === secim));
        linkler[secim].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        const a = linkler[secim >= 0 ? secim : 0];
        if (a) { location.hash = a.getAttribute('href'); kapat(); }
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !kutu.hidden) { kapat(); return; }
      const yaziyor = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') || (document.activeElement && document.activeElement.isContentEditable);
      if (e.key === '/' && !yaziyor && kutu.hidden) { e.preventDefault(); ac(); }
    });
  }

  /* ---------- Başlangıç ---------- */
  DA.rota(/^\/$/, anaSayfa);
  DA.rota(/^\/paketler$/, paketlerSayfa);
  DA.rota(/^\/paket\/([\w-]+)$/, paketSayfa);
  DA.rota(/^\/ders\/([\w-]+)\/([\w-]+)$/, dersSayfa);
  DA.rota(/^\/formuller$/, formullerSayfa);
  DA.rota(/^\/sozluk$/, sozlukSayfa);
  if (DA.hesap) DA.rota(/^\/hesapla(?:\/([\w-]+))?$/, DA.hesap.sayfa);
  if (DA.editor) DA.rota(/^\/cizim$/, DA.editor.sayfa);
  if (DA.elemanSayfa) DA.rota(/^\/elemanlar$/, DA.elemanSayfa);
  if (DA.etkinlikSayfa) { DA.rota(/^\/etkinlikler$/, DA.etkinlikSayfa); DA.rota(/^\/etkinlik\/([\w-]+)$/, DA.etkinlikOyna); }

  document.getElementById('tema-dugme').addEventListener('click', () => {
    const yeni = document.documentElement.getAttribute('data-tema') === 'koyu' ? 'acik' : 'koyu';
    document.documentElement.setAttribute('data-tema', yeni);
    try { localStorage.setItem('da-tema', yeni); } catch (e) { /* yoksay */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', yeni === 'koyu' ? '#0D1712' : '#0C5A3B');
  });
  document.getElementById('menu-dugme').addEventListener('click', () => {
    const m = document.getElementById('menu');
    const acik = m.classList.toggle('acik');
    document.getElementById('menu-dugme').setAttribute('aria-expanded', acik ? 'true' : 'false');
  });
  document.getElementById('atla').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });

  /* index.html içindeki sabit metinler (Arapça sürümde bu satırlar Arapça üretilir) */
  function statikMetinler() {
    const yaz = (secici, metin, ozellik) => DA.$$(secici).forEach((el) => {
      if (ozellik === 'html') el.innerHTML = metin; else if (ozellik) el.setAttribute(ozellik, metin); else el.textContent = metin;
    });
    yaz('#atla', 'İçeriğe geç');
    yaz('.logo', 'Devre Atölyesi ana sayfa', 'aria-label');
    yaz('.logo span, .alt-ic b', 'Devre Atölyesi');
    yaz('#menu', 'Ana menü', 'aria-label');
    yaz('[data-bolum="paketler"], .alt-ic nav a[href="#/paketler"]', 'Dersler');
    yaz('[data-bolum="hesapla"], .alt-ic nav a[href="#/hesapla"]', 'Hesaplayıcılar');
    yaz('[data-bolum="cizim"], .alt-ic nav a[href="#/cizim"]', 'Devre çizimi');
    yaz('[data-bolum="elemanlar"]', 'Elemanlar');
    yaz('[data-bolum="etkinlikler"]', 'Etkinlikler');
    yaz('[data-bolum="formuller"]', 'Formüller');
    yaz('[data-bolum="sozluk"]', 'Sözlük');
    yaz('.dil-sec', 'Dil', 'aria-label');
    yaz('#ara-ac', 'Sitede ara', 'aria-label');
    yaz('#ara-ac', 'Ara (/)', 'title');
    yaz('#tema-dugme', 'Koyu ya da açık temaya geç', 'aria-label');
    yaz('#tema-dugme', 'Tema', 'title');
    yaz('#menu-dugme', 'Menüyü aç', 'aria-label');
    yaz('.alt-ic p:first-of-type', 'Elektroniği paket paket öğrenmek için hazırlandı. Hazırlayan: <a href="https://readaloush.com">Read Aloush</a>', 'html');
    yaz('.alt-ic p small', 'İlerlemen yalnızca bu tarayıcıda saklanır.');
    yaz('.alt-ic nav', 'Alt menü', 'aria-label');
    yaz('.alt-ic nav a[href*="github.com"]', 'GitHub deposu');
    yaz('.arama-kutu', 'Sitede ara', 'aria-label');
    yaz('#arama-girdi', 'Ders, hesaplayıcı, eleman ya da terim ara', 'placeholder');
    yaz('#arama-girdi', 'Aranacak kelime', 'aria-label');
    yaz('#arama-ipucu', 'Örneğin: zener, MOSFET, renk kodu, Kirchhoff');
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', 'Direnç, kondansatör, diyot, NPN ve PNP transistör, MOSFET ve op-amp için dersler: konu anlatımı, formüller, çözümlü örnekler, ödevler ve çözümleri. Hesaplayıcılar ve tarayıcıda çalışan devre çizim aracı.');
  }
  statikMetinler();

  /* Dil seçimi: TR / AR */
  DA.$$('.dil-sec [data-dil]').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset.dil === DA.dil ? 'true' : 'false');
    b.addEventListener('click', () => {
      if (b.dataset.dil === DA.dil) return;
      try { localStorage.setItem('da-dil', b.dataset.dil); } catch (e) { /* yoksay */ }
      location.reload();
    });
  });

  aramaKur();
  window.addEventListener('hashchange', yonlendir);
  yonlendir();
  document.documentElement.classList.remove('yukleniyor');
  if (DA.ar && window.MutationObserver) {
    DA.bidiDuzelt(document.body);
    new MutationObserver((ks) => ks.forEach((k) => (k.type === 'characterData' ? DA.bidiDuzelt(k.target) : k.addedNodes.forEach((n) => DA.bidiDuzelt(n)))))
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
})();
