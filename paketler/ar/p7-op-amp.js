/* Paket 7: İşlemsel yükselteçler (op-amp) */
(function () {
  'use strict';
  const h = String.raw;
  window.DA.paket({
    no: 7, id: 'op-amp', ad: 'İşlemsel yükselteçler (op-amp)',
    ozet: 'İki kuralla çözülen entegre: karşılaştırıcı, eviren ve evirmeyen yükselteç, gerilim izleyici, toplayıcı ve fark yükselteci.',
    dersler: [
      {
        id: 'ideal-op-amp', ad: 'İdeal op-amp ve karşılaştırıcı', sure: 35, kisa: 'İki altın kural, açık çevrim ve karşılaştırıcı',
        hedefler: ['Op-amp\'ın uçlarını ve beslemesini tanımak', 'Açık çevrim kazancının ne kadar büyük olduğunu ve sonucunu anlamak', 'İdeal op-amp\'ın iki kuralını öğrenmek', 'Op-amp\'ı karşılaştırıcı olarak kullanmak ve gerçek op-amp sınırlarını bilmek'],
        anlatim: h`
<p><b>İşlemsel yükselteç</b> (op-amp), iki girişi arasındaki farkı çok büyük bir kazançla yükselten bir entegredir. İçinde onlarca transistör vardır, ama onu kullanmak için içini bilmen gerekmez: iki basit kural yeter.</p>
<h3>Uçlar</h3>
<ul><li><b>Evirmeyen giriş (+)</b> ve <b>eviren giriş (−)</b>.</li><li><b>Çıkış</b>.</li><li><b>Besleme uçları</b>: simetrik besleme (+12 V ve −12 V) ya da tek besleme (+5 V ve 0 V). Şemalarda besleme uçları çoğu zaman çizilmez ama her zaman bağlıdır.</li></ul>
<h3>Açık çevrim kazancı</h3>
<p>Geri besleme yokken çıkış, girişler arasındaki farkın \(A\) katıdır: \(V_{çıkış} = A\,(V_+ - V_-)\). \(A\) yüz binler, hatta milyonlar mertebesindedir. Girişler arasında yalnızca 1 mV fark bile çıkışı yüzlerce volta götürmek ister; çıkış besleme gerilimini aşamayacağı için hemen beslemenin bir ucuna yapışır. Buna <b>doyum</b> denir.</p>
<h3>Karşılaştırıcı</h3>
<p>Bu davranış doğrudan kullanılabilir: artı giriş eksi girişten büyükse çıkış üst beslemeye, küçükse alt beslemeye gider. Bir gerilim bir referansı geçti mi sorusunu yanıtlayan bu devreye <b>karşılaştırıcı</b> denir.</p>
<figure data-devre="karsilastirici" data-yazi="Eksi girişte 2,5 V referans, artı girişte potansiyometre (3,5 V). Artı giriş büyük olduğu için çıkış 5 V ve LED yanıyor. Çizim aracında sürgüyü %50'nin altına çek."></figure>
<div class="kutu ipucu"><b>Gürültü ve histerezis</b>Yavaş değişen ve gürültülü bir sinyal referansın çevresinde dolaşırken karşılaştırıcının çıkışı defalarca hızla değişir. Çıkıştan artı girişe küçük bir pozitif geri besleme eklemek, açma ve kapama eşiklerini birbirinden ayırır (histerezis). Bu devreye Schmitt tetikleyici denir.</div>
<h3>Negatif geri besleme ve iki altın kural</h3>
<p>Çıkıştan eksi girişe bir bağlantı (doğrudan ya da dirençlerle) kurulursa op-amp kendini dengeler: çıkış, eksi giriş artı girişe eşit olana kadar değişir. Bu durumda ideal op-amp iki kuralla çözülür:</p>
<ol><li><b>Girişler akım çekmez.</b> Giriş dirençleri çok yüksektir.</li><li><b>Negatif geri besleme varken \(V_- = V_+\) olur.</b> Op-amp çıkışını bu eşitliği sağlayacak şekilde ayarlar.</li></ol>
<p>Bir sonraki dersteki bütün yükselteçler yalnızca bu iki kural ve Ohm yasasıyla çözülür. Karşılaştırıcıda geri besleme olmadığı için ikinci kural geçerli değildir.</p>
<h3>Gerçek op-amp'ların sınırları</h3>
<ul><li><b>Çıkış salınımı</b>: LM358 gibi eski op-amp'ların çıkışı üst beslemeye yaklaşık 1,5 V kadar yaklaşabilir. Çıkışı ve girişi beslemenin uçlarına kadar gidebilenlere <b>rail-to-rail</b> denir (MCP6002 gibi).</li>
<li><b>Giriş aralığı</b>: girişlerin çalışabildiği gerilim aralığı da sınırlıdır; datasheet'te "input common mode range" olarak verilir.</li>
<li><b>Kazanç bant genişliği çarpımı</b> (GBW): kapalı çevrim kazancı ile kullanılabilir frekansın çarpımı yaklaşık sabittir. 1 MHz GBW'lu bir op-amp 100 kazançla yaklaşık 10 kHz'e kadar iyi çalışır.</li>
<li><b>Yükselme hızı</b> (slew rate): çıkışın saniyede en fazla kaç volt değişebildiği.</li></ul>`,
        formuller: [
          { ad: 'Açık çevrim', tex: h`V_{çıkış} = A\,(V_+ - V_-)`, degiskenler: [['A', 'açık çevrim kazancı (10<sup>5</sup> ile 10<sup>6</sup>)', ''], ['V_+, V_-', 'artı ve eksi giriş gerilimleri', 'V']], not: 'Çıkış besleme gerilimlerinin dışına çıkamaz.' },
          { ad: 'Karşılaştırıcı', tex: h`V_{çıkış} = \begin{cases} V_{doyum+} & V_+ > V_- \\ V_{doyum-} & V_+ < V_- \end{cases}`, degiskenler: [['V_{doyum}', 'çıkışın ulaşabildiği en yüksek ve en düşük gerilim', 'V']] },
          { ad: 'İdeal kurallar (negatif geri beslemede)', tex: h`I_+ = I_- = 0, \qquad V_- = V_+`, degiskenler: [['I_+, I_-', 'giriş akımları', 'A']] },
          { ad: 'Kazanç bant genişliği', tex: h`f_{maks} \approx \frac{GBW}{A_{kapalı}}`, degiskenler: [['GBW', 'kazanç bant genişliği çarpımı', 'Hz'], ['A_{kapalı}', 'devrenin kazancı', '']] },
        ],
        ornekler: [
          { soru: h`<p>Açık çevrim kazancı 100 000 olan bir op-amp ±12 V ile besleniyor. Girişler arasındaki fark 50 µV ve 1 mV iken çıkış ne olur?</p>`, adimlar: [h`50 µV: V<sub>çıkış</sub> = 100 000 · 50 · 10<sup>−6</sup> = 5 V`, h`1 mV: hesap 100 V verir; çıkış besleme sınırına yapışır: yaklaşık +12 V (doyum)`], sonuc: '5 V ve doyum (yaklaşık 12 V)' },
          { soru: h`<p>Karşılaştırıcı devresinde (eksi giriş 2,5 V, 0 ile 5 V besleme) potansiyometre 3,5 V ve 1,5 V verirken çıkış ve LED ne olur?</p>`, adimlar: [h`3,5 V > 2,5 V: çıkış üst doyum, 5 V; LED yanar`, h`1,5 V < 2,5 V: çıkış 0 V; LED söner`], sonuc: 'Eşik 2,5 V: üstünde yanıyor, altında sönük' },
          { soru: h`<p>GBW değeri 1 MHz olan bir op-amp ile kazancı 100 olan bir yükselteç kuruluyor. Yaklaşık hangi frekansa kadar kullanılabilir?</p>`, adimlar: [h`f ≈ GBW / kazanç = 1 MHz / 100 = 10 kHz`, h`Ses için (20 kHz) yetersiz kalabilir; daha yüksek GBW'lu bir op-amp ya da iki kat seçilir`], sonuc: 'Yaklaşık 10 kHz' },
        ],
        odevler: [
          { soru: h`<p>0 ile 5 V beslemeli bir karşılaştırıcıda V<sub>+</sub> = 2,0 V, V<sub>−</sub> = 2,1 V. Çıkış nedir?</p>`, cevap: 'Yaklaşık 0 V (alt doyum)', cozum: [h`V<sub>+</sub> < V<sub>−</sub>, fark −0,1 V; kazançla çarpılınca çok büyük eksi bir değer`, h`Çıkış alt beslemeye gider: yaklaşık 0 V`], zorluk: 'kolay' },
          { soru: h`<p>Karanlıkta LED yakan bir devre tasarla: LDR üstte, 10 kΩ altta bir bölücü ve bir referans gerilimi var. Bölücü ve referans op-amp'ın hangi girişlerine bağlanmalı?</p>`, cevap: 'Bölücü eksi girişe, referans artı girişe', cozum: [h`LDR üstteyken karanlıkta LDR'nin direnci büyür, bölücü çıkışı düşer.`, h`Karanlıkta çıkışın yüksek olmasını istiyoruz: V<sub>+</sub> > V<sub>−</sub> olmalı.`, h`Referans (örneğin 1 V) artı girişe, bölücü eksi girişe bağlanır. Karanlıkta bölücü 1 V'un altına düşünce çıkış yükselir ve LED yanar.`], zorluk: 'orta' },
          { soru: h`<p>TL072'nin GBW değeri yaklaşık 3 MHz. Kazancı 30 olan bir ses yükseltecinde yaklaşık bant genişliği nedir?</p>`, cevap: 'Yaklaşık 100 kHz', cozum: [h`3 MHz / 30 = 100 kHz; ses bandı (20 kHz) için yeterli`], zorluk: 'kolay' },
          { soru: h`<p>5 V ile beslenen bir LM358'in çıkışı en fazla yaklaşık 3,5 V'a çıkabiliyor. Bu çıkış 5 V'luk bir mikrodenetleyicinin dijital girişine bağlanırsa sorun olur mu?</p>`, cevap: 'Sınırda; rail-to-rail bir op-amp ya da karşılaştırıcı daha güvenli.', cozum: [h`5 V'luk CMOS girişler çoğu zaman 0,7 · 5 = 3,5 V'un üstünü "1" sayar.`, h`3,5 V tam sınırda; sıcaklık ve yükle biraz düşerse "1" okunmayabilir.`, h`Rail-to-rail çıkışlı bir op-amp (MCP6002) ya da açık kolektörlü bir karşılaştırıcı (LM393) ve yukarı çekme direnci kullanılır.`], zorluk: 'orta' },
        ],
        test: [
          { s: 'İdeal op-amp\'ın girişleri ne kadar akım çeker?', c: ['Çıkış akımı kadar', 'Sıfır', 'Beslemenin yarısı kadar', '1 mA'], d: 1, a: 'Birinci kural: girişler akım çekmez.' },
          { s: 'Negatif geri besleme varken ideal op-amp için hangisi doğrudur?', c: ['V<sub>+</sub> = V<sub>−</sub>', 'V<sub>çıkış</sub> = 0', 'V<sub>+</sub> = 0', 'Çıkış hep doyumdadır'], d: 0, a: 'Op-amp çıkışını iki giriş eşit olacak şekilde ayarlar.' },
          { s: 'Geri beslemesi olmayan bir op-amp nasıl çalışır?', c: ['Gerilim izleyici gibi', 'Karşılaştırıcı gibi', 'Eviren yükselteç gibi', 'Hiç çalışmaz'], d: 1, a: 'Büyük açık çevrim kazancı yüzünden çıkış beslemenin bir ucuna gider.' },
        ],
      },
      {
        id: 'temel-yukseltecler', ad: 'Eviren, evirmeyen yükselteç ve gerilim izleyici', sure: 40, kisa: 'İki kuralla kazanç hesabı ve tampon',
        hedefler: ['Eviren yükseltecin kazancını iki kuraldan türetmek', 'Evirmeyen yükselteci tasarlamak', 'Gerilim izleyicinin neden kullanıldığını anlamak', 'Kırpılma ve tek besleme konularını dikkate almak'],
        anlatim: h`
<h3>Eviren yükselteç</h3>
<figure data-devre="opamp-eviren" data-yazi="Rgiriş = 10 kΩ, Rf = 100 kΩ: kazanç −10. 1 V giriş −10 V çıkış verir."></figure>
<p>Artı giriş toprakta (0 V). Negatif geri besleme olduğu için ikinci kurala göre eksi giriş de 0 V'tadır; toprağa bağlı olmadığı hâlde 0 V'ta kaldığı için bu noktaya <b>sanal toprak</b> denir. Girişten gelen akım \(V_{giriş}/R_{giriş}\)'tir. Op-amp girişi akım çekmediği için (birinci kural) bu akımın hepsi \(R_f\)'den çıkışa gider. \(R_f\)'nin bir ucu 0 V'ta olduğu için çıkış:</p>
\[ V_{çıkış} = -\frac{R_f}{R_{giriş}}\, V_{giriş} \]
<p>Kazanç eksidir: çıkış girişin tersidir. Kaynağın gördüğü giriş direnci \(R_{giriş}\)'tir.</p>
<h3>Evirmeyen yükselteç</h3>
<figure data-devre="opamp-evirmeyen" data-yazi="Rf = 90 kΩ, Rg = 10 kΩ: kazanç 1 + 9 = 10. 0,5 V giriş 5 V çıkış verir."></figure>
<p>Sinyal artı girişe gelir. Çıkış ile toprak arasındaki \(R_f\) ve \(R_g\) bir gerilim bölücüdür ve eksi girişe çıkışın \(R_g/(R_f + R_g)\) kesrini verir. İkinci kurala göre bu kesir giriş gerilimine eşittir:</p>
\[ V_{çıkış} = \left(1 + \frac{R_f}{R_g}\right) V_{giriş} \]
<p>Kazanç her zaman 1 ya da daha büyüktür ve işareti artıdır. Sinyal doğrudan op-amp girişine geldiği için giriş direnci çok yüksektir; zayıf kaynaklar (sensörler) için idealdir.</p>
<h3>Gerilim izleyici (tampon)</h3>
<p>\(R_f = 0\) ve \(R_g\) yokken evirmeyen yükseltecin kazancı 1 olur: çıkış girişi izler. Yükseltme yapmayan bu devre neden kullanılır? Çünkü girişi neredeyse hiç akım çekmez, çıkışı ise op-amp'ın verebildiği kadar akım verebilir. Zayıf bir kaynağın gerilimini, kaynağı yüklemeden başka bir devreye aktarır.</p>
<figure data-devre="opamp-izleyici" data-yazi="Bölücü 2,5 V veriyor. 100 Ω yük doğrudan bağlansaydı bölücü çökerdi; izleyici 25 mA'i kendisi verir, bölücü 2,5 V'ta kalır."></figure>
<div class="kutu not"><b>Kırpılma</b>Çıkış besleme sınırlarının dışına çıkamaz. ±12 V beslemeli ve kazancı 10 olan bir yükselteçte 1,5 V giriş −15 V istemez; çıkış yaklaşık −12 V'ta kalır ve sinyalin tepesi kesilir. Bu bozulmaya kırpılma denir.</div>
<div class="kutu ipucu"><b>Tek besleme</b>0 ile 5 V arasında beslenen bir op-amp eksi gerilim üretemez. AC sinyalleri (ses gibi) yükseltirken girişi beslemenin ortasına (2,5 V) taşıyan bir bölücü ve kuplaj kondansatörleri kullanılır; bu orta noktaya da sanal toprak gibi davranılır.</div>
<div data-hesap="opamp"></div>`,
        formuller: [
          { ad: 'Eviren yükselteç', tex: h`A_v = \frac{V_{çıkış}}{V_{giriş}} = -\frac{R_f}{R_{giriş}}`, degiskenler: [['R_f', 'geri besleme direnci', 'Ω'], ['R_{giriş}', 'giriş direnci', 'Ω']] },
          { ad: 'Evirmeyen yükselteç', tex: h`A_v = 1 + \frac{R_f}{R_g}`, degiskenler: [['R_g', 'eksi girişten toprağa direnç', 'Ω']] },
          { ad: 'Gerilim izleyici', tex: h`V_{çıkış} = V_{giriş}`, degiskenler: [['A_v', 'kazanç = 1', '']] },
          { ad: 'Desibel cinsinden kazanç', tex: h`A_{dB} = 20 \log_{10} |A_v|`, degiskenler: [['A_{dB}', 'kazanç', 'dB']], not: 'Kazanç 10: 20 dB, kazanç 100: 40 dB.' },
        ],
        ornekler: [
          { soru: h`<p>Eviren yükselteçte R<sub>giriş</sub> = 10 kΩ, R<sub>f</sub> = 100 kΩ, besleme ±12 V. Giriş 1 V ve 1,5 V iken çıkış nedir?</p>`, adimlar: [h`Kazanç: −100k / 10k = −10`, h`1 V: V<sub>çıkış</sub> = −10 V`, h`1,5 V: hesap −15 V verir ama besleme −12 V; çıkış yaklaşık −12 V'ta kırpılır`], sonuc: '−10 V ve yaklaşık −12 V (kırpılma)' },
          { soru: h`<p>Evirmeyen yükselteçte R<sub>g</sub> = 10 kΩ, R<sub>f</sub> = 90 kΩ. 0,5 V giriş için çıkış nedir?</p>`, adimlar: [h`Kazanç: 1 + 90 / 10 = 10`, h`V<sub>çıkış</sub> = 10 · 0,5 = 5 V`], sonuc: '5 V' },
          { soru: h`<p>Bir mikrofonun 10 mV'luk sinyali 1 V'a yükseltilecek. Evirmeyen yükselteç dirençlerini seç.</p>`, adimlar: [h`Gereken kazanç: 1 / 0,01 = 100`, h`1 + R<sub>f</sub>/R<sub>g</sub> = 100 → R<sub>f</sub>/R<sub>g</sub> = 99`, h`R<sub>g</sub> = 1 kΩ, R<sub>f</sub> = 100 kΩ seçilirse kazanç 101 (yeterince yakın)`], sonuc: 'R<sub>g</sub> = 1 kΩ, R<sub>f</sub> = 100 kΩ' },
        ],
        odevler: [
          { soru: h`<p>Eviren yükselteçte R<sub>giriş</sub> = 4,7 kΩ, R<sub>f</sub> = 47 kΩ ve giriş −0,3 V. Çıkış nedir?</p>`, cevap: '+3 V', cozum: [h`Kazanç −10; V<sub>çıkış</sub> = −10 · (−0,3) = 3 V`], zorluk: 'kolay' },
          { soru: h`<p>Kazancı 11 olan bir evirmeyen yükselteç için R<sub>g</sub> = 10 kΩ ise R<sub>f</sub> ne olmalı?</p>`, cevap: '100 kΩ', cozum: [h`1 + R<sub>f</sub>/10k = 11 → R<sub>f</sub> = 100 kΩ`], zorluk: 'kolay' },
          { soru: h`<p>Çıkış direnci 10 kΩ olan bir sensör, 5 kΩ gibi davranan bir girişe doğrudan bağlanıyor. Sensörün 3 V'u ne olur? Nasıl düzeltirsin?</p>`, cevap: '1 V\'a düşer; araya gerilim izleyici konur.', cozum: [h`Sensör iç direnci ile giriş bir bölücü oluşturur: 3 · 5 / (10 + 5) = 1 V`, h`Araya bir gerilim izleyici konursa sensör yalnızca op-amp girişini görür (akım çekmez), 3 V korunur; 5 kΩ'luk yükü op-amp sürer.`], zorluk: 'orta' },
          { soru: h`<p>±12 V beslemeli, kazancı 20 olan evirmeyen bir yükselteçte giriş en fazla kaç volt olabilir ki çıkış kırpılmasın? Çıkış beslemeye 1,5 V kadar yaklaşabiliyorsa?</p>`, cevap: 'İdealde 0,6 V; gerçekte yaklaşık 0,525 V', cozum: [h`İdeal (rail-to-rail): 12 / 20 = 0,6 V`, h`Çıkış en fazla 10,5 V'a çıkabiliyorsa: 10,5 / 20 = 0,525 V`], zorluk: 'orta' },
        ],
        test: [
          { s: 'Eviren yükseltecin kazancı nedir?', c: ['1 + R<sub>f</sub>/R<sub>giriş</sub>', '−R<sub>f</sub>/R<sub>giriş</sub>', 'R<sub>giriş</sub>/R<sub>f</sub>', '1'], d: 1, a: 'Sanal toprak ve sıfır giriş akımı kurallarından çıkar.' },
          { s: 'Gerilim izleyicinin kazancı kaçtır?', c: ['0', '1', '−1', 'Sonsuz'], d: 1, a: 'Çıkış girişi izler; amaç kaynağı yüklememektir.' },
          { s: 'Evirmeyen yükseltecin giriş direnci nasıldır?', c: ['R<sub>g</sub> kadar', 'Çok yüksek', 'Sıfır', 'R<sub>f</sub> kadar'], d: 1, a: 'Sinyal doğrudan op-amp girişine gelir; giriş akım çekmez.' },
        ],
      },
      {
        id: 'toplayici-ve-fark', ad: 'Toplayıcı ve fark yükselteci', sure: 35, kisa: 'Gerilimleri toplamak, farkını almak ve akım ölçmek',
        hedefler: ['Toplayıcı yükselteci çözmek ve ağırlıklı toplama yapmak', 'Fark yükseltecinin ortak gerilimi nasıl yok saydığını anlamak', 'Şönt direnci ve fark yükseltecile akım ölçmek', 'Direnç eşleşmesinin önemini bilmek'],
        anlatim: h`
<h3>Toplayıcı</h3>
<p>Eviren yükselteçte eksi girişe birden fazla giriş direnci bağlanırsa, her girişin akımı sanal toprak noktasında toplanır ve hepsi birlikte \(R_f\)'den geçer:</p>
\[ V_{çıkış} = -R_f\left(\frac{V_1}{R_1} + \frac{V_2}{R_2} + \dots\right) \]
<p>Bütün dirençler eşitse çıkış girişlerin toplamının eksisidir: \(-(V_1 + V_2 + \dots)\). Farklı dirençlerle her girişe farklı ağırlık verilir; ses mikserleri ve basit dijital analog çeviriciler bu fikre dayanır. Girişler sanal toprağa bağlandığı için birbirlerini etkilemezler.</p>
<figure data-devre="toplayici" data-yazi="1 V ve 2 V, eşit 10 kΩ dirençler: çıkış −3 V."></figure>
<h3>Fark yükselteci</h3>
<p>Dört dirençle kurulan bu devre iki girişin <b>farkını</b> yükseltir. Bir giriş \(R_1\) üzerinden eksi girişe, diğeri \(R_3\) ve \(R_4\) bölücüsüyle artı girişe bağlanır; geri besleme \(R_2\)'dir. \(R_1 = R_3\) ve \(R_2 = R_4\) seçilirse:</p>
\[ V_{çıkış} = \frac{R_2}{R_1}\,(V_2 - V_1) \]
<p>İki girişte ortak olan gerilim (örneğin ikisinde de bulunan 2 V) çıkışa geçmez; yalnızca aradaki fark yükseltilir. Bu, uzun kablolarda iki tele aynı biçimde binen gürültüyü bastırır.</p>
<div class="kutu not"><b>Direnç eşleşmesi</b>Dirençler arasındaki küçük farklar ortak gerilimin bir kısmının çıkışa sızmasına yol açar. Fark yükselteçlerinde %1 ya da daha iyi toleranslı dirençler kullanılır. Daha hassas işler için üç op-amp'lı <b>enstrümantasyon yükselteçleri</b> (INA128 gibi) hazır entegre olarak bulunur.</div>
<h3>Akım ölçmek</h3>
<p>Ölçülecek akımın yoluna küçük bir direnç (<b>şönt</b>, örneğin 0,1 Ω) konur. Üzerindeki gerilim \(V = I \cdot R_{şönt}\) çok küçüktür; fark yükselteciyle büyütülüp ADC ile okunur. Şönt küçük seçilir ki devreye kaybı ve gerilim düşümü az olsun. INA219, INA181 gibi hazır akım ölçme entegreleri de aynı ilkeyle çalışır.</p>`,
        formuller: [
          { ad: 'Toplayıcı', tex: h`V_{çıkış} = -R_f\left(\frac{V_1}{R_1} + \frac{V_2}{R_2} + \dots + \frac{V_n}{R_n}\right)`, degiskenler: [['R_k', 'k. girişin direnci', 'Ω']], not: 'Eşit dirençlerde −(V<sub>1</sub> + V<sub>2</sub> + ...).' },
          { ad: 'Fark yükselteci', tex: h`V_{çıkış} = \frac{R_2}{R_1}\,(V_2 - V_1)`, degiskenler: [['V_1', 'eksi tarafa giden giriş', 'V'], ['V_2', 'artı tarafa giden giriş', 'V']], not: 'R<sub>1</sub> = R<sub>3</sub> ve R<sub>2</sub> = R<sub>4</sub> olmalı.' },
          { ad: 'Şönt gerilimi', tex: h`V_{şönt} = I \cdot R_{şönt}`, degiskenler: [['R_{şönt}', 'akım ölçme direnci', 'Ω']] },
        ],
        ornekler: [
          { soru: h`<p>Toplayıcıda V<sub>1</sub> = 1 V, V<sub>2</sub> = 2 V, bütün dirençler 10 kΩ. Çıkış nedir?</p>`, adimlar: [h`V<sub>çıkış</sub> = −10k · (1/10k + 2/10k) = −(1 + 2)`, h`= −3 V`], sonuc: '−3 V' },
          { soru: h`<p>R<sub>1</sub> = 10 kΩ, R<sub>2</sub> = 20 kΩ, R<sub>f</sub> = 10 kΩ; V<sub>1</sub> = 1 V, V<sub>2</sub> = 2 V. Çıkış nedir?</p>`, adimlar: [h`V<sub>1</sub>'in katkısı: −(10k/10k) · 1 = −1 V`, h`V<sub>2</sub>'nin katkısı: −(10k/20k) · 2 = −1 V`, h`Toplam: −2 V`], sonuc: '−2 V: ikinci girişin ağırlığı yarıdır' },
          { soru: h`<p>0,1 Ω şönt üzerinden 2 A geçiyor. Kazancı 10 olan fark yükselteci çıkışı nedir?</p>`, adimlar: [h`V<sub>şönt</sub> = 2 · 0,1 = 0,2 V`, h`V<sub>çıkış</sub> = 10 · 0,2 = 2 V`, h`Şöntte harcanan güç: 2² · 0,1 = 0,4 W (1 W şönt seçilir)`], sonuc: '2 V' },
        ],
        odevler: [
          { soru: h`<p>Eşit dirençli toplayıcının üç girişinde 0,5 V, 1 V ve 1,5 V var. Çıkış nedir?</p>`, cevap: '−3 V', cozum: [h`−(0,5 + 1 + 1,5) = −3 V`], zorluk: 'kolay' },
          { soru: h`<p>Fark yükseltecinde R<sub>1</sub> = R<sub>3</sub> = 10 kΩ, R<sub>2</sub> = R<sub>4</sub> = 50 kΩ. V<sub>1</sub> = 2,0 V ve V<sub>2</sub> = 2,1 V. Çıkış nedir?</p>`, cevap: '0,5 V', cozum: [h`Kazanç 50k / 10k = 5`, h`V<sub>çıkış</sub> = 5 · (2,1 − 2,0) = 0,5 V; ortak 2 V çıkışa geçmez`], zorluk: 'kolay' },
          { soru: h`<p>0,05 Ω'luk şöntle en fazla 3 A ölçülecek ve sonuç 3,3 V'luk bir ADC'ye verilecek. Fark yükseltecinin kazancı ne olmalı?</p>`, cevap: 'En fazla 22; pratikte 20 (3 A\'de 3 V)', cozum: [h`3 A'de şönt gerilimi: 3 · 0,05 = 0,15 V`, h`3,3 / 0,15 = 22 kat en büyük kazanç`, h`Pay bırakmak için 20 seçilir: 3 A → 3 V`], zorluk: 'orta' },
          { soru: h`<p>İki bitlik basit bir dijital analog çevirici: üst bit (b1) 10 kΩ, alt bit (b0) 20 kΩ üzerinden toplayıcıya bağlı, R<sub>f</sub> = 10 kΩ, mantık 1 = 5 V. Dört giriş durumu için çıkışları bul.</p>`, cevap: '00: 0 V; 01: −2,5 V; 10: −5 V; 11: −7,5 V', cozum: [h`b1'in katkısı: −(10k/10k) · 5 = −5 V; b0'ın katkısı: −(10k/20k) · 5 = −2,5 V`, h`00 → 0; 01 → −2,5 V; 10 → −5 V; 11 → −7,5 V`, h`Çıkış, ikili sayıyla orantılı adımlarla değişir (simetrik besleme gerekir).`], zorluk: 'zor' },
        ],
        test: [
          { s: 'Eşit dirençli bir toplayıcının çıkışı nedir?', c: ['V<sub>1</sub> + V<sub>2</sub>', '−(V<sub>1</sub> + V<sub>2</sub>)', 'V<sub>1</sub> − V<sub>2</sub>', '(V<sub>1</sub> + V<sub>2</sub>) / 2'], d: 1, a: 'Eviren yapı olduğu için toplamın eksisidir.' },
          { s: 'Fark yükselteci neyi yükseltir?', c: ['İki girişin toplamını', 'İki girişin farkını', 'Yalnızca artı girişi', 'Besleme gerilimini'], d: 1, a: 'Ortak gerilim bastırılır, fark yükseltilir.' },
          { s: 'Akım ölçmede şönt direnci neden küçük seçilir?', c: ['Daha ucuz olduğu için', 'Devreye az kayıp ve az gerilim düşümü eklesin diye', 'Ölçüm hassasiyetini sıfırlamak için', 'Op-amp gerektirmediği için'], d: 1, a: 'Şönt, ölçülen devrenin bir parçası olur; küçük olması devreyi az etkiler.' },
        ],
      },
    ],
  });
})();
