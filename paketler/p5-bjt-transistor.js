/* Paket 5: BJT transistörler (NPN ve PNP) */
(function () {
  'use strict';
  const h = String.raw;
  window.DA.paket({
    no: 5, id: 'bjt', ad: 'BJT transistörler: NPN ve PNP',
    ozet: 'Küçük akımla büyük akımı kontrol etmek: yapı, β, kesim, aktif ve doyum bölgeleri, anahtarlama, röle sürme, polarma ve yükselteç.',
    dersler: [
      {
        id: 'bjt-yapisi', ad: 'BJT\'nin yapısı: NPN ve PNP', sure: 30, kisa: 'Uçlar, akım yönleri, β ve temel ilişkiler',
        hedefler: ['Beyz, kolektör ve emiter uçlarını ve görevlerini bilmek', 'NPN ve PNP sembollerini ve akım yönlerini ayırt etmek', 'IE = IB + IC ve IC = β · IB ilişkilerini kullanmak', 'Bacak sırasını ve datasheet\'teki temel değerleri okumak'],
        anlatim: h`
<p><b>Transistör</b>, küçük bir akımla çok daha büyük bir akımı kontrol eden elemandır. Bu pakette en klasik türü olan çift kutuplu eklem transistörünü (BJT, bipolar junction transistor) inceliyoruz. BJT, birbirine yapışık iki PN ekleminden oluşur ve iki çeşittir: <b>NPN</b> ve <b>PNP</b>.</p>
<h3>Üç uç</h3>
<ul><li><b>Beyz (B)</b>: kontrol ucu. Buradan geçen küçük akım transistörü açar.</li><li><b>Kolektör (C)</b>: yük akımının geçtiği uç.</li><li><b>Emiter (E)</b>: ortak uç; NPN'de akım buradan çıkar, PNP'de buradan girer.</li></ul>
<h3>NPN ve PNP</h3>
<p>NPN'de akım kolektörden girer ve emiterden çıkar; beyzden emitere küçük bir akım akar. PNP'de her şey terstir: akım emiterden girer, kolektörden çıkar; küçük akım beyzden dışarı akar. Sembolde ok emiterdedir ve akımın yönünü gösterir: <b>NPN'de ok dışarı, PNP'de ok içeri</b> (beyze doğru) bakar.</p>
<h3>Temel ilişkiler</h3>
<p>Beyze giren ve kolektöre giren akımlar emiterden birlikte çıkar: \(I_E = I_B + I_C\). Transistör yükselteç gibi çalışırken (aktif bölge, bir sonraki ders) kolektör akımı beyz akımının \(\beta\) katıdır:</p>
\[ I_C = \beta \cdot I_B \]
<p>\(\beta\) (datasheet'lerde \(h_{FE}\)) akım kazancıdır ve 50 ile 800 arasında olabilir. Aynı modelin farklı parçaları arasında bile iki üç kat fark görülebilir, sıcaklıkla da değişir. Bu yüzden tasarımda datasheet'teki <b>en küçük</b> β değeriyle hesap yapılır. İletimdeki bir NPN'de beyz, emiterden yaklaşık \(V_{BE} = 0{,}7\) V yüksektir; PNP'de emiter beyzden 0,7 V yüksektir.</p>
<figure data-devre="npn-aktif" data-yazi="RB üzerinden 24 µA beyz akımı, β = 100 ile 2,4 mA kolektör akımı oluşturur."></figure>
<h3>Bacak sırası ve kılıflar</h3>
<p>Aynı kılıfta (örneğin TO-92) bacak sırası modelden modele değişir. BC547'de düz yüz sana bakarken soldan sağa C, B, E; 2N2222 ve 2N3904'te E, B, C'dir. <b>Her zaman datasheet'e bak.</b></p>
<h3>Datasheet'te bakılacaklar</h3>
<table><thead><tr><th>Değer</th><th>Anlamı</th><th>BC547 için</th></tr></thead><tbody>
<tr><td>\(V_{CEO}\)</td><td>Kolektör ile emiter arasındaki en büyük gerilim</td><td>45 V</td></tr>
<tr><td>\(I_C\)</td><td>En büyük sürekli kolektör akımı</td><td>100 mA</td></tr>
<tr><td>\(P_{tot}\)</td><td>Harcayabileceği en büyük güç</td><td>500 mW</td></tr>
<tr><td>\(h_{FE}\)</td><td>Akım kazancı (sınıfa göre)</td><td>110 ile 800</td></tr>
<tr><td>\(V_{CE(sat)}\)</td><td>Doyumda kolektör ile emiter arasındaki gerilim</td><td>0,1 ile 0,6 V</td></tr></tbody></table>
<div class="kutu pratik"><b>Multimetreyle test</b>Multimetreyi diyot kademesine al. NPN'de kırmızı prob beyzdeyken, siyah prob emitere ya da kolektöre değince yaklaşık 0,6 ile 0,7 V okunmalı; diğer bütün yönlerde "OL" (iletim yok) görmelisin. PNP'de problar ters çevrilir.</div>`,
        formuller: [
          { ad: 'Akımların toplamı', tex: h`I_E = I_B + I_C`, degiskenler: [['I_E', 'emiter akımı', 'A'], ['I_B', 'beyz akımı', 'A'], ['I_C', 'kolektör akımı', 'A']] },
          { ad: 'Akım kazancı', tex: h`I_C = \beta \cdot I_B`, degiskenler: [[h`\beta`, 'akım kazancı (datasheet\'te h_{FE})', '']], not: 'Yalnızca aktif bölgede geçerlidir.' },
          { ad: 'Alfa', tex: h`\alpha = \frac{I_C}{I_E} = \frac{\beta}{\beta + 1}`, degiskenler: [[h`\alpha`, 'kolektör akımının emiter akımına oranı (1\'e çok yakın)', '']] },
          { ad: 'Beyz emiter gerilimi', tex: h`V_{BE} \approx 0{,}7\ \text{V}`, degiskenler: [['V_{BE}', 'iletimdeki NPN\'de beyz ile emiter arası gerilim', 'V']], not: 'PNP\'de V<sub>EB</sub> ≈ 0,7 V.' },
        ],
        ornekler: [
          { soru: h`<p>β = 200 olan bir NPN'in beyz akımı 50 µA. Kolektör ve emiter akımı nedir?</p>`, adimlar: [h`I<sub>C</sub> = 200 · 50 µA = 10 mA`, h`I<sub>E</sub> = 10 mA + 0,05 mA = 10,05 mA`], sonuc: 'I<sub>C</sub> = 10 mA, I<sub>E</sub> = 10,05 mA' },
          { soru: h`<p>Bir transistörle 100 mA'lik bir yük sürülecek. Datasheet'te en küçük β = 100. Beyze en az ne kadar akım gerekir?</p>`, adimlar: [h`I<sub>B,min</sub> = I<sub>C</sub> / β<sub>min</sub> = 100 mA / 100 = 1 mA`, h`Pratikte bunun birkaç katı verilir (Ders 5.3)`], sonuc: 'En az 1 mA' },
          { soru: h`<p>Şemadaki devrede (VCC = 12 V, RB = 470 kΩ, RC = 2,2 kΩ, β = 100) I<sub>B</sub>, I<sub>C</sub> ve V<sub>CE</sub> nedir?</p>`, adimlar: [h`I<sub>B</sub> = (12 − 0,7) / 470 kΩ = 24,0 µA`, h`I<sub>C</sub> = 100 · 24,0 µA = 2,40 mA`, h`V<sub>CE</sub> = 12 − 2,40 mA · 2,2 kΩ = 6,7 V`], sonuc: 'I<sub>B</sub> ≈ 24 µA, I<sub>C</sub> ≈ 2,4 mA, V<sub>CE</sub> ≈ 6,7 V' },
        ],
        odevler: [
          { soru: h`<p>Bir NPN'de I<sub>E</sub> = 20 mA ve I<sub>B</sub> = 0,2 mA ölçülüyor. I<sub>C</sub> ve β nedir?</p>`, cevap: 'I<sub>C</sub> = 19,8 mA; β = 99', cozum: [h`I<sub>C</sub> = I<sub>E</sub> − I<sub>B</sub> = 19,8 mA`, h`β = 19,8 / 0,2 = 99`], zorluk: 'kolay' },
          { soru: h`<p>β = 150 olan transistörde 30 mA kolektör akımı için ne kadar beyz akımı gerekir?</p>`, cevap: '0,2 mA', cozum: [h`I<sub>B</sub> = 30 mA / 150 = 0,2 mA`], zorluk: 'kolay' },
          { soru: h`<p>Şemadaki devrede transistör değiştirildi ve yenisinin β değeri 300. Aynı hesabı yap. Ne fark ediyorsun?</p>`, cevap: 'Hesap imkânsız bir V<sub>CE</sub> verir; transistör doyuma girer, I<sub>C</sub> ≈ 5,4 mA olur.', cozum: [h`I<sub>B</sub> yine 24 µA; β · I<sub>B</sub> = 7,2 mA`, h`V<sub>CE</sub> = 12 − 7,2 · 2,2 = −3,8 V çıkıyor: bu olamaz`, h`Transistör doyuma girmiştir: V<sub>CE</sub> ≈ 0,2 V, I<sub>C</sub> = (12 − 0,2) / 2,2 kΩ = 5,36 mA`, h`Ders: bu bağlantıda çalışma noktası β'ya çok bağlıdır. Daha kararlı polarma Ders 5.4'te.`], zorluk: 'orta' },
          { soru: h`<p>Multimetrenin diyot kademesiyle bir NPN transistörü test ediyorsun. Hangi bağlantılarda yaklaşık 0,65 V, hangilerinde "OL" görmelisin?</p>`, cevap: 'Kırmızı B, siyah E ve kırmızı B, siyah C: yaklaşık 0,65 V; diğerleri OL', cozum: [h`NPN'de beyz P tipidir; beyzden emitere ve beyzden kolektöre birer diyot vardır.`, h`Bu diyotlar kırmızı (artı) prob beyzdeyken iletir: B → E ve B → C yaklaşık 0,6 ile 0,7 V.`, h`Ters yönler ve C ile E arası iletmez: OL. Herhangi bir yönde 0 V görürsen transistör kısa devre olmuştur.`], zorluk: 'orta' },
        ],
        test: [
          { s: 'NPN sembolünde emiterdeki ok hangi yöne bakar?', c: ['Beyze doğru, içeri', 'Dışarı', 'Kolektöre doğru', 'Ok yoktur'], d: 1, a: 'Ok akım yönünü gösterir; NPN\'de akım emiterden dışarı çıkar.' },
          { s: 'Emiter akımı neye eşittir?', c: ['I<sub>B</sub>', 'I<sub>C</sub>', 'I<sub>B</sub> + I<sub>C</sub>', 'β · I<sub>C</sub>'], d: 2, a: 'Beyz ve kolektör akımları emiterden birlikte çıkar.' },
          { s: 'β = 100 ve I<sub>B</sub> = 1 mA ise aktif bölgede I<sub>C</sub> kaçtır?', c: ['1 mA', '10 mA', '100 mA', '101 mA'], d: 2, a: 'I<sub>C</sub> = β · I<sub>B</sub> = 100 mA.' },
        ],
      },
      {
        id: 'calisma-bolgeleri', ad: 'Çalışma bölgeleri: kesim, aktif, doyum', sure: 35, kisa: 'Transistörün ne zaman anahtar, ne zaman yükselteç olduğu',
        hedefler: ['Kesim, aktif ve doyum bölgelerinin koşullarını bilmek', 'Bir devredeki transistörün hangi bölgede olduğunu hesapla bulmak', 'Anahtar ve yükselteç kullanımlarını bölgelerle ilişkilendirmek', 'Bölgeye göre transistör gücünü karşılaştırmak'],
        anlatim: h`
<p>Bir BJT, beyz akımına ve devrenin geri kalanına bağlı olarak üç farklı biçimde davranır.</p>
<table><thead><tr><th>Bölge</th><th>Koşul</th><th>Davranış</th><th>Kullanım</th></tr></thead><tbody>
<tr><td><b>Kesim</b></td><td>\(V_{BE}\) yaklaşık 0,6 V'un altında, \(I_B \approx 0\)</td><td>\(I_C \approx 0\); açık anahtar</td><td>Anahtar kapalı (yük sönük)</td></tr>
<tr><td><b>Aktif</b></td><td>\(V_{BE} \approx 0{,}7\) V, \(V_{CE}\) birkaç voltan büyük</td><td>\(I_C = \beta I_B\)</td><td>Yükselteç</td></tr>
<tr><td><b>Doyum</b></td><td>\(\beta I_B\), devrenin izin verdiği kolektör akımından büyük</td><td>\(V_{CE} \approx 0{,}1\) ile 0,3 V; kapalı anahtar</td><td>Anahtar açık (yük çalışıyor)</td></tr></tbody></table>
<h3>Doyumu anlamak</h3>
<p>Kolektör akımı yalnızca transistöre bağlı değildir; kolektördeki yük de bir sınır koyar. Örneğin 12 V ve 2,2 kΩ'luk bir kolektör direnciyle, transistör tamamen kısa devre olsa bile en fazla \(12 / 2{,}2\text{ k} \approx 5{,}4\) mA geçebilir. Beyz akımı bunun β'da birinden fazlaysa transistör daha fazla akım "isteyemez": kolektör ile emiter arasındaki gerilim 0,2 V civarına iner ve transistör kapalı bir anahtar gibi davranır. Bu durumda \(I_C = \beta I_B\) artık geçerli değildir; \(I_C < \beta I_B\) olur.</p>
<h3>Hangi bölgede olduğunu bulmak</h3>
<ol><li>Beyz akımını hesapla. Sıfır ya da negatif çıkıyorsa transistör kesimdedir.</li><li>Aktif bölgede olduğunu varsay: \(I_C = \beta I_B\), sonra \(V_{CE}\)'yi hesapla.</li><li>\(V_{CE}\) 0,2 V'tan büyükse varsayım doğrudur: aktif bölge.</li><li>\(V_{CE}\) 0,2 V'tan küçük, hatta eksi çıktıysa transistör doyumdadır. \(V_{CE} = 0{,}2\) V alıp \(I_C\)'yi devreden yeniden hesapla.</li></ol>
<figure data-devre="npn-aktif" data-yazi="Aktif bölge: V<sub>CE</sub> ≈ 6,7 V, I<sub>C</sub> = β · I<sub>B</sub>."></figure>
<figure data-devre="npn-anahtar" data-yazi="Doyum: beyz akımı 2,6 mA, LED akımı yalnızca 18,5 mA. β · I<sub>B</sub> = 260 mA çok daha büyük, V<sub>CE</sub> ≈ 0,2 V."></figure>
<div class="kutu pratik"><b>Çizim aracında dene</b>Aktif bölgedeki örneği çizim aracında aç ve RB değerini 470 kΩ'dan 47 kΩ'a düşür. Sonuç tablosunda Q1'in "aktif bölgede" durumundan "doyumda" durumuna geçtiğini göreceksin.</div>
<h3>Güç ve ısınma</h3>
<p>Transistörün harcadığı güç yaklaşık \(P = V_{CE} \cdot I_C\)'dir. Kesimde akım, doyumda gerilim çok küçük olduğu için iki durumda da güç azdır. Aktif bölgede ise ikisi birden büyük olabilir; yükselteç transistörleri bu yüzden ısınır. Anahtar olarak kullanılan bir transistörün aktif bölgede "yarı açık" kalması istenmez.</p>`,
        formuller: [
          { ad: 'Aktif bölgede', tex: h`I_C = \beta I_B, \qquad V_{CE} = V_{CC} - I_C R_C`, degiskenler: [['V_{CC}', 'besleme', 'V'], ['R_C', 'kolektör direnci', 'Ω']], not: 'V<sub>CE</sub> > 0,2 V çıkmalı; yoksa transistör doyumdadır.' },
          { ad: 'Doyumda kolektör akımı', tex: h`I_{C(sat)} = \frac{V_{CC} - V_{CE(sat)}}{R_C}`, degiskenler: [['V_{CE(sat)}', 'doyum gerilimi (yaklaşık 0,2 V)', 'V']] },
          { ad: 'Doyum koşulu', tex: h`\beta \cdot I_B > I_{C(sat)}`, degiskenler: [['I_B', 'beyz akımı', 'A']] },
          { ad: 'Transistör gücü', tex: h`P \approx V_{CE} \cdot I_C`, degiskenler: [['P', 'transistörün ısıya çevirdiği güç', 'W']] },
        ],
        ornekler: [
          { soru: h`<p>VCC = 12 V, RB = 470 kΩ, RC = 2,2 kΩ, β = 100. Transistör hangi bölgede?</p>`, adimlar: [h`I<sub>B</sub> = 11,3 / 470k = 24 µA > 0`, h`Aktif varsay: I<sub>C</sub> = 2,4 mA; V<sub>CE</sub> = 12 − 2,4 · 2,2 = 6,7 V`, h`6,7 V > 0,2 V: varsayım doğru`], sonuc: 'Aktif bölge' },
          { soru: h`<p>Aynı devrede RB = 47 kΩ yapılırsa ne olur?</p>`, adimlar: [h`I<sub>B</sub> = 11,3 / 47k = 240 µA; β · I<sub>B</sub> = 24 mA`, h`Aktif varsayımla V<sub>CE</sub> = 12 − 24 · 2,2 = −40,8 V: imkânsız`, h`Doyum: V<sub>CE</sub> ≈ 0,2 V, I<sub>C</sub> = (12 − 0,2) / 2,2 kΩ = 5,36 mA`], sonuc: 'Doyum, I<sub>C</sub> ≈ 5,4 mA' },
          { soru: h`<p>Bu iki durumda transistörün harcadığı gücü karşılaştır.</p>`, adimlar: [h`Aktif: 6,7 V · 2,4 mA = 16 mW`, h`Doyum: 0,2 V · 5,36 mA = 1,1 mW`], sonuc: 'Doyumda, daha fazla akım geçmesine rağmen güç yaklaşık 15 kat daha az' },
        ],
        odevler: [
          { soru: h`<p>VCC = 9 V, RC = 1 kΩ, β = 100 ve I<sub>B</sub> = 20 µA. I<sub>C</sub>, V<sub>CE</sub> ve bölge nedir?</p>`, cevap: '2 mA; 7 V; aktif', cozum: [h`I<sub>C</sub> = 100 · 20 µA = 2 mA`, h`V<sub>CE</sub> = 9 − 2 · 1 = 7 V > 0,2 V → aktif`], zorluk: 'kolay' },
          { soru: h`<p>Aynı devrede I<sub>B</sub> = 200 µA yapılırsa I<sub>C</sub> ve bölge ne olur?</p>`, cevap: 'Yaklaşık 8,8 mA; doyum', cozum: [h`β · I<sub>B</sub> = 20 mA; aktif varsayımla V<sub>CE</sub> = 9 − 20 = −11 V: olamaz`, h`I<sub>C(sat)</sub> = (9 − 0,2) / 1 kΩ = 8,8 mA; transistör doyumda`], zorluk: 'kolay' },
          { soru: h`<p>Bu devrede transistörü doyuma sokmak için en az ne kadar beyz akımı gerekir?</p>`, cevap: '88 µA', cozum: [h`I<sub>B,min</sub> = I<sub>C(sat)</sub> / β = 8,8 mA / 100 = 88 µA`, h`Garanti için bunun birkaç katı verilir.`], zorluk: 'orta' },
          { soru: h`<p>Çalışan bir devrede bir NPN'in V<sub>BE</sub> değeri 0,3 V ölçülüyor. Transistör hangi bölgededir?</p>`, cevap: 'Kesim', cozum: [h`İletim için V<sub>BE</sub> yaklaşık 0,6 ile 0,7 V olmalı.`, h`0,3 V'ta beyz akımı yok denecek kadar azdır; kolektör akımı da yoktur.`], zorluk: 'kolay' },
        ],
        test: [
          { s: 'Transistör kapalı bir anahtar gibi davranıyorsa (yük çalışıyor) hangi bölgededir?', c: ['Kesim', 'Aktif', 'Doyum', 'Kırılma'], d: 2, a: 'Doyumda V<sub>CE</sub> yalnızca 0,1 ile 0,3 V\'tur.' },
          { s: 'Yükselteç olarak kullanılan transistör hangi bölgede çalışır?', c: ['Kesim', 'Aktif', 'Doyum', 'Fark etmez'], d: 1, a: 'Aktif bölgede I<sub>C</sub> = β · I<sub>B</sub> ilişkisi geçerlidir.' },
          { s: 'Aktif varsayımla V<sub>CE</sub> eksi çıktı. Bu ne demektir?', c: ['Transistör bozuk', 'Transistör doyumda', 'Transistör kesimde', 'β çok küçük'], d: 1, a: 'Devre bu kadar kolektör akımına izin vermiyor; transistör doyumdadır.' },
        ],
      },
      {
        id: 'transistorle-anahtarlama', ad: 'Transistörle anahtarlama', sure: 40, kisa: 'NPN alçak taraf, PNP yüksek taraf ve röle sürme',
        hedefler: ['NPN ile alçak taraf anahtar tasarlamak (beyz direnci hesabı)', 'Beyzde aşağı çekme direncinin görevini bilmek', 'PNP ile yüksek taraf anahtarlamayı ve sınırlarını anlamak', 'Röleyi serbest geçiş diyotuyla güvenle sürmek'],
        anlatim: h`
<p>Bir mikrodenetleyici pini 3,3 ya da 5 V ve birkaç mA verebilir. Bir röle, motor ya da LED şeridi ise 5 ile 24 V'ta yüzlerce mA ister. Aradaki köprü transistördür: pin transistörün beyzini sürer, transistör yükü anahtarlar.</p>
<h3>NPN ile alçak taraf anahtar</h3>
<p>Yük besleme ile kolektör arasına, emiter toprağa bağlanır. Transistör yükün toprak tarafını açıp kapattığı için buna <b>alçak taraf</b> (low-side) anahtarlama denir.</p>
<figure data-devre="npn-anahtar" data-yazi="3,3 V kontrol sinyali, 1 kΩ beyz direnci ve 100 kΩ aşağı çekme. S1'i çizim aracında açıp kapatabilirsin."></figure>
<h4>Tasarım adımları</h4>
<ol><li>Yük akımını bul: \(I_C\).</li><li>Datasheet'ten en küçük β'yı al.</li><li>Doyum için gereken en küçük beyz akımı \(I_C / \beta_{min}\)'dir. Güvenli doyum için bunun 3 ile 10 katını ver.</li><li>\(R_B = (V_{sürme} - 0{,}7) / I_B\); bir <b>alttaki</b> standart değeri seç ki akım yetsin.</li><li>Pin akımını kontrol et; mikrodenetleyicinin sınırını aşmasın.</li></ol>
<div class="kutu ipucu"><b>Beyzi boşta bırakma</b>Mikrodenetleyici açılırken pinler kısa bir süre tanımsız (yüksek empedans) kalır. Beyz ile emiter arasına konan 10 ile 100 kΩ'luk bir aşağı çekme direnci, bu sırada transistörün kendiliğinden açılmasını engeller.</div>
<h3>PNP ile yüksek taraf anahtar</h3>
<p>Bazen yükün toprağı ortak olmalıdır ve artı taraftan anahtarlamak gerekir. PNP'nin emiteri beslemeye bağlanır, yük kolektör ile toprak arasındadır. PNP, beyzi emiterden yaklaşık 0,7 V aşağı çekilince açılır.</p>
<figure data-devre="pnp-anahtar" data-yazi="Beyz R1 üzerinden toprağa çekilince PNP doyuma girer. R2, beyzi emitere çekerek transistörü kapalı tutar."></figure>
<div class="kutu dikkat"><b>Gerilim farkına dikkat</b>Yük 12 V ise PNP'nin emiteri de 12 V'tadır. 3,3 V'luk bir pin beyzi 3,3 V'a çekse bile emiterden 8,7 V aşağıdadır; transistör hep açık kalır, pin de zarar görebilir. Bu durumda beyzi toprağa bir NPN ile çekersin (aynı fikrin P-MOSFET'li hâli Paket 6'da).</div>
<h3>Röle sürmek</h3>
<p>Röle bobini bir bobindir: akım kesilince yüksek bir ters gerilim üretir (Paket 3). Bobine ters yönde paralel bir diyot (1N4148 ya da 1N4007) mutlaka konur. Diyot normalde kesimdedir, transistör kapanınca bobin akımını söndürür.</p>
<figure data-devre="role" data-yazi="5 V röle bobini (70 Ω, yaklaşık 69 mA) ve serbest geçiş diyotu D1."></figure>
<h3>Darlington ve sınırlar</h3>
<p>İki transistörün art arda bağlandığı <b>Darlington</b> (TIP120, ULN2003 dizisi) çok yüksek kazanç verir; küçük bir beyz akımıyla amperleri sürebilir. Bedeli, doyumda bile 1 ile 2 V'luk \(V_{CE}\)'dir: 2 A'de 2 ile 4 W ısı demektir. Birkaç yüz mA'in üstündeki yüklerde MOSFET genellikle daha iyi bir seçimdir (Paket 6).</p>
<div data-hesap="bjt-anahtar"></div>`,
        formuller: [
          { ad: 'Beyz akımı (doyum payıyla)', tex: h`I_B = k \cdot \frac{I_C}{\beta_{min}}`, degiskenler: [['k', 'doyum katsayısı (3 ile 10)', ''], [h`\beta_{min}`, 'datasheet\'teki en küçük akım kazancı', '']] },
          { ad: 'Beyz direnci', tex: h`R_B = \frac{V_{sürme} - V_{BE}}{I_B}`, degiskenler: [['V_{sürme}', 'mikrodenetleyici pin gerilimi', 'V']], not: 'Bir alttaki standart değer seçilir.' },
          { ad: 'Anahtar transistörün gücü', tex: h`P = V_{CE(sat)} \cdot I_C`, degiskenler: [['V_{CE(sat)}', 'doyum gerilimi (tek transistör 0,1 ile 0,3 V, Darlington 1 ile 2 V)', 'V']] },
        ],
        ornekler: [
          { soru: h`<p>Şemadaki LED devresinde (5 V, 150 Ω, kırmızı LED, 3,3 V sürme, R<sub>B</sub> = 1 kΩ, β = 100) transistör doyumda mı?</p>`, adimlar: [h`LED akımı (doyumda): (5 − 2 − 0,2) / 150 ≈ 18,5 mA`, h`Gereken en küçük I<sub>B</sub>: 18,5 / 100 = 0,185 mA`, h`Verilen I<sub>B</sub> ≈ (3,3 − 0,7) / 1 kΩ = 2,6 mA: gerekenin 14 katı`], sonuc: 'Evet, rahatlıkla doyumda' },
          { soru: h`<p>5 V'luk bir röle (bobin 70 Ω) 3,3 V'luk bir pinle bir NPN üzerinden sürülecek. β<sub>min</sub> = 100, doyum katsayısı 5. R<sub>B</sub> ne olmalı?</p>`, adimlar: [h`Bobin akımı: (5 − 0,2) / 70 = 68,6 mA`, h`I<sub>B</sub> = 5 · 68,6 / 100 = 3,4 mA`, h`R<sub>B</sub> = (3,3 − 0,7) / 3,4 mA = 765 Ω → E12'de alttaki 680 Ω`, h`Gerçek I<sub>B</sub> = 2,6 / 680 = 3,8 mA; çoğu mikrodenetleyici pini için güvenli`], sonuc: 'R<sub>B</sub> = 680 Ω ve bobine ters paralel diyot' },
          { soru: h`<p>PNP'li şemada (5 V, R1 = 4,7 kΩ, R2 = 10 kΩ, 220 Ω ve kırmızı LED) S1 kapalıyken beyz akımı ve LED akımı nedir?</p>`, adimlar: [h`Beyz gerilimi: 5 − 0,7 = 4,3 V`, h`R1'den toprağa: 4,3 / 4,7k = 0,915 mA; R2'den beyze gelen: 0,7 / 10k = 0,07 mA`, h`I<sub>B</sub> = 0,915 − 0,07 = 0,845 mA`, h`LED akımı: (5 − 0,2 − 2) / 220 ≈ 12,7 mA; β · I<sub>B</sub> = 84,5 mA çok daha büyük → doyum`], sonuc: 'I<sub>B</sub> ≈ 0,85 mA, LED ≈ 12,7 mA' },
        ],
        odevler: [
          { soru: h`<p>12 V'luk, 100 mA çeken bir lamba, 3,3 V'luk bir pinle NPN (β<sub>min</sub> = 100) üzerinden sürülecek. Doyum katsayısı 5 ile R<sub>B</sub>'yi E12'den seç.</p>`, cevap: '470 Ω (I<sub>B</sub> ≈ 5,5 mA)', cozum: [h`I<sub>B</sub> = 5 · 100 / 100 = 5 mA`, h`R<sub>B</sub> = 2,6 / 5 mA = 520 Ω → alttaki standart 470 Ω`, h`Gerçek I<sub>B</sub> = 2,6 / 470 = 5,5 mA`], zorluk: 'kolay' },
          { soru: h`<p>Beyz ile emiter arasına konan 100 kΩ'luk direnç ne işe yarar?</p>`, cevap: 'Pin tanımsızken transistörü kapalı tutar.', cozum: [h`Mikrodenetleyici açılırken ya da pin giriş moduna geçince beyz boşta kalır; parazit ve kaçak akım transistörü yarı açabilir.`, h`Aşağı çekme direnci beyzi emitere (toprağa) çekerek kesimi garanti eder.`, h`Pin sürerken bu dirençten yalnızca 0,7 / 100k = 7 µA geçer; tasarımı etkilemez.`], zorluk: 'kolay' },
          { soru: h`<p>12 V'luk bir yükü PNP ile yüksek taraftan anahtarlamak istiyorsun. Beyzi doğrudan 3,3 V'luk bir pinle sürebilir misin? Neden?</p>`, cevap: 'Hayır; pin yüksekken bile V<sub>EB</sub> = 8,7 V olur, PNP kapanmaz.', cozum: [h`PNP'yi kapatmak için beyzin emitere (12 V) yakın olması gerekir.`, h`3,3 V'luk pin en fazla 3,3 V verebilir; V<sub>EB</sub> = 12 − 3,3 − (direnç düşümü) hâlâ büyüktür ve transistör açık kalır. Pin de zarar görebilir.`, h`Çözüm: beyz ile emiter arasına bir direnç koy, beyzi bir NPN ile toprağa çek.`], zorluk: 'orta' },
          { soru: h`<p>12 V'luk bir rölenin bobini 400 Ω. 3,3 V'luk pin, β<sub>min</sub> = 100 ve doyum katsayısı 5 ile R<sub>B</sub>'yi E12'den seç.</p>`, cevap: '1,5 kΩ', cozum: [h`I<sub>C</sub> = (12 − 0,2) / 400 = 29,5 mA`, h`I<sub>B</sub> = 5 · 29,5 / 100 = 1,48 mA`, h`R<sub>B</sub> = 2,6 / 1,48 mA = 1,76 kΩ → alttaki standart 1,5 kΩ (I<sub>B</sub> = 1,73 mA)`, h`Bobine ters paralel diyotu unutma.`], zorluk: 'orta' },
          { soru: h`<p>3 A'lik bir motor TIP120 Darlington ile sürülüyor; V<sub>CE(sat)</sub> yaklaşık 2 V. Transistörde ne kadar güç harcanır? RDS(on) = 30 mΩ olan bir MOSFET ile?</p>`, cevap: 'TIP120: 6 W; MOSFET: 0,27 W', cozum: [h`TIP120: P = 2 V · 3 A = 6 W, soğutucu şart`, h`MOSFET: P = 3² · 0,03 = 0,27 W`, h`Bu fark yüzünden yüksek akımlı yüklerde MOSFET tercih edilir.`], zorluk: 'orta' },
        ],
        test: [
          { s: 'NPN alçak taraf anahtarda yük nereye bağlanır?', c: ['Emiter ile toprak arasına', 'Besleme ile kolektör arasına', 'Beyze seri', 'Beyz ile emiter arasına'], d: 1, a: 'Transistör yükün toprak tarafını anahtarlar.' },
          { s: 'Beyz direncinin görevi nedir?', c: ['Kolektör akımını ölçmek', 'Beyz akımını sınırlamak', 'Transistörü soğutmak', 'Gerilimi yükseltmek'], d: 1, a: 'Beyz emiter eklemi bir diyottur; direnç olmazsa pin ve transistör aşırı akımla zarar görür.' },
          { s: 'Röle bobinine paralel ne bağlanmalıdır?', c: ['Ters yönde bir diyot', 'Bir LED', 'Seri bir kondansatör', 'Hiçbir şey'], d: 0, a: 'Serbest geçiş diyotu, akım kesilince oluşan ters gerilimi söndürür.' },
        ],
      },
      {
        id: 'polarma-ve-yukseltec', ad: 'Polarma ve ortak emiterli yükselteç', sure: 45, kisa: 'Çalışma noktasını sabitlemek ve sinyal kazancı',
        hedefler: ['Çalışma noktası (Q noktası) kavramını anlamak', 'Sabit beyz polarmasının neden kararsız olduğunu görmek', 'Gerilim bölücü polarmasını tam ve yaklaşık yöntemle çözmek', 'Ortak emiterli yükseltecin kazancını yaklaşık hesaplamak'],
        anlatim: h`
<p>Transistör yükselteç olarak kullanılacaksa aktif bölgenin ortasında tutulmalıdır: sinyal geldiğinde kolektör gerilimi hem yukarı hem aşağı salınabilmeli. Sinyal yokken transistörün sahip olduğu DC akım ve gerilime <b>çalışma noktası</b> ya da <b>Q noktası</b> (\(I_C\), \(V_{CE}\)) denir. Bu noktayı kuran DC devreye <b>polarma</b> devresi denir.</p>
<h3>Sabit beyz polarması neden yetmez?</h3>
<p>Beyze tek bir dirençle akım vermek en basit yoldur, ama \(I_C = \beta I_B\) olduğu için çalışma noktası doğrudan β'ya bağlıdır. β, aynı modelde bile parçadan parçaya iki üç kat değiştiği için devre bir transistörle iyi çalışırken diğeriyle doyuma girebilir (Ders 5.1, ödev 3).</p>
<h3>Gerilim bölücü polarması</h3>
<p>Beyze bir gerilim bölücüyle sabit bir gerilim verilir ve emitere bir direnç (\(R_E\)) eklenir. Beyz gerilimi sabit kaldıkça emiter gerilimi \(V_E = V_B - 0{,}7\) de sabit kalır; emiter akımı \(V_E / R_E\) ile belirlenir ve β'dan neredeyse bağımsız olur.</p>
<figure data-devre="npn-polarma" data-yazi="VCC = 12 V, R1 = 47 kΩ, R2 = 10 kΩ, RC = 4,7 kΩ, RE = 1 kΩ, β = 100: I<sub>C</sub> ≈ 1,29 mA, V<sub>CE</sub> ≈ 4,7 V."></figure>
<h4>Yaklaşık yöntem</h4>
<p>Bölücüden geçen akım beyz akımından çok büyükse beyz akımı ihmal edilir: \(V_B = V_{CC} \cdot R_2/(R_1+R_2)\), \(I_E = (V_B - 0{,}7)/R_E\), \(I_C \approx I_E\).</p>
<h4>Tam yöntem (Thevenin)</h4>
<p>Bölücü, beyze göre \(V_{TH} = V_{CC}R_2/(R_1+R_2)\) gerilimli ve \(R_{TH} = R_1 \parallel R_2\) iç dirençli bir kaynağa eşdeğerdir. Beyz çevresi için KGY:</p>
\[ I_B = \frac{V_{TH} - V_{BE}}{R_{TH} + (\beta + 1) R_E} \]
<h4>Tasarım kuralları</h4>
<ul><li>\(V_E\) yaklaşık \(V_{CC}/10\) olsun; sıcaklık ve β değişimlerine karşı yeterli kararlılık sağlar.</li><li>\(V_{CE}\) yaklaşık \(V_{CC}/2\) civarında olsun ki sinyal iki yöne de salınabilsin.</li><li>Bölücü akımı, beyz akımının en az 10 katı olsun.</li></ul>
<h3>Ortak emiterli yükselteç</h3>
<p>Girişteki küçük bir sinyal bir kondansatörle (kuplaj kondansatörü) beyze verilir. Beyz akımındaki küçük değişim kolektör akımını β kat değiştirir; bu değişim \(R_C\) üzerinde büyük bir gerilim değişimi oluşturur. Kolektör akımı artınca kolektör gerilimi düştüğü için <b>çıkış girişe göre ters fazdadır</b>.</p>
<p>Küçük sinyaller için transistörün emiter tarafında \(r_e = 25\text{ mV} / I_E\) büyüklüğünde bir iç direnç vardır. Kazanç yaklaşık olarak:</p>
\[ A_v \approx -\frac{R_C}{r_e + R_E} \]
<p>\(R_E\) bir kondansatörle köprülenirse (AC için kısa devre olur) kazanç \(-R_C / r_e\)'ye çıkar: çok daha büyük ama transistöre ve sıcaklığa daha bağımlı. Pratik devrelerde çoğu zaman \(R_E\)'nin bir kısmı köprülenmeden bırakılır.</p>
<div data-hesap="bjt-polarma"></div>`,
        formuller: [
          { ad: 'Thevenin eşdeğeri', tex: h`V_{TH} = V_{CC}\frac{R_2}{R_1 + R_2}, \qquad R_{TH} = \frac{R_1 R_2}{R_1 + R_2}`, degiskenler: [['R_1', 'VCC ile beyz arasındaki direnç', 'Ω'], ['R_2', 'beyz ile toprak arasındaki direnç', 'Ω']] },
          { ad: 'Beyz akımı (tam)', tex: h`I_B = \frac{V_{TH} - V_{BE}}{R_{TH} + (\beta + 1) R_E}`, degiskenler: [['R_E', 'emiter direnci', 'Ω']] },
          { ad: 'Emiter akımı (yaklaşık)', tex: h`I_E \approx \frac{V_B - 0{,}7}{R_E}`, degiskenler: [['V_B', 'bölücünün verdiği beyz gerilimi', 'V']], not: 'Bölücü akımı beyz akımından çok büyükse geçerli.' },
          { ad: 'Kolektör emiter gerilimi', tex: h`V_{CE} = V_{CC} - I_C R_C - I_E R_E`, degiskenler: [['V_{CE}', 'çalışma noktasındaki gerilim', 'V']] },
          { ad: 'Gerilim kazancı', tex: h`A_v \approx -\frac{R_C}{r_e + R_E}, \qquad r_e = \frac{25\ \text{mV}}{I_E}`, degiskenler: [['r_e', 'küçük sinyal emiter direnci', 'Ω']], not: 'R<sub>E</sub> köprülenirse A<sub>v</sub> ≈ −R<sub>C</sub> / r<sub>e</sub>.' },
        ],
        ornekler: [
          { soru: h`<p>Şemadaki devrede (VCC = 12 V, R1 = 47 kΩ, R2 = 10 kΩ, RC = 4,7 kΩ, RE = 1 kΩ, β = 100) çalışma noktasını önce yaklaşık, sonra tam yöntemle bul.</p>`, adimlar: [h`Yaklaşık: V<sub>B</sub> = 12 · 10 / 57 = 2,11 V; V<sub>E</sub> = 1,41 V; I<sub>E</sub> = 1,41 mA ≈ I<sub>C</sub>`, h`V<sub>CE</sub> ≈ 12 − 1,41 · (4,7 + 1) = 4,0 V`, h`Tam: V<sub>TH</sub> = 2,11 V, R<sub>TH</sub> = 47k ∥ 10k = 8,25 kΩ`, h`I<sub>B</sub> = (2,11 − 0,7) / (8,25k + 101 · 1k) = 1,41 / 109,25k = 12,9 µA`, h`I<sub>C</sub> = 1,29 mA, I<sub>E</sub> = 1,30 mA; V<sub>CE</sub> = 12 − 1,29 · 4,7 − 1,30 · 1 = 4,66 V`], sonuc: 'I<sub>C</sub> ≈ 1,29 mA, V<sub>CE</sub> ≈ 4,7 V (yaklaşık yöntem %9 farkla 1,41 mA)' },
          { soru: h`<p>Aynı devrede transistörün β değeri 200 olursa I<sub>C</sub> ne olur? Sabit beyz polarmasıyla karşılaştır.</p>`, adimlar: [h`I<sub>B</sub> = 1,41 / (8,25k + 201 · 1k) = 6,71 µA`, h`I<sub>C</sub> = 200 · 6,71 µA = 1,34 mA`, h`β iki katına çıktı, I<sub>C</sub> yalnızca %4 arttı. Sabit beyz polarmasında I<sub>C</sub> de iki katına çıkardı.`], sonuc: 'I<sub>C</sub> ≈ 1,34 mA: devre β değişimine karşı kararlı' },
          { soru: h`<p>Bu yükseltecin kazancını R<sub>E</sub> köprülenmemişken ve köprülüyken hesapla.</p>`, adimlar: [h`r<sub>e</sub> = 25 mV / 1,30 mA = 19,2 Ω`, h`Köprülenmemiş: A<sub>v</sub> ≈ −4700 / (19,2 + 1000) = −4,6`, h`Köprülü: A<sub>v</sub> ≈ −4700 / 19,2 = −245`], sonuc: 'Yaklaşık −4,6 ve −245' },
        ],
        odevler: [
          { soru: h`<p>VCC = 9 V, R1 = 33 kΩ, R2 = 10 kΩ, RE = 680 Ω, RC = 2,2 kΩ. Yaklaşık yöntemle I<sub>C</sub> ve V<sub>CE</sub>'yi bul.</p>`, cevap: 'I<sub>C</sub> ≈ 2,05 mA; V<sub>CE</sub> ≈ 3,1 V', cozum: [h`V<sub>B</sub> = 9 · 10 / 43 = 2,09 V; V<sub>E</sub> = 1,39 V`, h`I<sub>E</sub> = 1,39 / 680 = 2,05 mA ≈ I<sub>C</sub>`, h`V<sub>CE</sub> = 9 − 2,05 · (2,2 + 0,68) = 3,1 V`], zorluk: 'kolay' },
          { soru: h`<p>Aynı devreyi β = 150 ile tam yöntemle çöz.</p>`, cevap: 'I<sub>C</sub> ≈ 1,89 mA; V<sub>CE</sub> ≈ 3,5 V', cozum: [h`V<sub>TH</sub> = 2,09 V; R<sub>TH</sub> = 33k ∥ 10k = 7,67 kΩ`, h`I<sub>B</sub> = 1,39 / (7,67k + 151 · 0,68k) = 1,39 / 110,35k = 12,6 µA`, h`I<sub>C</sub> = 150 · 12,6 µA = 1,89 mA; I<sub>E</sub> = 1,91 mA`, h`V<sub>CE</sub> = 9 − 1,89 · 2,2 − 1,91 · 0,68 = 3,54 V`], zorluk: 'orta' },
          { soru: h`<p>Önceki ödevdeki değerlerle kazancı R<sub>E</sub> köprülenmemiş ve köprülü olarak hesapla.</p>`, cevap: 'Yaklaşık −3,2 ve −168', cozum: [h`r<sub>e</sub> = 25 mV / 1,91 mA = 13,1 Ω`, h`Köprülenmemiş: −2200 / (13,1 + 680) = −3,17`, h`Köprülü: −2200 / 13,1 = −168`], zorluk: 'orta' },
          { soru: h`<p>12 V'luk bir besleme ile I<sub>C</sub> = 2 mA olan bir yükselteç tasarla: V<sub>E</sub> = V<sub>CC</sub>/10, V<sub>CE</sub> ≈ 6 V, β<sub>min</sub> = 100 ve bölücü akımı beyz akımının 10 katı olsun. Dirençleri standart değerlere yuvarla.</p>`, cevap: 'R<sub>E</sub> ≈ 620 Ω, R<sub>C</sub> ≈ 2,4 kΩ, R2 = 10 kΩ, R1 = 47 kΩ', cozum: [h`V<sub>E</sub> = 1,2 V → R<sub>E</sub> = 1,2 / 2 mA = 600 Ω → 620 Ω`, h`R<sub>C</sub> üzerinde 12 − 6 − 1,2 = 4,8 V → R<sub>C</sub> = 4,8 / 2 mA = 2,4 kΩ`, h`V<sub>B</sub> = 1,2 + 0,7 = 1,9 V; I<sub>B</sub> = 2 mA / 100 = 20 µA; bölücü akımı 200 µA`, h`R<sub>2</sub> = 1,9 / 0,2 mA = 9,5 kΩ → 10 kΩ`, h`R<sub>1</sub>'den bölücü akımı ile beyz akımı birlikte geçer: (12 − 1,9) / 0,22 mA = 45,9 kΩ → 47 kΩ`], zorluk: 'zor' },
        ],
        test: [
          { s: 'Sabit beyz polarmasının en büyük sorunu nedir?', c: ['Çok direnç gerektirmesi', 'Çalışma noktasının β\'ya bağlı olması', 'Transistörü bozması', 'Kazancının çok düşük olması'], d: 1, a: 'I<sub>C</sub> = β · I<sub>B</sub>; β değişirse çalışma noktası kayar.' },
          { s: 'Emiter direnci (R<sub>E</sub>) eklemek ne sağlar?', c: ['Daha yüksek kazanç', 'β ve sıcaklık değişimlerine karşı kararlılık', 'Daha az direnç', 'Doyum'], d: 1, a: 'Emiter akımı V<sub>E</sub> / R<sub>E</sub> ile belirlenir, β\'dan neredeyse bağımsız olur.' },
          { s: 'Ortak emiterli yükseltecin çıkışı girişe göre nasıldır?', c: ['Aynı fazda', 'Ters fazda', 'Çift frekanslı', 'Hep sıfır'], d: 1, a: 'Kolektör akımı artınca kolektör gerilimi düşer; kazanç eksi işaretlidir.' },
        ],
      },
    ],
  });
})();
