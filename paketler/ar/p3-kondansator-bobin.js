/* Paket 3: Kondansatör ve bobin */
(function () {
  'use strict';
  const h = String.raw;
  window.DA.paket({
    no: 3, id: 'kondansator-bobin', ad: 'Kondansatör ve bobin',
    ozet: 'Yük ve enerji depolayan elemanlar: kapasite, kodlar, RC zaman sabiti, bobinin ters gerilimi ve AC\'de reaktans.',
    dersler: [
      {
        id: 'kondansator-temelleri', ad: 'Kondansatör nedir?', sure: 30, kisa: 'Kapasite, türler, kodlar ve DC\'deki davranış',
        hedefler: ['Kondansatörün yükü nasıl depoladığını anlamak', 'Q = C · V ilişkisini kullanmak', 'Kondansatör türlerini, kodlarını ve gerilim değerini tanımak', 'DC\'de açık devre gibi davranmasının ne demek olduğunu kavramak'],
        anlatim: h`
<p>Kondansatör (kapasitör), aralarında yalıtkan bir malzeme (<b>dielektrik</b>) bulunan iki iletken plakadan oluşur. Uçlarına gerilim uygulanınca bir plakada artı, diğerinde eksi yük birikir. Bu yük, kaynak çekilse bile bir süre plakalarda kalır: kondansatör enerjiyi elektrik alanında depolar.</p>
<h3>Kapasite</h3>
<p>Bir kondansatörün birim gerilim başına ne kadar yük tuttuğuna <b>kapasite</b> denir: \(C = Q / V\). Birimi <b>farad</b>'dır (F). Bir farad çok büyük bir değerdir; pratikte pF, nF ve µF kullanılır. Kapasite, plaka alanı büyüdükçe ve plakalar arası uzaklık küçüldükçe artar.</p>
<h3>Türleri</h3>
<table><thead><tr><th>Tür</th><th>Tipik aralık</th><th>Not</th></tr></thead><tbody>
<tr><td>Seramik</td><td>1 pF ile 100 µF</td><td>Kutupsuz, ucuz, küçük. Dekuplaj için standart.</td></tr>
<tr><td>Film (polyester, polipropilen)</td><td>1 nF ile 10 µF</td><td>Kararlı, ses ve zamanlama devreleri için.</td></tr>
<tr><td>Alüminyum elektrolitik</td><td>1 µF ile 100 mF</td><td>Kutuplu, büyük kapasite; besleme filtreleri.</td></tr>
<tr><td>Tantal</td><td>0,1 µF ile 1000 µF</td><td>Kutuplu, küçük boyut; ters bağlanınca yanabilir.</td></tr>
<tr><td>Süperkapasitör</td><td>0,1 F ile 1000 F</td><td>Düşük gerilimli (2,7 V gibi) enerji depolama.</td></tr></tbody></table>
<div class="kutu dikkat"><b>Kutup ve gerilim</b>Elektrolitik ve tantal kondansatörler kutupludur; gövdedeki şerit eksi ucu gösterir. Ters bağlanırsa ya da üzerinde yazan çalışma gerilimi aşılırsa ısınır, şişer, patlayabilir. Çalışma gerilimini devredeki gerilimin en az 1,5 katı seç.</div>
<h3>Kodlar</h3>
<p>Küçük kondansatörlerin üzerinde değer yerine üç haneli bir kod yazar. Kod <b>pikofarad</b> cinsindendir: ilk iki hane rakam, üçüncü hane sıfır sayısıdır. 104 = 10 ve dört sıfır = 100 000 pF = 100 nF. Arkasından gelen harf toleransı söyler: J ±%5, K ±%10, M ±%20.</p>
<div data-hesap="kkod"></div>
<h3>DC'de ve değişen gerilimde</h3>
<p>Boş bir kondansatöre gerilim uygulanınca önce büyük bir akım akar, kondansatör doldukça akım azalır ve sonunda durur. <b>Dolmuş bir kondansatörden DC akım geçmez</b>; kararlı durumda açık devre gibidir. Ama gerilim değişiyorsa akım akar: akım, gerilimin ne kadar hızlı değiştiğiyle orantılıdır (\(i = C \cdot dv/dt\)). Kondansatörün gerilimi aniden değişemez; bu özellik onu filtrelerin ve zamanlama devrelerinin temel taşı yapar.</p>
<h3>Nerelerde kullanılır?</h3>
<ul><li><b>Dekuplaj</b>: her entegrenin besleme bacağına yakın bir 100 nF. Entegre anlık akım çektiğinde bu akımı yakından sağlar, besleme hattındaki gürültüyü bastırır.</li>
<li><b>Filtre</b>: doğrultucu çıkışını düzleştirmek (Paket 4), sinyallerdeki gürültüyü süzmek.</li>
<li><b>Zamanlama</b>: bir dirençle birlikte gecikme ve osilatör yapmak (RC dersi, 555 dersi).</li>
<li><b>Kuplaj</b>: iki katı arasında DC'yi engelleyip sinyali geçirmek.</li></ul>`,
        formuller: [
          { ad: 'Kapasite', tex: h`C = \frac{Q}{V}`, degiskenler: [['C', 'kapasite', 'F'], ['Q', 'depolanan yük', 'C'], ['V', 'gerilim', 'V']] },
          { ad: 'Paralel plaka', tex: h`C = \varepsilon_0 \varepsilon_r \frac{A}{d}`, degiskenler: [['A', 'plaka alanı', 'm²'], ['d', 'plakalar arası uzaklık', 'm'], [h`\varepsilon_r`, 'dielektriğin bağıl geçirgenliği', '']], not: h`\(\varepsilon_0 = 8{,}85 \times 10^{-12}\) F/m.` },
          { ad: 'Kondansatör akımı', tex: h`i = C \frac{dv}{dt}`, degiskenler: [['i', 'kondansatör akımı', 'A'], [h`dv/dt`, 'gerilimin değişim hızı', 'V/s']], not: 'Gerilim sabitse akım sıfırdır.' },
        ],
        ornekler: [
          { soru: h`<p>100 µF'lık bir kondansatör 12 V'a dolduruluyor. Ne kadar yük depolar?</p>`, adimlar: [h`Q = C · V = 100 · 10<sup>−6</sup> F · 12 V`, h`Q = 1,2 · 10<sup>−3</sup> C = 1,2 mC`], sonuc: '1,2 mC' },
          { soru: h`<p>Üzerinde 473 ve 222 yazan kondansatörlerin değerleri nedir?</p>`, adimlar: [h`473: 47 ve üç sıfır = 47 000 pF = 47 nF`, h`222: 22 ve iki sıfır = 2200 pF = 2,2 nF`], sonuc: '47 nF ve 2,2 nF' },
          { soru: h`<p>10 µF'lık bir kondansatörün gerilimi 1 ms içinde düzgün olarak 5 V artıyor. Bu sırada akım kaçtır?</p>`, adimlar: [h`dv/dt = 5 V / 0,001 s = 5000 V/s`, h`i = C · dv/dt = 10 · 10<sup>−6</sup> · 5000 = 0,05 A`], sonuc: '50 mA' },
        ],
        odevler: [
          { soru: h`<p>470 µF, 25 V'luk bir elektrolitik kondansatör 16 V'a dolu. Depoladığı yük ne kadardır?</p>`, cevap: '7,52 mC', cozum: [h`Q = 470 · 10<sup>−6</sup> · 16 = 7,52 · 10<sup>−3</sup> C`], zorluk: 'kolay' },
          { soru: h`<p>Şu kodları çöz: 101, 334, 2n2.</p>`, cevap: '100 pF; 330 nF; 2,2 nF', cozum: [h`101: 10 ve bir sıfır = 100 pF`, h`334: 33 ve dört sıfır = 330 000 pF = 330 nF`, h`2n2: n virgül yerinde ve nano birimini gösterir = 2,2 nF`], zorluk: 'kolay' },
          { soru: h`<p>100 nF'lık bir kondansatörün gerilimi 1 µs'de 1 V değişiyor. Bu anlık akım ne kadardır? Bu sonuç dekuplaj kondansatörleri hakkında ne söylüyor?</p>`, cevap: '0,1 A', cozum: [h`dv/dt = 1 V / 10<sup>−6</sup> s = 10<sup>6</sup> V/s`, h`i = 100 · 10<sup>−9</sup> · 10<sup>6</sup> = 0,1 A`, h`Küçük bir kondansatör bile çok kısa sürelerde yüksek akım verebilir; entegrenin anlık akım ihtiyacını bu yüzden yakındaki dekuplaj kondansatörü karşılar.`], zorluk: 'orta' },
          { soru: h`<p>12 V'luk bir besleme hattına elektrolitik kondansatör koyacaksın. 16 V'luk mu, 25 V'luk mu seçersin? Neden?</p>`, cevap: '25 V', cozum: [h`1,5 kat pay ile en az 18 V çalışma gerilimi gerekir.`, h`16 V sınıra çok yakın, gerilimdeki dalgalanmalar ve ani yükselmeler kondansatörü zorlar; 25 V seçilir.`], zorluk: 'kolay' },
        ],
        test: [
          { s: 'Dolmuş bir kondansatör DC gerilimde nasıl davranır?', c: ['Kısa devre gibi', 'Açık devre gibi', 'Direnç gibi', 'Pil gibi akım üretir'], d: 1, a: 'Dolduktan sonra DC akım geçmez.' },
          { s: '104 kodlu kondansatör kaç nF\'tır?', c: ['10 nF', '100 nF', '1 nF', '104 nF'], d: 1, a: '10 × 10<sup>4</sup> pF = 100 000 pF = 100 nF.' },
          { s: 'Elektrolitik kondansatör ters bağlanırsa ne olur?', c: ['Kapasitesi iki katına çıkar', 'Normal çalışır', 'Isınır, şişer, patlayabilir', 'Bobin gibi davranır'], d: 2, a: 'Kutupludur; ters gerilim yalıtkan tabakayı bozar.' },
        ],
      },
      {
        id: 'seri-paralel-kondansator', ad: 'Seri, paralel kondansatör ve enerji', sure: 25, kisa: 'Kondansatörleri birleştirmek ve depolanan enerji',
        hedefler: ['Paralel ve seri kondansatörlerin eşdeğerini bulmak', 'Seri kondansatörlerde gerilimin nasıl paylaşıldığını hesaplamak', 'Kondansatörde depolanan enerjiyi hesaplamak', 'Büyük kondansatörlerin neden tehlikeli olabileceğini bilmek'],
        anlatim: h`
<p>Kondansatörlerde bağlantı kuralları dirençlerin tam tersidir.</p>
<h3>Paralel bağlantı</h3>
<p>Paralel bağlı kondansatörlerin plakaları yan yana gelir, toplam plaka alanı büyür. Kapasiteler doğrudan toplanır: \(C_{top} = C_1 + C_2 + \dots\). Bir besleme hattına 100 nF ile 10 µF'ı birlikte koymak hem hızlı hem büyük bir yük deposu sağlar.</p>
<h3>Seri bağlantı</h3>
<p>Seri bağlantı plakalar arasındaki uzaklığı artırmak gibidir; toplam kapasite küçülür: \(\dfrac{1}{C_{top}} = \dfrac{1}{C_1} + \dfrac{1}{C_2} + \dots\). Seri kondansatörlerin hepsinde <b>aynı yük</b> birikir. Bu yüzden gerilim, kapasiteyle <b>ters orantılı</b> paylaşılır: küçük kondansatör büyük gerilim alır.</p>
\[ V_1 = V \cdot \frac{C_2}{C_1 + C_2} \]
<p>İki eşit kondansatör seri bağlanırsa kapasite yarıya iner, gerilim dayanımı iki katına çıkar. Yüksek gerilimli devrelerde bu yapılır, ama kaçak akımlar eşit olmadığı için her kondansatöre paralel eşitleme dirençleri konur.</p>
<div data-hesap="seri-paralel"></div>
<h3>Depolanan enerji</h3>
<p>Kondansatörde depolanan enerji gerilimin karesiyle artar:</p>
\[ E = \tfrac{1}{2} C V^2 \]
<div class="kutu dikkat"><b>Kapalı cihazda bile</b>Güç kaynaklarındaki büyük kondansatörler cihaz kapatıldıktan sonra uzun süre dolu kalabilir. Dokunmadan önce ölç ve gerekirse bir dirençle boşalt; kısa devre ederek boşaltmak kıvılcım çıkarır ve kondansatöre zarar verir.</div>`,
        formuller: [
          { ad: 'Paralel kondansatörler', tex: h`C_{top} = C_1 + C_2 + \dots + C_n`, degiskenler: [['C_{top}', 'eşdeğer kapasite', 'F']] },
          { ad: 'Seri kondansatörler', tex: h`\frac{1}{C_{top}} = \frac{1}{C_1} + \frac{1}{C_2} + \dots + \frac{1}{C_n}`, degiskenler: [['C_{top}', 'eşdeğer kapasite', 'F']], not: h`İki kondansatör için \(C_{top} = C_1 C_2 / (C_1 + C_2)\).` },
          { ad: 'Seri iki kondansatörde gerilim payı', tex: h`V_1 = V \cdot \frac{C_2}{C_1 + C_2}`, degiskenler: [['V_1', 'C1 üzerindeki gerilim', 'V']], not: 'Paydaki kapasite diğer kondansatörünkidir.' },
          { ad: 'Depolanan enerji', tex: h`E = \tfrac{1}{2} C V^2`, degiskenler: [['E', 'enerji', 'J'], ['C', 'kapasite', 'F'], ['V', 'gerilim', 'V']] },
        ],
        ornekler: [
          { soru: h`<p>10 µF ve 22 µF'lık iki kondansatörün paralel ve seri eşdeğerini bul.</p>`, adimlar: [h`Paralel: 10 + 22 = 32 µF`, h`Seri: (10 · 22) / (10 + 22) = 220 / 32 = 6,875 µF`], sonuc: 'Paralel 32 µF, seri yaklaşık 6,9 µF' },
          { soru: h`<p>1 µF ve 2 µF seri bağlanıp 12 V'a dolduruluyor. Her birinin gerilimi nedir?</p>`, adimlar: [h`C<sub>top</sub> = (1 · 2) / 3 = 0,667 µF`, h`Q = 0,667 µF · 12 V = 8 µC (ikisinde de aynı)`, h`V<sub>1</sub> = 8 µC / 1 µF = 8 V; V<sub>2</sub> = 8 µC / 2 µF = 4 V`], sonuc: '1 µF\'ta 8 V, 2 µF\'ta 4 V: küçük kondansatör büyük gerilim alır.' },
          { soru: h`<p>4700 µF'lık kondansatör 50 V'a dolu. Ne kadar enerji depolar?</p>`, adimlar: [h`E = 0,5 · 4700 · 10<sup>−6</sup> · 50²`, h`E = 0,5 · 0,0047 · 2500 = 5,875 J`], sonuc: 'Yaklaşık 5,9 J' },
        ],
        odevler: [
          { soru: h`<p>Üç tane 100 nF paralel ve seri bağlanırsa eşdeğerler ne olur?</p>`, cevap: 'Paralel 300 nF, seri yaklaşık 33,3 nF', cozum: [h`Paralel: 3 · 100 = 300 nF`, h`Seri eşit n kondansatör: C / n = 33,3 nF`], zorluk: 'kolay' },
          { soru: h`<p>100 µF ve 220 µF seri bağlanıp 9 V'a dolduruluyor. Eşdeğer kapasite, yük ve gerilimler nedir?</p>`, cevap: '68,75 µF; 618,75 µC; 6,19 V ve 2,81 V', cozum: [h`C = (100 · 220) / 320 = 68,75 µF`, h`Q = 68,75 µF · 9 V = 618,75 µC`, h`V<sub>100</sub> = 618,75 / 100 = 6,19 V; V<sub>220</sub> = 618,75 / 220 = 2,81 V`, h`Kontrol: 6,19 + 2,81 = 9 V`], zorluk: 'orta' },
          { soru: h`<p>1 F'lık süperkapasitör 5 V'tan 2 V'a kadar boşalırken ne kadar enerji verir?</p>`, cevap: '10,5 J', cozum: [h`Başta: 0,5 · 1 · 25 = 12,5 J; sonda: 0,5 · 1 · 4 = 2 J`, h`Verilen enerji: 12,5 − 2 = 10,5 J`, h`Enerji gerilimin karesiyle gittiği için, gerilimin ilk yarısında enerjinin dörtte üçü harcanır.`], zorluk: 'orta' },
          { soru: h`<p>2,2 µF gerekiyor ama elinde yalnızca 4,7 µF'lık kondansatörler var. En yakın değeri nasıl elde edersin?</p>`, cevap: 'İki tane 4,7 µF seri: 2,35 µF', cozum: [h`İki eşit kondansatör seri bağlanınca kapasite yarıya iner: 4,7 / 2 = 2,35 µF`, h`Bu, 2,2 µF'a %7 farkla yakındır; çoğu filtre ve zamanlama işi için yeterlidir.`], zorluk: 'kolay' },
        ],
        test: [
          { s: 'Paralel bağlı kondansatörlerin eşdeğeri nasıl bulunur?', c: ['Kapasiteler toplanır', 'Terslerinin toplamının tersi alınır', 'En küçüğü seçilir', 'Ortalaması alınır'], d: 0, a: 'Paralelde plaka alanı büyür; kapasiteler toplanır.' },
          { s: 'Eşit iki kondansatör seri bağlanırsa kapasite ne olur?', c: ['İki katına çıkar', 'Aynı kalır', 'Yarıya iner', 'Sıfır olur'], d: 2, a: 'Seri eşit n kondansatör: C / n.' },
          { s: 'Gerilim iki katına çıkarsa kondansatördeki enerji ne olur?', c: ['İki katına çıkar', 'Dört katına çıkar', 'Değişmez', 'Yarıya iner'], d: 1, a: h`\(E = \tfrac12 CV^2\): gerilimin karesiyle artar.` },
        ],
      },
      {
        id: 'rc-devresi', ad: 'RC devresi: şarj ve deşarj', sure: 35, kisa: 'Zaman sabiti, gecikme ve basit filtre',
        hedefler: ['Zaman sabiti τ = R · C\'nin anlamını kavramak', 'Dolma ve boşalma eğrilerinden gerilimi hesaplamak', 'Belirli bir gerilime ulaşma süresini bulmak', 'RC\'yi gecikme, sıçrama filtresi ve alçak geçiren filtre olarak kullanmak'],
        anlatim: h`
<p>Bir kondansatör bir direnç üzerinden dolduğunda gerilimi bir anda değil, giderek yavaşlayan bir eğriyle artar. Bu eğrinin hızını tek bir sayı belirler: <b>zaman sabiti</b>.</p>
\[ \tau = R \cdot C \]
<p>Ohm ile faradın çarpımı saniyedir: 10 kΩ ile 100 µF, \(10\,000 \cdot 0{,}0001 = 1\) s eder.</p>
<figure data-devre="rc-devre" data-gerilim="1" data-yazi="DC çözüm son durumu gösterir: uzun süre sonra kondansatör kaynak gerilimine dolar ve akım sıfıra iner."></figure>
<h3>Dolma (şarj)</h3>
<p>Boş bir kondansatör, \(V\) kaynağına \(R\) üzerinden bağlandığında gerilimi şöyle artar:</p>
\[ v(t) = V\left(1 - e^{-t/\tau}\right) \]
<table><thead><tr><th>Süre</th><th>1τ</th><th>2τ</th><th>3τ</th><th>4τ</th><th>5τ</th></tr></thead><tbody>
<tr><td>Dolma oranı</td><td>%63,2</td><td>%86,5</td><td>%95,0</td><td>%98,2</td><td>%99,3</td></tr></tbody></table>
<p>Pratikte <b>5τ sonra kondansatör dolmuş</b> kabul edilir. Başlangıçta boş kondansatör kısa devre gibidir; ilk anda akım \(V/R\)'dir ve sonra üstel olarak azalır: \(i(t) = (V/R)\, e^{-t/\tau}\).</p>
<h3>Boşalma (deşarj)</h3>
<p>\(V_0\) gerilimine dolu kondansatör bir direnç üzerinden boşalırken gerilim \(v(t) = V_0\, e^{-t/\tau}\) ile azalır. Bir τ sonra başlangıcın %36,8'ine iner.</p>
<h3>Belirli bir gerilime ne zaman ulaşır?</h3>
<p>Dolma formülünü \(t\) için çözünce: \(t = -\tau \ln\left(1 - \dfrac{v}{V}\right)\). Yarıya ulaşma süresi \(\tau \ln 2 \approx 0{,}693\,\tau\)'dur; 555 zamanlayıcıdaki 0,693 sayısı buradan gelir.</p>
<h3>Nerelerde kullanılır?</h3>
<ul><li><b>Gecikme</b>: devre enerjilenince bir girişi birkaç milisaniye geç yükseltmek (reset devreleri).</li>
<li><b>Buton sıçrama filtresi</b>: buton basıldığında kontaklar birkaç milisaniye titreşir; 10 kΩ ve 100 nF (τ = 1 ms) bu titreşimi yumuşatır.</li>
<li><b>Alçak geçiren filtre</b>: direncin arkasına toprağa bir kondansatör koyunca yüksek frekanslı gürültü kondansatörden toprağa kaçar. Kesim frekansı \(f_c = 1 / (2\pi R C)\)'dir; bu frekansta sinyal yaklaşık %70'ine düşer.</li></ul>
<div data-hesap="rc"></div>`,
        formuller: [
          { ad: 'Zaman sabiti', tex: h`\tau = R \cdot C`, degiskenler: [[h`\tau`, 'zaman sabiti', 's'], ['R', 'direnç', 'Ω'], ['C', 'kapasite', 'F']] },
          { ad: 'Dolma', tex: h`v(t) = V\left(1 - e^{-t/\tau}\right)`, degiskenler: [['v(t)', 't anındaki kondansatör gerilimi', 'V'], ['V', 'kaynak gerilimi', 'V']] },
          { ad: 'Boşalma', tex: h`v(t) = V_0\, e^{-t/\tau}`, degiskenler: [['V_0', 'başlangıç gerilimi', 'V']] },
          { ad: 'Belirli gerilime ulaşma süresi', tex: h`t = -\tau \ln\!\left(1 - \frac{v}{V}\right)`, degiskenler: [['v', 'ulaşılmak istenen gerilim', 'V']] },
          { ad: 'RC kesim frekansı', tex: h`f_c = \frac{1}{2\pi R C}`, degiskenler: [['f_c', 'kesim frekansı', 'Hz']] },
        ],
        ornekler: [
          { soru: h`<p>R = 10 kΩ, C = 100 µF, kaynak 5 V. Zaman sabiti nedir? 1 s sonra kondansatör gerilimi kaç volttur?</p>`, adimlar: [h`τ = 10 000 · 0,0001 = 1 s`, h`v(1 s) = 5 · (1 − e<sup>−1</sup>) = 5 · 0,632 = 3,16 V`, h`5τ = 5 s sonra yaklaşık 4,97 V: dolmuş sayılır`], sonuc: 'τ = 1 s; 3,16 V' },
          { soru: h`<p>Bir mikrodenetleyici girişi 2 V'u "1" olarak görüyor. Giriş 3,3 V'a 100 kΩ ve 1 µF üzerinden dolarsa ne kadar sonra "1" okunur?</p>`, adimlar: [h`τ = 100 000 · 10<sup>−6</sup> = 0,1 s`, h`t = −0,1 · ln(1 − 2 / 3,3) = −0,1 · ln(0,394)`, h`ln(0,394) = −0,931 → t = 0,093 s`], sonuc: 'Yaklaşık 93 ms' },
          { soru: h`<p>1 kΩ ve 100 nF ile kurulan alçak geçiren filtrenin kesim frekansı nedir?</p>`, adimlar: [h`f<sub>c</sub> = 1 / (2π · 1000 · 100 · 10<sup>−9</sup>)`, h`= 1 / (6,283 · 10<sup>−4</sup>) = 1592 Hz`], sonuc: 'Yaklaşık 1,6 kHz' },
        ],
        odevler: [
          { soru: h`<p>R = 47 kΩ, C = 10 µF. Zaman sabitini ve dolma süresini (5τ) bul.</p>`, cevap: 'τ = 0,47 s; 5τ = 2,35 s', cozum: [h`τ = 47 000 · 10 · 10<sup>−6</sup> = 0,47 s`, h`5τ = 2,35 s`], zorluk: 'kolay' },
          { soru: h`<p>9 V'a dolu 100 µF'lık kondansatör 10 kΩ üzerinden boşalıyor. 2 s sonra gerilimi kaçtır?</p>`, cevap: 'Yaklaşık 1,22 V', cozum: [h`τ = 10 000 · 0,0001 = 1 s`, h`v = 9 · e<sup>−2</sup> = 9 · 0,135 = 1,22 V`], zorluk: 'kolay' },
          { soru: h`<p>Buton sıçrama filtresinde 10 kΩ ve 100 nF kullanılıyor. Zaman sabiti ve tam yerleşme süresi nedir?</p>`, cevap: 'τ = 1 ms; yaklaşık 5 ms', cozum: [h`τ = 10 000 · 100 · 10<sup>−9</sup> = 10<sup>−3</sup> s = 1 ms`, h`5τ = 5 ms; buton titreşimleri genellikle bu süreden kısadır.`], zorluk: 'kolay' },
          { soru: h`<p>R = 10 kΩ ile kesim frekansı 1 kHz olan bir alçak geçiren filtre için kondansatör kaç olmalı? E12'den seç ve gerçek kesim frekansını bul.</p>`, cevap: 'Yaklaşık 15,9 nF; 15 nF seçilir, f<sub>c</sub> ≈ 1,06 kHz', cozum: [h`C = 1 / (2π · R · f<sub>c</sub>) = 1 / (6,283 · 10 000 · 1000) = 15,9 nF`, h`E12: 15 nF; f<sub>c</sub> = 1 / (6,283 · 10 000 · 15 · 10<sup>−9</sup>) = 1061 Hz`], zorluk: 'orta' },
          { soru: h`<p>Bir LED, 5 V'luk bir RC devresindeki kondansatör gerilimi 2,5 V'a ulaşınca yanıyor. C = 100 µF ile 5 saniyelik gecikme için R ne olmalı?</p>`, cevap: 'Yaklaşık 72 kΩ (68 kΩ ile 4,7 s, 75 kΩ ile 5,2 s)', cozum: [h`Yarıya ulaşma süresi t = 0,693 · τ`, h`τ = 5 / 0,693 = 7,21 s`, h`R = τ / C = 7,21 / 0,0001 = 72,1 kΩ`, h`E24'te 68 kΩ (4,7 s) ya da 75 kΩ (5,2 s). Elektrolitik kondansatörün toleransı %20 olabileceği için süre zaten kesin olmaz.`], zorluk: 'zor' },
        ],
        test: [
          { s: 'τ = 1 ms olan bir RC devresinde 1 ms sonra kondansatör son gerilimin yaklaşık yüzde kaçına ulaşır?', c: ['%50', '%63', '%86', '%100'], d: 1, a: h`\(1 - e^{-1} \approx 0{,}632\).` },
          { s: 'Kaç zaman sabiti sonra kondansatör dolmuş kabul edilir?', c: ['1τ', '2τ', '5τ', '10τ'], d: 2, a: '5τ sonra fark %1\'in altındadır.' },
          { s: 'Direnç iki katına çıkarsa dolma süresi ne olur?', c: ['Yarıya iner', 'Değişmez', 'İki katına çıkar', 'Dört katına çıkar'], d: 2, a: 'τ = R · C; R ile doğru orantılı.' },
        ],
      },
      {
        id: 'bobin-ve-ac', ad: 'Bobin, RL devresi ve AC\'de reaktans', sure: 40, kisa: 'Bobinin ters gerilimi, serbest geçiş diyotu, XC ve XL',
        hedefler: ['Bobinin akım değişimine nasıl karşı koyduğunu anlamak', 'RL zaman sabitini ve bobindeki enerjiyi hesaplamak', 'Akımı kesilen bobinin neden tehlikeli gerilim ürettiğini ve diyotla nasıl korunduğunu bilmek', 'AC\'de kondansatör ve bobin reaktansını, rezonansı hesaplamak'],
        anlatim: h`
<p>Bobin (indüktör), bir telin sarılmasıyla yapılır. İçinden akım geçince bir manyetik alan oluşur ve enerji bu alanda depolanır. Bobinin temel huyu <b>akımdaki değişime karşı koymaktır</b>:</p>
\[ v = L \frac{di}{dt} \]
<p>Burada \(L\) endüktanstır, birimi <b>henry</b> (H). Akım sabitse bobin üzerinde (telin küçük direnci dışında) gerilim yoktur: DC'de kararlı durumda bobin bir tel gibidir. Akım hızla değişmeye zorlanırsa bobin büyük bir gerilim üretir.</p>
<h3>RL devresi</h3>
<p>Bir bobin bir direnç üzerinden DC kaynağa bağlanınca akım bir anda değil, üstel olarak artar: \(i(t) = (V/R)(1 - e^{-t/\tau})\). Buradaki zaman sabiti \(\tau = L/R\)'dir. Kondansatörde gerilim, bobinde ise akım aniden değişemez.</p>
<h3>Akımı kesince: ters gerilim</h3>
<p>Bir röle bobininden 70 mA geçerken transistör bu akımı bir mikrosaniyede keserse, \(di/dt\) çok büyük olur ve bobin akımı sürdürmek için uçlarında yüzlerce, hatta binlerce volt üretir. Bu gerilim transistörü bozar, anahtar kontaklarında kıvılcım yapar.</p>
<p>Çözüm basittir: bobine ters yönde paralel bir <b>serbest geçiş diyotu</b> (flyback diyotu) bağlanır. Normal çalışmada diyot ters kutuplandığı için iletmez. Akım kesildiğinde bobin akımı diyot üzerinden döner ve gerilim yaklaşık 0,7 V'ta kalır; enerji diyotta ve bobinin direncinde yavaşça harcanır.</p>
<figure data-devre="role" data-yazi="Röle bobini (K1) ve ona ters paralel bağlı D1. Normal çalışmada D1 kesimde; transistör kapanınca bobin akımı D1 üzerinden döner."></figure>
<p>Bobindeki enerji \(E = \tfrac12 L I^2\)'dir. Anahtarlamalı güç kaynakları bu enerjiyi bilerek depolayıp bırakarak gerilimi düşürür ya da yükseltir.</p>
<h3>AC'ye kısa bir giriş</h3>
<p>Şebeke gerilimi sinüs biçimindedir. Saniyedeki salınım sayısı <b>frekans</b>tır (\(f\), Hz; Türkiye'de 50 Hz), bir salınımın süresi periyottur (\(T = 1/f\)). Sinüsün en büyük değeri <b>tepe</b> değeridir. Aynı ısıyı üreten DC gerilime <b>etkin değer</b> (RMS) denir: \(V_{etkin} = V_{tepe} / \sqrt{2}\). Prizdeki 230 V etkin değerdir; tepesi yaklaşık 325 V'tur.</p>
<h3>Reaktans</h3>
<p>Kondansatör ve bobin AC'ye frekansa bağlı bir karşı koyma gösterir. Buna <b>reaktans</b> denir, birimi ohmdur:</p>
\[ X_C = \frac{1}{2\pi f C} \qquad X_L = 2\pi f L \]
<p>Frekans arttıkça kondansatörün reaktansı azalır (yüksek frekansı geçirir), bobininki artar (yüksek frekansı engeller). İkisinin eşit olduğu frekansa <b>rezonans frekansı</b> denir: \(f_0 = 1/(2\pi\sqrt{LC})\). Radyo alıcıları istasyon seçmek için bu ilkeyi kullanır. Direnç ve reaktansın birlikte oluşturduğu toplam karşı koymaya <b>empedans</b> (Z) denir.</p>
<div data-hesap="reaktans"></div>`,
        formuller: [
          { ad: 'Bobin gerilimi', tex: h`v = L \frac{di}{dt}`, degiskenler: [['L', 'endüktans', 'H'], [h`di/dt`, 'akımın değişim hızı', 'A/s']] },
          { ad: 'RL zaman sabiti', tex: h`\tau = \frac{L}{R}`, degiskenler: [[h`\tau`, 'zaman sabiti', 's'], ['R', 'devredeki toplam direnç', 'Ω']] },
          { ad: 'Bobindeki enerji', tex: h`E = \tfrac{1}{2} L I^2`, degiskenler: [['E', 'enerji', 'J'], ['I', 'bobin akımı', 'A']] },
          { ad: 'Reaktanslar', tex: h`X_L = 2\pi f L, \qquad X_C = \frac{1}{2\pi f C}`, degiskenler: [['f', 'frekans', 'Hz'], ['X', 'reaktans', 'Ω']] },
          { ad: 'Rezonans frekansı', tex: h`f_0 = \frac{1}{2\pi\sqrt{LC}}`, degiskenler: [['f_0', 'rezonans frekansı', 'Hz']] },
          { ad: 'Etkin değer (sinüs)', tex: h`V_{etkin} = \frac{V_{tepe}}{\sqrt{2}}`, degiskenler: [['V_{tepe}', 'tepe değeri', 'V']] },
        ],
        ornekler: [
          { soru: h`<p>10 mH'lik bir bobinin akımı 1 ms içinde düzgün olarak 0'dan 100 mA'e çıkıyor. Bobin üzerindeki gerilim nedir?</p>`, adimlar: [h`di/dt = 0,1 A / 0,001 s = 100 A/s`, h`v = L · di/dt = 0,01 · 100 = 1 V`], sonuc: '1 V' },
          { soru: h`<p>100 mH'lik bir röle bobininden 70 mA geçiyor. Transistör bu akımı 1 µs'de keserse bobin ne kadar gerilim üretmeye çalışır?</p>`, adimlar: [h`di/dt = 0,07 / 10<sup>−6</sup> = 70 000 A/s`, h`v = 0,1 · 70 000 = 7000 V (teorik değer)`, h`Gerçekte gerilim transistör bozulana ya da bir yerde kıvılcım çakana kadar yükselir. Serbest geçiş diyotu bu gerilimi yaklaşık 0,7 V'ta tutar.`], sonuc: 'Binlerce volt: diyot şart' },
          { soru: h`<p>100 nF'lık bir kondansatörün 50 Hz'de ve 10 kHz'de reaktansı nedir?</p>`, adimlar: [h`50 Hz: X<sub>C</sub> = 1 / (2π · 50 · 100 · 10<sup>−9</sup>) = 31,8 kΩ`, h`10 kHz: X<sub>C</sub> = 1 / (2π · 10 000 · 100 · 10<sup>−9</sup>) = 159 Ω`], sonuc: 'Düşük frekansta büyük, yüksek frekansta küçük: 31,8 kΩ ve 159 Ω' },
        ],
        odevler: [
          { soru: h`<p>50 mH'lik bobin 10 Ω'luk direnç üzerinden DC kaynağa bağlanıyor. Zaman sabiti nedir?</p>`, cevap: '5 ms', cozum: [h`τ = L / R = 0,05 / 10 = 0,005 s`], zorluk: 'kolay' },
          { soru: h`<p>1 mH'lik bobinin 1 kHz'deki ve 100 kHz'deki reaktansını bul.</p>`, cevap: '6,28 Ω ve 628 Ω', cozum: [h`X<sub>L</sub> = 2π · 1000 · 0,001 = 6,28 Ω`, h`X<sub>L</sub> = 2π · 100 000 · 0,001 = 628 Ω`], zorluk: 'kolay' },
          { soru: h`<p>L = 10 mH ve C = 100 nF ile kurulan devrenin rezonans frekansı nedir?</p>`, cevap: 'Yaklaşık 5,03 kHz', cozum: [h`LC = 0,01 · 10<sup>−7</sup> = 10<sup>−9</sup>`, h`√(LC) = 3,16 · 10<sup>−5</sup>`, h`f<sub>0</sub> = 1 / (2π · 3,16 · 10<sup>−5</sup>) = 5033 Hz`], zorluk: 'orta' },
          { soru: h`<p>Şebekenin etkin değeri 230 V. Tepe değeri kaçtır? 12 V etkin çıkışlı bir trafonun tepe gerilimi kaçtır?</p>`, cevap: 'Yaklaşık 325 V ve 17 V', cozum: [h`230 · √2 = 325 V`, h`12 · √2 = 16,97 V`], zorluk: 'kolay' },
          { soru: h`<p>22 µH'lik bir güç bobininden 3 A geçerken ne kadar enerji depolanır?</p>`, cevap: '99 µJ', cozum: [h`E = 0,5 · 22 · 10<sup>−6</sup> · 3² = 99 · 10<sup>−6</sup> J`], zorluk: 'kolay' },
        ],
        test: [
          { s: 'Frekans artınca kondansatörün reaktansı ne olur?', c: ['Artar', 'Azalır', 'Değişmez', 'Önce artar sonra azalır'], d: 1, a: h`\(X_C = 1/(2\pi f C)\): frekansla ters orantılı.` },
          { s: 'Akımı aniden kesilen bir bobin ne yapar?', c: ['Hiçbir şey olmaz', 'Uçlarında büyük bir ters gerilim oluşur', 'Akım bir anda sıfır olur', 'Kondansatöre dönüşür'], d: 1, a: h`\(v = L\,di/dt\); çok hızlı değişim çok büyük gerilim demektir.` },
          { s: '12 V etkin AC\'nin tepe değeri yaklaşık kaçtır?', c: ['8,5 V', '12 V', '17 V', '24 V'], d: 2, a: '12 · 1,414 ≈ 17 V.' },
        ],
      },
    ],
  });
})();
