/* Paket 2: Direnç */
(function () {
  'use strict';
  const h = String.raw;
  const renk = (hex, ad) => '<span class="renk-noktasi" style="background:' + hex + '"></span>' + ad;
  const tablo = [['#1D1D1D', 'siyah', 0, '×1', ''], ['#7A4B2A', 'kahverengi', 1, '×10', '±%1'], ['#CC3328', 'kırmızı', 2, '×100', '±%2'], ['#E5731A', 'turuncu', 3, '×1 k', ''],
    ['#E6B11C', 'sarı', 4, '×10 k', ''], ['#2C9354', 'yeşil', 5, '×100 k', '±%0,5'], ['#2C62D4', 'mavi', 6, '×1 M', '±%0,25'], ['#7A4BD0', 'mor', 7, '×10 M', '±%0,1'],
    ['#868D93', 'gri', 8, '×100 M', '±%0,05'], ['#F4F4F2', 'beyaz', 9, '×1 G', ''], ['#C9A13B', 'altın', '', '×0,1', '±%5'], ['#B9BEC4', 'gümüş', '', '×0,01', '±%10']]
    .map(([hex, ad, r, c, t]) => '<tr><td>' + renk(hex, ad) + '</td><td>' + r + '</td><td>' + c + '</td><td>' + t + '</td></tr>').join('');

  window.DA.paket({
    no: 2, id: 'direnc', ad: 'Direnç',
    ozet: 'Renk ve SMD kodları, standart değerler, tolerans, güç değeri; potansiyometre, LDR ve NTC ile ölçme devreleri.',
    dersler: [
      {
        id: 'renk-kodlari', ad: 'Renk kodları ve SMD kodları', sure: 30, kisa: 'Bir direncin değerini üzerine bakarak okumak',
        hedefler: ['Direnç türlerini tanımak', '4 ve 5 bantlı renk kodunu okumak ve yazmak', 'Çarpan ve tolerans bantlarını ayırt etmek', 'SMD dirençlerin kodlarını çözmek'],
        anlatim: h`
<h3>Direnç türleri</h3>
<ul>
<li><b>Karbon film</b>: bej gövdeli, ucuz, genellikle ±%5 toleranslı. Hobi devrelerinde en yaygın olanı.</li>
<li><b>Metal film</b>: çoğu zaman mavi gövdeli, ±%1 toleranslı, daha az gürültülü. Ölçme devrelerinde tercih edilir.</li>
<li><b>Tel sargılı ve taş dirençler</b>: 5 W, 10 W gibi yüksek güçler için.</li>
<li><b>SMD (yüzey montaj)</b>: kart yüzeyine lehimlenen küçük dirençler. 0603, 0805 gibi boyut kodları inç cinsinden ölçüdür: 0805, yaklaşık 0,08 × 0,05 inç (2,0 × 1,25 mm) demektir.</li>
</ul>
<h3>Renk tablosu</h3>
<table><thead><tr><th>Renk</th><th>Rakam</th><th>Çarpan</th><th>Tolerans</th></tr></thead><tbody>${tablo}</tbody></table>
<div class="kutu ipucu"><b>Ezberlemenin kısa yolu</b>Ortadaki renkler gökkuşağı sırasındadır: kırmızı 2, turuncu 3, sarı 4, yeşil 5, mavi 6, mor 7. Başa siyah (0) ve kahverengi (1), sona gri (8) ve beyaz (9) eklenir.</div>
<h3>4 bantlı direnç</h3>
<p>Direnci, tolerans bandı (genellikle altın) sağda kalacak şekilde tut. Tolerans bandı çoğu zaman diğerlerinden biraz uzaktadır; altın ve gümüş hiçbir zaman ilk bant olmaz.</p>
<ol><li>1. bant: ilk rakam</li><li>2. bant: ikinci rakam</li><li>3. bant: çarpan (rakamların arkasına kaç sıfır geleceği)</li><li>4. bant: tolerans</li></ol>
<p>Örnek: sarı, mor, kırmızı, altın → 4, 7 ve ×100 → \(47 \times 100 = 4700\ \Omega = 4{,}7\ \text{k}\Omega\), ±%5.</p>
<h3>5 bantlı direnç</h3>
<p>Hassas (genellikle %1) dirençlerde üç rakam bandı vardır; dördüncü bant çarpan, beşinci bant toleranstır. Örnek: kahverengi, siyah, siyah, kahverengi, kahverengi → \(100 \times 10 = 1\ \text{k}\Omega\), ±%1.</p>
<div data-hesap="renk"></div>
<h3>SMD kodları</h3>
<ul>
<li><b>3 haneli kod</b> (genellikle ±%5): ilk iki hane rakam, üçüncü hane sıfır sayısı. 103 = 10 ve üç sıfır = 10 000 Ω = 10 kΩ.</li>
<li><b>4 haneli kod</b> (±%1): ilk üç hane rakam, sonuncusu sıfır sayısı. 1002 = 100 ve iki sıfır = 10 kΩ.</li>
<li><b>R gösterimi</b>: R ondalık virgülün yerindedir. 4R7 = 4,7 Ω, R10 = 0,1 Ω.</li>
<li><b>EIA-96</b> (±%1, çok küçük dirençlerde): iki rakam bir tablodaki değeri, harf çarpanı gösterir. 01C = 100 × 100 = 10 kΩ.</li>
<li><b>000</b> ya da <b>0</b>: 0 Ω, kart üzerinde köprü (jumper) olarak kullanılır.</li>
</ul>
<div data-hesap="smd"></div>`,
        formuller: [
          { ad: '4 bantlı renk kodu', tex: h`R = (10a + b) \cdot 10^{c}`, degiskenler: [['a, b', '1. ve 2. bandın rakamı', ''], ['c', 'çarpan bandının rakamı (altın: −1, gümüş: −2)', '']] },
          { ad: '5 bantlı renk kodu', tex: h`R = (100a + 10b + c) \cdot 10^{d}`, degiskenler: [['a, b, c', 'ilk üç bandın rakamı', ''], ['d', 'çarpan', '']] },
          { ad: '3 haneli SMD kodu', tex: h`R = (10a + b) \cdot 10^{c}`, degiskenler: [['a\,b\,c', 'koddaki üç rakam', '']], not: '4 haneli kodda ilk üç rakam değer, sonuncusu üstür.' },
        ],
        ornekler: [
          { soru: h`<p>Bantları kahverengi, siyah, turuncu, altın olan direncin değeri ve gerçek değer aralığı nedir?</p>`, adimlar: [h`Kahverengi 1, siyah 0 → 10`, h`Turuncu çarpanı ×1000 → 10 × 1000 = 10 000 Ω = 10 kΩ`, h`Altın ±%5 → 10 kΩ · 0,95 = 9,5 kΩ ile 10 kΩ · 1,05 = 10,5 kΩ arası`], sonuc: '10 kΩ ±%5 (9,5 kΩ ile 10,5 kΩ)' },
          { soru: h`<p>Turuncu, turuncu, kahverengi, altın kaç ohmdur?</p>`, adimlar: [h`Turuncu 3, turuncu 3 → 33`, h`Kahverengi çarpanı ×10 → 330 Ω`], sonuc: '330 Ω ±%5' },
          { soru: h`<p>5 bantlı bir dirençte kırmızı, kırmızı, siyah, kahverengi, kahverengi var. Değeri nedir?</p>`, adimlar: [h`İlk üç bant: 2, 2, 0 → 220`, h`Dördüncü bant çarpan: kahverengi ×10 → 2200 Ω`, h`Beşinci bant tolerans: kahverengi ±%1`], sonuc: '2,2 kΩ ±%1' },
          { soru: h`<p>Kart üzerindeki SMD dirençlerde 472, 4R7 ve 1001 yazıyor. Değerleri nedir?</p>`, adimlar: [h`472: 47 ve iki sıfır → 4700 Ω = 4,7 kΩ`, h`4R7: R virgül yerine → 4,7 Ω`, h`1001: 100 ve bir sıfır → 1000 Ω = 1 kΩ (4 hane: %1)`], sonuc: '4,7 kΩ; 4,7 Ω; 1 kΩ' },
        ],
        odevler: [
          { soru: h`<p>Yeşil, mavi, kırmızı, altın bantlı direnç kaç ohmdur?</p>`, cevap: '5,6 kΩ ±%5', cozum: [h`Yeşil 5, mavi 6 → 56`, h`Kırmızı ×100 → 5600 Ω = 5,6 kΩ`], zorluk: 'kolay' },
          { soru: h`<p>220 Ω'luk ±%5 direncin 4 bantlı renklerini yaz.</p>`, cevap: 'Kırmızı, kırmızı, kahverengi, altın', cozum: [h`220 = 22 × 10`, h`2 → kırmızı, 2 → kırmızı, ×10 → kahverengi, %5 → altın`], zorluk: 'kolay' },
          { soru: h`<p>1 MΩ ve 0,47 Ω için 4 bantlı renkleri yaz.</p>`, cevap: '1 MΩ: kahverengi, siyah, yeşil, altın; 0,47 Ω: sarı, mor, gümüş, altın', cozum: [h`1 MΩ = 1 000 000 = 10 × 10<sup>5</sup> → kahverengi, siyah, çarpan yeşil (×100 k)`, h`0,47 = 47 × 0,01 → sarı, mor, çarpan gümüş (×0,01)`], zorluk: 'orta' },
          { soru: h`<p>SMD kodlarını çöz: 104, 2201, R22, 68R.</p>`, cevap: '100 kΩ; 2,2 kΩ; 0,22 Ω; 68 Ω', cozum: [h`104 → 10 ve dört sıfır = 100 000 Ω`, h`2201 → 220 ve bir sıfır = 2200 Ω`, h`R22 → 0,22 Ω; 68R → 68 Ω`], zorluk: 'orta' },
          { soru: h`<p>Bir arkadaşın bir direnci "altın, kırmızı, mor, sarı" diye okuyor. Ne yanlış yapıyor, doğru değer nedir?</p>`, cevap: 'Direnci ters tutuyor; doğrusu sarı, mor, kırmızı, altın = 4,7 kΩ', cozum: [h`Altın bant ilk bant olamaz; tolerans bandıdır ve sağda olmalı.`, h`Ters çevirince: sarı 4, mor 7, kırmızı ×100 → 4,7 kΩ ±%5`], zorluk: 'orta' },
        ],
        test: [
          { s: 'Renk kodunda kırmızının rakamı kaçtır?', c: ['1', '2', '3', '7'], d: 1, a: 'Siyah 0, kahverengi 1, kırmızı 2.' },
          { s: 'Kahverengi, siyah, kırmızı, altın kaç ohmdur?', c: ['102 Ω', '1 kΩ', '10 kΩ', '100 Ω'], d: 1, a: '10 × 100 = 1000 Ω.' },
          { s: '103 kodlu SMD direnç kaç ohmdur?', c: ['103 Ω', '1 kΩ', '10 kΩ', '100 kΩ'], d: 2, a: '10 ve üç sıfır = 10 000 Ω.' },
          { s: 'Altın bant çarpan olarak kullanılırsa ne anlama gelir?', c: ['×10', '×0,1', '×0,01', '±%5'], d: 1, a: 'Çarpan yerindeki altın ×0,1, gümüş ×0,01 demektir; tolerans yerinde ise altın ±%5\'tir.' },
        ],
      },
      {
        id: 'standart-degerler', ad: 'Standart değerler, tolerans ve güç değeri', sure: 30, kisa: 'Hesapladığın değeri gerçek bir parçaya çevirmek',
        hedefler: ['E12 ve E24 serilerinin neden böyle olduğunu anlamak', 'Hesaplanan değeri doğru yöne yuvarlamak', 'Toleransın sonuca etkisini en kötü durumla hesaplamak', 'Güç değerini ve seri, paralel ara değerleri seçmek'],
        anlatim: h`
<p>Hesapla 4,5 kΩ bulduğunda piyasada 4,5 kΩ'luk direnç bulamazsın. Üreticiler her değeri değil, <b>standart serilerdeki</b> değerleri üretir.</p>
<h3>E serileri</h3>
<p>Değerler logaritmik aralıklarla seçilir: her değer bir öncekinin yaklaşık aynı katıdır. E12 serisinde her onluk aralıkta 12 değer vardır ve oran \(10^{1/12} \approx 1{,}21\)'dir. Böylece ±%10 toleranslı dirençlerin aralıkları birbirine değer ve arada boşluk kalmaz.</p>
<table><thead><tr><th>Seri</th><th>Tolerans</th><th>Bir onluktaki değerler</th></tr></thead><tbody>
<tr><td>E6</td><td>±%20</td><td>10, 15, 22, 33, 47, 68</td></tr>
<tr><td>E12</td><td>±%10</td><td>10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82</td></tr>
<tr><td>E24</td><td>±%5</td><td>E12 değerleri ile 11, 13, 16, 20, 24, 30, 36, 43, 51, 62, 75, 91</td></tr>
<tr><td>E96</td><td>±%1</td><td>100, 102, 105, 107, ... (96 değer)</td></tr></tbody></table>
<p>Aynı rakamlar her onlukta tekrar eder: 4,7 Ω, 47 Ω, 470 Ω, 4,7 kΩ, 47 kΩ hepsi standarttır.</p>
<h3>Hangi yöne yuvarlamalı?</h3>
<ul><li><b>Akım sınırlarken</b> (LED, transistör beyzi): bir <b>üstteki</b> değeri seç; akım biraz azalır, güvenli taraftır. Transistörü doyuma sokmak gibi "en az şu kadar akım" gereken yerlerde tersine bir alttakini seçersin.</li>
<li><b>Gerilim bölücüde</b>: oranı en iyi koruyan değeri seç; gerekirse iki direnci birlikte değiştir.</li></ul>
<div data-hesap="eseri"></div>
<h3>Tolerans</h3>
<p>±%5'lik 1 kΩ direnç 950 Ω ile 1050 Ω arasında herhangi bir değerde olabilir. Çoğu devrede önemsizdir, ama bir gerilim bölücüde iki direncin de ters yönde sapması çıkışı en çok etkiler. Buna <b>en kötü durum</b> hesabı denir: üst direnç en büyük, alt direnç en küçükken çıkış en düşük; tersinde en yüksek olur.</p>
<h3>Güç değeri</h3>
<p>Direncin ısıya çevirdiği güç \(P = I^2 R\)'dir. Seçeceğin güç değeri bunun en az iki katı olmalıdır. Sıcak bir kutunun içinde dirençler daha az güç taşıyabilir; datasheet'lerde bu, sıcaklık arttıkça güç değerinin düşürülmesi (derating) eğrisiyle verilir. 1/4 W dirençler kabaca 25 mm ölçüsündeyken 1 W'lık bir direnç gözle görülür derecede büyüktür; 5 W ve üstü için seramik gövdeli taş dirençler kullanılır.</p>
<h3>Seri ve paralel ile ara değer</h3>
<p>Elindeki dirençlerle olmayan bir değer gerekiyorsa birleştirebilirsin: iki tane 4,7 kΩ seri 9,4 kΩ, paralel 2,35 kΩ eder. Büyük bir dirence paralel bağlanan çok daha büyük bir direnç, değerde ince ayar yapar.</p>`,
        formuller: [
          { ad: 'E serisinde ardışık değerlerin oranı', tex: h`k = 10^{1/n}`, degiskenler: [['n', 'serideki değer sayısı (12, 24, 96)', '']], not: 'E12 için k ≈ 1,21; E24 için k ≈ 1,10.' },
          { ad: 'Tolerans aralığı', tex: h`R_{min} = R\,(1 - t), \quad R_{maks} = R\,(1 + t)`, degiskenler: [['t', 'tolerans (%5 için 0,05)', '']] },
          { ad: 'Güç değeri seçimi', tex: h`P_{direnç} \ge 2 \cdot I^2 R`, degiskenler: [['P_{direnç}', 'seçilecek direncin güç değeri', 'W']] },
        ],
        ornekler: [
          { soru: h`<p>Hesapla 4,5 kΩ buldun. E12, E24 ve E96 serilerinde hangi değeri seçersin?</p>`, adimlar: [h`E12: 3,9 ile 4,7 kΩ arasında; en yakın 4,7 kΩ (%4,4 fark)`, h`E24: 4,3 ile 4,7 kΩ arasında; en yakın yine 4,7 kΩ`, h`E96: 4,42 ile 4,53 kΩ arasında; en yakın 4,53 kΩ (%0,7 fark)`], sonuc: 'E12 ve E24: 4,7 kΩ; E96: 4,53 kΩ' },
          { soru: h`<p>±%5'lik 1 kΩ direnç 5 V'a bağlanıyor. Akım hangi aralıkta olabilir?</p>`, adimlar: [h`Direnç aralığı: 950 Ω ile 1050 Ω`, h`En büyük akım: 5 / 950 = 5,26 mA; en küçük: 5 / 1050 = 4,76 mA`], sonuc: '4,76 mA ile 5,26 mA arası' },
          { baslik: 'En kötü durum', soru: h`<p>5 V'luk bir bölücüde R1 = R2 = 10 kΩ ve ikisi de ±%5. Çıkış hangi aralıkta olabilir?</p>`, adimlar: [h`Nominal çıkış 2,5 V`, h`En düşük çıkış: R1 en büyük (10,5 kΩ), R2 en küçük (9,5 kΩ) → 5 · 9,5 / 20 = 2,375 V`, h`En yüksek çıkış: R1 = 9,5 kΩ, R2 = 10,5 kΩ → 5 · 10,5 / 20 = 2,625 V`], sonuc: '2,375 V ile 2,625 V arası (±%5)' },
          { soru: h`<p>47 Ω'luk bir dirençten 100 mA geçiyor. Kaç watt'lık direnç seçmelisin?</p>`, adimlar: [h`P = I² · R = 0,1² · 47 = 0,47 W`, h`İki katı 0,94 W → 1 W direnç`], sonuc: '1 W' },
        ],
        odevler: [
          { soru: h`<p>Hesapla 2,6 kΩ buldun. E12 ve E24 serilerinde bir alttaki ve bir üstteki değerler nedir? Hangisi en yakın?</p>`, cevap: 'E12: 2,2 ve 2,7 kΩ; E24: 2,4 ve 2,7 kΩ; en yakın 2,7 kΩ', cozum: [h`E12 dizisi: ..., 22, 27, ... → 2,2 kΩ ve 2,7 kΩ`, h`E24 dizisi: ..., 24, 27, ... → 2,4 kΩ ve 2,7 kΩ`, h`2,7 − 2,6 = 0,1; 2,6 − 2,4 = 0,2 → en yakın 2,7 kΩ`], zorluk: 'kolay' },
          { soru: h`<p>±%10'luk 2,2 kΩ direncin gerçek değeri hangi aralıktadır?</p>`, cevap: '1,98 kΩ ile 2,42 kΩ', cozum: [h`2,2 · 0,9 = 1,98 kΩ; 2,2 · 1,1 = 2,42 kΩ`], zorluk: 'kolay' },
          { soru: h`<p>220 Ω'luk direnç doğrudan 9 V'luk bir pile bağlanıyor. Kaç watt'lık direnç gerekir?</p>`, cevap: '1 W', cozum: [h`P = V² / R = 81 / 220 = 0,368 W`, h`İki katı 0,74 W; bunu karşılayan standart değer 1 W`], zorluk: 'orta' },
          { soru: h`<p>Elinde yalnızca 10 kΩ dirençler var. 5 kΩ, 20 kΩ ve 15 kΩ'u nasıl elde edersin?</p>`, cevap: '5 kΩ: iki paralel; 20 kΩ: iki seri; 15 kΩ: bir direnç ile iki paralel direncin serisi', cozum: [h`10 ∥ 10 = 5 kΩ`, h`10 + 10 = 20 kΩ`, h`10 + (10 ∥ 10) = 15 kΩ (üç direnç)`], zorluk: 'orta' },
          { soru: h`<p>5 V'tan 3,3 V almak için R1 = 1,8 kΩ, R2 = 3,3 kΩ (ikisi de ±%5) kullanılıyor. Nominal çıkışı ve en kötü durum aralığını bul.</p>`, cevap: 'Nominal 3,24 V; aralık yaklaşık 3,12 V ile 3,35 V', cozum: [h`Nominal: 5 · 3,3 / 5,1 = 3,235 V`, h`En düşük: R1 = 1,89 kΩ, R2 = 3,135 kΩ → 5 · 3,135 / 5,025 = 3,119 V`, h`En yüksek: R1 = 1,71 kΩ, R2 = 3,465 kΩ → 5 · 3,465 / 5,175 = 3,348 V`, h`Daha dar bir aralık için ±%1 dirençler kullanılır.`], zorluk: 'zor' },
        ],
        test: [
          { s: 'E12 serisinde 4,7\'den sonra hangi değer gelir?', c: ['5,0', '5,1', '5,6', '6,8'], d: 2, a: 'E12: ..., 3,9, 4,7, 5,6, 6,8, ... (5,1 E24\'te vardır).' },
          { s: '±%5\'lik 1 kΩ direncin en büyük olası değeri nedir?', c: ['1005 Ω', '1050 Ω', '1500 Ω', '1100 Ω'], d: 1, a: '1000 · 1,05 = 1050 Ω.' },
          { s: 'Bir direnç 0,3 W harcayacak. Hangi güç değeri uygundur?', c: ['1/4 W', '1/2 W', '1 W', '1/8 W'], d: 2, a: 'İki kat payla 0,6 W gerekir; 1/2 W yetmez, 1 W seçilir.' },
        ],
      },
      {
        id: 'ayarli-direncler', ad: 'Potansiyometre, LDR ve NTC', sure: 35, kisa: 'Ayarlanan ve ortama göre değişen dirençlerle ölçme',
        hedefler: ['Potansiyometreyi ayarlı bölücü ve ayarlı direnç olarak bağlamak', 'LDR ile ışığı, NTC ile sıcaklığı gerilime çevirmek', 'NTC direncinden sıcaklığı B katsayısı formülüyle hesaplamak', 'Mikrodenetleyici ADC değerini gerilime çevirmek'],
        anlatim: h`
<h3>Potansiyometre</h3>
<p>Potansiyometrenin üç bacağı vardır: iki dış uç arasında sabit bir direnç bulunur, ortadaki bacak (sürgü) bu direnç üzerinde kayar. İki şekilde bağlanır:</p>
<ul><li><b>Ayarlı gerilim bölücü</b>: dış uçlar beslemeye ve toprağa, çıkış orta bacaktan alınır. Sürgü konumu \(k\) (0 ile 1 arası) ise çıkış \(V_{giriş} \cdot k\) olur. Mikrodenetleyiciyle bir ayar okumak için kullanılan bağlantı budur.</li>
<li><b>Ayarlı direnç (reosta)</b>: bir dış uç ile orta bacak kullanılır. Akımı ya da bir zamanlamayı ayarlamak için.</li></ul>
<figure data-devre="pot-bolucu"></figure>
<p>Doğrusal potansiyometrelerde (B tipi) direnç sürgü açısıyla orantılı değişir. Logaritmik olanlar (A tipi) kulağımızın sese duyarlılığına uygun olduğu için ses ayarında kullanılır.</p>
<h3>LDR: ışığa duyarlı direnç</h3>
<p>LDR üzerine düşen ışık arttıkça direnci azalır: karanlıkta yüzlerce kΩ ile birkaç MΩ, aydınlıkta birkaç kΩ. Sabit bir dirençle gerilim bölücü kurulur. LDR üstte, sabit direnç altta ise ışık arttıkça çıkış gerilimi yükselir; yerlerini değiştirirsen tersi olur. Karanlıkta yanan bir sokak lambası devresi bu fikre dayanır.</p>
<h3>NTC termistör</h3>
<p>NTC (negatif sıcaklık katsayılı) termistörün direnci sıcaklık arttıkça azalır. Üzerinde iki değer yazar: 25 °C'deki direnci (örneğin 10 kΩ) ve <b>B katsayısı</b> (örneğin 3950 K). Direnç ile sıcaklık arasındaki ilişki doğrusal değildir; yaklaşık olarak:</p>
\[ R_T = R_{25} \cdot e^{\,B\left(\frac{1}{T} - \frac{1}{T_{25}}\right)} \]
<p>Burada sıcaklıklar <b>kelvin</b> cinsindendir: \(T = \theta + 273{,}15\). Ölçtüğün dirençten sıcaklığı bulmak için formül ters çevrilir: \(\dfrac{1}{T} = \dfrac{1}{T_{25}} + \dfrac{1}{B}\ln\dfrac{R_T}{R_{25}}\).</p>
<div class="kutu ipucu"><b>Sabit direnci seçmek</b>Bölücüdeki sabit direnci, sensörün ölçmek istediğin aralığın ortasındaki değerine eşit seçersen en iyi hassasiyeti alırsın. 10 kΩ NTC ile oda sıcaklığı civarı ölçüyorsan sabit direnç de 10 kΩ olsun.</div>
<h3>ADC ile okumak</h3>
<p>Mikrodenetleyicinin analog dijital çeviricisi (ADC) girişteki gerilimi bir sayıya çevirir. 10 bitlik bir ADC 0 ile 1023, 12 bitlik bir ADC 0 ile 4095 arası değer verir. Okunan değer \(n\) ise gerilim \(V = n \cdot V_{ref} / (2^N - 1)\)'dir. Gerilimden bölücü formülüyle sensör direncine, oradan da ışığa ya da sıcaklığa geçersin.</p>`,
        formuller: [
          { ad: 'Potansiyometre çıkışı', tex: h`V_{çıkış} = V_{giriş} \cdot k`, degiskenler: [['k', 'sürgünün topraklı uçtan konumu (0 ile 1)', '']] },
          { ad: 'NTC direnci (B denklemi)', tex: h`R_T = R_{25}\, e^{\,B\left(\frac{1}{T} - \frac{1}{T_{25}}\right)}`, degiskenler: [['R_{25}', '25 °C\'deki direnç', 'Ω'], ['B', 'B katsayısı', 'K'], ['T, T_{25}', 'sıcaklık ve 298,15 K', 'K']] },
          { ad: 'NTC direncinden sıcaklık', tex: h`\frac{1}{T} = \frac{1}{T_{25}} + \frac{1}{B}\ln\frac{R_T}{R_{25}}`, degiskenler: [['T', 'bulunan sıcaklık', 'K']], not: '°C için 273,15 çıkar.' },
          { ad: 'ADC değerinden gerilim', tex: h`V = n \cdot \frac{V_{ref}}{2^N - 1}`, degiskenler: [['n', 'okunan sayı', ''], ['N', 'ADC bit sayısı', ''], ['V_{ref}', 'referans gerilimi', 'V']] },
        ],
        ornekler: [
          { soru: h`<p>10 kΩ'luk potansiyometre 5 V ile toprak arasına bağlı. Sürgü topraklı uçtan %30 konumunda. Çıkış kaç volttur?</p>`, adimlar: [h`V<sub>çıkış</sub> = 5 V · 0,3 = 1,5 V`, h`Potansiyometreden geçen akım sürgü konumundan bağımsızdır: 5 / 10k = 0,5 mA`], sonuc: '1,5 V' },
          { soru: h`<p>5 V'luk bölücüde LDR üstte, 10 kΩ altta. LDR karanlıkta 200 kΩ, aydınlıkta 5 kΩ oluyor. Çıkış hangi aralıkta değişir?</p>`, adimlar: [h`Karanlık: 5 · 10 / (200 + 10) = 0,238 V`, h`Aydınlık: 5 · 10 / (5 + 10) = 3,33 V`], sonuc: 'Karanlıkta yaklaşık 0,24 V, aydınlıkta 3,33 V' },
          { baslik: 'NTC ile sıcaklık', soru: h`<p>10 kΩ (25 °C), B = 3950 K bir NTC'nin direnci 5 kΩ ölçülüyor. Sıcaklık kaç °C'dir?</p>`, adimlar: [h`1 / T<sub>25</sub> = 1 / 298,15 = 0,0033540`, h`ln(5 / 10) = −0,6931; bölü 3950 = −0,0001755`, h`1 / T = 0,0033540 − 0,0001755 = 0,0031785 → T = 314,6 K`, h`θ = 314,6 − 273,15 = 41,5 °C`], sonuc: 'Yaklaşık 41,5 °C' },
        ],
        odevler: [
          { soru: h`<p>10 kΩ'luk bir potansiyometre 12 V'a bağlı, sürgü topraklı uçtan 3/4 konumunda. Çıkış gerilimi ve potansiyometreden geçen akım nedir?</p>`, cevap: '9 V; 1,2 mA', cozum: [h`V = 12 · 0,75 = 9 V`, h`I = 12 V / 10 kΩ = 1,2 mA`], zorluk: 'kolay' },
          { soru: h`<p>3,3 V'luk bölücüde LDR üstte, 4,7 kΩ altta. LDR aydınlıkta 1 kΩ, karanlıkta 100 kΩ. Çıkışları bul.</p>`, cevap: 'Aydınlık ≈ 2,72 V; karanlık ≈ 0,15 V', cozum: [h`Aydınlık: 3,3 · 4,7 / 5,7 = 2,72 V`, h`Karanlık: 3,3 · 4,7 / 104,7 = 0,148 V`], zorluk: 'kolay' },
          { soru: h`<p>10 kΩ, B = 3950 K NTC'nin 0 °C'deki direnci kaçtır?</p>`, cevap: 'Yaklaşık 33,6 kΩ', cozum: [h`T = 273,15 K; 1/T − 1/T<sub>25</sub> = 0,0036610 − 0,0033540 = 0,0003070`, h`B ile çarp: 3950 · 0,0003070 = 1,2125`, h`R = 10 kΩ · e^1,2125 = 10 kΩ · 3,362 = 33,6 kΩ`], zorluk: 'orta' },
          { soru: h`<p>10 bitlik ADC, referans 3,3 V. Okunan değer 512 ise girişteki gerilim kaçtır?</p>`, cevap: 'Yaklaşık 1,65 V', cozum: [h`V = 512 · 3,3 / 1023 = 1,652 V`], zorluk: 'kolay' },
          { soru: h`<p>3,3 V'luk bölücüde 10 kΩ sabit direnç üstte, 10 kΩ (B = 3950 K) NTC altta. 10 bitlik ADC 700 okuyor. Sıcaklık kaç °C'dir?</p>`, cevap: 'Yaklaşık 8,6 °C', cozum: [h`Gerilim: 700 · 3,3 / 1023 = 2,258 V`, h`NTC alttaysa V = 3,3 · R<sub>NTC</sub> / (10k + R<sub>NTC</sub>) → R<sub>NTC</sub> = 10k · V / (3,3 − V) = 10k · 2,258 / 1,042 = 21,7 kΩ`, h`1/T = 0,0033540 + ln(2,167) / 3950 = 0,0033540 + 0,0001958 = 0,0035498`, h`T = 281,7 K → 8,6 °C`], zorluk: 'zor' },
        ],
        test: [
          { s: 'LDR\'nin üzerine düşen ışık artınca direnci ne olur?', c: ['Artar', 'Azalır', 'Değişmez', 'Sıfır olur'], d: 1, a: 'Işık arttıkça daha çok yük taşıyıcı serbest kalır, direnç düşer.' },
          { s: 'NTC termistör ısınınca direnci ne olur?', c: ['Artar', 'Azalır', 'Önce artar sonra azalır', 'Değişmez'], d: 1, a: 'Negatif sıcaklık katsayısı: sıcaklık artınca direnç azalır.' },
          { s: 'Potansiyometreyi ayarlı gerilim bölücü olarak kullanırken çıkış hangi bacaktan alınır?', c: ['Soldaki dış bacak', 'Ortadaki bacak (sürgü)', 'Sağdaki dış bacak', 'Gövde'], d: 1, a: 'Dış uçlar beslemeye ve toprağa bağlanır, sürgü çıkıştır.' },
        ],
      },
    ],
  });
})();
