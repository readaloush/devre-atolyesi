/* Paket 6: MOSFET */
(function () {
  'use strict';
  const h = String.raw;
  window.DA.paket({
    no: 6, id: 'mosfet', ad: 'MOSFET',
    ozet: 'Gerilimle kontrol edilen anahtar: N ve P kanal, eşik gerilimi, RDS(on), alçak ve yüksek taraf anahtarlama, ters polarite koruması, ısıl hesap.',
    dersler: [
      {
        id: 'mosfet-yapisi', ad: 'MOSFET\'in yapısı: N-kanal ve P-kanal', sure: 30, kisa: 'Kapı, drain, source; eşik gerilimi ve gövde diyotu',
        hedefler: ['MOSFET\'in uçlarını ve gerilimle nasıl kontrol edildiğini anlamak', 'N-kanal ve P-kanal sembollerini ve açılma koşullarını bilmek', 'Eşik gerilimi ile tam iletim arasındaki farkı kavramak', 'Gövde diyotunu ve kapı kapasitesini tanımak'],
        anlatim: h`
<p><b>MOSFET</b> (metal oksit yarı iletken alan etkili transistör), BJT gibi bir akımı kontrol eder; ama bunu <b>akımla değil gerilimle</b> yapar. Kontrol ucu, ince bir oksit tabakasıyla kanaldan yalıtılmıştır; bu yüzden DC'de neredeyse hiç akım çekmez.</p>
<h3>Uçlar</h3>
<ul><li><b>Gate (G, kapı)</b>: kontrol ucu.</li><li><b>Drain (D, akaç)</b>: N-kanalda yük akımının girdiği uç.</li><li><b>Source (S, kaynak)</b>: N-kanalda genellikle toprağa bağlanan uç. Kapı gerilimi her zaman source'a göre ölçülür: \(V_{GS}\).</li></ul>
<h3>Nasıl açılır?</h3>
<p>N-kanal bir MOSFET'te kapı, source'a göre <b>eşik gerilimini</b> (\(V_{GS(th)}\)) geçince drain ile source arasında iletken bir kanal oluşur. Kapı gerilimi arttıkça kanal genişler ve drain ile source arasındaki direnç küçülür. Tam açıkken bu direnç çok küçüktür (miliohm seviyesi) ve <b>RDS(on)</b> olarak verilir. Kapı gerilimi kalkınca MOSFET kapanır; bu türe normalde kapalı (enhancement) MOSFET denir ve en yaygın olanıdır.</p>
<p>P-kanal MOSFET'te her şey terstir: kapı, source'tan eşik kadar <b>aşağı</b> çekilince açılır (\(V_{GS}\) eksidir) ve akım source'tan drain'e akar.</p>
<p>Sembolde kapı çizgisinin kanaldan ayrı çizilmesi yalıtımı gösterir. Ok, N-kanalda kanala doğru içeri, P-kanalda dışarı bakar.</p>
<div class="kutu dikkat"><b>Eşik gerilimi tam iletim değildir</b>VGS(th), kanalın açılmaya <b>başladığı</b> gerilimdir; datasheet'te genellikle yalnızca 250 µA akım için verilir. Amperleri taşımak için çok daha yüksek kapı gerilimi gerekir. Hangi gerilimde iyi iletim olduğunu RDS(on) satırının yanında yazan VGS söyler: "RDS(on) = 25 mΩ, VGS = 5 V" gibi. Kapısı 4,5 V ya da daha azıyla tam açılabilen MOSFET'lere <b>logic level</b> denir.</div>
<h3>Gövde diyotu</h3>
<p>MOSFET'in yapısından dolayı source ile drain arasında kendiliğinden bir diyot bulunur. N-kanalda bu diyot source'tan drain'e doğru iletir. Normal alçak taraf kullanımda ters kutuplu kalır ve fark edilmez; ama ters polarite koruması ve seviye dönüştürücü gibi devreler bu diyottan yararlanır (sonraki dersler).</p>
<h3>Kapı bir kondansatördür</h3>
<p>Kapı DC akım çekmez, ama kanaldan yalıtılmış olduğu için bir kondansatör gibidir. Açıp kapamak için bu kondansatörü doldurup boşaltmak gerekir; gereken yük datasheet'te \(Q_g\) (toplam kapı yükü) olarak verilir. Hızlı anahtarlamada kapıyı süren devrenin akımı önem kazanır: süre yaklaşık \(t = Q_g / I_g\)'dir.</p>
<div class="kutu not"><b>Statik elektrik</b>Kapı oksidi çok incedir ve statik elektrikle delinebilir. MOSFET'leri bacaklarından tutmadan önce topraklanmış bir yüzeye dokun.</div>
<h3>Çalışma bölgeleri (kısaca)</h3>
<p>Kesimde (\(V_{GS} < V_{GS(th)}\)) akım geçmez. Kapı güçlü sürülüp drain gerilimi küçükken MOSFET küçük bir direnç gibi davranır (doğrusal ya da omik bölge); anahtar olarak kullanım budur. Kapı zayıf sürülürse akım kapı gerilimiyle sınırlanır ve MOSFET bir akım kaynağı gibi davranır. MOSFET'te bu bölgenin adı da "doyum"dur, ama BJT'deki doyumla <b>anlamı terstir</b>; karıştırma. Anahtarlamada amaç kapıyı tam açıp omik bölgede kalmaktır.</p>`,
        formuller: [
          { ad: 'İletimde drain source gerilimi', tex: h`V_{DS} = I_D \cdot R_{DS(on)}`, degiskenler: [['I_D', 'drain akımı', 'A'], ['R_{DS(on)}', 'iletim direnci (verilen V<sub>GS</sub> değerinde)', 'Ω']] },
          { ad: 'İletim kaybı', tex: h`P = I_D^2 \cdot R_{DS(on)}`, degiskenler: [['P', 'MOSFET\'in ısıya çevirdiği güç', 'W']] },
          { ad: 'Kapıyı doldurma süresi', tex: h`t \approx \frac{Q_g}{I_g}`, degiskenler: [['Q_g', 'toplam kapı yükü', 'C'], ['I_g', 'kapı sürme akımı', 'A']] },
          { ad: 'Kare yasası (bilgi için)', tex: h`I_D \approx K\,(V_{GS} - V_{GS(th)})^2`, degiskenler: [['K', 'MOSFET\'e özgü sabit', 'A/V²']], not: 'Kapı zayıf sürüldüğünde akımı kapı gerilimi sınırlar.' },
        ],
        ornekler: [
          { soru: h`<p>IRLZ44N'in RDS(on) değeri V<sub>GS</sub> = 5 V'ta 25 mΩ. 5 A taşırken drain source gerilimi ve kayıp nedir?</p>`, adimlar: [h`V<sub>DS</sub> = 5 A · 0,025 Ω = 0,125 V`, h`P = 5² · 0,025 = 0,625 W`], sonuc: 'V<sub>DS</sub> = 0,125 V, P ≈ 0,63 W' },
          { soru: h`<p>Source'u 12 V'a bağlı bir P-kanal MOSFET'in kapısı 0 V'a ve 12 V'a çekiliyor. Her durumda V<sub>GS</sub> nedir, MOSFET açık mıdır?</p>`, adimlar: [h`Kapı 0 V: V<sub>GS</sub> = 0 − 12 = −12 V; eşik (örneğin −2 V) fazlasıyla aşıldı: açık`, h`Kapı 12 V: V<sub>GS</sub> = 0 V: kapalı`], sonuc: 'Kapı toprakta açık, source geriliminde kapalı' },
          { soru: h`<p>Toplam kapı yükü 50 nC olan bir MOSFET, 10 mA verebilen bir pinle sürülüyor. Açılma ne kadar sürer?</p>`, adimlar: [h`t ≈ Q<sub>g</sub> / I<sub>g</sub> = 50 · 10<sup>−9</sup> / 0,01`, h`t = 5 · 10<sup>−6</sup> s = 5 µs`], sonuc: 'Yaklaşık 5 µs; hızlı PWM için yavaş, aç kapa için sorun değil' },
        ],
        odevler: [
          { soru: h`<p>RDS(on) = 10 mΩ olan bir MOSFET'ten 10 A geçiyor. V<sub>DS</sub> ve kayıp nedir?</p>`, cevap: '0,1 V; 1 W', cozum: [h`V<sub>DS</sub> = 10 · 0,01 = 0,1 V`, h`P = 10² · 0,01 = 1 W`], zorluk: 'kolay' },
          { soru: h`<p>Datasheet'te V<sub>GS(th)</sub> = 1 ile 2,5 V, RDS(on) yalnızca V<sub>GS</sub> = 10 V için verilmiş. Bu MOSFET'i 3,3 V'luk bir pinle 3 A anahtarlamak için kullanır mısın?</p>`, cevap: 'Hayır; 3,3 V\'ta tam iletim garanti değil.', cozum: [h`Eşik 2,5 V'a kadar çıkabiliyor; bazı parçalar 3,3 V'ta zar zor iletir.`, h`RDS(on) 3,3 V için verilmediği için gerçek kayıp bilinemez; büyük olasılıkla ısınır.`, h`RDS(on) değeri 2,5 V ya da 2,7 V için verilmiş bir MOSFET seç (AO3400 gibi) ya da kapıyı bir sürücüyle daha yüksek gerilimle sür.`], zorluk: 'orta' },
          { soru: h`<p>Source'u 5 V'ta olan bir P-kanal MOSFET'in (V<sub>GS(th)</sub> = −0,5 ile −1,3 V) kapısı 3,3 V'luk bir pinle sürülüyor. Pin 3,3 V'tayken MOSFET kapanır mı?</p>`, cevap: 'Hayır; V<sub>GS</sub> = −1,7 V olur ve MOSFET yarı açık kalır.', cozum: [h`Pin yüksekken V<sub>GS</sub> = 3,3 − 5 = −1,7 V`, h`Bu, eşik geriliminden (en fazla −1,3 V) daha eksi: kanal kısmen açık`, h`Kapatmak için kapıyı 5 V'a çekmek gerekir: kapı ile source arasına bir direnç ve kapıyı toprağa çeken bir NPN kullanılır (Ders 6.3).`], zorluk: 'zor' },
          { soru: h`<p>Bir N-kanal MOSFET'in source'u 0 V'ta, drain'i bir an −1 V'a iniyor. Ne olur?</p>`, cevap: 'Gövde diyotu iletir.', cozum: [h`N-kanalda gövde diyotunun anodu source, katodu drain'dir.`, h`Drain source'tan 0,7 V'tan fazla aşağıdaysa diyot doğru kutuplanır ve akım source'tan drain'e akar.`, h`Bu davranış motor sürücülerde bobin akımının dönmesini sağlar; ama ters polaritede istenmeyen bir yol da açabilir.`], zorluk: 'orta' },
        ],
        test: [
          { s: 'MOSFET\'in kapısı DC\'de ne kadar akım çeker?', c: ['Yük akımının β\'da biri kadar', 'Neredeyse hiç', 'Yük akımı kadar', '20 mA sabit'], d: 1, a: 'Kapı oksitle yalıtılmıştır; yalnızca açılıp kapanırken kapasitesini doldurmak için kısa süreli akım çeker.' },
          { s: 'N-kanal MOSFET\'in açılması için ne gerekir?', c: ['V<sub>GS</sub>, eşik geriliminden büyük olmalı', 'Kapıdan büyük akım geçmeli', 'Drain toprağa bağlanmalı', 'V<sub>GS</sub> eksi olmalı'], d: 0, a: 'Kapı, source\'a göre eşiği geçince kanal oluşur.' },
          { s: 'N-kanal MOSFET\'in gövde diyotu hangi yönde iletir?', c: ['Drain\'den source\'a', 'Source\'tan drain\'e', 'Kapıdan source\'a', 'İletmez'], d: 1, a: 'Anodu source, katodu drain\'dir.' },
        ],
      },
      {
        id: 'n-mosfet-anahtar', ad: 'N-MOSFET ile anahtarlama ve PWM', sure: 40, kisa: 'Motor, LED şerit ve ısıtıcı gibi büyük yükleri sürmek',
        hedefler: ['Alçak taraf N-MOSFET anahtar devresini kurmak', 'Kapı direnci ve aşağı çekme direncini seçmek', 'Doğru (logic level) MOSFET\'i seçip iletim kaybını ve sıcaklığı hesaplamak', 'Bobinli yüklerde diyotu ve PWM ile güç ayarını kullanmak'],
        anlatim: h`
<p>Mikrodenetleyiciyle amperlerce akım anahtarlamanın en yaygın yolu alçak taraf N-MOSFET'tir: yük besleme ile drain arasına, source toprağa bağlanır; kapıyı pin sürer.</p>
<figure data-devre="mosfet-motor" data-yazi="12 V motor, IRLZ44N, 100 Ω kapı direnci, 10 kΩ aşağı çekme ve Schottky serbest geçiş diyotu."></figure>
<h3>Kapıdaki iki direnç</h3>
<ul><li><b>Seri kapı direnci</b> (10 ile 220 Ω): kapı bir kondansatör olduğu için pin ilk anda büyük bir akım çeker; direnç bu akımı sınırlar ve kablolardaki salınımı (zil sesi gibi titreşim) azaltır. Değer büyüdükçe anahtarlama yavaşlar.</li>
<li><b>Aşağı çekme direnci</b> (10 ile 100 kΩ, kapı ile source arasında): mikrodenetleyici açılırken ya da kablo koptuğunda kapı boşta kalır ve kapı kapasitesindeki yük MOSFET'i yarı açık tutabilir. Bu direnç MOSFET'i kapalı tutar.</li></ul>
<h3>Doğru MOSFET'i seçmek</h3>
<ol><li>\(V_{DS}\) dayanımı besleme geriliminin en az 1,5 ile 2 katı olsun.</li><li>RDS(on) değeri <b>senin sürme geriliminde</b> verilmiş olsun: 5 V'luk sistemde \(V_{GS}\) = 4,5 V, 3,3 V'luk sistemde 2,5 V için bakılır.</li><li>İletim kaybını ve sıcaklığı hesapla.</li></ol>
<table><thead><tr><th>MOSFET</th><th>V<sub>DS</sub></th><th>RDS(on)</th><th>Not</th></tr></thead><tbody>
<tr><td>IRLZ44N</td><td>55 V</td><td>25 mΩ (5 V), 35 mΩ (4 V)</td><td>5 V ile iyi; 3,3 V'ta sınırda</td></tr>
<tr><td>IRF540N</td><td>100 V</td><td>44 mΩ (10 V)</td><td>Logic level değil; 10 V kapı ister</td></tr>
<tr><td>AO3400</td><td>30 V</td><td>yaklaşık 30 ile 50 mΩ (2,5 ile 4,5 V)</td><td>SOT-23, 3,3 V ile rahat</td></tr></tbody></table>
<h3>Isınma</h3>
<p>İletim kaybı \(P = I^2 R_{DS(on)}\)'dir. Eklem sıcaklığı \(T_j = T_{ortam} + P \cdot R_{\theta JA}\) ile tahmin edilir. Soğutucusuz bir TO-220 kılıfın \(R_{\theta JA}\) değeri yaklaşık 62 °C/W'tır; yani yaklaşık 1 ile 1,5 W'tan fazlası için soğutucu gerekir. RDS(on) sıcaklıkla da artar: 100 °C'de oda sıcaklığındakinin yaklaşık 1,5 katı.</p>
<h3>Bobinli yükler</h3>
<p>Motor, röle, selenoid gibi yüklerde, yüke ters paralel bir diyot şarttır. PWM ile hızlı anahtarlanan motorlarda hızlı bir Schottky diyot (1N5819, SS34) tercih edilir.</p>
<h3>PWM ile güç ayarı</h3>
<p>MOSFET'i saniyede binlerce kez açıp kapatarak yükün gördüğü ortalama gerilimi ayarlayabilirsin. Açık kalma oranına <b>görev oranı</b> (duty cycle, \(D\)) denir: \(V_{ort} = D \cdot V_{besleme}\). Motorlarda 20 kHz civarı frekans seçmek sesi duyulmaz yapar; LED'lerde birkaç yüz Hz'in üstü titreşimi gözle görünmez kılar. Her açma kapamada MOSFET kısa süre hem gerilim hem akım taşıdığı için frekans arttıkça <b>anahtarlama kaybı</b> da artar.</p>
<div data-hesap="mosfet"></div>`,
        formuller: [
          { ad: 'İletim kaybı', tex: h`P_{iletim} = I_D^2 \cdot R_{DS(on)}`, degiskenler: [['R_{DS(on)}', 'sürme gerilimindeki iletim direnci', 'Ω']] },
          { ad: 'Eklem sıcaklığı', tex: h`T_j = T_{ortam} + P \cdot R_{\theta JA}`, degiskenler: [['R_{\theta JA}', 'eklemden ortama ısıl direnç', '°C/W'], ['T_j', 'eklem sıcaklığı (en fazla 150 ile 175 °C)', '°C']] },
          { ad: 'PWM ortalama gerilimi', tex: h`V_{ort} = D \cdot V_{besleme}`, degiskenler: [['D', 'görev oranı (0 ile 1)', '']] },
          { ad: 'Anahtarlama kaybı (yaklaşık)', tex: h`P_{anahtar} \approx V_{DS} \cdot I_D \cdot t_{geçiş} \cdot f`, degiskenler: [['t_{geçiş}', 'açılma ya da kapanma süresi', 's'], ['f', 'PWM frekansı', 'Hz']] },
        ],
        ornekler: [
          { soru: h`<p>Şemadaki 12 V motor 12 Ω gibi davranıyor; IRLZ44N 5 V kapıyla 25 mΩ. Motor akımı ve MOSFET kaybı nedir?</p>`, adimlar: [h`I ≈ 12 / (12 + 0,025) ≈ 1 A`, h`P = 1² · 0,025 = 25 mW; soğutucu gerekmez`], sonuc: '1 A; 25 mW' },
          { soru: h`<p>5 A çeken bir LED şerit IRLZ44N ile 5 V kapıyla sürülüyor. Soğutucusuz (62 °C/W) ve 25 °C ortamda eklem sıcaklığı nedir?</p>`, adimlar: [h`P = 5² · 0,025 = 0,625 W`, h`T<sub>j</sub> = 25 + 0,625 · 62 = 63,8 °C`, h`RDS(on) ısınınca biraz artar; yine de sınırların çok altında`], sonuc: 'Yaklaşık 64 °C, soğutucusuz olur' },
          { soru: h`<p>IRF540N'i 3,3 V'luk bir pinle sürersek ne olur?</p>`, adimlar: [h`V<sub>GS(th)</sub> 2 ile 4 V arasında: bazı parçalar 3,3 V'ta hiç açılmaz`, h`Açılanlar da tam açılmaz; datasheet RDS(on)'u yalnızca 10 V için veriyor`, h`Akım sınırlanır, MOSFET aktif bölgede kalıp ısınır; doğru seçim logic level bir MOSFET`], sonuc: 'Güvenilmez; logic level MOSFET kullan' },
        ],
        odevler: [
          { soru: h`<p>RDS(on) = 40 mΩ olan bir MOSFET 3 A taşıyor (62 °C/W, ortam 25 °C). Kaybı ve eklem sıcaklığını bul.</p>`, cevap: '0,36 W; yaklaşık 47 °C', cozum: [h`P = 3² · 0,04 = 0,36 W`, h`T<sub>j</sub> = 25 + 0,36 · 62 = 47,3 °C`], zorluk: 'kolay' },
          { soru: h`<p>Aynı MOSFET 10 A taşırsa ne olur?</p>`, cevap: '4 W; soğutucusuz yaklaşık 273 °C, bozulur', cozum: [h`P = 100 · 0,04 = 4 W`, h`T<sub>j</sub> = 25 + 4 · 62 = 273 °C: sınırın çok üstünde`, h`Ya soğutucu ya da çok daha düşük RDS(on)'lu bir MOSFET gerekir`], zorluk: 'kolay' },
          { soru: h`<p>12 V'luk bir LED şerit %25 görev oranlı PWM ile sürülüyor. Ortalama gerilim ve (aynı akım varsayımıyla) parlaklık oranı nedir?</p>`, cevap: '3 V ortalama; yaklaşık dörtte bir parlaklık', cozum: [h`V<sub>ort</sub> = 0,25 · 12 = 3 V`, h`LED şerit tam gerilimde, ama zamanın dörtte birinde yanıyor; göz ortalamayı görür`], zorluk: 'kolay' },
          { soru: h`<p>Kapı direnci ve aşağı çekme direnci olmadan doğrudan pine bağlanmış bir MOSFET'te hangi sorunlar çıkabilir?</p>`, cevap: 'Pine ani büyük akım, salınım ve açılışta kendiliğinden yarı açık kalma', cozum: [h`Kapı kapasitesi ilk anda pinden büyük bir akım çeker; pin zorlanır.`, h`Kablo endüktansıyla kapı kapasitesi salınım yapabilir; seri direnç bunu söndürür.`, h`Pin tanımsızken kapı boşta kalır; yük birikirse MOSFET yarı açılır ve ısınır. Aşağı çekme direnci bunu önler.`], zorluk: 'orta' },
          { soru: h`<p>10 A'lik bir yükte MOSFET'in eklem sıcaklığı 100 °C'yi geçmesin (ortam 40 °C, 62 °C/W, soğutucusuz). RDS(on) en fazla ne olmalı? Datasheet'teki 25 °C değeri olarak ne aramalısın?</p>`, cevap: 'Sıcakta en fazla yaklaşık 9,7 mΩ; 25 °C değeri olarak 6,5 mΩ civarı ya da altı', cozum: [h`İzin verilen güç: (100 − 40) / 62 = 0,97 W`, h`R<sub>DS(on)</sub> ≤ 0,97 / 10² = 9,7 mΩ (bu, sıcak durumdaki değer)`, h`Sıcaklıkla yaklaşık 1,5 kat arttığı için 25 °C'de 9,7 / 1,5 ≈ 6,5 mΩ ya da daha düşük olmalı`], zorluk: 'zor' },
        ],
        test: [
          { s: 'Alçak taraf N-MOSFET anahtarda source nereye bağlanır?', c: ['Beslemeye', 'Toprağa', 'Yüke', 'Kapıya'], d: 1, a: 'Yük besleme ile drain arasında, source topraktadır.' },
          { s: '"Logic level" MOSFET ne demektir?', c: ['Yalnızca dijital sinyal taşıyabilir', 'Kapısı 4,5 V ya da daha düşük gerilimle tam açılabilir', 'Eşik gerilimi 10 V\'tur', 'Kapısı akım çeker'], d: 1, a: 'Datasheet\'te RDS(on) 4,5 V ya da daha düşük V<sub>GS</sub> için verilmiştir.' },
          { s: '12 V\'luk beslemede %50 görev oranlı PWM ortalama kaç volt verir?', c: ['3 V', '6 V', '12 V', '24 V'], d: 1, a: 'V<sub>ort</sub> = 0,5 · 12 = 6 V.' },
        ],
      },
      {
        id: 'p-mosfet-yuksek-taraf', ad: 'P-MOSFET: yüksek taraf ve ters polarite koruması', sure: 35, kisa: 'Yükü artı taraftan kesmek ve pili ters takmaya karşı korumak',
        hedefler: ['P-MOSFET ile yüksek taraf anahtarlamayı kurmak', 'Mikrodenetleyiciden yüksek gerilimli P-MOSFET\'i NPN ile sürmek', 'Kapı gerilimini sınırlamak (V<sub>GS</sub> en büyük değeri)', 'P-MOSFET ile kayıpsız ters polarite koruması yapmak'],
        anlatim: h`
<h3>Neden yüksek taraf?</h3>
<p>Alçak taraf anahtarda yükün eksi ucu toprağa bağlı değildir; transistör kapalıyken yükün iki ucu da besleme gerilimindedir. Bir sensör modülü ya da başka bir devre kartı gibi, kendi toprağı ana devreyle ortak olması gereken yükler için bu sorun yaratır. Böyle yükleri artı taraftan kesmek gerekir: buna <b>yüksek taraf</b> (high-side) anahtarlama denir ve en kolay yolu P-kanal MOSFET'tir.</p>
<h3>Bağlantı</h3>
<p>P-MOSFET'in source'u beslemeye, drain'i yüke bağlanır. Kapı ile source arasına bir direnç (10 ile 100 kΩ) konur; bu direnç kapıyı source'a çekerek MOSFET'i kapalı tutar. Kapı toprağa doğru çekilince \(V_{GS}\) eksi olur ve MOSFET açılır.</p>
<ul><li>Besleme, mikrodenetleyiciyle aynı gerilimdeyse (5 V sistemde 5 V yük gibi) kapı doğrudan pinle sürülebilir.</li><li>Besleme daha yüksekse (12 V yük, 3,3 V pin) pin kapıyı source gerilimine çıkaramaz ve MOSFET kapanmaz. Kapı bir NPN ya da küçük bir N-MOSFET ile toprağa çekilir; pin bu transistörü sürer.</li></ul>
<figure data-devre="pmos-yuksek" data-yazi="3,3 V sinyal Q1'i açar, Q1 kapıyı toprağa çeker, Q2 açılır ve 12 V lambayı yakar. R3, kapalıyken kapıyı source'a çeker."></figure>
<div class="kutu dikkat"><b>Kapı gerilim sınırı</b>Çoğu MOSFET'te \(V_{GS}\) en fazla ±20 V'tur. 24 V'luk bir sistemde kapıyı doğrudan toprağa çekmek \(V_{GS} = -24\) V yapar ve kapı oksidini deler. Çözüm: kapıyı toprağa bir direnç üzerinden çekip kapı ile source arasındaki dirençle bir gerilim bölücü kurmak (örneğin 10 kΩ ve 10 kΩ ile −12 V) ya da kapı ile source arasına 12 V'luk bir zener koymak.</div>
<h3>Ters polarite koruması</h3>
<p>Pil ya da adaptör ters takılırsa devreler zarar görebilir. Girişe seri bir diyot koymak işe yarar ama sürekli 0,7 V ve \(0{,}7 \cdot I\) watt kaybettirir. P-MOSFET ile aynı koruma neredeyse kayıpsız yapılır:</p>
<ul><li>MOSFET <b>ters yönde</b> bağlanır: drain pile, source yüke. Kapı bir dirençle toprağa çekilir.</li><li>Pil doğru takılınca önce gövde diyotu iletir, source yaklaşık pil geriliminin 0,7 V altına çıkar. Bu sırada \(V_{GS}\) eksi ve büyüktür, kanal açılır ve gövde diyotunu kısa devre eder. Kayıp yalnızca \(I^2 R_{DS(on)}\)'dir.</li><li>Pil ters takılınca gövde diyotu ters kutuplanır, \(V_{GS} \approx 0\) olur ve MOSFET kapalı kalır. Yük korunur.</li></ul>
<figure data-devre="ters-polarite" data-yazi="Pil doğru takılı: Q1 iletimde, lambaya 12 V gidiyor. Çizim aracında V1'i −12 V yaparak ters takılma durumunu dene."></figure>`,
        formuller: [
          { ad: 'P-MOSFET kapı gerilimi', tex: h`V_{GS} = V_G - V_S`, degiskenler: [['V_G', 'kapı gerilimi', 'V'], ['V_S', 'source gerilimi (besleme)', 'V']], not: 'P-kanalda açılmak için V<sub>GS</sub> eşikten daha eksi olmalı.' },
          { ad: 'Bölücüyle sınırlanan kapı gerilimi', tex: h`V_{GS} = -V_{besleme}\,\frac{R_{GS}}{R_{GS} + R_{G}}`, degiskenler: [['R_{GS}', 'kapı ile source arasındaki direnç', 'Ω'], ['R_G', 'kapıyı toprağa çeken yoldaki direnç', 'Ω']] },
          { ad: 'Koruma kaybı karşılaştırması', tex: h`P_{diyot} = V_F \cdot I, \qquad P_{MOSFET} = I^2 R_{DS(on)}`, degiskenler: [['V_F', 'diyot iletim gerilimi', 'V']] },
        ],
        ornekler: [
          { soru: h`<p>Şemadaki yüksek taraf anahtarda (12 V, 24 Ω lamba) Q1 doyumdayken Q2'nin V<sub>GS</sub>'si ve lamba akımı nedir?</p>`, adimlar: [h`Q1 doyumda: kapı yaklaşık 0,2 V`, h`V<sub>GS</sub> = 0,2 − 12 = −11,8 V: P-MOSFET tam açık, −20 V sınırının içinde`, h`Lamba akımı ≈ 12 / 24 = 0,5 A`], sonuc: 'V<sub>GS</sub> ≈ −11,8 V; 0,5 A' },
          { soru: h`<p>2 A çeken bir devrede ters polarite koruması için diyot (0,7 V), Schottky (0,45 V) ve P-MOSFET (RDS(on) = 20 mΩ) kayıplarını karşılaştır.</p>`, adimlar: [h`Diyot: 0,7 · 2 = 1,4 W`, h`Schottky: 0,45 · 2 = 0,9 W`, h`P-MOSFET: 2² · 0,02 = 0,08 W`], sonuc: 'MOSFET yaklaşık 17 kat daha az kayıp' },
          { soru: h`<p>24 V'luk bir sistemde P-MOSFET kapısı, kapı ile source arasında 10 kΩ ve kapı ile NPN kolektörü arasında 10 kΩ ile sürülüyor. NPN açıkken V<sub>GS</sub> nedir?</p>`, adimlar: [h`NPN doyumda: kapı yolunun alt ucu yaklaşık 0 V`, h`Bölücü: V<sub>GS</sub> = −24 · 10 / (10 + 10) = −12 V`, h`−20 V sınırının içinde ve MOSFET'i tam açmaya yeter`], sonuc: '−12 V' },
        ],
        odevler: [
          { soru: h`<p>5 V'luk bir mikrodenetleyici, 5 V'luk bir sensör modülünün beslemesini bir P-MOSFET'le (V<sub>GS(th)</sub> yaklaşık −1 V) açıp kapatacak. Kapıyı doğrudan pinle sürebilir misin?</p>`, cevap: 'Evet; pin ve source aynı 5 V\'ta.', cozum: [h`Pin 0 V: V<sub>GS</sub> = −5 V, MOSFET açık`, h`Pin 5 V: V<sub>GS</sub> = 0, MOSFET kapalı`, h`Kapı ile source arasına yine de bir direnç koy ki pin tanımsızken MOSFET kapalı kalsın.`], zorluk: 'kolay' },
          { soru: h`<p>Bu kez mikrodenetleyici 3,3 V ile çalışıyor, sensör 5 V. Doğrudan sürmek neden olmaz, ne yaparsın?</p>`, cevap: 'Pin 3,3 V\'tayken V<sub>GS</sub> = −1,7 V; MOSFET kapanmaz. Kapıyı bir NPN ile sür.', cozum: [h`Pin yüksekken bile V<sub>GS</sub> = 3,3 − 5 = −1,7 V: eşikten daha eksi, MOSFET yarı açık.`, h`Kapı ile source arasına 10 kΩ koy; kapıyı bir NPN'in kolektörüyle toprağa çek; NPN'in beyzini pinle sür.`, h`Not: NPN açıkken MOSFET açık olduğu için mantık terstir; yazılımda dikkate al.`], zorluk: 'orta' },
          { soru: h`<p>12 V'ta 5 A çeken bir cihaz için ters polarite koruması: diyot (0,8 V) ile RDS(on) = 10 mΩ olan bir P-MOSFET'in kayıplarını karşılaştır.</p>`, cevap: 'Diyot 4 W, MOSFET 0,25 W', cozum: [h`Diyot: 0,8 · 5 = 4 W (soğutucu ister ve cihaza 11,2 V kalır)`, h`MOSFET: 5² · 0,01 = 0,25 W (cihaza yaklaşık 11,95 V kalır)`], zorluk: 'kolay' },
          { soru: h`<p>Yüksek tarafta N-MOSFET kullanmak neden zordur?</p>`, cevap: 'Kapıyı source\'un, yani yaklaşık besleme geriliminin üstüne çıkarmak gerekir.', cozum: [h`N-MOSFET açılınca source neredeyse beslemeye çıkar.`, h`Açık kalması için kapının source'tan birkaç volt yüksek olması, yani beslemeden de yüksek olması gerekir.`, h`Bunun için şarj pompası ya da bootstrap devreli özel sürücüler (yüksek taraf sürücü entegreleri) kullanılır. Basit devrelerde P-MOSFET bu yüzden tercih edilir.`], zorluk: 'zor' },
        ],
        test: [
          { s: 'P-MOSFET\'i açmak için kapı nereye çekilir?', c: ['Source geriliminin üstüne', 'Source geriliminden aşağı', 'Drain\'e', 'Hiçbir yere; boşta açılır'], d: 1, a: 'P-kanalda V<sub>GS</sub> eksi olmalıdır.' },
          { s: 'Ters polarite korumasında P-MOSFET neden diyottan iyidir?', c: ['Daha ucuzdur', 'Kaybı çok daha küçüktür', 'Hiç ısınmaz ve RDS(on) değeri sıfırdır', 'AC ile de çalışır'], d: 1, a: 'Kayıp I² · RDS(on); diyotta ise V<sub>F</sub> · I.' },
          { s: '24 V\'luk sistemde P-MOSFET kapısı neden doğrudan toprağa çekilmemeli?', c: ['Kapı akımı çok artar', 'V<sub>GS</sub> çoğu MOSFET\'in ±20 V sınırını aşar', 'MOSFET kapanır', 'Gövde diyotu yanar'], d: 1, a: 'V<sub>GS</sub> = −24 V olur; kapı oksidi delinebilir.' },
        ],
      },
      {
        id: 'bjt-mi-mosfet-mi', ad: 'BJT mi MOSFET mi? Datasheet ve ısı', sure: 35, kisa: 'Doğru anahtarı seçmek, datasheet okumak, soğutucu hesabı',
        hedefler: ['BJT ve MOSFET\'i kontrol, kayıp ve kullanım açısından karşılaştırmak', 'Bir datasheet\'in bölümlerini okumak', 'Isıl direnç zinciriyle eklem sıcaklığını hesaplamak', 'Gereken soğutucuyu seçmek'],
        anlatim: h`
<h3>Karşılaştırma</h3>
<table><thead><tr><th></th><th>BJT</th><th>MOSFET</th></tr></thead><tbody>
<tr><td>Kontrol</td><td>Akımla (beyz akımı)</td><td>Gerilimle (kapı DC akım çekmez)</td></tr>
<tr><td>İletim kaybı</td><td>\(V_{CE(sat)} \cdot I_C\): akımla doğrusal</td><td>\(I^2 R_{DS(on)}\): küçük akımda çok az</td></tr>
<tr><td>Sürme</td><td>Sürekli beyz akımı gerekir</td><td>Yalnızca açma kapama anında akım</td></tr>
<tr><td>Hassasiyet</td><td>Sağlam</td><td>Kapı statik elektriğe hassas</td></tr>
<tr><td>Tipik kullanım</td><td>Küçük sinyal anahtarlama, analog yükselteç</td><td>Güç anahtarlama, PWM, güç kaynakları</td></tr></tbody></table>
<p>Kabaca kural: birkaç yüz mA'e kadar olan basit işlerde BC547 gibi bir BJT ya da 2N7000, AO3400 gibi küçük bir MOSFET yeterlidir. Daha büyük akımlarda ve PWM'de MOSFET hem daha az ısınır hem sürmesi kolaydır. Analog yükselteçlerde BJT ya da hazır bir op-amp tercih edilir.</p>
<h3>Datasheet okumak</h3>
<ul><li><b>Absolute Maximum Ratings</b> (mutlak en büyük değerler): bir an bile aşılmaması gereken sınırlar. \(V_{DS}\), \(V_{GS}\), \(I_D\), güç ve eklem sıcaklığı. Bu değerlerde çalışmak için değil, asla geçmemek için yazılır.</li>
<li><b>Electrical Characteristics</b> (elektriksel özellikler): en küçük, tipik ve en büyük değerler ve hangi koşulda ölçüldükleri. Tasarımda en kötü durumu (örneğin RDS(on) için en büyük değeri) kullan.</li>
<li><b>Grafikler</b>: RDS(on) değerinin sıcaklıkla değişimi, \(I_D\) ile \(V_{GS}\) ilişkisi, güvenli çalışma alanı (SOA). Tablo değerlerinin dışındaki koşullar için grafiklere bakılır.</li>
<li><b>Isıl değerler</b>: \(R_{\theta JC}\) (eklemden kılıfa) ve \(R_{\theta JA}\) (eklemden havaya, soğutucusuz).</li></ul>
<div class="kutu ipucu"><b>Koşula dikkat</b>"RDS(on) = 22 mΩ" tek başına bir şey söylemez; yanındaki "VGS = 10 V, ID = 25 A" koşulu önemlidir. Senin sürme gerilimin için bir değer verilmemişse o MOSFET'e güvenme.</div>
<h3>Isıl hesap ve soğutucu</h3>
<p>Isı, eklemden kılıfa, kılıftan soğutucuya, soğutucudan havaya geçer. Her geçişin bir ısıl direnci (°C/W) vardır ve seri dirençler gibi toplanır:</p>
\[ T_j = T_{ortam} + P\,(R_{\theta JC} + R_{\theta CS} + R_{\theta SA}) \]
<p>Hedef eklem sıcaklığını seçip (en büyük değerin altında, güvenli tarafta) gereken soğutucu ısıl direncini hesaplarsın: \(R_{\theta SA} \le (T_j - T_{ortam})/P - R_{\theta JC} - R_{\theta CS}\). Soğutucu kataloglarında bu değer °C/W olarak verilir; küçük olan daha iyi soğutur. Isıl macun ve yalıtım pedi \(R_{\theta CS}\)'yi belirler.</p>`,
        formuller: [
          { ad: 'BJT anahtar kaybı', tex: h`P_{BJT} \approx V_{CE(sat)} I_C + V_{BE} I_B`, degiskenler: [['V_{CE(sat)}', 'doyum gerilimi', 'V']] },
          { ad: 'MOSFET anahtar kaybı', tex: h`P_{MOS} \approx I_D^2 R_{DS(on)}`, degiskenler: [['R_{DS(on)}', 'iletim direnci (sıcak değer)', 'Ω']] },
          { ad: 'Isıl zincir', tex: h`T_j = T_{ortam} + P\,(R_{\theta JC} + R_{\theta CS} + R_{\theta SA})`, degiskenler: [['R_{\theta JC}', 'eklemden kılıfa', '°C/W'], ['R_{\theta CS}', 'kılıftan soğutucuya (macun, ped)', '°C/W'], ['R_{\theta SA}', 'soğutucudan havaya', '°C/W']] },
          { ad: 'Gereken soğutucu', tex: h`R_{\theta SA} \le \frac{T_j - T_{ortam}}{P} - R_{\theta JC} - R_{\theta CS}`, degiskenler: [['T_j', 'hedef eklem sıcaklığı', '°C']] },
        ],
        ornekler: [
          { soru: h`<p>2 A'lik bir yük için BJT (V<sub>CE(sat)</sub> = 0,5 V, β<sub>sat</sub> = 20) ile MOSFET'i (RDS(on) = 20 mΩ) karşılaştır.</p>`, adimlar: [h`BJT: P ≈ 0,5 · 2 = 1 W; ayrıca beyze 2 A / 20 = 100 mA sürekli akım gerekir (pin veremez)`, h`MOSFET: P = 2² · 0,02 = 0,08 W; kapı DC akım çekmez`], sonuc: 'MOSFET hem 12 kat daha az ısınır hem doğrudan pinle sürülebilir' },
          { soru: h`<p>Bir MOSFET 5 W harcıyor. Ortam 40 °C, hedef eklem sıcaklığı 110 °C, R<sub>θJC</sub> = 1,5 °C/W, R<sub>θCS</sub> = 0,5 °C/W. Soğutucu ne olmalı?</p>`, adimlar: [h`Toplam izin verilen ısıl direnç: (110 − 40) / 5 = 14 °C/W`, h`R<sub>θSA</sub> ≤ 14 − 1,5 − 0,5 = 12 °C/W`], sonuc: '12 °C/W ya da daha iyi (daha küçük) bir soğutucu' },
          { soru: h`<p>Datasheet'te "RDS(on) = 22 mΩ (V<sub>GS</sub> = 10 V), 35 mΩ (V<sub>GS</sub> = 4 V)" yazıyor. 3,3 V ile sürersen hangi değeri kullanırsın?</p>`, adimlar: [h`3,3 V için değer verilmemiş`, h`4 V'tan düşük gerilimde RDS(on) 35 mΩ'dan büyük olacaktır; ne kadar büyük olacağı bilinmez`, h`Bu kullanım için 2,5 V'ta RDS(on) değeri verilmiş bir MOSFET seçilir`], sonuc: 'Güvenilir bir değer yok; başka bir MOSFET seç' },
        ],
        odevler: [
          { soru: h`<p>Bir mikrodenetleyiciyle 50 mA'lik bir gösterge LED grubu sürülecek. BJT mi MOSFET mi seçersin?</p>`, cevap: 'İkisi de olur; BC547 ya da 2N7000/AO3400 yeterli.', cozum: [h`BJT: β<sub>min</sub> 100 ile 0,5 mA'lik beyz akımı yeter; kayıp 0,2 · 0,05 = 10 mW.`, h`Küçük MOSFET: kapı akımı yok, kayıp mW seviyesinde.`, h`Bu akımda fark önemsiz; elinde hangisi varsa.`], zorluk: 'kolay' },
          { soru: h`<p>8 A'lik bir motor RDS(on) = 8 mΩ (sıcak değer) bir MOSFET ile sürülüyor. Kayıp nedir?</p>`, cevap: 'Yaklaşık 0,51 W', cozum: [h`P = 8² · 0,008 = 0,512 W`, h`Soğutucusuz TO-220 için (62 °C/W, 25 °C) T<sub>j</sub> ≈ 57 °C: sorun yok`], zorluk: 'kolay' },
          { soru: h`<p>P = 10 W, ortam 30 °C, hedef T<sub>j</sub> = 120 °C, R<sub>θJC</sub> = 0,8 °C/W, R<sub>θCS</sub> = 0,5 °C/W. Gereken soğutucuyu hesapla.</p>`, cevap: 'En fazla 7,7 °C/W', cozum: [h`(120 − 30) / 10 = 9 °C/W`, h`R<sub>θSA</sub> ≤ 9 − 0,8 − 0,5 = 7,7 °C/W`], zorluk: 'orta' },
          { soru: h`<p>Datasheet'te V<sub>GS</sub> için "Absolute Maximum ±20 V" yazıyor. 24 V'luk bir sistemde kapıyı doğrudan 0 ile 24 V arasında sürmek uygun mu?</p>`, cevap: 'Hayır', cozum: [h`Mutlak en büyük değerler bir an bile aşılmamalıdır.`, h`24 V, 20 V sınırını aşar; kapı oksidi delinebilir.`, h`Kapı gerilimini bir bölücü ya da zenerle 10 ile 15 V'a sınırla.`], zorluk: 'kolay' },
        ],
        test: [
          { s: 'MOSFET neyle kontrol edilir?', c: ['Kapı akımıyla', 'Kapı ile source arasındaki gerilimle', 'Drain akımıyla', 'Sıcaklıkla'], d: 1, a: 'Kapı yalıtılmıştır; kontrol gerilimledir.' },
          { s: 'Yüksek akımda hangisi genellikle daha az ısınır?', c: ['Darlington BJT', 'Düşük RDS(on) değerli MOSFET', 'Küçük sinyal BJT', 'Fark yoktur'], d: 1, a: 'I² · RDS(on), miliohm seviyesindeki dirençlerle çok küçük kalır.' },
          { s: '"Absolute Maximum Ratings" tablosundaki değerler için hangisi doğrudur?', c: ['Normal çalışma değerleridir', 'Bir an bile aşılmamalıdır', 'Tipik değerlerdir', 'Yalnızca 25 °C için geçerlidir ve aşılabilir'], d: 1, a: 'Bu sınırlar aşılırsa kalıcı hasar oluşabilir.' },
        ],
      },
    ],
  });
})();
