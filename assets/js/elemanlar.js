/* Devre Atölyesi: devre elemanları ansiklopedisi */
(function () {
  'use strict';
  const DA = window.DA;
  const esc = DA.esc;
  const DIP8 = '<svg class="sema" viewBox="0 0 140 96" aria-hidden="true"><rect class="parca-cizim" x="35" y="8" width="70" height="80" rx="4"/><path class="parca-cizim" d="M62 8a8 8 0 0 0 16 0"/>' +
    [18, 36, 54, 72].map((y) => '<path class="parca-cizim" d="M18 ' + (y + 6) + 'H35M105 ' + (y + 6) + 'H122"/>').join('') + '<text class="ic" x="70" y="54" text-anchor="middle">555</text></svg>';

  DA.elemanlar = [
    {
      id: 'direnc', ad: 'Direnç', alt: 'Resistor', tip: 'R', kat: 'Pasif',
      ne: 'Akıma karşı koyar ve üzerinden geçen akımla orantılı bir gerilim düşümü oluşturur. Akımı sınırlamak, gerilimi bölmek ve bir girişi belli bir seviyeye çekmek için kullanılır.',
      param: [['Direnç', 'Ohm (Ω) cinsinden değer; renk koduyla ya da SMD koduyla yazılır.'], ['Tolerans', 'Gerçek değerin yazılı değerden ne kadar sapabileceği: %5, %1 gibi.'], ['Güç değeri', 'Isınmadan harcayabileceği en büyük güç: 1/4 W, 1/2 W, 1 W.']],
      parcalar: [['Karbon film 1/4 W', '%5 tolerans, genel amaçlı, ucuz'], ['Metal film 1/4 W', '%1 tolerans, daha az gürültü, ölçme devreleri için'], ['SMD 0603 / 0805', 'Kart üzerine lehimlenen küçük dirençler; güç 0,1 ile 0,125 W']],
      dikkat: ['Güç değerini hesapla: P = I² · R. Hesaplanan gücün en az iki katı güçte direnç seç.', 'Renk kodunu okurken tolerans bandı (genellikle altın) sağda olacak şekilde tut.'],
      ders: [['direnc', 'renk-kodlari'], ['temel', 'ohm-yasasi']],
    },
    {
      id: 'potansiyometre', ad: 'Potansiyometre ve trimpot', alt: 'Potentiometer', tip: 'POT', kat: 'Pasif',
      ne: 'Üç bacaklı ayarlı dirençtir. İki uç arasında sabit bir direnç vardır; orta bacak (sürgü) bu direnç üzerinde kayar. Ses ayarı, ayarlanabilir gerilim bölücü ve kalibrasyon için kullanılır.',
      param: [['Toplam direnç', '1 kΩ, 10 kΩ, 100 kΩ gibi.'], ['Eğri', 'Doğrusal (B, lineer) ya da logaritmik (A, ses için).'], ['Tür', 'Döner pot (panelde), trimpot (kart üstünde, tornavidayla ayar).']],
      parcalar: [['10 kΩ doğrusal pot', 'Mikrodenetleyici analog girişine ayar okumak için en yaygın değer'], ['3296 trimpot', 'Çok turlu, hassas kalibrasyon için']],
      dikkat: ['Sürgüyü bir uca dayayıp akım geçirirsen sürgü direnci sıfıra yaklaşır; seri bir direnç koymak güvenlidir.'],
      ders: [['direnc', 'ayarli-direncler'], ['temel', 'gerilim-bolucu']],
    },
    {
      id: 'ldr-ntc', ad: 'LDR ve NTC termistör', alt: 'Light dependent resistor, thermistor', tip: 'R', kat: 'Pasif',
      ne: 'Değeri ortama göre değişen dirençlerdir. LDR ışık arttıkça, NTC termistör sıcaklık arttıkça direnç düşürür. Bir sabit dirençle gerilim bölücü kurularak ışık ya da sıcaklık bir gerilime çevrilir.',
      param: [['LDR', 'Karanlıkta yüzlerce kΩ ile MΩ, aydınlıkta birkaç kΩ ya da daha az.'], ['NTC', '25 °C\'deki değer (örneğin 10 kΩ) ve B katsayısı (örneğin 3950 K).'], ['PTC', 'Sıcaklık arttıkça direnci artar; kendini sıfırlayan sigorta olarak da kullanılır.']],
      parcalar: [['GL5528 LDR', 'Aydınlıkta yaklaşık 10 ile 20 kΩ'], ['10 kΩ NTC, B = 3950', 'Sıcaklık ölçümünde en yaygın değer']],
      dikkat: ['NTC doğrusal değildir; sıcaklığı hesaplamak için B katsayısı formülü ya da tablo gerekir.'],
      ders: [['direnc', 'ayarli-direncler']],
    },
    {
      id: 'seramik-kondansator', ad: 'Seramik ve film kondansatör', alt: 'Ceramic, film capacitor', tip: 'C', kat: 'Pasif',
      ne: 'Elektrik yükünü iki iletken plaka arasında depolar. DC\'yi geçirmez, değişen sinyali geçirir. Besleme hatlarındaki gürültüyü süzmek (dekuplaj), zamanlama ve filtre devrelerinde kullanılır.',
      param: [['Kapasite', 'pF, nF ya da µF; üzerinde 104 gibi kodla yazılır (104 = 100 nF).'], ['Çalışma gerilimi', 'Üzerine uygulanabilecek en büyük gerilim.'], ['Dielektrik', 'C0G/NP0 kararlıdır; X7R, Y5V gibi türlerin değeri gerilim ve sıcaklıkla değişir.']],
      parcalar: [['100 nF (104) seramik', 'Her entegrenin besleme bacağına yakın konan dekuplaj kondansatörü'], ['22 pF C0G', 'Kristal osilatör kondansatörü']],
      dikkat: ['Seramik kondansatörlerin polaritesi yoktur.', 'X7R bir kondansatörün kapasitesi, anma gerilimine yakın DC altında yarıya kadar düşebilir.'],
      ders: [['kondansator-bobin', 'kondansator-temelleri']],
    },
    {
      id: 'elektrolitik', ad: 'Elektrolitik kondansatör', alt: 'Electrolytic capacitor', tip: 'CE', kat: 'Pasif',
      ne: 'Küçük hacimde büyük kapasite sağlar (µF ile mF arası). Besleme filtrelerinde, doğrultucu çıkışında ve enerji depolamada kullanılır. Kutupludur: artı ve eksi ucu vardır.',
      param: [['Kapasite', 'Üzerinde doğrudan yazar: 470 µF gibi.'], ['Çalışma gerilimi', 'En az devredeki gerilimin 1,25 ile 1,5 katı seçilir.'], ['ESR', 'İç seri direnç; anahtarlamalı güç kaynaklarında düşük ESR önemlidir.']],
      parcalar: [['470 µF 25 V', 'Doğrultucu ve besleme filtresi'], ['10 µF 16 V', 'Regülatör çıkışı']],
      dikkat: ['Ters bağlanırsa ısınır, şişer ve patlayabilir. Gövdedeki şerit eksi ucu gösterir.', 'Gerilim değerini aşma; sınırın altında kal.'],
      ders: [['kondansator-bobin', 'kondansator-temelleri'], ['diyotlar', 'dogrultucular']],
    },
    {
      id: 'bobin', ad: 'Bobin (indüktör)', alt: 'Inductor', tip: 'L', kat: 'Pasif',
      ne: 'Akımı manyetik alanda depolar ve akımdaki ani değişime karşı koyar. Anahtarlamalı güç kaynaklarında, filtrelerde ve röle, motor gibi elemanların sargılarında karşımıza çıkar.',
      param: [['Endüktans', 'Henry (H); çoğu zaman µH ya da mH.'], ['Doyma akımı', 'Bu akımın üstünde endüktans hızla düşer.'], ['DC direnci (DCR)', 'Telin kendi direnci; ısınmayı belirler.']],
      parcalar: [['10 µH güç bobini', 'Buck dönüştürücü çıkışı'], ['Ferrit boncuk', 'Yüksek frekanslı gürültüyü süzer']],
      dikkat: ['Bobin akımı aniden kesilirse çok yüksek ters gerilim oluşur; röle ve motor sargılarına paralel serbest geçiş diyotu konur.'],
      ders: [['kondansator-bobin', 'bobin-ve-ac']],
    },
    {
      id: 'diyot', ad: 'Diyot', alt: 'Diode (rectifier, signal, Schottky)', tip: 'D', kat: 'Yarı iletken',
      ne: 'Akımı tek yönde geçirir: anottan katoda. İletimdeyken üzerinde yaklaşık 0,7 V (Schottky\'de 0,2 ile 0,4 V) düşer. Doğrultma, ters polarite koruması ve bobin sargılarını korumak için kullanılır.',
      param: [['İletim gerilimi (VF)', 'İletimdeyken düşen gerilim.'], ['En büyük akım (IF)', 'Sürekli taşıyabileceği akım.'], ['Ters gerilim (VRRM)', 'Kırılmadan dayanabileceği ters gerilim.']],
      parcalar: [['1N4007', '1 A, 1000 V; şebeke doğrultucuları'], ['1N4148', 'Küçük sinyal diyotu: 100 V, birkaç yüz mA, çok hızlı'], ['1N5819 (Schottky)', '1 A, 40 V, düşük iletim gerilimi (yaklaşık 0,4 V)']],
      dikkat: ['Gövdedeki çizgi katodu gösterir.', 'Schottky diyotların ters kaçak akımı daha büyüktür; sıcakta artar.'],
      ders: [['diyotlar', 'diyot-temelleri']],
    },
    {
      id: 'led', ad: 'LED', alt: 'Light emitting diode', tip: 'LED', kat: 'Yarı iletken',
      ne: 'Işık yayan diyottur. İletim gerilimi rengine göre değişir: kırmızı yaklaşık 2 V, mavi ve beyaz yaklaşık 3 V. Akımı mutlaka bir dirençle ya da akım kaynağıyla sınırlanmalıdır.',
      param: [['İletim gerilimi', 'Kırmızı 1,8 ile 2,2 V; yeşil 2 ile 3,2 V; mavi ve beyaz 2,8 ile 3,4 V.'], ['Akım', 'Gösterge LED\'leri için 2 ile 20 mA. Datasheet\'teki en büyük değeri aşma.'], ['Bacaklar', 'Uzun bacak anot (+), kısa bacak ve gövdedeki düz kenar katot (−).']],
      parcalar: [['5 mm kırmızı LED', '20 mA en büyük sürekli akım (tipik)'], ['WS2812B', 'Kendi sürücüsü olan adreslenebilir RGB LED']],
      dikkat: ['LED\'i dirençsiz doğrudan beslemeye bağlama; akım sınırsız artar ve LED yanar.', 'Paralel LED\'lerin her birine ayrı direnç koy.'],
      ders: [['diyotlar', 'led-ve-on-direnc']],
    },
    {
      id: 'zener', ad: 'Zener diyot', alt: 'Zener diode', tip: 'Z', kat: 'Yarı iletken',
      ne: 'Ters yönde belirli bir gerilimde (zener gerilimi) iletime geçer ve bu gerilimi sabit tutmaya çalışır. Basit regülatör, referans gerilimi ve aşırı gerilim koruması için kullanılır.',
      param: [['Zener gerilimi (VZ)', '3,3 V, 5,1 V, 12 V gibi standart değerler.'], ['Güç değeri', '0,5 W ya da 1 W yaygındır.'], ['Dinamik direnç', 'Akım değiştikçe gerilimin ne kadar oynadığını gösterir.']],
      parcalar: [['1N4733A', '5,1 V, 1 W'], ['BZX55C5V1', '5,1 V, 0,5 W']],
      dikkat: ['Zener mutlaka seri bir dirençle kullanılır.', 'Ters bağlanması gerekir: katot artı tarafa.'],
      ders: [['diyotlar', 'zener-diyot']],
    },
    {
      id: 'npn', ad: 'NPN transistör', alt: 'NPN bipolar junction transistor', tip: 'NPN', kat: 'Yarı iletken',
      ne: 'Beyzden emitere akan küçük bir akım, kolektörden emitere akan β kat büyük bir akımı kontrol eder. Anahtar olarak yükü toprak tarafından keser (alçak taraf), yükselteç olarak küçük sinyalleri büyütür.',
      param: [['VCEO', 'Kolektör ile emiter arasındaki en büyük gerilim.'], ['IC', 'En büyük kolektör akımı.'], ['hFE (β)', 'Akım kazancı; parçadan parçaya geniş aralıkta değişir.'], ['VCE(sat)', 'Doyumdayken kolektör ile emiter arasında kalan gerilim (0,1 ile 0,3 V).']],
      parcalar: [['BC547', '45 V, 100 mA, küçük sinyal'], ['2N2222A', '40 V, 600 mA, genel amaçlı anahtar'], ['BD139', '80 V, 1,5 A, orta güç'], ['TIP120 (Darlington)', '60 V, 5 A, kazanç yaklaşık 1000; doyum gerilimi 1 ile 2 V']],
      dikkat: ['Bacak sırası parçaya göre değişir (BC547: C B E, 2N2222 TO-92: E B C). Her zaman datasheet\'e bak.', 'Beyze mutlaka bir direnç koy; doğrudan 5 V bağlamak transistörü ve sürücü pini yakar.'],
      ders: [['bjt', 'bjt-yapisi'], ['bjt', 'transistorle-anahtarlama']],
    },
    {
      id: 'pnp', ad: 'PNP transistör', alt: 'PNP bipolar junction transistor', tip: 'PNP', kat: 'Yarı iletken',
      ne: 'NPN\'in tersidir: akım emiterden girer, beyzden çıkan küçük akım kolektör akımını kontrol eder. Yükü artı tarafından anahtarlamak (yüksek taraf) için kullanılır. Beyz emiterden yaklaşık 0,7 V aşağı çekilince iletime geçer.',
      param: [['VCEO, IC, hFE', 'NPN ile aynı anlamda; gerilim ve akım yönleri terstir.'], ['Kapatma', 'Beyz emiter gerilimine çekilirse transistör kesime gider.']],
      parcalar: [['BC557', '45 V, 100 mA'], ['2N2907A', '60 V, 600 mA'], ['BD140', '80 V, 1,5 A']],
      dikkat: ['Emiter gerilimi sürücü pininin geriliminden yüksekse (örneğin 12 V yük, 3,3 V mikrodenetleyici) PNP\'yi doğrudan pinle kapatamazsın; araya bir NPN koy.'],
      ders: [['bjt', 'bjt-yapisi'], ['bjt', 'transistorle-anahtarlama']],
    },
    {
      id: 'nmos', ad: 'N-kanal MOSFET', alt: 'N-channel MOSFET', tip: 'NMOS', kat: 'Yarı iletken',
      ne: 'Kapı (gate) ile kaynak (source) arasındaki gerilim eşiği geçince drain ile source arasında çok küçük bir direnç (RDS(on)) oluşur. Kapı neredeyse akım çekmez. Büyük akımları alçak taraftan anahtarlamak için ilk tercihtir.',
      param: [['VDS', 'Drain ile source arasındaki en büyük gerilim.'], ['ID', 'En büyük drain akımı (soğutmaya bağlıdır).'], ['VGS(th)', 'Eşik gerilimi: kanalın açılmaya başladığı gerilim. Tam iletim için daha yüksek gerilim gerekir.'], ['RDS(on)', 'İletimdeki direnç; hangi VGS için verildiğine bak.']],
      parcalar: [['IRLZ44N', '55 V, 47 A, 4,5 ile 5 V kapıda iyi iletir (logic level)'], ['IRF540N', '100 V, 33 A; tam iletim için 10 V kapı ister'], ['AO3400 (SOT-23)', '30 V, 5 A civarı, 2,5 V kapıyla bile iletir'], ['2N7000 ve BSS138', 'Küçük sinyal MOSFET\'leri; seviye dönüştürme, LED sürme']],
      dikkat: ['Kapıyı boşta bırakma; 10 ile 100 kΩ\'luk bir direnci kapıdan source\'a koy.', '3,3 V ile süreceksen datasheet\'te RDS(on) değeri 2,5 ya da 4,5 V için verilmiş bir MOSFET seç.'],
      ders: [['mosfet', 'mosfet-yapisi'], ['mosfet', 'n-mosfet-anahtar']],
    },
    {
      id: 'pmos', ad: 'P-kanal MOSFET', alt: 'P-channel MOSFET', tip: 'PMOS', kat: 'Yarı iletken',
      ne: 'Kapı, source geriliminden eşik kadar aşağı çekilince iletir. Yükü artı tarafından anahtarlamak (yüksek taraf) ve ters polarite koruması için kullanılır.',
      param: [['VGS(th)', 'Negatiftir: −1 ile −4 V arası.'], ['VGS en büyük', 'Çoğu MOSFET\'te ±20 V; 24 V gibi gerilimlerde kapıyı bir zener ya da bölücüyle koru.']],
      parcalar: [['IRF9540N', '−100 V, −23 A, tam iletim için −10 V kapı'], ['AO3401 (SOT-23)', '−30 V, −4 A civarı, logic level'], ['Si2301 (SOT-23)', '−20 V, birkaç amper, küçük yükler için']],
      dikkat: ['N-kanala göre aynı boyutta RDS(on) genellikle daha büyüktür.', 'Gövde diyotu drain\'den source\'a doğru iletir; bağlantı yönü önemlidir.'],
      ders: [['mosfet', 'p-mosfet-yuksek-taraf']],
    },
    {
      id: 'opamp', ad: 'İşlemsel yükselteç (op-amp)', alt: 'Operational amplifier', tip: 'OPAMP', kat: 'Entegre',
      ne: 'İki girişi arasındaki farkı çok büyük bir kazançla yükselten entegredir. Geri beslemeyle kazancı dirençler belirler. Yükselteç, filtre, tampon ve karşılaştırıcı olarak kullanılır.',
      param: [['Besleme aralığı', 'Tek besleme (0 ile 5 V gibi) ya da simetrik (±12 V gibi).'], ['Rail-to-rail', 'Çıkışın (ve girişin) beslemenin uçlarına ne kadar yaklaşabildiği.'], ['Kazanç bant genişliği (GBW)', 'Kazanç ile frekansın çarpımı yaklaşık sabittir.']],
      parcalar: [['LM358 / LM324', '2 / 4 op-amp, 3 ile 32 V tek besleme, girişler toprağa kadar çalışır; çıkış üst beslemeye yaklaşık 1,5 V kadar yaklaşır'], ['TL072', 'JFET girişli, ses devreleri; simetrik besleme ister'], ['MCP6002', '1,8 ile 6 V, girişi ve çıkışı rail-to-rail']],
      dikkat: ['Kullanılmayan op-amp\'ların girişlerini boşta bırakma.', 'Op-amp karşılaştırıcı olarak çalışabilir ama hızlı ve temiz geçiş için karşılaştırıcı entegresi (LM393) daha uygundur.'],
      ders: [['op-amp', 'ideal-op-amp']],
    },
    {
      id: 'regulator', ad: 'Gerilim regülatörü', alt: 'Linear voltage regulator, LDO', tip: 'REG', kat: 'Entegre',
      ne: 'Değişken bir girişten sabit bir çıkış gerilimi üretir. Lineer regülatör aradaki farkı ısıya çevirir; LDO türü daha küçük giriş çıkış farkıyla çalışır.',
      param: [['Çıkış gerilimi', 'Sabit (5 V, 3,3 V) ya da ayarlı (LM317).'], ['Düşüm gerilimi (dropout)', 'Girişin çıkıştan en az ne kadar yüksek olması gerektiği.'], ['Boşta akım (Iq)', 'Yük yokken regülatörün kendi çektiği akım; pilli cihazlarda önemli.']],
      parcalar: [['7805', '5 V, 1 A, düşüm yaklaşık 2 V'], ['LM317', '1,25 ile 37 V arası ayarlı, 1,5 A'], ['AMS1117-3.3', '3,3 V, 1 A LDO, düşüm yaklaşık 1,1 V'], ['MCP1700', '250 mA LDO, boşta akım yaklaşık 1,6 µA; pilli cihazlar için']],
      dikkat: ['Giriş ve çıkışa datasheet\'te yazan kondansatörleri koy; yoksa regülatör salınım yapabilir.', 'Isıyı hesapla: P = (Vgiriş − Vçıkış) · I.'],
      ders: [['uygulama', 'gerilim-regulatorleri']],
    },
    {
      id: 'ne555', ad: '555 zamanlayıcı', alt: 'NE555 timer', svg: DIP8, kat: 'Entegre',
      ne: 'İçinde iki karşılaştırıcı, bir flip-flop ve bir deşarj transistörü bulunan entegredir. Dışına bağlanan direnç ve kondansatörle kare dalga üretir ya da belirli süreli tek bir darbe verir.',
      param: [['Besleme', 'NE555 için 4,5 ile 16 V; CMOS türü (TLC555) 2 V\'tan itibaren çalışır.'], ['Çıkış akımı', 'Yaklaşık 200 mA verebilir ya da çekebilir.'], ['Pinler', '1 GND, 2 tetik, 3 çıkış, 4 reset, 5 kontrol, 6 eşik, 7 deşarj, 8 VCC.']],
      parcalar: [['NE555', 'Klasik bipolar sürüm'], ['TLC555 / LMC555', 'Düşük güçlü CMOS sürümler'], ['NE556', 'Tek pakette iki 555']],
      dikkat: ['Reset (pin 4) kullanılmıyorsa VCC\'ye bağla.', 'Kontrol pinine (5) 10 nF koymak gürültüye karşı kararlılığı artırır.'],
      ders: [['uygulama', 'zamanlayici-555']],
    },
    {
      id: 'anahtar', ad: 'Anahtar ve buton', alt: 'Switch, push button', tip: 'S', kat: 'Diğer',
      ne: 'Devreyi mekanik olarak açar ya da kapatır. Butonlar basılı tutulduğu sürece iletir. Mikrodenetleyiciye bağlanırken bir yukarı ya da aşağı çekme direnci gerekir.',
      param: [['Kontak sayısı', 'SPST, SPDT gibi; kaç devreyi ve kaç konumu anahtarladığı.'], ['Kontak akımı', 'Taşıyabileceği en büyük akım.'], ['Sıçrama (bounce)', 'Basıldığı anda birkaç milisaniye boyunca açılıp kapanır.']],
      parcalar: [['6×6 mm tact buton', 'Kart üzeri buton'], ['Sürgülü anahtar (SS12D00)', 'Açma kapama']],
      dikkat: ['Butonun sıçramasını yazılımda (birkaç 10 ms bekleme) ya da RC filtresiyle gider.'],
      ders: [['uygulama', 'mcu-girisleri']],
    },
    {
      id: 'role', ad: 'Röle', alt: 'Relay', tip: 'L', kat: 'Diğer',
      ne: 'Bir bobinden geçen akımla mekanik kontakları açıp kapatan elektromıknatıslı anahtardır. Kontrol devresi ile yük devresi elektriksel olarak ayrıdır; şebeke gerilimini düşük gerilimle kontrol etmeyi sağlar.',
      param: [['Bobin gerilimi ve direnci', 'Örneğin 5 V, 70 Ω: yaklaşık 71 mA çeker.'], ['Kontak değerleri', 'Örneğin 10 A 250 V AC.'], ['Kontak tipi', 'NO (normalde açık), NC (normalde kapalı), COM (ortak).']],
      parcalar: [['SRD-05VDC-SL-C', '5 V bobin, 10 A kontak; hobi modüllerinde yaygın'], ['Katı hal rölesi (SSR)', 'Mekanik parçası yok, sessiz; AC yükler için']],
      dikkat: ['Bobine paralel ters yönde bir diyot (1N4148 ya da 1N4007) koy; yoksa kapanırken oluşan gerilim transistörü bozar.', 'Mikrodenetleyici pini bobini doğrudan süremez; transistör ya da sürücü kullan.'],
      ders: [['bjt', 'transistorle-anahtarlama'], ['uygulama', 'mcu-cikislari']],
    },
    {
      id: 'motor', ad: 'DC motor', alt: 'DC motor', tip: 'MOTOR', kat: 'Diğer',
      ne: 'Elektrik enerjisini dönme hareketine çevirir. Çalışırken sargı direnci ve dönerken oluşan ters gerilim akımı belirler; ilk kalkışta ve sıkıştığında akım çok büyür.',
      param: [['Anma gerilimi', 'Örneğin 6 V ya da 12 V.'], ['Boşta ve kilitli rotor akımı', 'Kilitli (stall) akım, boştaki akımın birkaç katıdır; sürücü buna göre seçilir.']],
      parcalar: [['130 tipi hobi motoru', '3 ile 6 V, birkaç yüz mA'], ['L298N / DRV8833 modülü', 'Yön kontrolü için H köprüsü sürücüleri']],
      dikkat: ['Motora paralel serbest geçiş diyotu koy.', 'Motor gürültüsü mikrodenetleyiciyi sıfırlayabilir; uçlarına 100 nF kondansatör ve ayrı besleme kullan.'],
      ders: [['mosfet', 'n-mosfet-anahtar']],
    },
    {
      id: 'pil', ad: 'Pil ve DC kaynak', alt: 'Battery, DC supply', tip: 'V', kat: 'Diğer',
      ne: 'Devreye enerji veren gerilim kaynağıdır. Şemada uzun çizgi artı, kısa çizgi eksi uçtur. Gerçek pillerin iç direnci vardır; çok akım çekildikçe uç gerilimi düşer.',
      param: [['Nominal gerilim', 'AA alkalin 1,5 V; Li-ion hücre 3,7 V (dolu 4,2 V).'], ['Kapasite', 'mAh cinsinden; hangi akımla ne kadar dayanacağını gösterir.'], ['İç direnç', 'Yük altında gerilim düşümünü belirler.']],
      parcalar: [['18650 Li-ion', '3,7 V, 2000 ile 3500 mAh'], ['9 V pil', 'Yaklaşık 500 mAh; yüksek akımlı devreler için uygun değil']],
      dikkat: ['Li-ion pilleri koruma devresi olmadan kısa devre etme ya da aşırı boşaltma.'],
      ders: [['temel', 'gerilim-akim-direnc']],
    },
  ];

  const KAT = ['Hepsi', 'Pasif', 'Yarı iletken', 'Entegre', 'Diğer'];
  DA.elemanSayfa = function (kok, _, q) {
    DA.baslik('Devre elemanları');
    let kat = 'Hepsi';
    kok.innerHTML = '<div class="kap sayfa"><div class="sayfa-bas"><h1>Devre elemanları</h1><p>Her elemanın şemadaki sembolü, ne işe yaradığı, bakman gereken değerler ve sık kullanılan parçalar.</p></div>' +
      '<div class="filtre" role="group" aria-label="Kategori">' + KAT.map((k) => '<button type="button" data-kat="' + k + '"' + (k === kat ? ' class="aktif" aria-pressed="true"' : ' aria-pressed="false"') + '>' + k + '</button>').join('') + '</div><div class="eleman-liste" id="eleman-liste"></div></div>';
    const liste = DA.$('#eleman-liste', kok);
    function ciz() {
      liste.innerHTML = DA.elemanlar.filter((e) => kat === 'Hepsi' || e.kat === kat).map((e) => {
        const svg = e.svg || DA.sembolSvg(e.tip, { pay: 8 });
        const ders = (e.ders || []).map(([pid, did]) => { const b = DA.dersBul(pid, did); return b ? '<a href="' + DA.dersAdresi(b.paket, b.ders) + '">Ders ' + b.paket.no + '.' + (b.sira + 1) + ': ' + esc(b.ders.ad) + '</a>' : ''; }).join('');
        return '<article class="eleman" id="eleman-' + e.id + '"><div class="eleman-sema">' + svg + '</div><div><h2>' + esc(e.ad) + '</h2><p class="eleman-alt">' + esc(e.alt) + '</p><p>' + e.ne + '</p>' +
          '<dl>' + e.param.map(([a, b]) => '<dt>' + a + '</dt><dd>' + b + '</dd>').join('') + '</dl>' +
          (e.parcalar ? '<table><thead><tr><th>Yaygın parça</th><th>Özellik</th></tr></thead><tbody>' + e.parcalar.map(([a, b]) => '<tr><td><b>' + a + '</b></td><td>' + b + '</td></tr>').join('') + '</tbody></table>' : '') +
          (e.dikkat ? '<div class="kutu dikkat"><b>Dikkat</b><ul>' + e.dikkat.map((x) => '<li>' + x + '</li>').join('') + '</ul></div>' : '') +
          (ders ? '<div class="baglantilar">' + ders + '</div>' : '') + '</div></article>';
      }).join('');
    }
    kok.querySelector('.filtre').addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      kat = b.dataset.kat;
      DA.$$('.filtre button', kok).forEach((x) => { x.classList.toggle('aktif', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ciz();
    });
    ciz();
    const hedef = q.get('e');
    if (hedef) setTimeout(() => { const el = document.getElementById('eleman-' + hedef); if (el) el.scrollIntoView({ block: 'start' }); }, 30);
  };
})();
