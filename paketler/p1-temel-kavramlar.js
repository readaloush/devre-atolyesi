/* Paket 1: Temel kavramlar */
(function () {
  'use strict';
  const h = String.raw;
  window.DA.paket({
    no: 1, id: 'temel', ad: 'Temel kavramlar',
    ozet: 'Gerilim, akım, direnç ve güç; Ohm yasası, seri ve paralel bağlantı, Kirchhoff yasaları ve gerilim bölücü. Bütün paketlerin temeli.',
    dersler: [
      {
        id: 'gerilim-akim-direnc', ad: 'Gerilim, akım ve direnç', sure: 25, kisa: 'Elektriğin üç temel büyüklüğü, birimleri ve ölçülmesi',
        hedefler: ['Gerilim, akım ve direncin ne olduğunu ve birimlerini bilmek', 'Su benzetmesiyle üçü arasındaki ilişkiyi kurmak', 'm, µ, k, M gibi ön ekleri rahatça okuyup yazmak', 'Multimetreyle gerilim ve akımın nasıl ölçüldüğünü öğrenmek'],
        anlatim: h`
<p>Bir devrede olan her şey üç büyüklükle anlatılır: <b>gerilim</b>, <b>akım</b> ve <b>direnç</b>. Bunları iyi oturtursan geri kalan her konu bunların üzerine kurulur.</p>
<h3>Akım</h3>
<p><b>Akım</b>, bir iletkenin içinden saniyede geçen elektrik yükü miktarıdır. Sembolü \(I\), birimi <b>amper</b> (A). Metal bir telde akımı taşıyan şey serbest elektronlardır. Elektronlar eksi uçtan artı uca doğru hareket eder, ama devre hesaplarında tarihsel bir alışkanlık olarak akımın yönü <b>artıdan eksiye</b> doğru kabul edilir. Buna geleneksel akım yönü denir ve bütün şemalar bu yönle çizilir.</p>
<h3>Gerilim</h3>
<p><b>Gerilim</b>, iki nokta arasındaki elektriksel potansiyel farkıdır; akımı iten etkidir. Sembolü \(V\) (bazı kitaplarda \(U\)), birimi <b>volt</b> (V). Gerilim her zaman <b>iki nokta arasında</b> ölçülür. "Bu noktanın gerilimi 5 V" dediğimizde aslında o noktanın <b>toprağa</b> (devredeki 0 V kabul edilen referans noktaya, GND) göre gerilimini kastederiz.</p>
<h3>Direnç</h3>
<p><b>Direnç</b>, bir malzemenin akıma karşı koymasıdır. Sembolü \(R\), birimi <b>ohm</b> (Ω). Bakır tel çok az direnç gösterir, plastik neredeyse hiç akım geçirmez. Devrelerde kullandığımız "direnç" adlı eleman ise belli bir değerde karşı koyma sağlamak için üretilmiştir.</p>
<h3>Su benzetmesi</h3>
<table><thead><tr><th>Elektrik</th><th>Su tesisatı</th></tr></thead><tbody>
<tr><td>Gerilim (V)</td><td>Su basıncı, deponun ne kadar yüksekte olduğu</td></tr>
<tr><td>Akım (A)</td><td>Borudan saniyede geçen su miktarı</td></tr>
<tr><td>Direnç (Ω)</td><td>Borunun darlığı</td></tr>
<tr><td>Pil</td><td>Suyu yukarı basan pompa</td></tr></tbody></table>
<p>Basınç artarsa daha çok su akar; boru daralırsa daha az su akar. Bir sonraki dersteki Ohm yasası bu sezgiyi sayıya döker.</p>
<figure data-devre="ohm-basit" data-yazi="En basit devre: 12 V pil ve 4 kΩ direnç. Sarı etiketler düğümlerin toprağa göre gerilimini gösterir."></figure>
<h3>Ön ekler</h3>
<p>Elektronikte değerler çok küçük ya da çok büyük olabilir, bu yüzden sürekli ön ek kullanırız. Her ön ek bir öncekinin 1000 katıdır.</p>
<table><thead><tr><th>Ön ek</th><th>Değer</th><th>Örnek</th></tr></thead><tbody>
<tr><td>p (piko)</td><td>\(10^{-12}\)</td><td>22 pF kondansatör</td></tr>
<tr><td>n (nano)</td><td>\(10^{-9}\)</td><td>100 nF kondansatör</td></tr>
<tr><td>µ (mikro)</td><td>\(10^{-6}\)</td><td>Uyku modunda 5 µA akım</td></tr>
<tr><td>m (mili)</td><td>\(10^{-3}\)</td><td>LED için 10 mA</td></tr>
<tr><td>k (kilo)</td><td>\(10^{3}\)</td><td>4,7 kΩ direnç</td></tr>
<tr><td>M (mega)</td><td>\(10^{6}\)</td><td>1 MΩ direnç</td></tr></tbody></table>
<div class="kutu ipucu"><b>Kısa yazım</b>Kart üzerinde ve şemalarda ondalık virgül yerine ön ek kullanılır: 4k7 = 4,7 kΩ, 2M2 = 2,2 MΩ, 4R7 = 4,7 Ω. Bu sitedeki hesaplayıcılara da değerleri böyle yazabilirsin.</div>
<h3>DC ve AC</h3>
<p>Pilin verdiği gerilimin yönü değişmez; buna <b>doğru akım</b> (DC) denir. Prizdeki şebeke gerilimi ise saniyede 50 kez yön değiştirir; buna <b>alternatif akım</b> (AC) denir. Bu sitedeki hesapların çoğu DC içindir; AC, kondansatör ve diyot paketlerinde karşımıza çıkacak.</p>
<h3>Multimetreyle ölçme</h3>
<ul>
<li><b>Gerilim</b> ölçerken multimetre ölçülecek elemanın iki ucuna <b>paralel</b> bağlanır. Devreyi açmaya gerek yoktur.</li>
<li><b>Akım</b> ölçerken devre açılır ve multimetre akımın yoluna <b>seri</b> girer. Kırmızı prob genellikle ayrı bir "A" ya da "mA" girişine takılır.</li>
<li><b>Direnç</b> ölçerken devrede enerji olmamalıdır; en doğru sonuç eleman devreden sökülünce alınır.</li>
</ul>
<div class="kutu dikkat"><b>Güvenlik</b>Şebeke gerilimi (230 V AC) öldürücüdür. Deneylerini pil ya da düşük gerilimli bir laboratuvar güç kaynağıyla yap.</div>`,
        formuller: [
          { ad: 'Akımın tanımı', tex: h`I = \dfrac{Q}{t}`, degiskenler: [['I', 'akım', 'A'], ['Q', 'geçen yük', 'coulomb, C'], ['t', 'süre', 's']], not: '1 A, saniyede 1 coulomb yük geçmesi demektir.' },
          { ad: 'Gerilimin tanımı', tex: h`V = \dfrac{W}{Q}`, degiskenler: [['V', 'gerilim', 'V'], ['W', 'yükü taşımak için gereken enerji', 'joule, J'], ['Q', 'yük', 'C']], not: '1 V, 1 coulomb yükü taşımak için 1 joule enerji gerekmesi demektir.' },
        ],
        ornekler: [
          { soru: h`<p>Bir telden 2 saniyede 0,06 C yük geçiyor. Akım kaç amperdir? Kaç miliamperdir?</p>`, adimlar: [h`Formül: \(I = Q / t\)`, h`I = 0,06 C / 2 s = 0,03 A`, h`1 A = 1000 mA olduğundan 0,03 A = 30 mA`], sonuc: '30 mA' },
          { soru: h`<p>Şu değerleri ön ekle yaz: 4700 Ω, 0,025 A, 0,000047 F.</p>`, adimlar: [h`4700 Ω = 4,7 · 1000 Ω = 4,7 kΩ`, h`0,025 A = 25 · 0,001 A = 25 mA`, h`0,000047 F = 47 · 0,000001 F = 47 µF`], sonuc: '4,7 kΩ; 25 mA; 47 µF' },
          { soru: h`<p>Bir LED'den geçen akımı ölçmek istiyorsun. Multimetreyi nasıl bağlarsın?</p>`, adimlar: [h`Akım ölçüleceği için devre bir noktadan açılır, örneğin direnç ile LED arasındaki bağlantı ayrılır.`, h`Multimetre akım kademesine alınır, kırmızı prob mA girişine takılır.`, h`Problar açılan iki uca dokundurulur; akım artık multimetrenin içinden geçerek devamına gider.`], sonuc: 'Seri bağlanır; ölçüm sırasında akım multimetreden geçer.' },
        ],
        odevler: [
          { soru: h`<p>Bir iletkenden 3 dakikada 18 C yük geçiyor. Akım kaç miliamperdir?</p>`, cevap: '100 mA', cozum: [h`Süreyi saniyeye çevir: 3 dk = 180 s`, h`I = 18 C / 180 s = 0,1 A = 100 mA`], zorluk: 'kolay' },
          { soru: h`<p>Ön ekle yaz: 0,0033 A, 2 200 000 Ω, 0,0000001 F, 1500 mV.</p>`, cevap: '3,3 mA; 2,2 MΩ; 100 nF; 1,5 V', cozum: [h`0,0033 A = 3,3 mA`, h`2 200 000 Ω = 2,2 · 10<sup>6</sup> Ω = 2,2 MΩ`, h`0,0000001 F = 100 · 10<sup>−9</sup> F = 100 nF`, h`1500 mV = 1,5 V`], zorluk: 'kolay' },
          { soru: h`<p>Bir öğrenci ampermetreyi doğrudan pilin iki ucuna bağlıyor. Ne olur, neden?</p>`, cevap: 'Kısa devre olur.', cozum: [h`Ampermetrenin iç direnci çok küçüktür (akımın yoluna girdiğinde devreyi etkilemesin diye).`, h`Pilin uçlarına doğrudan bağlanınca aradaki tek direnç budur; çok büyük bir akım akar.`, h`Multimetrenin sigortası atar ya da pil ve kablolar ısınır. Akım her zaman seri, gerilim paralel ölçülür.`], zorluk: 'orta' },
          { soru: h`<p>9 V pilin eksi ucunu toprak kabul edersek artı ucun gerilimi kaçtır? Bu kez artı ucu toprak kabul edersek eksi ucun gerilimi kaçtır?</p>`, cevap: '+9 V ve −9 V', cozum: [h`Eksi uç 0 V ise artı uç ondan 9 V yukarıdadır: +9 V.`, h`Artı uç 0 V ise eksi uç ondan 9 V aşağıdadır: −9 V.`, h`İki uç arasındaki fark ikisinde de 9 V'tur. Gerilim her zaman iki nokta arasındaki farktır; referansı biz seçeriz.`], zorluk: 'orta' },
        ],
        test: [
          { s: 'Akımın birimi hangisidir?', c: ['Volt', 'Amper', 'Ohm', 'Watt'], d: 1, a: 'Akım amperle ölçülür. Volt gerilimin, ohm direncin, watt gücün birimidir.' },
          { s: 'Voltmetre devreye nasıl bağlanır?', c: ['Seri', 'Ölçülen elemana paralel', 'Pilin yerine', 'Fark etmez'], d: 1, a: 'Gerilim iki nokta arasındaki farktır; voltmetre bu iki noktaya paralel bağlanır.' },
          { s: '0,47 kΩ kaç ohmdur?', c: ['47 Ω', '470 Ω', '4700 Ω', '0,00047 Ω'], d: 1, a: '0,47 · 1000 = 470 Ω.' },
          { s: 'Su benzetmesinde direnç neye karşılık gelir?', c: ['Su basıncına', 'Borunun darlığına', 'Akan su miktarına', 'Deponun büyüklüğüne'], d: 1, a: 'Dar boru suyun akışını zorlaştırır, tıpkı direncin akımı zorlaştırması gibi.' },
        ],
      },
      {
        id: 'ohm-yasasi', ad: 'Ohm yasası ve güç', sure: 30, kisa: 'V = I · R ve P = V · I ile her türlü temel hesap',
        hedefler: ['Ohm yasasıyla gerilim, akım ya da direnci bulmak', 'Bir elemanın harcadığı gücü üç farklı formülle hesaplamak', 'Direnç seçerken güç değerine dikkat etmek', 'Enerji, Wh ve kWh kavramlarını kullanmak'],
        anlatim: h`
<p>Georg Ohm 1827'de, bir direnç üzerindeki gerilimin içinden geçen akımla orantılı olduğunu gösterdi. Bu basit ilişki elektroniğin en çok kullanılan formülüdür:</p>
\[ V = I \cdot R \]
<p>Formülü üç farklı şekilde yazabilirsin: akımı bulmak için \(I = V / R\), direnci bulmak için \(R = V / I\). Bir üçgen çizip tepesine V, alt köşelerine I ve R yazarsan, bulmak istediğini kapattığında kalan iki harf formülü verir.</p>
<figure data-devre="ohm-basit" data-yazi="12 V / 4 kΩ = 3 mA. Çizim aracında direnci değiştirip akımın nasıl değiştiğine bak."></figure>
<p>Bu yasa dirençler (ve sıcaklığı sabit kalan metal iletkenler) için geçerlidir. Diyot, LED ve transistör gibi elemanlar Ohm yasasına uymaz; onların davranışını ileriki paketlerde göreceğiz.</p>
<h3>Güç</h3>
<p><b>Güç</b>, birim zamanda harcanan enerjidir. Sembolü \(P\), birimi <b>watt</b> (W). Bir elemanın gücü, üzerindeki gerilim ile içinden geçen akımın çarpımıdır: \(P = V \cdot I\). Direnç için Ohm yasasını yerine koyunca iki pratik biçim daha çıkar: \(P = I^2 \cdot R\) ve \(P = V^2 / R\).</p>
<p>Direncin harcadığı güç ısıya dönüşür. Bu yüzden her direncin bir <b>güç değeri</b> vardır: 1/4 W, 1/2 W, 1 W gibi. Bunu aşarsan direnç ısınır, rengi değişir, değeri kayar ya da yanar.</p>
<div class="kutu ipucu"><b>İki kat kuralı</b>Hesapladığın gücün en az iki katı güç değerinde direnç seç. 0,2 W harcayacak bir direnç için 1/2 W iyi bir seçimdir.</div>
<p><b>Akım iki katına çıkarsa güç dört katına çıkar</b>, çünkü \(P = I^2 R\). Kısa devreler bu yüzden bu kadar tehlikelidir.</p>
<h3>Enerji</h3>
<p>Enerji, gücün ne kadar süre harcandığıdır: \(E = P \cdot t\). Saniye ve joule yerine günlük hayatta <b>watt saat</b> (Wh) ve <b>kilowatt saat</b> (kWh) kullanılır. Elektrik faturasındaki birim kWh'tir; pil kapasiteleri de mAh ya da Wh ile verilir.</p>
<div data-hesap="ohm"></div>`,
        formuller: [
          { ad: 'Ohm yasası', tex: h`V = I \cdot R`, degiskenler: [['V', 'gerilim', 'V'], ['I', 'akım', 'A'], ['R', 'direnç', 'Ω']], not: h`Diğer biçimleri: \(I = V/R\), \(R = V/I\).` },
          { ad: 'Güç', tex: h`P = V \cdot I`, degiskenler: [['P', 'güç', 'W'], ['V', 'gerilim', 'V'], ['I', 'akım', 'A']] },
          { ad: 'Dirençte güç', tex: h`P = I^2 R = \dfrac{V^2}{R}`, degiskenler: [['P', 'direncin harcadığı güç', 'W']], not: 'Akım biliniyorsa ilkini, gerilim biliniyorsa ikincisini kullan.' },
          { ad: 'Enerji', tex: h`E = P \cdot t`, degiskenler: [['E', 'enerji', 'J ya da Wh'], ['t', 'süre', 's ya da h']], not: '1 Wh = 3600 J, 1 kWh = 1000 Wh.' },
        ],
        ornekler: [
          { soru: h`<p>12 V'luk bir kaynağa 4 kΩ'luk direnç bağlanıyor. Akımı ve direncin gücünü bul.</p>`, adimlar: [h`I = V / R = 12 V / 4000 Ω = 0,003 A = 3 mA`, h`P = V · I = 12 V · 0,003 A = 0,036 W = 36 mW`], sonuc: 'I = 3 mA, P = 36 mW; 1/4 W direnç fazlasıyla yeterli.' },
          { soru: h`<p>9 V'luk pil ile çalışan bir devre 30 mA çekiyor. Pile göre devre kaç ohmluk bir direnç gibi davranır, kaç watt harcar?</p>`, adimlar: [h`R = V / I = 9 V / 0,03 A = 300 Ω`, h`P = V · I = 9 V · 0,03 A = 0,27 W`], sonuc: '300 Ω, 0,27 W' },
          { soru: h`<p>100 Ω, 1/4 W bir dirence en fazla kaç volt uygulanabilir? İki kat güvenlik payıyla kaç volt?</p>`, adimlar: [h`\(P = V^2 / R\) olduğundan \(V = \sqrt{P \cdot R}\)`, h`Sınırda: V = √(0,25 · 100) = √25 = 5 V (akım 50 mA)`, h`İki kat pay için güç 0,125 W olmalı: V = √(0,125 · 100) = √12,5 ≈ 3,54 V`], sonuc: 'Sınır 5 V; güvenli kullanım yaklaşık 3,5 V' },
          { soru: h`<p>60 W'lık bir lamba günde 5 saat yanıyor. 30 günde kaç kWh enerji harcar?</p>`, adimlar: [h`Toplam süre: 5 h · 30 = 150 h`, h`E = P · t = 60 W · 150 h = 9000 Wh = 9 kWh`], sonuc: '9 kWh' },
        ],
        odevler: [
          { soru: h`<p>5 V'luk bir kaynağa 220 Ω direnç bağlanıyor. Akım ve güç ne olur? 1/4 W direnç yeterli mi?</p>`, cevap: '22,7 mA; 0,114 W; yeterli', cozum: [h`I = 5 / 220 = 0,0227 A = 22,7 mA`, h`P = V · I = 5 · 0,0227 = 0,114 W`, h`İki katı 0,23 W, 1/4 W (0,25 W) sınırın hemen altında; yeterli ama 1/2 W daha rahat olur.`], zorluk: 'kolay' },
          { soru: h`<p>Bir direnç üzerinden 2 mA geçerken 6,6 V düşüyor. Direnç kaç ohmdur?</p>`, cevap: '3,3 kΩ', cozum: [h`R = V / I = 6,6 V / 0,002 A = 3300 Ω = 3,3 kΩ`], zorluk: 'kolay' },
          { soru: h`<p>1 kΩ, 1/4 W bir dirençten sürekli olarak en fazla kaç miliamper geçebilir?</p>`, cevap: 'Yaklaşık 15,8 mA', cozum: [h`\(P = I^2 R\) olduğundan \(I = \sqrt{P/R}\)`, h`I = √(0,25 / 1000) = √0,00025 ≈ 0,0158 A = 15,8 mA`, h`Güvenlik payıyla 11 mA civarında tutmak iyi olur.`], zorluk: 'orta' },
          { soru: h`<p>12 V'ta 2 A çeken bir lamba 3 saat yanıyor. Gücünü ve harcadığı enerjiyi bul.</p>`, cevap: '24 W; 72 Wh', cozum: [h`P = 12 · 2 = 24 W`, h`E = 24 W · 3 h = 72 Wh = 0,072 kWh`], zorluk: 'kolay' },
          { soru: h`<p>10 Ω'luk bir dirençten geçen akım iki katına çıkarsa direncin harcadığı güç kaç katına çıkar? Gerilim iki katına çıkarsa?</p>`, cevap: 'İki durumda da 4 kat', cozum: [h`\(P = I^2 R\): akım 2 kat olunca güç \(2^2 = 4\) kat olur.`, h`\(P = V^2 / R\): gerilim 2 kat olunca da güç 4 kat olur.`, h`Zaten direnç sabitken gerilim 2 kat olursa akım da 2 kat olur; ikisinin çarpımı 4 kattır.`], zorluk: 'orta' },
        ],
        test: [
          { s: '10 V gerilim 2 kΩ dirence uygulanırsa akım kaç olur?', c: ['5 mA', '20 mA', '0,5 mA', '5 A'], d: 0, a: 'I = 10 / 2000 = 0,005 A = 5 mA.' },
          { s: 'Bir dirençten geçen akım iki katına çıkarsa harcadığı güç ne olur?', c: ['Değişmez', 'İki katına çıkar', 'Dört katına çıkar', 'Yarıya iner'], d: 2, a: h`\(P = I^2 R\) olduğundan güç akımın karesiyle artar.` },
          { s: '0,2 W harcayacak bir direnç için hangi güç değeri seçilmeli?', c: ['1/8 W', '1/4 W', '1/2 W', 'Fark etmez'], d: 2, a: 'İki kat payla 0,4 W gerekir; bunu karşılayan en küçük standart değer 1/2 W.' },
        ],
      },
      {
        id: 'seri-paralel', ad: 'Seri ve paralel bağlantı', sure: 35, kisa: 'Eşdeğer direnç, akım ve gerilim paylaşımı',
        hedefler: ['Seri bağlantıda akımın, paralel bağlantıda gerilimin aynı olduğunu kavramak', 'Eşdeğer direnci hesaplamak', 'Karışık devreleri adım adım sadeleştirmek', 'Akım bölücü formülünü kullanmak'],
        anlatim: h`
<h3>Seri bağlantı</h3>
<p>Elemanlar uç uca, aralarında başka bir yol olmadan bağlıysa <b>seri</b> bağlıdır. Akımın gidebileceği tek yol olduğu için <b>her elemandan aynı akım geçer</b>. Kaynağın gerilimi ise elemanlar arasında paylaşılır ve paylar toplanınca kaynak gerilimini verir.</p>
\[ R_{top} = R_1 + R_2 + R_3 + \dots \]
<figure data-devre="seri" data-yazi="Seri devre: 9 V, 1 + 2 + 3 = 6 kΩ, akım 1,5 mA. Büyük direnç büyük gerilim payı alır."></figure>
<p>Her direncin gerilimi \(V_k = I \cdot R_k\) olduğu için <b>büyük direnç büyük pay alır</b>. Örnekteki 3 kΩ, 9 V'un yarısını (4,5 V) alır.</p>
<h3>Paralel bağlantı</h3>
<p>Elemanların iki ucu da aynı iki noktaya bağlıysa <b>paralel</b> bağlıdır. Bu kez <b>her elemanın uçlarındaki gerilim aynıdır</b>, kaynaktan çekilen akım ise kollara paylaşılır.</p>
\[ \frac{1}{R_{top}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots \]
<p>İki direnç için daha kısa bir yol vardır: \(R_{top} = \dfrac{R_1 R_2}{R_1 + R_2}\) (çarpım bölü toplam). Eşit \(n\) direnç paralel bağlanırsa eşdeğer \(R/n\) olur.</p>
<figure data-devre="paralel" data-yazi="Paralel devre: 6 kΩ ve 3 kΩ'un eşdeğeri 2 kΩ. Küçük direnç daha çok akım çeker."></figure>
<div class="kutu not"><b>Hızlı kontrol</b>Paralel eşdeğer her zaman en küçük dirençten de küçüktür. Hesabında 3 kΩ ile 6 kΩ'un paraleli 4 kΩ çıktıysa bir yerde hata vardır.</div>
<h3>Akım bölücü</h3>
<p>Paralel iki kola toplam \(I\) akımı geliyorsa, bir koldan geçen akım <b>diğer kolun direnciyle</b> orantılıdır: \(I_1 = I \cdot \dfrac{R_2}{R_1 + R_2}\). Akım kolay yolu tercih eder; küçük dirençli koldan daha çok akım geçer.</p>
<h3>Karışık devreler</h3>
<p>Gerçek devrelerde seri ve paralel parçalar iç içedir. Çözüm yolu her zaman aynıdır:</p>
<ol><li>Devrede kesin seri ya da kesin paralel olan bir grup bul ve tek bir eşdeğer dirence çevir.</li><li>Devre tek bir dirence inene kadar tekrarla, toplam akımı bul.</li><li>Geriye doğru giderek her parçanın gerilimini ve akımını hesapla.</li></ol>
<div data-hesap="seri-paralel"></div>`,
        formuller: [
          { ad: 'Seri eşdeğer', tex: h`R_{top} = R_1 + R_2 + \dots + R_n`, degiskenler: [['R_{top}', 'eşdeğer direnç', 'Ω']], not: 'Seri elemanlarda akım aynıdır, gerilimler toplanır.' },
          { ad: 'Paralel eşdeğer', tex: h`\frac{1}{R_{top}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots + \frac{1}{R_n}`, degiskenler: [['R_{top}', 'eşdeğer direnç', 'Ω']], not: 'Paralel elemanlarda gerilim aynıdır, akımlar toplanır.' },
          { ad: 'İki paralel direnç', tex: h`R_{top} = \frac{R_1 \cdot R_2}{R_1 + R_2}`, degiskenler: [['R_{1}, R_{2}', 'paralel dirençler', 'Ω']] },
          { ad: 'Akım bölücü', tex: h`I_1 = I \cdot \frac{R_2}{R_1 + R_2}`, degiskenler: [['I', 'iki kola gelen toplam akım', 'A'], ['I_{1}', 'R1 kolundan geçen akım', 'A']], not: 'Pay kısmında diğer kolun direnci vardır.' },
        ],
        ornekler: [
          { baslik: 'Seri devre', soru: h`<p>9 V'luk kaynağa 1 kΩ, 2 kΩ ve 3 kΩ seri bağlı. Akımı ve her direncin gerilimini bul.</p>`, adimlar: [h`R<sub>top</sub> = 1 + 2 + 3 = 6 kΩ`, h`I = 9 V / 6 kΩ = 1,5 mA`, h`V<sub>1</sub> = 1,5 mA · 1 kΩ = 1,5 V; V<sub>2</sub> = 3 V; V<sub>3</sub> = 4,5 V`, h`Kontrol: 1,5 + 3 + 4,5 = 9 V`], sonuc: 'I = 1,5 mA; 1,5 V, 3 V, 4,5 V' },
          { baslik: 'Paralel devre', soru: h`<p>12 V'luk kaynağa 6 kΩ ve 3 kΩ paralel bağlı. Eşdeğer direnci ve kol akımlarını bul.</p>`, adimlar: [h`R<sub>top</sub> = (6 · 3) / (6 + 3) = 18 / 9 = 2 kΩ`, h`Toplam akım: 12 V / 2 kΩ = 6 mA`, h`Her iki direncin gerilimi 12 V: I<sub>1</sub> = 12 / 6k = 2 mA, I<sub>2</sub> = 12 / 3k = 4 mA`, h`Kontrol: 2 + 4 = 6 mA`], sonuc: '2 kΩ; 2 mA ve 4 mA' },
          { baslik: 'Karışık devre', soru: h`<p>R1 = 1 kΩ, birbirine paralel R2 = 2 kΩ ve R3 = 2 kΩ grubuna seri bağlı; uçlara 10 V uygulanıyor. Her direncin akımını bul.</p>`, adimlar: [h`Paralel grup: 2 kΩ ∥ 2 kΩ = 1 kΩ (eşit iki direnç: yarısı)`, h`Toplam: 1 + 1 = 2 kΩ; I = 10 V / 2 kΩ = 5 mA (R1'in akımı)`, h`R1 gerilimi 5 mA · 1 kΩ = 5 V; geriye paralel gruba 5 V kalır`, h`R2 ve R3: 5 V / 2 kΩ = 2,5 mA'er`], sonuc: 'R1: 5 mA; R2 ve R3: 2,5 mA' },
        ],
        odevler: [
          { soru: h`<p>220 Ω, 470 Ω ve 330 Ω seri bağlanıp 12 V'a bağlanıyor. Akımı ve 470 Ω'un gerilimini bul.</p>`, cevap: 'I ≈ 11,8 mA; V ≈ 5,53 V', cozum: [h`R<sub>top</sub> = 220 + 470 + 330 = 1020 Ω`, h`I = 12 / 1020 = 11,76 mA`, h`V<sub>470</sub> = 0,01176 · 470 = 5,53 V`], zorluk: 'kolay' },
          { soru: h`<p>Üç tane 1 kΩ direnç paralel bağlanırsa eşdeğer kaç olur?</p>`, cevap: 'Yaklaşık 333 Ω', cozum: [h`Eşit n direnç paralelde: R / n = 1000 / 3 ≈ 333 Ω`], zorluk: 'kolay' },
          { soru: h`<p>10 kΩ ve 15 kΩ paralel bağlı, uçlarında 12 V var. Eşdeğeri, toplam akımı ve kol akımlarını bul.</p>`, cevap: '6 kΩ; 2 mA; 1,2 mA ve 0,8 mA', cozum: [h`R<sub>top</sub> = (10 · 15) / 25 = 6 kΩ`, h`I = 12 / 6k = 2 mA`, h`I<sub>10</sub> = 12 / 10k = 1,2 mA, I<sub>15</sub> = 12 / 15k = 0,8 mA`, h`Akım bölücüyle kontrol: I<sub>10</sub> = 2 mA · 15 / 25 = 1,2 mA`], zorluk: 'orta' },
          { soru: h`<p>Elinde yalnızca 1 kΩ dirençler var. 500 Ω ve 1,5 kΩ'u nasıl elde edersin?</p>`, cevap: '500 Ω: iki direnç paralel; 1,5 kΩ: bir direnç ile o paralel çiftin serisi', cozum: [h`1 kΩ ∥ 1 kΩ = 500 Ω`, h`1 kΩ + (1 kΩ ∥ 1 kΩ) = 1 kΩ + 500 Ω = 1,5 kΩ (üç direnç gerekir)`], zorluk: 'orta' },
          { soru: h`<p>R1 = 100 Ω, şu gruba seri bağlı: R2 = 300 Ω ile (R3 = 200 Ω + R4 = 400 Ω) paralel. Uçlara 9 V uygulanıyor. Bütün akımları ve R4'ün gerilimini bul.</p>`, cevap: 'Toplam 30 mA; R2: 20 mA; R3 ve R4: 10 mA; V<sub>4</sub> = 4 V', cozum: [h`R3 + R4 = 600 Ω`, h`300 ∥ 600 = (300 · 600) / 900 = 200 Ω`, h`Toplam: 100 + 200 = 300 Ω; I = 9 / 300 = 30 mA`, h`R1 gerilimi 30 mA · 100 = 3 V; paralel gruba 6 V kalır`, h`R2: 6 / 300 = 20 mA; R3 + R4 kolu: 6 / 600 = 10 mA`, h`V<sub>4</sub> = 10 mA · 400 Ω = 4 V`], zorluk: 'zor' },
        ],
        test: [
          { s: 'Seri bağlı elemanlarda hangisi her elemanda aynıdır?', c: ['Gerilim', 'Akım', 'Güç', 'Direnç'], d: 1, a: 'Akımın gidebileceği tek bir yol vardır.' },
          { s: 'Dört tane 100 Ω direnç paralel bağlanırsa eşdeğer kaç olur?', c: ['400 Ω', '100 Ω', '25 Ω', '4 Ω'], d: 2, a: 'Eşit n direnç paralelde R / n = 100 / 4 = 25 Ω.' },
          { s: 'Paralel bir devreye bir kol daha eklersen toplam direnç ne olur?', c: ['Artar', 'Azalır', 'Değişmez', 'Sıfır olur'], d: 1, a: 'Akımın gidebileceği bir yol daha açılır; toplam direnç azalır, kaynaktan daha çok akım çekilir.' },
        ],
      },
      {
        id: 'kirchhoff', ad: 'Kirchhoff yasaları', sure: 40, kisa: 'Düğüm ve çevre denklemleriyle her devreyi çözmek',
        hedefler: ['Düğüm, kol ve çevre kavramlarını bilmek', 'Akım yasası (KAY) ve gerilim yasası (KGY) ile denklem kurmak', 'Düğüm gerilimi yöntemiyle iki kaynaklı devre çözmek', 'Eksi çıkan bir akımın ne anlama geldiğini yorumlamak'],
        anlatim: h`
<p>Seri ve paralel sadeleştirme her devrede işe yaramaz; örneğin iki kaynak olan bir devre bu şekilde sadeleşmez. Gustav Kirchhoff'un iki yasası ise <b>her devrede</b> geçerlidir.</p>
<h3>Terimler</h3>
<ul><li><b>Düğüm</b>: iki ya da daha fazla elemanın birleştiği nokta. Aynı kabloyla bağlı bütün noktalar tek düğümdür.</li><li><b>Kol</b>: iki düğüm arasındaki tek yol.</li><li><b>Çevre</b>: devrede bir noktadan başlayıp aynı noktaya dönen kapalı yol.</li></ul>
<h3>Akım yasası (KAY)</h3>
<p>Bir düğüme giren akımların toplamı, düğümden çıkan akımların toplamına eşittir. Yük bir noktada birikemez; ne giriyorsa o çıkar.</p>
\[ \sum I_{giren} = \sum I_{çıkan} \]
<h3>Gerilim yasası (KGY)</h3>
<p>Kapalı bir çevre boyunca dolaşırsan, gerilim artışlarının toplamı düşüşlerin toplamına eşittir. Başka bir deyişle işaretleriyle birlikte toplam sıfırdır: \(\sum V = 0\). Bir dağda nereden yürürsen yürü, başladığın noktaya döndüğünde yüksekliğin aynıdır.</p>
<p>Örneğin 12 V pil, bir LED (2 V) ve bir direnç seri bağlıysa, direnç üzerinde mutlaka \(12 - 2 = 10\) V vardır.</p>
<h3>Düğüm gerilimi yöntemi</h3>
<p>İki yasayı birlikte kullanmanın en düzenli yolu:</p>
<ol><li>Bir düğümü toprak (0 V) seç; genellikle kaynakların eksi uçlarının birleştiği düğüm.</li><li>Gerilimi bilinmeyen her düğüme bir ad ver (\(V_A\), \(V_B\) gibi).</li><li>Her bilinmeyen düğüm için KAY yaz. Bir dirençten düğümden çıkan akım \((V_{düğüm} - V_{komşu}) / R\) olarak yazılır.</li><li>Denklemleri çöz, sonra istediğin akımları hesapla.</li></ol>
<figure data-devre="kirchhoff" data-yazi="İki kaynaklı devre. Tek bilinmeyen ortadaki düğümün gerilimi; çözüm 4,6 V."></figure>
<p>Yukarıdaki devrede ortadaki düğüme \(V_X\) dersek, bu düğümden çıkan bütün akımların toplamı sıfırdır:</p>
\[ \frac{V_X - 10}{1\,\text{k}\Omega} + \frac{V_X - 3}{2\,\text{k}\Omega} + \frac{V_X}{1\,\text{k}\Omega} = 0 \]
<p>Denklemi 2 kΩ ile çarpınca \(2(V_X - 10) + (V_X - 3) + 2V_X = 0\), yani \(5V_X = 23\) ve \(V_X = 4{,}6\) V çıkar.</p>
<div class="kutu not"><b>Eksi çıkan akım</b>Bir akımın yönünü baştan tahmin edersin. Hesap sonunda akım eksi çıktıysa hata yapmadın; akım tahmin ettiğin yönün tersine akıyor demektir. Bu örnekte 3 V'luk kaynaktan düğüme doğru akım varsayarsan −0,8 mA bulursun: gerçekte 0,8 mA, kaynağın içine doğru akar.</div>
<div class="kutu pratik"><b>Çizim aracı da böyle çözer</b>Bu sitedeki devre çizim aracı, düğüm gerilimi yönteminin bilgisayara uyarlanmış hâlini (MNA) kullanır. Bir devre kurup sarı etiketlerle kendi hesabını karşılaştırabilirsin.</div>`,
        formuller: [
          { ad: 'Akım yasası (KAY)', tex: h`\sum I_{giren} = \sum I_{çıkan}`, degiskenler: [['I', 'düğüme bağlı kollardaki akımlar', 'A']], not: 'Her düğüm için yazılır.' },
          { ad: 'Gerilim yasası (KGY)', tex: h`\sum_{\text{çevre}} V = 0`, degiskenler: [['V', 'çevre boyunca gerilim artış ve düşüşleri', 'V']], not: 'Kaynakta eksiden artıya geçerken artış, dirençte akım yönünde ilerlerken düşüş yazılır.' },
          { ad: 'Düğümden çıkan akım', tex: h`I = \frac{V_{düğüm} - V_{komşu}}{R}`, degiskenler: [['V_{düğüm}', 'incelenen düğümün gerilimi', 'V'], ['V_{komşu}', 'direncin öbür ucundaki düğümün gerilimi', 'V']] },
        ],
        ornekler: [
          { soru: h`<p>Bir düğüme 5 mA ve 3 mA'lik iki akım giriyor. Bir koldan 6 mA çıkıyor. Kalan koldaki akım ne kadar ve hangi yönde?</p>`, adimlar: [h`Giren toplam: 5 + 3 = 8 mA`, h`Çıkan toplam da 8 mA olmalı: 6 + x = 8`, h`x = 2 mA, düğümden dışarı`], sonuc: '2 mA, düğümden çıkıyor' },
          { soru: h`<p>12 V'luk kaynağa iki direnç seri bağlı. R1 üzerinde 4 V ölçülüyor. R2 üzerinde kaç volt vardır?</p>`, adimlar: [h`KGY: kaynağın verdiği 12 V, dirençlerdeki düşüşlerin toplamına eşit`, h`12 = 4 + V<sub>2</sub>`, h`V<sub>2</sub> = 8 V`], sonuc: '8 V' },
          { soru: h`<p>Yukarıdaki iki kaynaklı devrede (V1 = 10 V, V2 = 3 V, R1 = 1 kΩ, R2 = 2 kΩ, R3 = 1 kΩ) bütün akımları bul.</p>`, adimlar: [h`Düğüm denkleminden \(V_X = 4{,}6\) V bulunmuştu.`, h`R1'den düğüme gelen akım: (10 − 4,6) / 1k = 5,4 mA`, h`R3'ten toprağa giden: 4,6 / 1k = 4,6 mA`, h`R2'de düğümden V2'ye doğru: (4,6 − 3) / 2k = 0,8 mA`, h`KAY kontrolü: 5,4 = 4,6 + 0,8`], sonuc: 'I<sub>1</sub> = 5,4 mA, I<sub>3</sub> = 4,6 mA, I<sub>2</sub> = 0,8 mA (V2\'ye doğru)' },
        ],
        odevler: [
          { soru: h`<p>Bir düğüme 12 mA giriyor; üç koldan 5 mA, 4 mA ve bilinmeyen bir akım çıkıyor. Bilinmeyen akım kaçtır?</p>`, cevap: '3 mA', cozum: [h`12 = 5 + 4 + x`, h`x = 3 mA`], zorluk: 'kolay' },
          { soru: h`<p>9 V pil, kırmızı bir LED (iletimde 2 V) ve bir direnç seri bağlı. Direncin gerilimi kaçtır? Akım 10 mA olsun istiyorsak direnç kaç ohm olmalı?</p>`, cevap: '7 V; 700 Ω', cozum: [h`KGY: 9 = 2 + V<sub>R</sub> → V<sub>R</sub> = 7 V`, h`R = 7 V / 0,01 A = 700 Ω (standart değer olarak 680 Ω ya da 750 Ω seçilir)`], zorluk: 'kolay' },
          { soru: h`<p>İki kaynaklı örnek devrede V2 = 8 V olsaydı ortadaki düğümün gerilimi ve akımlar ne olurdu?</p>`, cevap: 'V<sub>X</sub> = 5,6 V; I<sub>1</sub> = 4,4 mA, I<sub>2</sub> = 1,2 mA (V2\'den düğüme), I<sub>3</sub> = 5,6 mA', cozum: [h`(V<sub>X</sub> − 10)/1 + (V<sub>X</sub> − 8)/2 + V<sub>X</sub>/1 = 0 (kΩ ve mA ile)`, h`2V<sub>X</sub> − 20 + V<sub>X</sub> − 8 + 2V<sub>X</sub> = 0 → 5V<sub>X</sub> = 28 → V<sub>X</sub> = 5,6 V`, h`I<sub>1</sub> = (10 − 5,6)/1k = 4,4 mA; I<sub>3</sub> = 5,6 mA`, h`R2: (8 − 5,6)/2k = 1,2 mA, bu kez V2'den düğüme doğru`, h`Kontrol: 4,4 + 1,2 = 5,6 mA`], zorluk: 'orta' },
          { soru: h`<p>12 V'luk V1 kaynağı 2 kΩ üzerinden A düğümüne bağlı. A'dan 4 kΩ ile toprağa, bir 4 kΩ ile de 6 V'luk V2 kaynağının artı ucuna gidiliyor. V<sub>A</sub>'yı ve V2'nin akımını bul.</p>`, cevap: 'V<sub>A</sub> = 7,5 V; V2\'ye doğru 0,375 mA akar', cozum: [h`(V<sub>A</sub> − 12)/2 + V<sub>A</sub>/4 + (V<sub>A</sub> − 6)/4 = 0`, h`4 ile çarp: 2V<sub>A</sub> − 24 + V<sub>A</sub> + V<sub>A</sub> − 6 = 0 → 4V<sub>A</sub> = 30 → V<sub>A</sub> = 7,5 V`, h`V2 tarafındaki direnç: (7,5 − 6)/4k = 0,375 mA, düğümden V2'ye doğru (V2 bu akımı içine alıyor)`, h`Kontrol: V1'den gelen (12 − 7,5)/2k = 2,25 mA; toprağa giden 7,5/4k = 1,875 mA; 1,875 + 0,375 = 2,25 mA`], zorluk: 'zor' },
        ],
        test: [
          { s: 'Akım yasası (KAY) hangi gerçeğe dayanır?', c: ['Enerjinin korunumu', 'Yükün düğümde birikmemesi', 'Direncin sabit olması', 'Gerilimin her yerde aynı olması'], d: 1, a: 'Bir düğüme ne kadar yük giriyorsa o kadar çıkar.' },
          { s: 'Kapalı bir çevredeki gerilimlerin işaretleriyle toplamı nedir?', c: ['Kaynak gerilimi', 'Sıfır', 'Akım çarpı direnç', 'Belirsiz'], d: 1, a: 'Başladığın noktaya döndüğünde potansiyel aynıdır; toplam değişim sıfırdır.' },
          { s: 'Hesap sonunda bir kol akımı −2 mA çıktı. Ne anlama gelir?', c: ['Hesap yanlıştır', 'O koldan akım geçmez', 'Akım, varsayılan yönün tersine 2 mA akar', 'Kaynak bozuktur'], d: 2, a: 'Yönü baştan tahmin ederiz; eksi işaret gerçek yönün ters olduğunu söyler.' },
        ],
      },
      {
        id: 'gerilim-bolucu', ad: 'Gerilim bölücü ve yükleme etkisi', sure: 35, kisa: 'İki dirençle istenen gerilimi elde etmek',
        hedefler: ['Gerilim bölücü formülünü türetmek ve kullanmak', 'Hedef bir gerilim için direnç seçmek', 'Yük bağlanınca çıkışın neden düştüğünü anlamak', 'Bölücünün nerede kullanılıp nerede kullanılmayacağını bilmek'],
        anlatim: h`
<p>Seri iki direnç, bir gerilimi direnç oranında paylaştırır. Ortadaki noktadan alınan gerilim, girişin belli bir kesridir. Bu devreye <b>gerilim bölücü</b> denir ve elektronikte en sık karşılaşacağın devredir.</p>
<figure data-devre="gerilim-bolucu" data-yazi="5 V, 10 kΩ ve 20 kΩ: çıkış 5 · 20 / 30 ≈ 3,33 V."></figure>
<h3>Formül nereden geliyor?</h3>
<p>Dirençler seri olduğu için ikisinden de aynı akım geçer: \(I = V_{giriş} / (R_1 + R_2)\). Çıkış, alttaki direncin gerilimidir: \(V_{çıkış} = I \cdot R_2\). İkisini birleştirince:</p>
\[ V_{çıkış} = V_{giriş} \cdot \frac{R_2}{R_1 + R_2} \]
<p>Çıkış her zaman girişten küçüktür. Oran yalnızca dirençlerin <b>oranına</b> bağlıdır: 1 kΩ ile 2 kΩ, 10 kΩ ile 20 kΩ aynı çıkışı verir. Farkı bölücüden geçen akım yaratır.</p>
<h3>Nerelerde kullanılır?</h3>
<ul><li>Mikrodenetleyicinin analog girişiyle (ADC) bir pilin gerilimini ölçmek: 12 V'u 3,3 V'un altına indirmek.</li><li>LDR, NTC termistör gibi değeri değişen bir sensörü, değişen bir gerilime çevirmek (Paket 2).</li><li>Bir transistörün beyzine sabit bir gerilim vermek (Paket 5).</li><li>Potansiyometreyle ayarlanabilir bir gerilim elde etmek.</li></ul>
<h3>Direnç değerini seçmek</h3>
<p>Oranı istediğin çıkış belirler; toplam büyüklüğü ise iki şey arasındaki dengeyle seçersin. Dirençler çok küçük olursa bölücü boşuna çok akım çeker (pilli cihazda ömrü kısaltır). Çok büyük olursa gürültüye hassaslaşır ve bağladığın devre çıkışı daha kolay yükler. Mikrodenetleyici girişleri için 10 kΩ ile 100 kΩ arası iyi bir başlangıçtır.</p>
<h3>Yükleme etkisi</h3>
<p>Çıkışa bir şey bağladığında (bir yük), o yük alttaki dirence <b>paralel</b> bağlanmış olur. Paralel eşdeğer küçüldüğü için çıkış gerilimi düşer.</p>
<figure data-devre="bolucu-yuk" data-yazi="Aynı bölücüye 20 kΩ yük bağlanınca R2 ∥ RL = 10 kΩ olur ve çıkış 3,33 V yerine 2,5 V'a düşer."></figure>
<div class="kutu ipucu"><b>On kat kuralı</b>Yükün direnci, bölücüdeki alt direncin en az 10 katı olursa çıkış yaklaşık %5'ten az düşer. Bu sağlanamıyorsa araya bir tampon (op-amp gerilim izleyici, Paket 7) konur.</div>
<div class="kutu dikkat"><b>Bölücü güç kaynağı değildir</b>12 V'tan 5 V'luk bir motoru ya da bir modülü gerilim bölücüyle besleyemezsin. Yükün çektiği akım değiştikçe çıkış da değişir ve dirençler boşuna ısınır. Bunun için regülatör kullanılır (Paket 8).</div>
<h3>Potansiyometre</h3>
<p>Potansiyometre, sürgüsü hareket edebilen tek parça bir gerilim bölücüdür. Sürgüyü çevirdikçe üst ve alt dirençlerin oranı değişir, çıkış 0 V ile giriş gerilimi arasında ayarlanır.</p>
<figure data-devre="pot-bolucu" data-yazi="Potansiyometre ortadayken çıkış 2,5 V. Çizim aracında sürgüyü değiştirerek dene."></figure>
<div data-hesap="bolucu"></div>`,
        formuller: [
          { ad: 'Gerilim bölücü', tex: h`V_{çıkış} = V_{giriş} \cdot \frac{R_2}{R_1 + R_2}`, degiskenler: [['R_{1}', 'girişle çıkış arasındaki (üst) direnç', 'Ω'], ['R_{2}', 'çıkışla toprak arasındaki (alt) direnç', 'Ω']] },
          { ad: 'Hedef çıkış için üst direnç', tex: h`R_1 = R_2 \cdot \frac{V_{giriş} - V_{çıkış}}{V_{çıkış}}`, degiskenler: [['V_{çıkış}', 'istenen çıkış gerilimi', 'V']], not: 'Önce R2\'yi seç (örneğin 10 kΩ), sonra R1\'i hesapla ve en yakın standart değeri al.' },
          { ad: 'Yüklenmiş bölücü', tex: h`V_{çıkış} = V_{giriş} \cdot \frac{R_2 \parallel R_L}{R_1 + R_2 \parallel R_L}`, degiskenler: [['R_{L}', 'çıkışa bağlanan yükün direnci', 'Ω'], [h`R_{2} \parallel R_{L}`, 'paralel eşdeğer', 'Ω']] },
        ],
        ornekler: [
          { soru: h`<p>5 V girişli bir bölücüde R1 = 10 kΩ, R2 = 20 kΩ. Çıkış gerilimini ve bölücünün akımını bul.</p>`, adimlar: [h`V<sub>çıkış</sub> = 5 · 20 / (10 + 20) = 5 · 0,667 = 3,33 V`, h`I = 5 V / 30 kΩ = 0,167 mA`], sonuc: '3,33 V; 0,167 mA' },
          { baslik: 'Pil gerilimini ölçmek', soru: h`<p>Bir mikrodenetleyicinin ADC girişi en fazla 3,3 V ölçebiliyor. Tam dolu hâli 12,6 V olan bir aküyü ölçmek için R2 = 10 kΩ ise R1 ne olmalı?</p>`, adimlar: [h`En kötü durumda çıkış 3,3 V'u geçmemeli: R1 = R2 · (12,6 − 3,3) / 3,3`, h`R1 = 10 kΩ · 9,3 / 3,3 = 28,2 kΩ`, h`Standart değerlerden bir üstteki seçilir ki çıkış sınırı aşmasın: 30 kΩ (E24)`, h`Kontrol: 12,6 · 10 / 40 = 3,15 V; sınırın altında`], sonuc: 'R1 = 30 kΩ; tam dolu akü 3,15 V okunur' },
          { baslik: 'Yükleme etkisi', soru: h`<p>İlk örnekteki bölücünün çıkışına 200 kΩ'luk bir yük bağlanırsa çıkış ne olur?</p>`, adimlar: [h`R2 ∥ RL = (20 · 200) / (20 + 200) = 18,18 kΩ`, h`V<sub>çıkış</sub> = 5 · 18,18 / (10 + 18,18) = 3,23 V`, h`Yüksüz değere göre %3 düşüş; yük, R2'nin 10 katı olduğu için etki küçük`], sonuc: '3,23 V' },
        ],
        odevler: [
          { soru: h`<p>9 V girişte R1 = 4,7 kΩ, R2 = 2,2 kΩ. Çıkış kaç volttur?</p>`, cevap: '≈ 2,87 V', cozum: [h`V<sub>çıkış</sub> = 9 · 2,2 / (4,7 + 2,2) = 9 · 2,2 / 6,9 = 2,87 V`], zorluk: 'kolay' },
          { soru: h`<p>5 V'tan 2,5 V elde etmek istiyorsun. R2 = 10 kΩ ise R1 ne olmalı?</p>`, cevap: '10 kΩ', cozum: [h`İstenen oran 1/2, yani R1 = R2`, h`Formülle: R1 = 10k · (5 − 2,5) / 2,5 = 10 kΩ`], zorluk: 'kolay' },
          { soru: h`<p>24 V'tan yaklaşık 5 V elde etmek için R2 = 1 kΩ seçildi. R1'i hesapla, E24 serisinden seç ve gerçek çıkışı bul.</p>`, cevap: 'R1 = 3,8 kΩ → 3,9 kΩ; çıkış ≈ 4,90 V', cozum: [h`R1 = 1k · (24 − 5) / 5 = 3,8 kΩ`, h`E24'te 3,8 yoktur; en yakın 3,9 kΩ`, h`V<sub>çıkış</sub> = 24 · 1 / (3,9 + 1) = 4,90 V`], zorluk: 'orta' },
          { soru: h`<p>İlk ödevdeki bölücünün çıkışına 2,2 kΩ'luk bir yük bağlanırsa çıkış ne olur? Yorumla.</p>`, cevap: '≈ 1,71 V', cozum: [h`R2 ∥ RL = 2,2 ∥ 2,2 = 1,1 kΩ`, h`V<sub>çıkış</sub> = 9 · 1,1 / (4,7 + 1,1) = 1,71 V`, h`Yük, alt dirençle aynı büyüklükte olduğu için çıkış 2,87 V'tan 1,71 V'a düştü. Yük en az 22 kΩ olmalıydı.`], zorluk: 'orta' },
          { soru: h`<p>12 V'luk bir aküden 6 V'luk bir motoru gerilim bölücüyle çalıştırmak neden kötü bir fikirdir?</p>`, cevap: 'Motorun akımı değiştikçe çıkış gerilimi çöker ve dirençler boşuna ısınır.', cozum: [h`Motor, alt dirence paralel bağlanan ve akımı sürekli değişen bir yüktür; ilk kalkışta direnci çok küçüktür.`, h`Yükleme etkisi yüzünden çıkış 6 V'un çok altına düşer, motor dönmeyebilir.`, h`Motor akımının hepsi üst dirençten geçer ve bu direnç büyük güç harcar. Doğru çözüm bir regülatör ya da PWM ile sürmektir.`], zorluk: 'orta' },
        ],
        test: [
          { s: 'Vgiriş = 10 V ve R1 = R2 ise çıkış kaç volttur?', c: ['10 V', '5 V', '2,5 V', '0 V'], d: 1, a: 'Eşit dirençler gerilimi yarı yarıya paylaşır.' },
          { s: 'Bölücünün çıkışına bir yük bağlanınca çıkış gerilimi ne olur?', c: ['Artar', 'Azalır', 'Değişmez', 'Sıfır olur'], d: 1, a: 'Yük alttaki dirence paralel bağlanır, eşdeğer küçülür, çıkış düşer.' },
          { s: 'Yükleme etkisini küçük tutmak için hangisi doğrudur?', c: ['Yük direnci alt direncin en az 10 katı olmalı', 'Yük direnci alt dirençten küçük olmalı', 'R1 sıfır yapılmalı', 'Giriş gerilimi artırılmalı'], d: 0, a: 'Büyük yük direnci, paralel eşdeğeri neredeyse değiştirmez.' },
        ],
      },
    ],
  });
})();
