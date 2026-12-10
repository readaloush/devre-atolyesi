/* Paket 4: Diyotlar */
(function () {
  'use strict';
  const h = String.raw;
  window.DA.paket({
    no: 4, id: 'diyotlar', ad: 'Diyotlar',
    ozet: 'Akımı tek yönde geçiren eleman: doğrultucu diyot, LED ve ön direnci, zener ile regülasyon, AC\'yi DC\'ye çeviren doğrultucular.',
    dersler: [
      {
        id: 'diyot-temelleri', ad: 'Diyot ve PN eklemi', sure: 30, kisa: 'Tek yönlü iletim, 0,7 V kuralı ve diyot türleri',
        hedefler: ['Diyotun akımı neden tek yönde geçirdiğini anlamak', 'Doğru ve ters kutuplamayı ayırt etmek', 'Sabit gerilim düşümü modeliyle devre çözmek', 'Diyot türlerini ve tipik kullanım yerlerini bilmek'],
        anlatim: h`
<h3>Yarı iletken ve PN eklemi</h3>
<p>Silisyum saf hâlde iyi bir iletken değildir. İçine az miktarda başka atom eklenerek (katkılama) iki tür malzeme yapılır: fazla elektronu olan <b>N tipi</b> ve elektron eksiği (boşluğu) olan <b>P tipi</b>. İkisi birleştirilince sınırda yük taşıyıcısı olmayan ince bir bölge oluşur. Bu yapıya <b>PN eklemi</b> denir ve diyotun kendisidir.</p>
<h3>Doğru ve ters kutuplama</h3>
<ul><li><b>Doğru kutuplama</b>: anot (P tarafı) katottan yaklaşık 0,6 ile 0,7 V daha yüksek olunca diyot iletir. Bu eşikten sonra küçük bir gerilim artışı akımı çok artırır.</li>
<li><b>Ters kutuplama</b>: katot anottan yüksekse yalnızca çok küçük bir kaçak akım (nA ile µA) geçer. Ters gerilim çok artarsa diyot <b>kırılmaya</b> girer; sıradan diyotlar bundan zarar görür, zener diyotlar ise tam bu bölgede çalışmak için yapılmıştır.</li></ul>
<p>Şemada üçgen akımın yönünü gösterir; çizgili uç <b>katottur</b>. Diyot gövdesindeki şerit de katodu işaretler.</p>
<h3>Hesaplarda kullanılan model</h3>
<p>Diyotun gerçek akım gerilim ilişkisi üsteldir. El hesabında bunun yerine basit bir model kullanılır: <b>diyot iletimdeyse üzerinde sabit 0,7 V düşer</b> (Schottky diyotta 0,2 ile 0,4 V, LED'de rengine göre 2 ile 3 V), iletimde değilse açık devredir. Bu sitedeki çizim aracı da bu modeli kullanır.</p>
<figure data-devre="diyot-seri" data-yazi="9 V − 0,7 V = 8,3 V direnç üzerinde kalır; akım 8,3 mA."></figure>
<div class="kutu ipucu"><b>Hangi durumda?</b>Diyotun iletip iletmediğinden emin değilsen önce iletmediğini varsay, anot ile katot arasındaki gerilimi hesapla. Bu gerilim 0,7 V'u geçiyorsa varsayım yanlıştır; diyot iletimdedir ve 0,7 V modeliyle yeniden çöz.</div>
<h3>Diyot türleri</h3>
<table><thead><tr><th>Tür</th><th>Örnek</th><th>Özellik</th></tr></thead><tbody>
<tr><td>Doğrultucu</td><td>1N4007</td><td>1 A, 1000 V; şebeke doğrultucuları, ters polarite koruması</td></tr>
<tr><td>Sinyal</td><td>1N4148</td><td>Küçük akım, çok hızlı; mantık devreleri, röle bobini koruması</td></tr>
<tr><td>Schottky</td><td>1N5819</td><td>Düşük iletim gerilimi (yaklaşık 0,4 V), hızlı; güç kaynakları</td></tr>
<tr><td>Zener</td><td>1N4733A</td><td>Ters yönde sabit gerilim (5,1 V gibi)</td></tr>
<tr><td>LED</td><td>5 mm LED</td><td>Işık yayar, iletim gerilimi 2 ile 3,4 V</td></tr></tbody></table>
<h3>Sık kullanılan bağlantılar</h3>
<ul><li><b>Ters polarite koruması</b>: beslemenin girişine seri bir diyot konursa pil ters takıldığında akım geçmez. Bedeli, sürekli 0,7 V kayıp ve ısıdır (P-MOSFET ile daha verimli bir çözüm Paket 6'da).</li>
<li><b>OR bağlantısı</b>: iki kaynak birer diyotla aynı noktaya bağlanırsa gerilimi yüksek olan yükü besler; diğerinin diyotu ters kutuplanır.</li>
<li><b>Serbest geçiş diyotu</b>: röle ve motor gibi bobinli yüklerde ters gerilimi söndürür (Paket 3).</li>
<li><b>Doğrultma</b>: AC'yi DC'ye çevirmek (bu paketin son dersi).</li></ul>`,
        formuller: [
          { ad: 'Seri diyotlu devrede akım', tex: h`I = \frac{V - V_F}{R}`, degiskenler: [['V_F', 'diyotun iletim gerilimi (silisyumda yaklaşık 0,7 V)', 'V'], ['R', 'seri direnç', 'Ω']] },
          { ad: 'Diyotta harcanan güç', tex: h`P = V_F \cdot I`, degiskenler: [['P', 'diyotun ısıya çevirdiği güç', 'W']] },
          { ad: 'Diyot denklemi (bilgi için)', tex: h`I = I_S\left(e^{V/(n V_T)} - 1\right)`, degiskenler: [['I_S', 'doyma akımı (çok küçük)', 'A'], ['V_T', 'ısıl gerilim, oda sıcaklığında yaklaşık 25 mV', 'V'], ['n', 'ideallik katsayısı (1 ile 2)', '']], not: 'Akımın gerilimle üstel artması, LED\'lerin neden mutlaka bir dirençle sürüldüğünü açıklar.' },
        ],
        ornekler: [
          { soru: h`<p>9 V'luk bir pile seri olarak bir 1N4007 ve 1 kΩ direnç bağlanıyor (diyot doğru yönde). Akım ve diyot gücü nedir?</p>`, adimlar: [h`Diyot doğru kutuplu, iletimde kabul edilir: V<sub>F</sub> = 0,7 V`, h`I = (9 − 0,7) / 1000 = 8,3 mA`, h`P<sub>diyot</sub> = 0,7 · 0,0083 = 5,8 mW`], sonuc: '8,3 mA' },
          { soru: h`<p>Aynı devrede diyot ters takılırsa akım ve gerilimler ne olur?</p>`, adimlar: [h`Diyot ters kutuplu: açık devre kabul edilir`, h`Akım (neredeyse) sıfırdır; direnç üzerinde gerilim düşmez`, h`Pilin 9 V'unun tamamı diyotun uçlarında görülür`], sonuc: 'I ≈ 0; diyotta 9 V ters gerilim' },
          { soru: h`<p>12 V, 1 A çeken bir cihaz için girişe ters polarite koruma diyotu konacak. 1N4007 ile Schottky (1N5822, yaklaşık 0,45 V) arasındaki fark nedir?</p>`, adimlar: [h`1N4007: cihaza 12 − 0,7 ≈ 11,3 V kalır; diyotta 0,7 · 1 = 0,7 W ısı`, h`Schottky: 12 − 0,45 = 11,55 V kalır; diyotta 0,45 W ısı`, h`Akım arttıkça bu kayıp önem kazanır; P-MOSFET ile kayıp çok daha küçük olur`], sonuc: 'Schottky daha az gerilim ve güç kaybeder' },
        ],
        odevler: [
          { soru: h`<p>5 V, 1N4148 (doğru yönde) ve 470 Ω seri bağlı. Akım nedir?</p>`, cevap: 'Yaklaşık 9,15 mA', cozum: [h`I = (5 − 0,7) / 470 = 9,15 mA`], zorluk: 'kolay' },
          { soru: h`<p>3,3 V'luk bir kaynağa iki silisyum diyot ve 1 kΩ seri bağlanıyor. Direnç gerilimi ve akım nedir?</p>`, cevap: '1,9 V; 1,9 mA', cozum: [h`İki diyot: 2 · 0,7 = 1,4 V`, h`Direnç: 3,3 − 1,4 = 1,9 V; I = 1,9 / 1000 = 1,9 mA`], zorluk: 'kolay' },
          { soru: h`<p>Bir cihaz 12 V'luk adaptörden ve 9 V'luk yedek pilden, her biri ayrı bir diyot üzerinden aynı noktaya bağlanarak besleniyor. Adaptör takılıyken yükü hangisi besler? Yük gerilimi kaçtır?</p>`, cevap: 'Adaptör; yaklaşık 11,3 V', cozum: [h`Adaptörün diyotu iletir: yük noktası 12 − 0,7 = 11,3 V`, h`Pil diyotunun anodu 9 V, katodu 11,3 V'ta: ters kutuplu, akım vermez`, h`Adaptör çıkarılınca pil diyotu iletime geçer ve yük 8,3 V ile çalışmaya devam eder`], zorluk: 'orta' },
          { soru: h`<p>Bir doğrultucu diyottan 2 A geçerken iletim gerilimi 1 V ölçülüyor. Diyotta ne kadar ısı oluşur? Bu neden önemlidir?</p>`, cevap: '2 W', cozum: [h`P = 1 V · 2 A = 2 W`, h`Küçük bir eksenel diyot bu kadar ısıyı uzun süre atamaz; daha büyük gövdeli bir diyot, soğutma ya da Schottky diyot gerekir.`], zorluk: 'orta' },
        ],
        test: [
          { s: 'Silisyum bir diyotun iletim gerilimi yaklaşık kaçtır?', c: ['0,1 V', '0,7 V', '2 V', '5 V'], d: 1, a: 'Silisyum diyotlarda 0,6 ile 0,7 V kabul edilir.' },
          { s: 'Ters kutuplanmış bir diyottan ne kadar akım geçer?', c: ['Çok büyük', 'Çok küçük bir kaçak akım', 'Doğru kutuplamadakiyle aynı', 'Kaynak gerilimi bölü 0,7'], d: 1, a: 'Ters yönde yalnızca nA ile µA seviyesinde kaçak akım vardır.' },
          { s: 'Diyot gövdesindeki şerit hangi ucu gösterir?', c: ['Anot', 'Katot', 'Toprak', 'Hiçbirini'], d: 1, a: 'Şerit, şemadaki çizgiye karşılık gelir: katot.' },
        ],
      },
      {
        id: 'led-ve-on-direnc', ad: 'LED ve ön direnç', sure: 30, kisa: 'LED\'i doğru akımla ve güvenle sürmek',
        hedefler: ['LED\'in iletim geriliminin renge göre değiştiğini bilmek', 'Ön direnci hesaplamak ve standart değere yuvarlamak', 'Mikrodenetleyici pininden LED sürmenin sınırlarını bilmek', 'Seri ve paralel LED bağlantısını doğru yapmak'],
        anlatim: h`
<p>LED, akım geçince ışık yayan bir diyottur. Uzun bacağı anot (+), kısa bacağı ve gövdedeki düz kenar katottur (−). Rengi, kullanılan yarı iletken malzemeye bağlıdır ve iletim gerilimini de bu belirler.</p>
<table><thead><tr><th>Renk</th><th>Tipik iletim gerilimi</th></tr></thead><tbody>
<tr><td>Kırmızı</td><td>1,8 ile 2,2 V</td></tr><tr><td>Sarı, turuncu</td><td>2,0 ile 2,2 V</td></tr><tr><td>Yeşil</td><td>2,0 ile 3,2 V (eski tip yaklaşık 2,1 V, parlak yeşil 3 V civarı)</td></tr><tr><td>Mavi, beyaz</td><td>2,8 ile 3,4 V</td></tr></tbody></table>
<h3>Neden direnç şart?</h3>
<p>LED'in akımı gerilimle üstel artar. İletim geriliminin biraz üstüne çıkmak bile akımı onlarca kat artırır. LED'i doğrudan bir kaynağa bağlarsan akımı sınırlayan hiçbir şey kalmaz:</p>
<figure data-devre="led-direncsiz" data-yazi="Hatalı devre: çözücü LED'den amperlerce akım geçtiğini ve kaynağın kısa devre olduğunu uyarıyor."></figure>
<p>Çözüm, LED'e seri bir <b>ön direnç</b> koymaktır. Direnç, kaynak gerilimi ile LED gerilimi arasındaki farkı üstlenir ve akımı belirler:</p>
\[ R = \frac{V_{kaynak} - V_F}{I_F} \]
<figure data-devre="led-direnc" data-yazi="5 V, 150 Ω ve kırmızı LED: (5 − 2) / 150 ≈ 20 mA."></figure>
<p>Hesaplanan değer standart bir değer değilse <b>bir üstteki</b> standart değeri seç; akım biraz düşer, LED güvende kalır. Gösterge LED'leri için 2 ile 10 mA çoğu zaman yeterince parlaktır. Datasheet'teki en büyük sürekli akım (çoğu 5 mm LED için 20 ile 30 mA) asla aşılmamalı.</p>
<h3>Mikrodenetleyiciden LED sürmek</h3>
<p>Mikrodenetleyici pinleri sınırlı akım verebilir: pin başına 8 ile 20 mA, ayrıca bütün pinlerin toplamı için bir sınır vardır (datasheet'teki "absolute maximum" ve "recommended" tabloları). 3,3 V'luk bir pinden kırmızı LED'i 220 Ω ile sürmek güvenlidir:</p>
<figure data-devre="led-mcu" data-yazi="3,3 V pin: (3,3 − 2) / 220 ≈ 6 mA."></figure>
<div class="kutu dikkat"><b>Beyaz ve mavi LED ile 3,3 V</b>İletim gerilimi 3 V'u geçen LED'lerde 3,3 V'luk bir pinde direnç üzerinde çok az gerilim kalır. Akım, LED'den LED'e değişen iletim gerilimine çok hassas olur; bazı LED'ler hiç yanmaz. Bu durumda LED'i 5 V'tan bir transistörle sür (Paket 5).</div>
<h3>Seri ve paralel LED'ler</h3>
<ul><li><b>Seri</b>: aynı akım hepsinden geçer; tek bir dirençle sürülebilir: \(R = (V - n V_F) / I\). Kaynak gerilimi bütün LED'lerin toplam geriliminden yeterince yüksek olmalı.</li>
<li><b>Paralel</b>: her LED'e <b>ayrı bir direnç</b> koy. Tek dirençle paralel LED'lerde iletim gerilimi en düşük olan LED akımın çoğunu çeker, ısınır, iletim gerilimi daha da düşer ve sonunda bozulur.</li></ul>
<p>Parlaklığı ayarlamanın en iyi yolu akımı değiştirmek değil, LED'i hızla açıp kapatmaktır (PWM, Paket 8).</p>
<div data-hesap="led"></div>`,
        formuller: [
          { ad: 'LED ön direnci', tex: h`R = \frac{V_{kaynak} - n \cdot V_F}{I_F}`, degiskenler: [['V_F', 'bir LED\'in iletim gerilimi', 'V'], ['n', 'seri LED sayısı', ''], ['I_F', 'istenen LED akımı', 'A']] },
          { ad: 'Dirençteki güç', tex: h`P_R = I_F^2 \cdot R`, degiskenler: [['P_R', 'direncin gücü', 'W']], not: 'Seçilecek direncin güç değeri bunun en az iki katı olmalı.' },
          { ad: 'Gerçek akım (standart dirençle)', tex: h`I = \frac{V_{kaynak} - n \cdot V_F}{R_{standart}}`, degiskenler: [['R_{standart}', 'seçilen standart direnç', 'Ω']] },
        ],
        ornekler: [
          { soru: h`<p>5 V'tan kırmızı bir LED (2 V) 20 mA ile sürülecek. Direnç ve gücü nedir?</p>`, adimlar: [h`R = (5 − 2) / 0,02 = 150 Ω (standart değer)`, h`P = 0,02² · 150 = 0,06 W; 1/4 W yeterli`], sonuc: '150 Ω, 1/4 W' },
          { soru: h`<p>3,3 V'luk pinden beyaz bir LED (3,1 V) 10 mA ile sürülmek isteniyor. Ne sorun çıkar?</p>`, adimlar: [h`R = (3,3 − 3,1) / 0,01 = 20 Ω`, h`Direnç üzerinde yalnızca 0,2 V kalıyor. LED'in gerçek iletim gerilimi 3,0 V ise akım (0,3 / 20) = 15 mA, 3,2 V ise 5 mA olur`, h`Akım kontrolsüz değişir; daha iyi çözüm LED'i 5 V'tan bir transistörle sürmek`], sonuc: 'Kaynak gerilimi LED gerilimine çok yakın; güvenilir değil' },
          { soru: h`<p>12 V'tan seri bağlı üç kırmızı LED (her biri 2 V) 15 mA ile sürülecek. Direnci E24 serisinden seç.</p>`, adimlar: [h`Toplam LED gerilimi: 3 · 2 = 6 V`, h`R = (12 − 6) / 0,015 = 400 Ω`, h`E24'te bir üstteki: 430 Ω → I = 6 / 430 = 13,95 mA`, h`P = 0,01395² · 430 = 0,084 W`], sonuc: '430 Ω, yaklaşık 14 mA' },
        ],
        odevler: [
          { soru: h`<p>9 V'tan yeşil bir LED (2,2 V) 10 mA ile sürülecek. Direnç nedir?</p>`, cevap: '680 Ω', cozum: [h`R = (9 − 2,2) / 0,01 = 680 Ω (E12'de var)`, h`P = 0,01² · 680 = 0,068 W`], zorluk: 'kolay' },
          { soru: h`<p>5 V'tan mavi bir LED (3,1 V) 5 mA ile sürülecek. Direnci E12'den seç ve gerçek akımı bul.</p>`, cevap: '390 Ω; yaklaşık 4,9 mA', cozum: [h`R = (5 − 3,1) / 0,005 = 380 Ω`, h`E12'de bir üstteki 390 Ω`, h`I = 1,9 / 390 = 4,87 mA`], zorluk: 'kolay' },
          { soru: h`<p>Üç LED paralel bağlanıp tek bir dirençle sürülüyor. Bu neden kötü bir fikirdir?</p>`, cevap: 'İletim gerilimi düşük olan LED akımın çoğunu çeker ve zamanla bozulur.', cozum: [h`Paralel LED'lerin uçlarındaki gerilim aynıdır, ama iletim gerilimleri birbirinden biraz farklıdır.`, h`Üstel akım gerilim ilişkisi yüzünden en düşük V<sub>F</sub>'li LED çok daha fazla akım çeker, ısınır; ısınınca V<sub>F</sub> daha da düşer.`, h`Doğrusu her LED'e kendi direncini koymaktır.`], zorluk: 'orta' },
          { soru: h`<p>24 V'tan seri bağlı altı kırmızı LED (2 V) 20 mA ile sürülecek. Direnci E24'ten seç, gerçek akımı ve direncin gücünü bul.</p>`, cevap: '620 Ω; yaklaşık 19,4 mA; 0,23 W (1/2 W direnç)', cozum: [h`Toplam LED gerilimi 6 · 2 = 12 V; R = (24 − 12) / 0,02 = 600 Ω`, h`E24'te bir üstteki 620 Ω; I = 12 / 620 = 19,35 mA`, h`P = 0,01935² · 620 = 0,232 W → iki kat payla 1/2 W direnç`], zorluk: 'orta' },
        ],
        test: [
          { s: 'Mavi bir LED\'in iletim gerilimi yaklaşık kaçtır?', c: ['0,7 V', '2 V', '3 V', '5 V'], d: 2, a: 'Mavi ve beyaz LED\'ler 2,8 ile 3,4 V arasıdır.' },
          { s: 'Paralel bağlı LED\'ler nasıl sürülmelidir?', c: ['Tek ortak dirençle', 'Her birine ayrı dirençle', 'Dirençsiz', 'Kondansatörle'], d: 1, a: 'İletim gerilimleri farklı olduğu için akım dengesiz paylaşılır.' },
          { s: '5 V kaynak, V<sub>F</sub> = 2 V ve 10 mA için direnç kaç ohmdur?', c: ['200 Ω', '300 Ω', '500 Ω', '700 Ω'], d: 1, a: '(5 − 2) / 0,01 = 300 Ω.' },
        ],
      },
      {
        id: 'zener-diyot', ad: 'Zener diyot ile regülasyon', sure: 35, kisa: 'Basit bir sabit gerilim kaynağı tasarlamak',
        hedefler: ['Zener diyotun kırılma bölgesinde nasıl çalıştığını anlamak', 'Seri direnç ve zenerden oluşan regülatörü tasarlamak', 'Yük ve giriş değiştikçe zener akımının nasıl değiştiğini hesaplamak', 'Zener regülatörün sınırlarını ve diğer kullanımları bilmek'],
        anlatim: h`
<p>Zener diyot ters yönde, belirli bir gerilimde (zener gerilimi, \(V_Z\)) iletime geçer ve akım değişse bile bu gerilimi neredeyse sabit tutar. Doğru yönde ise sıradan bir diyot gibi 0,7 V ile iletir. Standart zener gerilimleri 2,4 V'tan yüzlerce volta kadar uzanır: 3,3 V, 5,1 V, 12 V gibi.</p>
<h3>Basit regülatör</h3>
<p>Zener bir seri dirençle birlikte kullanılır. Zener <b>ters</b> bağlanır: katodu (çizgili ucu) artı tarafa gelir. Yük zenere paralel bağlanır.</p>
<figure data-devre="zener" data-yazi="12 V giriş, 330 Ω, 5,1 V zener ve 1 kΩ yük. Zener kırılmada; çıkış 5,1 V civarında."></figure>
<p>Seri dirençten geçen akım, giriş ile zener gerilimi arasındaki farkla belirlenir ve ikiye ayrılır: bir kısmı yüke, kalanı zenere gider.</p>
\[ I_S = \frac{V_{giriş} - V_Z}{R_S} = I_Z + I_L \]
<p>Yük daha çok akım çekince zener daha az akım çeker; yük azalınca fazlası zenere gider. Bu sırada çıkış gerilimi yaklaşık sabit kalır. Ancak zener akımı belli bir en küçük değerin (\(I_{Z,min}\), birkaç mA) altına düşerse zener kırılmadan çıkar ve çıkış gerilimi düşer.</p>
<h3>Tasarım: iki en kötü durum</h3>
<ol><li><b>Akımın yetmeme riski</b>: giriş en düşük ve yük akımı en büyükken bile zenerde \(I_{Z,min}\) kalmalı. Seri direnç buradan hesaplanır ve bir alttaki standart değer seçilir.</li>
<li><b>Isınma riski</b>: giriş en yüksek ve yük yokken (ya da sökülmüşken) bütün akım zenerden geçer. Zener gücü \(P_Z = V_Z \cdot I_Z\) buradan kontrol edilir; zenerin güç değerinin (0,5 W, 1 W) altında kalmalı.</li></ol>
<div data-hesap="zener"></div>
<h3>Sınırları ve diğer kullanımlar</h3>
<p>Zener regülatör basit ama verimsizdir: yük az akım çekse de seri dirençten hep aynı akım geçer ve fazlası ısı olur. Birkaç on mA'den fazla yükler için regülatör entegresi (Paket 8) kullanılır. Zener ayrıca şu işlerde sık görülür:</p>
<ul><li>Referans gerilimi oluşturmak.</li><li>Bir girişi korumak: ADC girişinde 3,3 V'luk bir zener, girişin bu değeri aşmasını engeller.</li><li>MOSFET kapısını korumak: 24 V gibi sistemlerde kapı ile source arasına 12 ile 15 V'luk bir zener konur.</li></ul>`,
        formuller: [
          { ad: 'Seri direnç akımı', tex: h`I_S = \frac{V_{giriş} - V_Z}{R_S}`, degiskenler: [['V_Z', 'zener gerilimi', 'V'], ['R_S', 'seri direnç', 'Ω']] },
          { ad: 'Zener akımı', tex: h`I_Z = I_S - I_L`, degiskenler: [['I_L', 'yük akımı', 'A']] },
          { ad: 'Seri direnç tasarımı', tex: h`R_S = \frac{V_{giriş,min} - V_Z}{I_{L,maks} + I_{Z,min}}`, degiskenler: [['I_{Z,min}', 'zenerde kalması gereken en küçük akım', 'A']], not: 'Bir alttaki standart değer seçilir.' },
          { ad: 'Zener gücü', tex: h`P_Z = V_Z \cdot I_Z`, degiskenler: [['P_Z', 'zenerin ısıya çevirdiği güç', 'W']], not: 'En kötü durum: giriş en yüksek, yük yok.' },
        ],
        ornekler: [
          { soru: h`<p>Şemadaki devrede (12 V, 330 Ω, 5,1 V zener, 1 kΩ yük) akımları ve zener gücünü bul.</p>`, adimlar: [h`I<sub>S</sub> = (12 − 5,1) / 330 = 20,9 mA`, h`I<sub>L</sub> = 5,1 / 1000 = 5,1 mA`, h`I<sub>Z</sub> = 20,9 − 5,1 = 15,8 mA`, h`P<sub>Z</sub> = 5,1 · 0,0158 = 81 mW`], sonuc: 'I<sub>Z</sub> ≈ 15,8 mA, P<sub>Z</sub> ≈ 81 mW' },
          { soru: h`<p>Giriş 9 ile 12 V arasında değişiyor. 5,1 V'luk zenerle en çok 10 mA çeken bir yük beslenecek; zenerde en az 5 mA kalsın. R<sub>S</sub> ve en kötü zener gücü nedir?</p>`, adimlar: [h`R<sub>S</sub> = (9 − 5,1) / (0,010 + 0,005) = 3,9 / 0,015 = 260 Ω`, h`E24'te bir alttaki: 240 Ω`, h`En kötü güç: 12 V giriş, yük yok → I<sub>Z</sub> = (12 − 5,1) / 240 = 28,75 mA`, h`P<sub>Z</sub> = 5,1 · 0,02875 = 147 mW; 0,5 W zener rahatlıkla yeter`], sonuc: 'R<sub>S</sub> = 240 Ω, P<sub>Z</sub> en fazla 147 mW' },
          { soru: h`<p>Şemadaki devreye 1 kΩ yerine 30 mA çeken bir yük (yaklaşık 170 Ω) bağlanırsa ne olur?</p>`, adimlar: [h`Seri dirençten en fazla (12 − 5,1) / 330 = 20,9 mA geçebilir; bu, yükün istediği 30 mA'den az`, h`Zener akımı sıfıra düşer, zener kırılmadan çıkar; devre sıradan bir gerilim bölücüye döner`, h`Çıkış: 12 · 170 / (330 + 170) = 4,08 V`], sonuc: 'Regülasyon kaybolur; çıkış 4,1 V\'a düşer' },
        ],
        odevler: [
          { soru: h`<p>15 V giriş, 470 Ω seri direnç, 9,1 V zener, yük yok. Zener akımı ve gücü nedir?</p>`, cevap: '12,55 mA; 114 mW', cozum: [h`I<sub>Z</sub> = (15 − 9,1) / 470 = 12,55 mA`, h`P<sub>Z</sub> = 9,1 · 0,01255 = 114 mW`], zorluk: 'kolay' },
          { soru: h`<p>Aynı devreye 2 kΩ yük bağlanırsa zener akımı ne olur?</p>`, cevap: '8 mA', cozum: [h`I<sub>L</sub> = 9,1 / 2000 = 4,55 mA`, h`I<sub>Z</sub> = 12,55 − 4,55 = 8 mA`], zorluk: 'kolay' },
          { soru: h`<p>12 V sabit girişten 3,3 V'luk zenerle 20 mA'lik bir yük beslenecek; zenerde en az 5 mA kalsın. R<sub>S</sub>'yi E24'ten seç; yük sökülünce zener ve direnç gücünü bul.</p>`, cevap: 'R<sub>S</sub> = 330 Ω; P<sub>Z</sub> ≈ 87 mW; P<sub>R</sub> ≈ 0,23 W (1/2 W)', cozum: [h`R<sub>S</sub> = (12 − 3,3) / 0,025 = 348 Ω → alttaki standart 330 Ω`, h`Yük yokken I<sub>Z</sub> = 8,7 / 330 = 26,4 mA; P<sub>Z</sub> = 3,3 · 0,0264 = 87 mW`, h`Dirençte P = 8,7² / 330 = 0,229 W → 1/2 W direnç`], zorluk: 'orta' },
          { soru: h`<p>0,5 W'lık 5,1 V zener, girişi 24 V'a kadar çıkabilen bir devrede kullanılacak. Yük yokken zenerin güç değerinin yarısını aşmaması için R<sub>S</sub> en az ne olmalı?</p>`, cevap: 'Yaklaşık 386 Ω → 390 Ω', cozum: [h`Güç değerinin yarısı 0,25 W → I<sub>Z,maks</sub> = 0,25 / 5,1 = 49 mA`, h`R<sub>S</sub> ≥ (24 − 5,1) / 0,049 = 386 Ω`, h`Bir üstteki standart değer 390 Ω (burada güvenli taraf büyük direnç)`], zorluk: 'zor' },
        ],
        test: [
          { s: 'Zener diyot regülatörde nasıl bağlanır?', c: ['Doğru yönde, anot artıya', 'Ters yönde, katot artıya', 'Yüke seri', 'Kondansatöre seri'], d: 1, a: 'Zener, ters yöndeki kırılma bölgesinde çalışır.' },
          { s: 'Zener regülatörde yük sökülürse zener akımı ne olur?', c: ['Azalır', 'Artar', 'Sıfır olur', 'Değişmez'], d: 1, a: 'Yükün çektiği akım da zenere gider; en kötü güç durumu budur.' },
          { s: 'Zener regülatörün en büyük dezavantajı nedir?', c: ['Çok pahalı olması', 'Verimsiz olması ve küçük akımlarla sınırlı kalması', 'Gerilimi hiç sabitleyememesi', 'AC ile çalışması'], d: 1, a: 'Seri dirençten sürekli akım geçer, fazlası ısı olur.' },
        ],
      },
      {
        id: 'dogrultucular', ad: 'Doğrultucular ve filtre', sure: 35, kisa: 'AC\'yi DC\'ye çeviren besleme devresi',
        hedefler: ['Yarım dalga ve köprü doğrultucunun çalışmasını anlamak', 'Tepe gerilimini ve diyot kayıplarını hesaplamak', 'Filtre kondansatörünü dalgalanmaya göre seçmek', 'Diyotların akım ve ters gerilim değerlerini kontrol etmek'],
        anlatim: h`
<p>Prizdeki AC gerilimden elektronik devrelerin istediği DC'yi elde etmek için klasik yol şudur: <b>trafo</b> gerilimi düşürür (230 V → 12 V AC), <b>doğrultucu</b> akımı tek yöne çevirir, <b>filtre kondansatörü</b> dalgalı gerilimi düzleştirir, isteğe bağlı bir <b>regülatör</b> de sabit bir çıkış verir.</p>
<div class="kutu dikkat"><b>Şebeke güvenliği</b>Trafonun 230 V tarafıyla uğraşma. Deneyleri hazır, kapalı kutulu bir trafo ya da AC adaptörün düşük gerilim çıkışıyla yap.</div>
<h3>Tepe gerilimi</h3>
<p>Trafonun üzerinde yazan değer etkin değerdir. Kondansatör tepe değerine dolar: \(V_{tepe} = \sqrt{2}\, V_{etkin}\). 12 V'luk bir trafonun tepe gerilimi yaklaşık 17 V'tur.</p>
<h3>Yarım dalga doğrultucu</h3>
<p>Tek bir diyot, AC'nin yalnızca pozitif yarısını geçirir; negatif yarıda diyot ters kutuplanır ve yük akım almaz. Basittir ama trafonun yarısını boşa harcar ve dalgalanma büyüktür.</p>
<figure data-devre="yarim-dalga" data-yazi="Çözücü, AC kaynağın pozitif tepe anını gösterir: diyot iletimde, yükte 17 − 0,7 ≈ 16,3 V var."></figure>
<h3>Tam dalga köprü doğrultucu</h3>
<p>Dört diyotla yapılır. Pozitif yarıda iki diyot, negatif yarıda diğer iki diyot iletir; ama her iki yarıda da yükten akım <b>aynı yönde</b> geçer. Akım her an iki diyottan geçtiği için çıkışta yaklaşık \(2 \times 0{,}7 = 1{,}4\) V kaybolur. Hazır köprü diyot paketleri (DB107, KBP206 gibi) de vardır.</p>
<figure data-devre="kopru" data-yazi="Pozitif tepe anı: D1 ve D4 iletimde, D2 ve D3 kesimde. Yükteki gerilim 17 − 1,4 ≈ 15,6 V."></figure>
<h3>Filtre kondansatörü ve dalgalanma</h3>
<p>Kondansatör tepe anlarında dolar, aradaki sürede yükü kendisi besler ve bu sırada gerilimi biraz düşer. Bu düşüşe <b>dalgalanma</b> (ripple) denir. Yaklaşık değeri:</p>
\[ \Delta V \approx \frac{I}{f_r \cdot C} \]
<p>Buradaki \(f_r\), dalgalanma frekansıdır: yarım dalgada şebeke frekansı (50 Hz), köprüde iki katı (100 Hz). Bu yüzden köprü aynı kondansatörle yarı yarıya daha az dalgalanma verir. Kondansatör büyüdükçe dalgalanma azalır.</p>
<h3>Diyot seçimi</h3>
<ul><li><b>Ortalama akım</b>: yük akımı (köprüde her diyot zamanın yarısında iletir).</li><li><b>Tepe akım</b>: kondansatör yalnızca tepe civarında kısa sürede dolduğu için bu anlarda akım, ortalamanın birkaç katıdır; doğrultucu diyotlar bunun için tepe akım değeriyle verilir.</li><li><b>Ters gerilim</b>: köprüde her diyot en fazla yaklaşık \(V_{tepe}\) görür; kondansatörlü yarım dalgada bu yaklaşık \(2V_{tepe}\)'ye çıkar.</li></ul>
<div data-hesap="dogrultucu"></div>`,
        formuller: [
          { ad: 'Tepe gerilimi', tex: h`V_{tepe} = \sqrt{2}\, V_{etkin}`, degiskenler: [['V_{etkin}', 'trafonun yazılı AC gerilimi', 'V']] },
          { ad: 'Kondansatör tepe gerilimi', tex: h`V_{C} = V_{tepe} - n \cdot 0{,}7`, degiskenler: [['n', 'akımın aynı anda geçtiği diyot sayısı (yarım dalga 1, köprü 2)', '']] },
          { ad: 'Dalgalanma', tex: h`\Delta V \approx \frac{I}{f_r \cdot C}`, degiskenler: [['I', 'yük akımı', 'A'], ['f_r', 'dalgalanma frekansı (yarım dalga 50 Hz, köprü 100 Hz)', 'Hz'], ['C', 'filtre kondansatörü', 'F']] },
          { ad: 'Gerekli kondansatör', tex: h`C = \frac{I}{f_r \cdot \Delta V}`, degiskenler: [[h`\Delta V`, 'izin verilen dalgalanma', 'V']] },
        ],
        ornekler: [
          { soru: h`<p>12 V'luk trafo ve köprü doğrultucu kullanılıyor. Kondansatörün dolduğu tepe gerilimi nedir?</p>`, adimlar: [h`V<sub>tepe</sub> = 12 · 1,414 = 16,97 V`, h`Köprüde iki diyot: 16,97 − 1,4 = 15,57 V`], sonuc: 'Yaklaşık 15,6 V' },
          { soru: h`<p>Aynı devre 0,5 A çekiyor ve filtre kondansatörü 2200 µF. Dalgalanma ve ortalama DC gerilim nedir?</p>`, adimlar: [h`Köprüde f<sub>r</sub> = 100 Hz`, h`ΔV = 0,5 / (100 · 0,0022) = 2,27 V`, h`Ortalama ≈ 15,57 − 2,27 / 2 = 14,4 V`], sonuc: 'ΔV ≈ 2,3 V; ortalama ≈ 14,4 V' },
          { soru: h`<p>Dalgalanmanın 1 V'u geçmemesi için kaç µF gerekir? Standart bir değer seç.</p>`, adimlar: [h`C = 0,5 / (100 · 1) = 0,005 F = 5000 µF`, h`Standart değerlerden 4700 µF ile ΔV ≈ 1,06 V; 6800 µF ile 0,74 V`, h`Çalışma gerilimi en az 17 · 1,25 ≈ 21 V → 25 V'luk kondansatör`], sonuc: '6800 µF (ya da 4700 µF ile yaklaşık 1,06 V), 25 V' },
        ],
        odevler: [
          { soru: h`<p>9 V'luk trafo ve yarım dalga doğrultucu. Kondansatörün dolduğu gerilim nedir?</p>`, cevap: 'Yaklaşık 12,0 V', cozum: [h`V<sub>tepe</sub> = 9 · 1,414 = 12,73 V`, h`Tek diyot: 12,73 − 0,7 = 12,03 V`], zorluk: 'kolay' },
          { soru: h`<p>Yarım dalga doğrultucu, 100 mA yük ve 1000 µF kondansatör (50 Hz). Dalgalanma nedir? Köprü kullanılsaydı?</p>`, cevap: '2 V; köprüyle 1 V', cozum: [h`Yarım dalga: ΔV = 0,1 / (50 · 0,001) = 2 V`, h`Köprü: ΔV = 0,1 / (100 · 0,001) = 1 V`], zorluk: 'kolay' },
          { soru: h`<p>Bir 7805'in düzgün çalışması için girişinin hiçbir anda 7 V'un altına düşmemesi gerekiyor. 12 V trafo, köprü ve 1 A yük için en az kaç µF gerekir? 2200 µF yeterli mi?</p>`, cevap: 'En az yaklaşık 1170 µF; 2200 µF yeterli (en düşük nokta yaklaşık 11 V)', cozum: [h`Tepe: 15,57 V; izin verilen dalgalanma 15,57 − 7 = 8,57 V`, h`C ≥ 1 / (100 · 8,57) = 1167 µF`, h`2200 µF ile ΔV = 1 / (100 · 0,0022) = 4,55 V → en düşük nokta 11 V; rahat`, h`Not: 7805 bu durumda (14 − 5) · 1 = 9 W civarında ısı üretir; soğutucu gerekir`], zorluk: 'orta' },
          { soru: h`<p>12 V'luk trafoyla kurulan köprüde diyotların ters gerilim dayanımı en az ne olmalı? 1N4007 uygun mu?</p>`, cevap: 'En az yaklaşık 17 V (pratikte 2 katı); 1N4007 (1000 V) fazlasıyla uygun', cozum: [h`Köprüde her diyot en fazla V<sub>tepe</sub> ≈ 17 V ters gerilim görür.`, h`Şebekedeki ani yükselmeler için en az iki kat pay bırakılır: 35 V.`, h`1N4007'nin 1000 V'luk dayanımı fazlasıyla yeterli; 1 A ortalama akım sınırına da dikkat et.`], zorluk: 'kolay' },
        ],
        test: [
          { s: '50 Hz şebekede köprü doğrultucunun dalgalanma frekansı kaçtır?', c: ['25 Hz', '50 Hz', '100 Hz', '200 Hz'], d: 2, a: 'Her iki yarım dalga da doğrultulduğu için dalgalanma şebekenin iki katı frekanstadır.' },
          { s: 'Filtre kondansatörü büyütülürse dalgalanma ne olur?', c: ['Artar', 'Azalır', 'Değişmez', 'Frekansı artar'], d: 1, a: h`\(\Delta V \approx I/(f_r C)\): C ile ters orantılı.` },
          { s: 'Köprü doğrultucuda akım aynı anda kaç diyottan geçer?', c: ['1', '2', '3', '4'], d: 1, a: 'Her yarım dalgada iki diyot iletir; bu yüzden yaklaşık 1,4 V kaybolur.' },
        ],
      },
    ],
  });
})();
