/* Paket 8: Uygulamalı devreler */
(function () {
  'use strict';
  const h = String.raw;
  window.DA.paket({
    no: 8, id: 'uygulama', ad: 'Uygulamalı devreler',
    ozet: 'Gerçek projelerde her gün kullanılan devreler: regülatörler, 555 zamanlayıcı, mikrodenetleyici girişleri ve çıkışları.',
    dersler: [
      {
        id: 'gerilim-regulatorleri', ad: 'Gerilim regülatörleri', sure: 35, kisa: '7805, LM317, LDO ve anahtarlamalı dönüştürücüler',
        hedefler: ['Lineer regülatörün nasıl çalıştığını ve neden ısındığını anlamak', '7805, LM317 ve LDO\'ları doğru seçmek', 'Düşüm gerilimi, verim ve ısıyı hesaplamak', 'Ne zaman anahtarlamalı dönüştürücüye geçileceğini bilmek'],
        anlatim: h`
<p>Mikrodenetleyiciler ve sensörler sabit bir gerilim ister: 5 V ya da 3,3 V. Pil boşaldıkça, adaptör yüklendikçe ya da doğrultucu çıkışı dalgalandıkça giriş gerilimi değişir. <b>Regülatör</b>, giriş değişse de çıkışı sabit tutar.</p>
<h3>Lineer regülatör nasıl çalışır?</h3>
<p>İçinde girişle çıkış arasına seri bağlı bir transistör, kararlı bir referans gerilimi ve bir yükselteç vardır. Yükselteç çıkışı referansla karşılaştırır ve seri transistörü, çıkış tam istenen değerde kalacak kadar açar. Seri transistör girişle çıkış arasındaki farkı üstlenir; bu farkın akımla çarpımı <b>ısıya</b> dönüşür.</p>
<figure data-devre="regulator" data-yazi="12 V girişten 5 V, 100 mA: regülatör (12 − 5) · 0,1 = 0,7 W ısı üretiyor."></figure>
<h3>Yaygın regülatörler</h3>
<table><thead><tr><th>Parça</th><th>Çıkış</th><th>Düşüm</th><th>Not</th></tr></thead><tbody>
<tr><td>7805 (78xx ailesi)</td><td>5 V sabit (7812: 12 V)</td><td>yaklaşık 2 V</td><td>1 A; bacaklar IN, GND, OUT</td></tr>
<tr><td>LM317</td><td>1,25 ile 37 V ayarlı</td><td>yaklaşık 2 ile 3 V</td><td>İki dirençle ayarlanır</td></tr>
<tr><td>AMS1117-3.3</td><td>3,3 V</td><td>yaklaşık 1,1 V (1 A'de)</td><td>Ucuz LDO; geliştirme kartlarında yaygın</td></tr>
<tr><td>MCP1700</td><td>1,2 ile 5 V seçenekleri</td><td>birkaç yüz mV</td><td>Boşta akımı yaklaşık 1,6 µA; pilli cihazlar için</td></tr></tbody></table>
<p><b>Düşüm gerilimi</b> (dropout), girişin çıkıştan en az ne kadar yüksek olması gerektiğidir. 7805 için giriş en az 7 V olmalıdır. Bu farkın küçük olduğu regülatörlere <b>LDO</b> (low dropout) denir; tek hücreli Li-ion pilden (3,7 ile 4,2 V) 3,3 V almak için ancak düşüm gerilimi küçük bir LDO işe yarar.</p>
<h3>LM317 ile ayarlı çıkış</h3>
<p>LM317 çıkış ile ayar bacağı arasında 1,25 V'luk bir referans tutar. Çıkıştan ayar bacağına \(R_1\), ayar bacağından toprağa \(R_2\) bağlanırsa:</p>
\[ V_{çıkış} \approx 1{,}25\ \text{V} \left(1 + \frac{R_2}{R_1}\right) \]
<p>\(R_1\) genellikle 240 Ω seçilir.</p>
<h3>Isı ve verim</h3>
<p>Lineer regülatörün kaybı \(P = (V_{giriş} - V_{çıkış}) \cdot I\)'dir; verimi yaklaşık \(V_{çıkış}/V_{giriş}\)'tir. 12 V'tan 5 V almak, enerjinin yarısından fazlasını ısıya çevirmek demektir. Akım büyük ya da gerilim farkı yüksekse soğutucu gerekir.</p>
<div class="kutu ipucu"><b>Kondansatörleri unutma</b>Datasheet'in önerdiği giriş ve çıkış kondansatörlerini regülatörün bacaklarına yakın koy. 7805 için girişte 0,33 µF, çıkışta 0,1 µF; LDO'larda çıkış kondansatörü kararlılık için şarttır ve bazen belirli bir ESR aralığı ister.</div>
<h3>Anahtarlamalı dönüştürücüler</h3>
<p>Fark büyükse ya da akım yüksekse <b>anahtarlamalı</b> (switching) dönüştürücüler kullanılır. Bir transistör bir bobini hızla açıp kapatır; enerji bobinde depolanıp aktarılır. Verim %85 ile %95 arasıdır. Gerilimi düşürene <b>buck</b>, yükseltene <b>boost</b> denir. Hazır modüller (LM2596, MP1584 gibi) ucuzdur. Bedeli, çıkıştaki küçük anahtarlama gürültüsü ve biraz daha karmaşık bir devredir.</p>
<div data-hesap="regulator"></div>`,
        formuller: [
          { ad: 'Lineer regülatör kaybı', tex: h`P = (V_{giriş} - V_{çıkış}) \cdot I + V_{giriş} \cdot I_q`, degiskenler: [['I', 'yük akımı', 'A'], ['I_q', 'regülatörün boşta akımı', 'A']] },
          { ad: 'Verim', tex: h`\eta = \frac{P_{çıkış}}{P_{giriş}} \approx \frac{V_{çıkış}}{V_{giriş}}`, degiskenler: [[h`\eta`, 'verim', '']], not: 'Lineer regülatör için geçerlidir.' },
          { ad: 'En düşük giriş', tex: h`V_{giriş,min} = V_{çıkış} + V_{düşüm}`, degiskenler: [['V_{düşüm}', 'düşüm gerilimi (dropout)', 'V']] },
          { ad: 'LM317 çıkışı', tex: h`V_{çıkış} \approx 1{,}25\ \text{V}\left(1 + \frac{R_2}{R_1}\right)`, degiskenler: [['R_1', 'çıkış ile ayar bacağı arası (genellikle 240 Ω)', 'Ω'], ['R_2', 'ayar bacağı ile toprak arası', 'Ω']] },
        ],
        ornekler: [
          { soru: h`<p>Şemadaki 7805, 12 V'tan 100 mA'lik bir yükü 5 V ile besliyor. Kayıp ve verim nedir?</p>`, adimlar: [h`P = (12 − 5) · 0,1 = 0,7 W`, h`η ≈ 5 / 12 = %41,7`], sonuc: '0,7 W; yaklaşık %42' },
          { soru: h`<p>Aynı dönüşüm 1 A için yapılırsa lineer regülatörle ve %90 verimli bir buck dönüştürücüyle kayıplar nedir?</p>`, adimlar: [h`Lineer: (12 − 5) · 1 = 7 W, büyük bir soğutucu gerekir`, h`Buck: P<sub>çıkış</sub> = 5 W, P<sub>giriş</sub> = 5 / 0,9 = 5,56 W, kayıp 0,56 W`], sonuc: '7 W ile 0,56 W' },
          { soru: h`<p>LM317 ile 9 V elde edilecek. R<sub>1</sub> = 240 Ω ise R<sub>2</sub> ne olmalı? Standart değerle çıkış nedir?</p>`, adimlar: [h`9 = 1,25 · (1 + R<sub>2</sub>/240) → R<sub>2</sub>/240 = 6,2 → R<sub>2</sub> = 1488 Ω`, h`Standart 1,5 kΩ ile: 1,25 · (1 + 1500/240) = 1,25 · 7,25 = 9,06 V`], sonuc: 'R<sub>2</sub> = 1,5 kΩ; yaklaşık 9,06 V' },
        ],
        odevler: [
          { soru: h`<p>9 V'luk bir pilden AMS1117-3.3 ile 200 mA çekiliyor. Kayıp nedir? SOT-223 kılıf (yaklaşık 90 °C/W) ve 25 °C ortamda sıcaklığı tahmin et.</p>`, cevap: '1,14 W; yaklaşık 128 °C (çok sıcak)', cozum: [h`P = (9 − 3,3) · 0,2 = 1,14 W`, h`T<sub>j</sub> = 25 + 1,14 · 90 = 127,6 °C; regülatörün aşırı sıcaklık korumasına çok yakın`, h`Daha geniş bakır alan, daha düşük giriş gerilimi ya da bir buck modülü gerekir. Ayrıca 9 V pil 200 mA'de uzun dayanmaz.`], zorluk: 'orta' },
          { soru: h`<p>Tek hücreli bir Li-ion pilden (3,7 ile 4,2 V) 3,3 V elde edilecek. AMS1117 mi, MCP1700 mü uygun?</p>`, cevap: 'MCP1700', cozum: [h`AMS1117'nin düşüm gerilimi yaklaşık 1,1 V: 3,3 V için girişin en az 4,4 V olması gerekir. Pil bu değere hiç çıkmaz.`, h`MCP1700'ün düşümü birkaç yüz mV; pil 3,6 V civarına inene kadar 3,3 V verebilir.`, h`Boşta akımının çok küçük olması da pil ömrü için ayrıca avantajdır.`], zorluk: 'orta' },
          { soru: h`<p>LM317'de R<sub>1</sub> = 240 Ω ve R<sub>2</sub> = 720 Ω. Çıkış kaç volttur?</p>`, cevap: '5 V', cozum: [h`1,25 · (1 + 720 / 240) = 1,25 · 4 = 5 V`], zorluk: 'kolay' },
          { soru: h`<p>24 V'tan 3,3 V, 500 mA elde edilecek. Lineer regülatör ile %88 verimli bir buck dönüştürücünün kayıplarını karşılaştır.</p>`, cevap: 'Lineer yaklaşık 10,4 W; buck yaklaşık 0,23 W', cozum: [h`Lineer: (24 − 3,3) · 0,5 = 10,35 W, pratikte uygulanamaz`, h`Buck: P<sub>çıkış</sub> = 1,65 W, P<sub>giriş</sub> = 1,65 / 0,88 = 1,875 W, kayıp 0,225 W`], zorluk: 'kolay' },
        ],
        test: [
          { s: '7805\'in düzgün çalışması için giriş en az yaklaşık kaç volt olmalıdır?', c: ['5 V', '6 V', '7 V', '12 V'], d: 2, a: 'Çıkış 5 V artı yaklaşık 2 V düşüm.' },
          { s: 'Lineer regülatör giriş ile çıkış arasındaki fazla enerjiyi ne yapar?', c: ['Pile geri verir', 'Isıya çevirir', 'Bobinde depolar', 'Çıkışa ekler'], d: 1, a: 'P = (V<sub>giriş</sub> − V<sub>çıkış</sub>) · I kadar güç ısı olur.' },
          { s: 'Giriş ile çıkış arasındaki fark büyükse hangisi tercih edilir?', c: ['Zener', 'Lineer regülatör', 'Anahtarlamalı (buck) dönüştürücü', 'Gerilim bölücü'], d: 2, a: 'Verimi %85 ile %95 arasıdır.' },
        ],
      },
      {
        id: 'zamanlayici-555', ad: '555 zamanlayıcı', sure: 35, kisa: 'Kare dalga ve tek atımlık gecikme üretmek',
        hedefler: ['555\'in iç yapısını ve pinlerini tanımak', 'Kararsız (astable) modda frekans ve görev oranını hesaplamak', 'Tek atımlı (monostable) modda süreyi hesaplamak', 'Formüllerin RC devresiyle bağlantısını görmek'],
        anlatim: h`
<p>1972'den beri üretilen 555, iki karşılaştırıcı, bir flip-flop (bellek elemanı) ve bir deşarj transistöründen oluşan küçük bir entegredir. Dışına bir iki direnç ve bir kondansatör bağlanarak saat sinyali, LED flaşörü, buzzer sesi ya da belirli süreli bir gecikme yapılır.</p>
<h3>İçinde ne var?</h3>
<p>Üç eşit direnç besleme gerilimini böler ve iki referans üretir: \(\tfrac13 V_{CC}\) ve \(\tfrac23 V_{CC}\).</p>
<ul><li><b>Tetik</b> (pin 2) \(\tfrac13 V_{CC}\)'nin altına inince çıkış yüksek (1) olur.</li><li><b>Eşik</b> (pin 6) \(\tfrac23 V_{CC}\)'yi geçince çıkış düşük (0) olur ve <b>deşarj</b> (pin 7) transistörü açılarak kondansatörü boşaltır.</li></ul>
<table><thead><tr><th>Pin</th><th>Ad</th><th>Görev</th></tr></thead><tbody>
<tr><td>1</td><td>GND</td><td>Toprak</td></tr><tr><td>2</td><td>Tetik</td><td>1/3 VCC altında çıkışı 1 yapar</td></tr><tr><td>3</td><td>Çıkış</td><td>Yaklaşık 200 mA verebilir</td></tr><tr><td>4</td><td>Reset</td><td>Kullanılmıyorsa VCC'ye bağla</td></tr>
<tr><td>5</td><td>Kontrol</td><td>Referansı değiştirir; kullanılmıyorsa 10 nF ile toprağa</td></tr><tr><td>6</td><td>Eşik</td><td>2/3 VCC üstünde çıkışı 0 yapar</td></tr><tr><td>7</td><td>Deşarj</td><td>Çıkış 0 iken kondansatörü boşaltır</td></tr><tr><td>8</td><td>VCC</td><td>Besleme (NE555: 4,5 ile 16 V)</td></tr></tbody></table>
<h3>Kararsız (astable) mod: kare dalga</h3>
<p>VCC'den R1 ve R2 üzerinden C'ye, C'den hem tetik hem eşik bacağına bağlanır; deşarj R1 ile R2'nin arasına gelir. Kondansatör R1 + R2 üzerinden \(\tfrac13\)'ten \(\tfrac23 V_{CC}\)'ye dolarken çıkış yüksektir; deşarj açılınca yalnızca R2 üzerinden \(\tfrac13\)'e boşalırken çıkış düşüktür. Böylece kendi kendine salınır.</p>
<p>Formüllerdeki 0,693 sayısı RC dersinden tanıdık: kondansatör gerilimi \(\tfrac13\) ile \(\tfrac23\) arasında giderken geçen süre tam olarak \(\tau \ln 2 \approx 0{,}693\,\tau\)'dur.</p>
\[ t_H = 0{,}693\,(R_1 + R_2)\,C, \qquad t_L = 0{,}693\,R_2\,C \]
<p>Dolma yolunda R1 de olduğu için yüksek süre her zaman düşük süreden uzundur: görev oranı %50'nin üstündedir. R2'yi R1'den çok büyük seçmek %50'ye yaklaştırır; R2'ye paralel bir diyot ise dolmayı yalnızca R1 üzerinden yaptırarak %50'nin altına inmeyi sağlar.</p>
<h3>Tek atımlı (monostable) mod: gecikme</h3>
<p>Tetik bacağı kısa bir an \(\tfrac13 V_{CC}\)'nin altına çekilince çıkış yükselir ve kondansatör R üzerinden \(\tfrac23 V_{CC}\)'ye dolana kadar yüksek kalır. Bu süre \(t = RC \ln 3 \approx 1{,}1\,RC\)'dir. Merdiven otomatiği ya da buton basılınca birkaç saniye yanan bir lamba bu modla yapılır.</p>
<div data-hesap="ne555"></div>
<div class="kutu not"><b>Bugün hâlâ neden 555?</b>Bir mikrodenetleyici aynı işi yazılımla yapabilir. Ama hiç kod yazmadan, 5 ile 15 V arası beslemeyle ve birkaç kuruşa çalışan bir zamanlayıcı gerektiğinde 555 hâlâ en kolay çözümdür. Düşük güçlü CMOS sürümleri (TLC555, LMC555) 2 V'tan itibaren çalışır.</div>`,
        formuller: [
          { ad: 'Yüksek ve düşük süre (astable)', tex: h`t_H = 0{,}693\,(R_1 + R_2)C, \quad t_L = 0{,}693\,R_2 C`, degiskenler: [['t_H, t_L', 'çıkışın yüksek ve düşük kaldığı süreler', 's']] },
          { ad: 'Frekans (astable)', tex: h`f = \frac{1}{t_H + t_L} = \frac{1{,}44}{(R_1 + 2R_2)\,C}`, degiskenler: [['f', 'çıkış frekansı', 'Hz']] },
          { ad: 'Görev oranı (astable)', tex: h`D = \frac{t_H}{t_H + t_L} = \frac{R_1 + R_2}{R_1 + 2R_2}`, degiskenler: [['D', 'yüksekte kalma oranı', '']] },
          { ad: 'Darbe süresi (monostable)', tex: h`t = 1{,}1\,R\,C`, degiskenler: [['R, C', 'zamanlama direnci ve kondansatörü', 'Ω, F']] },
        ],
        ornekler: [
          { soru: h`<p>R<sub>1</sub> = 1 kΩ, R<sub>2</sub> = 10 kΩ, C = 10 µF. Yüksek ve düşük süreleri, frekansı ve görev oranını bul.</p>`, adimlar: [h`t<sub>H</sub> = 0,693 · 11 kΩ · 10 µF = 76,2 ms`, h`t<sub>L</sub> = 0,693 · 10 kΩ · 10 µF = 69,3 ms`, h`f = 1 / 145,5 ms = 6,87 Hz`, h`D = 76,2 / 145,5 = %52,4`], sonuc: 'Yaklaşık 6,9 Hz, %52' },
          { soru: h`<p>Saniyede bir yanıp sönen bir LED flaşörü için C = 10 µF ve R<sub>1</sub> = 1 kΩ seçiliyor. R<sub>2</sub> ne olmalı?</p>`, adimlar: [h`R<sub>1</sub> + 2R<sub>2</sub> = 1,44 / (f · C) = 1,44 / (1 · 10 · 10<sup>−6</sup>) = 144 kΩ`, h`2R<sub>2</sub> = 143 kΩ → R<sub>2</sub> = 71,5 kΩ`, h`Standart 68 kΩ ile: f = 1,44 / (137k · 10 µF) = 1,05 Hz`], sonuc: 'R<sub>2</sub> = 68 kΩ' },
          { soru: h`<p>Butona basılınca 5 saniye yanan bir lamba için C = 100 µF ile R ne olmalı?</p>`, adimlar: [h`R = t / (1,1 · C) = 5 / (1,1 · 100 · 10<sup>−6</sup>) = 45,5 kΩ`, h`Standart 47 kΩ: t = 1,1 · 47k · 100 µF = 5,17 s`], sonuc: 'R = 47 kΩ (yaklaşık 5,2 s)' },
        ],
        odevler: [
          { soru: h`<p>R<sub>1</sub> = R<sub>2</sub> = 10 kΩ, C = 100 nF. t<sub>H</sub>, t<sub>L</sub>, f ve görev oranı nedir?</p>`, cevap: 't<sub>H</sub> ≈ 1,39 ms; t<sub>L</sub> ≈ 0,69 ms; f ≈ 481 Hz; %66,7', cozum: [h`t<sub>H</sub> = 0,693 · 20k · 100n = 1,386 ms`, h`t<sub>L</sub> = 0,693 · 10k · 100n = 0,693 ms`, h`f = 1 / 2,079 ms = 481 Hz; D = 1,386 / 2,079 = %66,7`], zorluk: 'kolay' },
          { soru: h`<p>Yaklaşık 1 kHz'lik bir ses için C = 10 nF, R<sub>1</sub> = 1 kΩ. R<sub>2</sub>'yi E12'den seç ve gerçek frekansı bul.</p>`, cevap: 'R<sub>2</sub> = 68 kΩ; yaklaşık 1,05 kHz', cozum: [h`R<sub>1</sub> + 2R<sub>2</sub> = 1,44 / (1000 · 10 · 10<sup>−9</sup>) = 144 kΩ → R<sub>2</sub> = 71,5 kΩ`, h`E12: 68 kΩ → f = 1,44 / (137k · 10 nF) = 1051 Hz`], zorluk: 'orta' },
          { soru: h`<p>Tek atımlı modda R = 47 kΩ ile 10 saniyelik bir darbe için kondansatör ne olmalı? Standart değerle süre nedir?</p>`, cevap: 'Yaklaşık 193 µF; 220 µF ile 11,4 s', cozum: [h`C = t / (1,1 · R) = 10 / (1,1 · 47 000) = 193 µF`, h`220 µF ile t = 1,1 · 47k · 220 µF = 11,4 s`, h`Elektrolitik kondansatörlerin toleransı %20 olabilir; hassas süre gerekiyorsa mikrodenetleyici kullan.`], zorluk: 'orta' },
          { soru: h`<p>Standart astable bağlantıda görev oranı neden %50'nin altına inemez? Nasıl indirilir?</p>`, cevap: 'Dolma yolunda R1 de vardır; R2\'ye paralel diyotla dolma yalnızca R1 üzerinden yapılır.', cozum: [h`t<sub>H</sub> = 0,693 (R<sub>1</sub> + R<sub>2</sub>) C ve t<sub>L</sub> = 0,693 R<sub>2</sub> C: R<sub>1</sub> sıfır olamayacağı için t<sub>H</sub> > t<sub>L</sub>.`, h`R<sub>2</sub>'ye paralel bir diyot konursa kondansatör R<sub>1</sub> ve diyot üzerinden dolar (t<sub>H</sub> ≈ 0,693 R<sub>1</sub> C), R<sub>2</sub> üzerinden boşalır.`, h`Böylece R<sub>1</sub> < R<sub>2</sub> seçilerek görev oranı %50'nin altına iner.`], zorluk: 'zor' },
        ],
        test: [
          { s: '555\'in tetik bacağı hangi gerilimin altına inince çıkış yükselir?', c: ['1/3 VCC', '1/2 VCC', '2/3 VCC', '0 V'], d: 0, a: 'İçerideki bölücü 1/3 ve 2/3 VCC referanslarını üretir.' },
          { s: 'Standart astable bağlantıda görev oranı için hangisi doğrudur?', c: ['Her zaman %50', '%50\'den küçük', '%50\'den büyük', 'Sıfır'], d: 2, a: 'Dolma yolu R1 + R2, boşalma yolu yalnızca R2.' },
          { s: 'Monostable modda darbe süresi yaklaşık nedir?', c: ['0,693 RC', '1,1 RC', '1,44 RC', '5 RC'], d: 1, a: 't = RC ln 3 ≈ 1,1 RC.' },
        ],
      },
      {
        id: 'mcu-girisleri', ad: 'Mikrodenetleyici girişleri', sure: 35, kisa: 'Yukarı ve aşağı çekme, buton, sıçrama ve seviye dönüştürme',
        hedefler: ['Dijital giriş seviyelerini ve boşta kalan girişin sorununu anlamak', 'Yukarı ve aşağı çekme dirençlerini doğru kullanmak', 'Buton sıçramasını gidermek', '5 V ile 3,3 V arasında güvenli bağlantı kurmak'],
        anlatim: h`
<h3>Dijital giriş seviyeleri</h3>
<p>Bir mikrodenetleyici girişi gerilimi iki duruma ayırır: belirli bir değerin üstü 1 (yüksek), belirli bir değerin altı 0 (düşük). Datasheet'te bunlar \(V_{IH}\) ve \(V_{IL}\) olarak verilir; CMOS girişlerde çoğu zaman \(V_{IH} \approx 0{,}7\,V_{DD}\), \(V_{IL} \approx 0{,}3\,V_{DD}\)'dir. Aradaki gerilimler belirsizdir.</p>
<div class="kutu dikkat"><b>Boşta giriş</b>Hiçbir yere bağlı olmayan bir giriş (floating) anten gibi davranır; çevredeki parazitle rastgele 0 ve 1 okur. Elini yaklaştırınca değişen okumalar bundandır. Her giriş mutlaka bir yere çekilmelidir.</div>
<h3>Yukarı ve aşağı çekme dirençleri</h3>
<p><b>Yukarı çekme</b> (pull-up) direnci girişi beslemeye bağlar. Buton girişi toprağa bağlar: buton açıkken giriş 1, basılıyken 0 okunur (aktif düşük). <b>Aşağı çekme</b> (pull-down) ise tersidir. Mikrodenetleyicilerin çoğunda yazılımla açılabilen dahili yukarı çekme dirençleri (20 ile 50 kΩ) bulunur.</p>
<figure data-devre="buton-pullup" data-yazi="10 kΩ yukarı çekme: buton açıkken giriş 3,3 V. Çizim aracında butonu kapatınca 0 V olur."></figure>
<p>Değer seçerken iki şey dengelenir: direnç küçükse buton basılıyken boşuna akım akar (pilli cihazlarda önemli); çok büyükse giriş gürültüye hassaslaşır. 4,7 ile 10 kΩ çoğu durum için iyidir; uzun kablolarda daha küçük değerler seçilir.</p>
<h3>Buton sıçraması (bounce)</h3>
<p>Mekanik kontaklar kapanırken birkaç milisaniye boyunca açılıp kapanır. Hızlı bir mikrodenetleyici bunu onlarca basma olarak görebilir. İki çözüm vardır:</p>
<ul><li><b>Yazılım</b>: değişimden sonra 10 ile 50 ms bekleyip girişi yeniden oku.</li><li><b>Donanım</b>: 10 kΩ ve 100 nF gibi bir RC filtresi (τ = 1 ms) titreşimi yumuşatır; Schmitt tetikli bir giriş ya da kapı temiz bir geçiş sağlar.</li></ul>
<h3>5 V ile 3,3 V arasında</h3>
<p>3,3 V ile çalışan bir mikrodenetleyicinin girişine 5 V uygulamak, girişin içindeki koruma diyotlarından akım akıtır ve zamanla zarar verir (girişin "5 V toleranslı" olduğu datasheet'te açıkça yazmıyorsa).</p>
<ul><li><b>Tek yönlü, 5 V'tan 3,3 V'a</b>: bir gerilim bölücü yeter. 1,8 kΩ ve 3,3 kΩ ile 5 V, 3,24 V'a iner.</li><li><b>3,3 V'tan 5 V'a</b>: 3,3 V çoğu 5 V'luk girişte yine 1 sayılır, ama \(V_{IH} = 0{,}7 \cdot 5 = 3{,}5\) V isteyen girişler için bir transistör ya da seviye dönüştürücü gerekir.</li><li><b>Çift yönlü hatlar</b> (I2C gibi): bir N-MOSFET (BSS138) ve iki yukarı çekme direnciyle kurulan devre iki yönde de çalışır.</li></ul>
<figure data-devre="seviye-donusturucu" data-yazi="S1 kapanınca 3,3 V tarafı 0 olur, V<sub>GS</sub> = 3,3 V ile MOSFET açılır ve 5 V tarafını da 0'a çeker. S2 kapanınca önce gövde diyotu, sonra kanal iletir."></figure>
<div class="kutu ipucu"><b>Dış dünyaya açılan girişler</b>Kablo ile gelen girişlere seri bir direnç (1 ile 10 kΩ) koymak, yanlışlıkla yüksek gerilim gelirse iç diyotlardan akacak akımı sınırlar. Endüstriyel girişlerde optokuplör ile tam yalıtım yapılır.</div>`,
        formuller: [
          { ad: 'Yukarı çekme akımı (basılıyken)', tex: h`I = \frac{V_{DD}}{R_{çekme}}`, degiskenler: [['V_{DD}', 'mikrodenetleyici beslemesi', 'V'], ['R_{çekme}', 'yukarı çekme direnci', 'Ω']] },
          { ad: 'Giriş eşikleri (CMOS, tipik)', tex: h`V_{IH} \approx 0{,}7\,V_{DD}, \qquad V_{IL} \approx 0{,}3\,V_{DD}`, degiskenler: [['V_{IH}', '1 kabul edilen en düşük gerilim', 'V'], ['V_{IL}', '0 kabul edilen en yüksek gerilim', 'V']], not: 'Kesin değerler datasheet\'tedir.' },
          { ad: 'Seviye düşürme bölücüsü', tex: h`V_{çıkış} = V_{giriş} \cdot \frac{R_2}{R_1 + R_2}`, degiskenler: [['R_1, R_2', 'üst ve alt direnç', 'Ω']] },
          { ad: 'Sıçrama filtresi zaman sabiti', tex: h`\tau = R \cdot C`, degiskenler: [[h`\tau`, 'filtrenin zaman sabiti (birkaç ms yeterli)', 's']] },
        ],
        ornekler: [
          { soru: h`<p>3,3 V'luk bir mikrodenetleyicide 10 kΩ yukarı çekme direncine bağlı bir buton var. Buton açıkken ve basılıyken giriş gerilimi ve akım nedir?</p>`, adimlar: [h`Açıkken: girişten akım akmaz, giriş 3,3 V (1)`, h`Basılıyken: giriş toprağa bağlı, 0 V (0)`, h`Basılıyken akım: 3,3 / 10k = 0,33 mA`], sonuc: 'Açık 3,3 V, basılı 0 V; 0,33 mA' },
          { soru: h`<p>5 V'luk bir sensör çıkışı 3,3 V'luk bir girişe 1,8 kΩ ve 3,3 kΩ'luk bölücüyle bağlanıyor. Giriş ne görür?</p>`, adimlar: [h`5 · 3,3 / (1,8 + 3,3) = 5 · 0,647 = 3,24 V`, h`3,3 V'un altında ve V<sub>IH</sub> (2,31 V) değerinin üstünde: güvenli 1`], sonuc: '3,24 V' },
          { soru: h`<p>Şemadaki seviye dönüştürücüde iki anahtar da açıkken iki taraf ne görür? S1 kapanınca ne olur?</p>`, adimlar: [h`İkisi de açıkken: 3,3 V tarafı R1 ile 3,3 V'ta, 5 V tarafı R2 ile 5 V'ta. V<sub>GS</sub> = 3,3 − 3,3 = 0, MOSFET kapalı`, h`S1 kapanınca source 0 V'a iner, V<sub>GS</sub> = 3,3 V olur, MOSFET açılır`, h`Drain de toprağa çekilir: 5 V tarafı da 0 okur`], sonuc: 'Düşük seviye iki yöne de aktarılır' },
        ],
        odevler: [
          { soru: h`<p>5 V'luk bir sistemde 4,7 kΩ yukarı çekme direncine bağlı buton basılıyken ne kadar akım akar?</p>`, cevap: 'Yaklaşık 1,06 mA', cozum: [h`I = 5 / 4700 = 1,06 mA`], zorluk: 'kolay' },
          { soru: h`<p>5 V'luk bir sensörün çıkışını 3,3 V'luk bir girişe bağlamak için 10 kΩ ve 20 kΩ kullanılıyor. Hangisi üstte, giriş ne görür?</p>`, cevap: '10 kΩ üstte, 20 kΩ altta; yaklaşık 3,33 V', cozum: [h`Çıkışın 2/3'ü isteniyor: alttaki direnç büyük olmalı`, h`5 · 20 / 30 = 3,33 V`], zorluk: 'kolay' },
          { soru: h`<p>10 kΩ ve 1 µF ile bir sıçrama filtresi kuruluyor. Zaman sabiti nedir? Bu değer bir buton için uygun mu?</p>`, cevap: '10 ms; uygun (biraz yavaş ama güvenli)', cozum: [h`τ = 10 000 · 10<sup>−6</sup> = 10 ms`, h`Buton sıçraması çoğu zaman birkaç ms sürer; 10 ms bunu fazlasıyla bastırır. Çok hızlı basışlar için 100 nF (1 ms) da yeterlidir.`], zorluk: 'kolay' },
          { soru: h`<p>Bir 3,3 V girişine kablo ucunda yanlışlıkla 12 V geliyor. Girişte 1 kΩ ve 10 kΩ seri direnç varken iç koruma diyotundan geçen akım yaklaşık ne olur? (Diyot iletimi 0,3 V kabul et.)</p>`, cevap: '1 kΩ ile yaklaşık 8,4 mA; 10 kΩ ile 0,84 mA', cozum: [h`Giriş 3,3 + 0,3 = 3,6 V'ta sınırlanır; direnç üzerinde 12 − 3,6 = 8,4 V kalır`, h`1 kΩ: 8,4 mA, çoğu mikrodenetleyici için fazla`, h`10 kΩ: 0,84 mA; çoğu zaman güvenli sınırda. Daha iyisi bir zener ya da TVS diyotla korumak`], zorluk: 'zor' },
        ],
        test: [
          { s: 'Yukarı çekme dirençli bir butona basıldığında giriş ne okur?', c: ['1', '0', 'Belirsiz', 'Besleme yarısı'], d: 1, a: 'Buton girişi toprağa bağlar.' },
          { s: 'Hiçbir yere bağlı olmayan bir giriş ne okur?', c: ['Hep 0', 'Hep 1', 'Rastgele değerler', 'Besleme gerilimi'], d: 2, a: 'Boşta giriş parazitlerden etkilenir; mutlaka bir yere çekilmelidir.' },
          { s: '5 V\'luk tek yönlü bir sinyali 3,3 V girişe indirmenin en basit yolu nedir?', c: ['Doğrudan bağlamak', 'Gerilim bölücü', 'Kondansatör', 'Röle'], d: 1, a: 'İki dirençle 5 V güvenli bir seviyeye iner.' },
        ],
      },
      {
        id: 'mcu-cikislari', ad: 'Mikrodenetleyici çıkışları ve yük sürme', sure: 35, kisa: 'Pin sınırları, açık drain, doğru sürücü seçimi ve PWM',
        hedefler: ['Pin akım sınırlarını ve toplam akım sınırını bilmek', 'Push-pull ve açık drain çıkışları ayırt etmek', 'Her yük türü için doğru sürücüyü seçmek', 'PWM, ortak toprak ve gürültü konularını uygulamaya geçirmek'],
        anlatim: h`
<h3>Pin ne kadar akım verebilir?</h3>
<p>Mikrodenetleyici pinleri küçük sinyaller için tasarlanmıştır. Datasheet'te pin başına bir mutlak sınır, bir de önerilen çalışma akımı verilir (çoğu zaman pin başına birkaç mA ile 20 mA arası). Ayrıca bütün pinlerin toplamı ve besleme bacaklarından geçen toplam akım için de bir sınır vardır. Pin akım verirken çıkış gerilimi de düşer; datasheet'teki \(V_{OH}\) değeri belirli bir akım için verilir.</p>
<h3>Push-pull ve açık drain</h3>
<ul><li><b>Push-pull</b> (varsayılan): pin hem beslemeye hem toprağa çekebilir.</li><li><b>Açık drain</b> (open-drain): pin yalnızca toprağa çeker, 1 için dışarıdan bir yukarı çekme direnci gerekir. Aynı hatta birden fazla cihaz bağlanabilir ve yukarı çekme başka bir gerilime yapılabilir. I2C hattı böyle çalışır.</li></ul>
<h3>Hangi yük, hangi sürücü?</h3>
<table><thead><tr><th>Yük</th><th>Önerilen sürüş</th></tr></thead><tbody>
<tr><td>Gösterge LED'i (birkaç mA)</td><td>Doğrudan pin ve ön direnç</td></tr>
<tr><td>Aktif buzzer (20 ile 30 mA)</td><td>NPN ya da küçük N-MOSFET</td></tr>
<tr><td>Röle bobini</td><td>NPN ya da N-MOSFET, bobine ters paralel diyot</td></tr>
<tr><td>DC motor, fan, LED şerit</td><td>Logic level N-MOSFET, diyot, PWM</td></tr>
<tr><td>Motorun yönünü değiştirmek</td><td>H köprüsü sürücü (DRV8833, TB6612)</td></tr>
<tr><td>Step motor</td><td>Step motor sürücüsü (A4988, TMC2209)</td></tr>
<tr><td>Servo motor</td><td>Sinyal doğrudan pinden, besleme ayrı bir kaynaktan</td></tr>
<tr><td>Şebeke (230 V) yükleri</td><td>Röle modülü ya da katı hal rölesi; yalıtım şart</td></tr></tbody></table>
<figure data-devre="led-mcu" data-yazi="En basit çıkış: 3,3 V pin, 220 Ω, LED, yaklaşık 6 mA."></figure>
<figure data-devre="mosfet-motor" data-yazi="Büyük yük: pin yalnızca MOSFET kapısını sürer, motor akımı MOSFET'ten geçer."></figure>
<h3>PWM</h3>
<p>Pin hızla açılıp kapatılarak ortalama güç ayarlanır. LED parlaklığı, motor hızı ve ısıtıcı gücü böyle kontrol edilir. LED için birkaç yüz Hz ile birkaç kHz, motor için duyulmayan 20 kHz civarı seçilir. MOSFET'li sürüşte yüksek frekansta kapı sürme hızı ve anahtarlama kaybı önem kazanır (Paket 6).</p>
<h3>Ortak toprak ve gürültü</h3>
<ul><li>Yük ayrı bir güç kaynağından besleniyorsa, o kaynağın eksi ucu mikrodenetleyicinin toprağıyla <b>birleştirilmelidir</b>. Aksi hâlde kapı ya da beyz sinyalinin bir referansı olmaz.</li><li>Motor ve röle gibi yüklerin büyük akımı, mikrodenetleyicinin toprak yolu üzerinden dönmemeli; güç ve sinyal toprakları tek bir noktada birleştirilir.</li><li>Her entegrenin yanına 100 nF dekuplaj kondansatörü, motor uçlarına da 100 nF konur. Motor ilk kalktığında besleme çökerse mikrodenetleyici sıfırlanabilir; büyük bir elektrolitik kondansatör ve ayrı besleme bu sorunu çözer.</li></ul>`,
        formuller: [
          { ad: 'Pin akımı (LED)', tex: h`I = \frac{V_{OH} - V_F}{R}`, degiskenler: [['V_{OH}', 'pinin yüksek seviyedeki çıkış gerilimi', 'V'], ['V_F', 'LED iletim gerilimi', 'V']] },
          { ad: 'Toplam akım kontrolü', tex: h`\sum I_{pin} \le I_{toplam,maks}`, degiskenler: [['I_{toplam,maks}', 'datasheet\'teki toplam akım sınırı', 'A']] },
          { ad: 'PWM ortalaması', tex: h`P_{ort} = D \cdot P_{tam}`, degiskenler: [['D', 'görev oranı', ''], ['P_{tam}', 'yük sürekli açıkken güç', 'W']], not: 'Direnç gibi davranan yüklerde güç görev oranıyla orantılıdır.' },
        ],
        ornekler: [
          { soru: h`<p>3,3 V pin, 220 Ω ve kırmızı LED (2 V). Akım nedir? Pin sınırı 8 mA ise uygun mu?</p>`, adimlar: [h`I = (3,3 − 2) / 220 = 5,9 mA`, h`8 mA sınırının altında: uygun`], sonuc: '5,9 mA, güvenli' },
          { soru: h`<p>Aynı porttan sekiz LED 10'ar mA ile sürülürse toplam akım nedir? Neye dikkat edilmeli?</p>`, adimlar: [h`Toplam: 8 · 10 = 80 mA`, h`Pin başına sınır sağlansa bile port ya da besleme bacağı için toplam sınır aşılabilir`, h`Datasheet'teki toplam sınıra bak; gerekirse akımı düşür ya da bir sürücü entegresi (ULN2803, 74HC595 ve transistörler) kullan`], sonuc: '80 mA; toplam sınırı kontrol et' },
          { soru: h`<p>12 V, 0,2 A'lik bir fan PWM ile hız kontrol edilecek. Hangi devreyi kurarsın?</p>`, adimlar: [h`Akım pin için büyük: logic level bir N-MOSFET (3,3 V için AO3400, 5 V için IRLZ44N)`, h`Fan bir motor: ters paralel Schottky diyot`, h`Kapı direnci 100 Ω, aşağı çekme 10 kΩ, PWM yaklaşık 25 kHz (bilgisayar fanı standardı)`], sonuc: 'N-MOSFET, diyot ve PWM' },
        ],
        odevler: [
          { soru: h`<p>Pin akımı 8 mA ile sınırlı. 3,3 V'tan kırmızı LED (2 V) sürerken direnç en az kaç olmalı? E12'den seç.</p>`, cevap: '180 Ω', cozum: [h`R ≥ (3,3 − 2) / 0,008 = 162,5 Ω`, h`E12'de bir üstteki 180 Ω → I = 7,2 mA`], zorluk: 'kolay' },
          { soru: h`<p>3,3 V ile çalışan bir mikrodenetleyicinin açık drain çıkışıyla, 5 V ile çalışan bir devreye sinyal göndermek istiyorsun. Ne yaparsın?</p>`, cevap: 'Hattı 5 V\'a bir yukarı çekme direnciyle bağla (pin 5 V toleranslıysa)', cozum: [h`Açık drain pin yalnızca toprağa çeker; 1 seviyesini dış yukarı çekme direnci belirler.`, h`Yukarı çekme 5 V'a yapılırsa hat 0 ile 5 V arasında değişir.`, h`Dikkat: pin kapalıyken bile hat 5 V'ta olur; pinin 5 V toleranslı olduğu datasheet'te yazmalı. Değilse araya bir transistör ya da MOSFET koy.`], zorluk: 'orta' },
          { soru: h`<p>24 V, 2 A çeken bir selenoid valf açılıp kapatılacak. Hangi sürücüyü ve korumayı seçersin?</p>`, cevap: 'Logic level N-MOSFET ve ters paralel diyot', cozum: [h`Selenoid bir bobindir: ters paralel diyot şart.`, h`2 A için düşük RDS(on)'lu bir N-MOSFET (V<sub>DS</sub> en az 40 ile 60 V) alçak taraf anahtar olarak kullanılır.`, h`Kayıp: RDS(on) = 25 mΩ ise 2² · 0,025 = 0,1 W; soğutucu gerekmez.`], zorluk: 'orta' },
          { soru: h`<p>Bir servo motoru mikrodenetleyici kartının 5 V çıkışından beslemek neden sorun çıkarabilir?</p>`, cevap: 'Servo kalkışta yüksek akım çeker; besleme çöker ve kart sıfırlanabilir.', cozum: [h`Servo hareket başlarken birkaç yüz mA ile 1 A arası anlık akım çekebilir.`, h`Kartın regülatörü ya da USB bu akımı veremez; gerilim düşer, mikrodenetleyici sıfırlanır.`, h`Servoyu ayrı bir 5 ile 6 V kaynaktan besle, toprakları birleştir, sinyali pinden ver.`], zorluk: 'kolay' },
        ],
        test: [
          { s: 'Bir röleyi doğrudan mikrodenetleyici pininden sürmek uygun mudur?', c: ['Evet, her zaman', 'Hayır; bobin akımı pin için çok büyüktür ve diyot gerekir', 'Yalnızca 3,3 V\'ta', 'Yalnızca PWM ile'], d: 1, a: 'Transistör ya da MOSFET ve serbest geçiş diyotu kullanılır.' },
          { s: 'Açık drain bir çıkış ne yapabilir?', c: ['Yalnızca beslemeye çeker', 'Yalnızca toprağa çeker', 'Hem beslemeye hem toprağa çeker', 'Hiçbir şey'], d: 1, a: '1 seviyesi dış yukarı çekme direncinden gelir.' },
          { s: 'Yük ayrı bir güç kaynağından besleniyorsa topraklar için ne yapılmalı?', c: ['Ayrı tutulmalı', 'Birleştirilmeli', 'Yük toprağı beslemenin artısına bağlanmalı', 'Fark etmez'], d: 1, a: 'Kontrol sinyalinin bir referansı olması için ortak toprak gerekir.' },
        ],
      },
    ],
  });
})();
