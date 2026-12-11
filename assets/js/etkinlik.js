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
      sahne: DA.direncSvg(bantlar, false), soru: 'Bu direncin değeri nedir? (Altın bant sağda)', secenekler: sk.secenekler, dogru: sk.dogru,
      aciklama: DA.renkKodu[d1].ad + ' = ' + d1 + ', ' + DA.renkKodu[d2].ad + ' = ' + d2 + ', üçüncü bant ' + DA.renkKodu[us].ad + ' çarpanı ×' + DA.sayi(Math.pow(10, us), 7) + '. ' + m + ' × ' + DA.sayi(Math.pow(10, us), 7) + ' = ' + S(R, 'Ω') + ', altın ±%5.',
    };
  }

  /* ---------- Sembol tanıma ---------- */
  const SEMBOL = [['R', 'Direnç'], ['C', 'Kondansatör'], ['CE', 'Elektrolitik kondansatör'], ['L', 'Bobin'], ['D', 'Diyot'], ['LED', 'LED'], ['Z', 'Zener diyot'], ['NPN', 'NPN transistör'],
    ['PNP', 'PNP transistör'], ['NMOS', 'N-kanal MOSFET'], ['PMOS', 'P-kanal MOSFET'], ['OPAMP', 'Op-amp'], ['V', 'Pil'], ['GND', 'Toprak'], ['S', 'Anahtar'], ['POT', 'Potansiyometre'],
    ['LAMBA', 'Lamba'], ['MOTOR', 'DC motor'], ['I', 'Akım kaynağı'], ['AC', 'AC gerilim kaynağı']];
  const BENZER = { D: ['LED', 'Z'], LED: ['D', 'Z'], Z: ['D', 'LED'], NPN: ['PNP', 'NMOS'], PNP: ['NPN', 'PMOS'], NMOS: ['PMOS', 'NPN'], PMOS: ['NMOS', 'PNP'], C: ['CE', 'V'], CE: ['C', 'V'], V: ['C', 'AC'], AC: ['I', 'V'], I: ['AC', 'V'], R: ['POT', 'L'], POT: ['R', 'L'], L: ['R', 'C'], LAMBA: ['MOTOR', 'AC'], MOTOR: ['LAMBA', 'I'] };
  const ACIKLAMA = {
    R: 'Zikzak çizgi (Avrupa çizimlerinde dikdörtgen) dirençtir.', C: 'İki paralel düz plaka kondansatördür.', CE: 'Bir plaka eğri ve yanında artı işareti var: kutuplu elektrolitik kondansatör.',
    L: 'Arka arkaya yaylar sarımları gösterir: bobin.', D: 'Üçgen ve çizgi diyottur; akım üçgenin gösterdiği yönde geçer.', LED: 'Diyot sembolüne dışarı bakan iki ok eklenmiş: ışık yayan diyot.',
    Z: 'Diyotun çizgisi iki ucundan kıvrık: zener diyot.', NPN: 'Emiterdeki ok dışarı bakıyor: NPN.', PNP: 'Emiterdeki ok beyze doğru içeri bakıyor: PNP.',
    NMOS: 'Kapı kanaldan ayrı ve ok kanala doğru bakıyor: N-kanal MOSFET.', PMOS: 'Ok kanaldan dışarı bakıyor: P-kanal MOSFET.', OPAMP: 'Üçgen ve artı, eksi girişler: işlemsel yükselteç.',
    V: 'Uzun çizgi artı, kısa kalın çizgi eksi uç: pil.', GND: 'Giderek kısalan yatay çizgiler: toprak (0 V).', S: 'Bir uçtan kalkmış çizgi: anahtar.', POT: 'Direnç ve üzerine bakan bir ok (sürgü): potansiyometre.',
    LAMBA: 'Çember içinde çarpı: lamba.', MOTOR: 'Çember içinde M harfi: motor.', I: 'Çember içinde ok: akım kaynağı.', AC: 'Çember içinde sinüs dalgası: AC kaynak.',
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
    return { sahne: DA.sembolSvg(s[0], { r, pay: 8 }), soru: 'Bu sembol hangi elemana ait?', secenekler: sk.secenekler, dogru: sk.dogru, aciklama: ACIKLAMA[s[0]] };
  }

  /* ---------- NPN mi PNP mi ---------- */
  function transistorSoru() {
    const liste = [['NPN', 'NPN'], ['PNP', 'PNP'], ['NMOS', 'N-kanal MOSFET'], ['PMOS', 'P-kanal MOSFET']];
    const s = DA.sec(liste);
    const r = DA.sec([0, 0, 1, 2, 3]), m = Math.random() < 0.35;
    return {
      sahne: DA.sembolSvg(s[0], { r, m, pay: 8 }), soru: 'Bu hangisi?', secenekler: liste.map((x) => x[1]), dogru: liste.indexOf(s),
      aciklama: ACIKLAMA[s[0]] + (s[0] === 'NPN' || s[0] === 'PNP' ? ' BJT\'de beyz düz bir çizgiye dik bağlanır.' : ' MOSFET\'te kapı çizgisi kanaldan ayrıdır, çünkü kapı yalıtılmıştır.'),
    };
  }

  /* ---------- Hızlı Ohm ---------- */
  function ohmSoru() {
    const Vs = [3.3, 5, 9, 12, 24], Rs = [100, 220, 330, 470, 1000, 2200, 4700, 10000], Is = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05];
    const tur = DA.sec(['I', 'R', 'V', 'P']);
    let soru, dogru, ac, birim;
    if (tur === 'I') { const V = DA.sec(Vs), R = DA.sec(Rs); dogru = V / R; birim = 'A'; soru = `V = ${S(V, 'V')}, R = ${S(R, 'Ω')} olduğuna göre akım kaçtır?`; ac = 'I = V / R = ' + S(V, 'V') + ' / ' + S(R, 'Ω') + ' = ' + S(dogru, 'A'); }
    else if (tur === 'R') { const V = DA.sec(Vs), I = DA.sec(Is); dogru = V / I; birim = 'Ω'; soru = `V = ${S(V, 'V')} gerilimde ${S(I, 'A')} akım geçiyorsa direnç kaçtır?`; ac = 'R = V / I = ' + S(V, 'V') + ' / ' + S(I, 'A') + ' = ' + S(dogru, 'Ω'); }
    else if (tur === 'V') { const I = DA.sec(Is), R = DA.sec(Rs.slice(0, 6)); dogru = I * R; birim = 'V'; soru = `${S(R, 'Ω')} dirençten ${S(I, 'A')} geçiyor. Üzerindeki gerilim kaçtır?`; ac = 'V = I · R = ' + S(I, 'A') + ' · ' + S(R, 'Ω') + ' = ' + S(dogru, 'V'); }
    else { const V = DA.sec(Vs), I = DA.sec(Is); dogru = V * I; birim = 'W'; soru = `${S(V, 'V')} ile ${S(I, 'A')} çeken bir devrenin gücü kaçtır?`; ac = 'P = V · I = ' + S(V, 'V') + ' · ' + S(I, 'A') + ' = ' + S(dogru, 'W'); }
    const sk = secenekKur(S(dogru, birim), [S(dogru * 10, birim), S(dogru / 10, birim), S(dogru * 2, birim), S(dogru / 2, birim), S(dogru * 100, birim)]);
    return { soru, secenekler: sk.secenekler, dogru: sk.dogru, aciklama: ac };
  }

  /* ---------- Doğru mu yanlış mı ---------- */
  const IFADELER = [
    ['Seri bağlı dirençlerin her birinden aynı akım geçer.', true, 'Seri bağlantıda akımın gidebileceği tek bir yol vardır.'],
    ['Paralel bağlı iki direncin eşdeğeri, küçük olandan büyüktür.', false, 'Paralel eşdeğer her zaman en küçük dirençten de küçüktür.'],
    ['LED\'i dirençsiz olarak doğrudan 5 V\'a bağlamak güvenlidir.', false, 'Akımı sınırlayan bir şey olmadığı için akım çok büyür ve LED bozulur.'],
    ['Dolmuş bir kondansatör DC akımı geçirmeye devam eder.', false, 'Kondansatör dolduktan sonra DC akım geçmez.'],
    ['Bobin, akımdaki ani değişime karşı koyar.', true, 'V = L · di/dt: akım hızla değişirse bobin büyük bir gerilim üretir.'],
    ['Silisyum diyot iletimdeyken üzerinde yaklaşık 0,7 V düşer.', true, 'Hesaplarda 0,6 ile 0,7 V kabul edilir; Schottky diyotta daha azdır.'],
    ['Zener diyot regülatör olarak düz yönde bağlanır.', false, 'Zener ters yönde, katodu artı tarafa gelecek şekilde bağlanır.'],
    ['Beyz akımı olmayan bir NPN transistörden kolektör akımı da (neredeyse) geçmez.', true, 'Kesimde kolektör akımı yalnızca çok küçük bir kaçak akımdır.'],
    ['Doyumdaki bir NPN transistörde VCE yaklaşık 0,2 V\'tur.', true, 'Doyumda transistör kapalı bir anahtar gibidir; üzerinde 0,1 ile 0,3 V kalır.'],
    ['MOSFET\'in kapısı sürekli büyük bir akım çeker.', false, 'Kapı yalıtılmıştır; yalnızca açılıp kapanırken kapı kapasitesini doldurmak için kısa süreli akım çeker.'],
    ['VGS(th), MOSFET\'in tam iletime geçtiği kapı gerilimidir.', false, 'Eşik gerilimi iletimin başladığı noktadır; tam iletim için çok daha yüksek kapı gerilimi gerekir.'],
    ['P-kanal MOSFET\'i iletime sokmak için kapıyı source geriliminden aşağı çekeriz.', true, 'P-kanalda VGS negatif olmalıdır.'],
    ['İdeal op-amp\'ın girişleri akım çekmez.', true, 'Gerçek op-amp\'larda da giriş akımı nA ya da pA seviyesindedir.'],
    ['Eviren yükselteçte kazanç +Rf / Rgiriş\'tir.', false, 'Kazanç −Rf / Rgiriş\'tir; çıkış girişle ters fazdadır.'],
    ['Gerilim izleyicinin (tampon) kazancı 1\'dir.', true, 'Çıkış girişi izler; amaç gerilimi büyütmek değil, kaynağı yüklememektir.'],
    ['7805, 12 V girişten 5 V üretirken aradaki gerilim farkını ısıya çevirir.', true, 'Lineer regülatörde P = (Vgiriş − Vçıkış) · I kadar güç ısı olur.'],
    ['Bir düğüme giren akımların toplamı, çıkan akımların toplamına eşittir.', true, 'Bu, Kirchhoff\'un akım yasasıdır; yük düğümde birikmez.'],
    ['Gerilim bölücüye yük bağlanınca çıkış gerilimi artar.', false, 'Yük alttaki dirence paralel bağlanır, eşdeğer düşer ve çıkış gerilimi azalır.'],
    ['Renk kodunda kırmızının rakamı 2\'dir.', true, 'Siyah 0, kahverengi 1, kırmızı 2, turuncu 3, sarı 4...'],
    ['104 kodlu bir kondansatör 100 nF\'tır.', true, '10 × 10<sup>4</sup> pF = 100 000 pF = 100 nF.'],
    ['RC devresinde bir zaman sabiti sonunda kondansatör tamamen dolar.', false, 'Bir τ sonunda %63\'e ulaşır; 5τ sonunda dolmuş sayılır.'],
    ['Röle bobinine ters paralel bağlanan diyot, bobin akımı kesilince oluşan ters gerilimi söndürür.', true, 'Bu diyot olmazsa sürücü transistör yüksek gerilimle bozulabilir.'],
    ['Yukarı çekme dirençli bir butona basıldığında mikrodenetleyici girişi 0 okur.', true, 'Buton girişi toprağa bağlar; bırakılınca direnç girişi 1 seviyesine çeker.'],
    ['Elektrolitik kondansatörü ters bağlamak sorun yaratmaz.', false, 'Kutupludur; ters bağlanırsa ısınır, şişer ve patlayabilir.'],
    ['Güç, P = I² · R formülüyle de hesaplanabilir.', true, 'V = I · R yerine konursa P = V · I = I² · R olur.'],
    ['Bir direncin güç değeri, harcadığı güce tam eşit seçilmelidir.', false, 'Güvenlik payı için en az iki katı seçilir.'],
    ['Köprü doğrultucuda akım her an iki diyottan geçer.', true, 'Bu yüzden çıkışta yaklaşık 1,4 V kaybolur.'],
    ['Logic level MOSFET, 3,3 ya da 5 V kapı gerilimiyle iyi iletime geçebilir.', true, 'Datasheet\'te RDS(on) 4,5 V ya da 2,5 V için verilmiştir.'],
  ];
  let dyListe = [];
  function dyBaslat() { dyListe = DA.karistir(IFADELER).slice(0, 12); }
  function dySoru(i) {
    if (i === 0) dyBaslat();
    const [m, d, a] = dyListe[i];
    return { soru: m, secenekler: ['Doğru', 'Yanlış'], dogru: d ? 0 : 1, aciklama: a };
  }

  DA.etkinlikler = [
    { id: 'renk-avi', ad: 'Renk kodu avı', aciklama: 'Bantlarına bakarak direncin değerini bul. 10 soru.', uret: renkSoru, toplam: 10, simge: 'R' },
    { id: 'sembol', ad: 'Sembol tanıma', aciklama: 'Şemadaki sembol hangi elemana ait? Döndürülmüş sembollere dikkat. 10 soru.', uret: sembolSoru, toplam: 10, simge: 'LED' },
    { id: 'npn-pnp', ad: 'NPN mi PNP mi?', aciklama: 'Transistör ve MOSFET sembollerini okun yönünden ayırt et. 10 soru.', uret: transistorSoru, toplam: 10, simge: 'PNP' },
    { id: 'hizli-ohm', ad: 'Hızlı Ohm', aciklama: 'Ohm yasası ve güç formülüyle akıldan hesap. 10 soru.', uret: ohmSoru, toplam: 10, simge: 'V' },
    { id: 'dogru-yanlis', ad: 'Doğru mu yanlış mı?', aciklama: 'Bütün paketlerden kısa ifadeler; her birinin açıklaması var. 12 soru.', uret: dySoru, toplam: 12, simge: 'Z' },
    { id: 'gorevler', ad: 'Devre görevleri', aciklama: 'Çizim aracında verilen koşulları sağlayan devreyi kur; araç sonucu kontrol eder.', simge: 'NMOS' },
  ];

  DA.etkinlikSayfa = function (kok) {
    DA.baslik('Etkinlikler');
    kok.innerHTML = '<div class="kap sayfa"><div class="sayfa-bas"><h1>Etkinlikler</h1><p>Kısa oyunlarla tekrar yap. En iyi puanın bu tarayıcıda saklanır.</p></div><div class="etkinlik-liste">' +
      DA.etkinlikler.map((e) => {
        let alt;
        if (e.id === 'gorevler') { const n = (DA.gorevler || []).filter((g) => DA.ilerleme.gorev(g.id)).length; alt = n + ' / ' + (DA.gorevler || []).length + ' görev tamamlandı'; }
        else { const r = DA.ilerleme.oyunRekor(e.id); alt = r ? 'En iyi puan: ' + r + ' / ' + e.toplam : 'Henüz oynanmadı'; }
        return '<a class="etkinlik-kart" href="#/etkinlik/' + e.id + '">' + DA.sembolSvg(e.simge, { pay: 6 }) + '<h3>' + e.ad + '</h3><p>' + e.aciklama + '</p><span class="rekor">' + alt + '</span></a>';
      }).join('') + '</div></div>';
  };

  DA.etkinlikOyna = function (kok, [id]) {
    const t = DA.etkinlikler.find((e) => e.id === id);
    if (!t) { kok.innerHTML = '<div class="kap sayfa"><h1>Etkinlik bulunamadı</h1><p><a href="#/etkinlikler">Etkinliklere dön</a></p></div>'; return; }
    DA.baslik(t.ad);
    const ust = '<div class="kap sayfa"><nav class="kirinti" aria-label="Konum"><a href="#/etkinlikler">Etkinlikler</a><span aria-hidden="true">/</span><span>' + t.ad + '</span></nav><div class="sayfa-bas"><h1>' + t.ad + '</h1><p>' + t.aciklama + '</p></div>';
    if (id === 'gorevler') {
      kok.innerHTML = ust + '<div class="oyun">' + (DA.gorevler || []).map((g) => '<div class="gorev' + (DA.ilerleme.gorev(g.id) ? ' tamam' : '') + '"><b>' + (DA.ilerleme.gorev(g.id) ? '✓ ' : '') + g.ad + '</b><p>' + g.metin + '</p></div>').join('') +
        '<p style="margin-top:16px">Görevleri çizim aracının sağ panelinden seçip kontrol edebilirsin.</p><a class="dugme" href="#/cizim">Çizim aracını aç</a></div></div>';
      return;
    }
    kok.innerHTML = ust + '<div class="oyun" id="oyun"></div></div>';
    const kutu = DA.$('#oyun', kok);
    let i = 0, puan = 0, seri = 0, enSeri = 0, soru = null, cevaplandi = false;
    function yeni() {
      soru = t.uret(i);
      cevaplandi = false;
      kutu.innerHTML = '<div class="oyun-bas"><span>Soru <span class="ltr"><b>' + (i + 1) + '</b> / ' + t.toplam + '</span></span><span>Puan <b>' + puan + '</b></span><span>Doğru serisi <b>' + seri + '</b></span></div>' +
        (soru.sahne ? '<div class="oyun-sahne">' + soru.sahne + '</div>' : '') + '<div class="oyun-soru">' + soru.soru + '</div><div class="oyun-secenekler">' +
        soru.secenekler.map((s, j) => '<button class="secenek-dugme" type="button" data-j="' + j + '"><small style="color:var(--metin-3);margin-inline-end:8px">' + (j + 1) + '</small>' + s + '</button>').join('') +
        '</div><p class="oyun-aciklama" aria-live="polite"></p><div class="oyun-alt"><small>Klavyeden 1 ile ' + soru.secenekler.length + ' arasındaki tuşlarla da seçebilirsin.</small><button class="dugme" type="button" id="oyun-sonraki" hidden>' + (i + 1 < t.toplam ? 'Sonraki soru' : 'Sonucu gör') + '</button></div>';
    }
    function sec(j) {
      if (cevaplandi) return;
      cevaplandi = true;
      const dogru = j === soru.dogru;
      if (dogru) { puan++; seri++; enSeri = Math.max(enSeri, seri); } else seri = 0;
      DA.$$('.secenek-dugme', kutu).forEach((b, x) => { b.disabled = true; if (x === soru.dogru) b.classList.add('dogru'); else if (x === j) b.classList.add('yanlis'); });
      DA.$('.oyun-aciklama', kutu).innerHTML = '<b style="color:var(--' + (dogru ? 'basari' : 'hata') + ')">' + (dogru ? 'Doğru.' : 'Yanlış.') + '</b> ' + soru.aciklama;
      const n = DA.$('#oyun-sonraki', kutu); n.hidden = false; n.focus();
      DA.$('.oyun-bas', kutu).innerHTML = '<span>Soru <span class="ltr"><b>' + (i + 1) + '</b> / ' + t.toplam + '</span></span><span>Puan <b>' + puan + '</b></span><span>Doğru serisi <b>' + seri + '</b></span>';
    }
    function bitir() {
      const eski = DA.ilerleme.oyunRekor(t.id);
      DA.ilerleme.oyunRekor(t.id, puan);
      const yorum = puan === t.toplam ? 'Hepsi doğru. Harika.' : puan >= t.toplam * 0.7 ? 'Çok iyi. Yanlış yaptıklarının açıklamalarına bir daha göz at.' : 'İlgili dersleri tekrar edip yeniden dene; ikinci turda fark edeceksin.';
      kutu.innerHTML = '<div class="oyun-soru">' + `${t.toplam} sorudan ${puan} doğru` + '</div><p>' + yorum + ' En uzun doğru serin: ' + enSeri + '.' + (puan > eski ? ' Yeni rekor!' : eski ? ' En iyi puanın: ' + eski + '.' : '') + '</p>' +
        '<div class="dugme-sira"><button class="dugme" type="button" id="tekrar">Tekrar oyna</button><a class="dugme ikincil" href="#/etkinlikler">Etkinliklere dön</a></div>';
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
