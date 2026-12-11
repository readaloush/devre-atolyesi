/* Devre Atölyesi: örnek devreler
   Kısa yazım: p = [tip, ad, x, y, döndürme, değer ya da özellikler], w = kablo yolları [x1,y1, x2,y2, ...] (ızgara birimi) */
(function () {
  'use strict';
  const DA = window.DA;
  DA.devreler = {};
  const ekle = (id, t) => { DA.devreler[id] = Object.assign({ id }, t); };

  ekle('kahraman', {
    ad: 'Transistörle LED anahtarlama', aciklama: 'S1 kapanınca NPN transistör doyuma girer ve LED yanar.',
    p: [['VCC', 'VCC1', 11, 1, 0, '5'], ['R', 'R2', 11, 4, 1, '220'], ['LED', 'D1', 11, 9, 1, 'kirmizi'], ['NPN', 'Q1', 10, 14, 0],
      ['GND', 'GND1', 11, 17, 0], ['R', 'R1', 5, 14, 0, '10k'], ['S', 'S1', 1, 11, 1, false], ['VCC', 'VCC2', 1, 8, 0, '5']],
    w: [[11, 1, 11, 2], [11, 6, 11, 7], [11, 11, 11, 12], [11, 16, 11, 17], [7, 14, 8, 14], [1, 8, 1, 9], [1, 13, 1, 14, 3, 14]],
  });
  ekle('ohm-basit', {
    ad: 'Pil ve direnç', aciklama: '12 V pil 4 kΩ direnç üzerinden 3 mA akım geçirir.',
    p: [['V', 'V1', 2, 5, 1, '12'], ['R', 'R1', 8, 5, 1, '4k'], ['GND', 'GND1', 5, 7, 0]],
    w: [[2, 3, 2, 2, 8, 2, 8, 3], [2, 7, 8, 7]],
  });
  ekle('seri', {
    ad: 'Seri dirençler', aciklama: 'Aynı akım üç dirençten de geçer, gerilim dirençlerle orantılı paylaşılır.',
    p: [['V', 'V1', 2, 6, 1, '9'], ['R', 'R1', 6, 2, 0, '1k'], ['R', 'R2', 12, 2, 0, '2k'], ['R', 'R3', 16, 6, 1, '3k'], ['GND', 'GND1', 9, 8, 0]],
    w: [[2, 4, 2, 2, 4, 2], [8, 2, 10, 2], [14, 2, 16, 2, 16, 4], [16, 8, 2, 8]],
  });
  ekle('paralel', {
    ad: 'Paralel dirençler', aciklama: 'İki direncin gerilimi aynıdır, akım dirençlerle ters orantılı paylaşılır.',
    p: [['V', 'V1', 2, 5, 1, '12'], ['R', 'R1', 7, 5, 1, '6k'], ['R', 'R2', 12, 5, 1, '3k'], ['GND', 'GND1', 4, 8, 0]],
    w: [[2, 3, 2, 2, 12, 2, 12, 3], [7, 2, 7, 3], [2, 7, 2, 8, 12, 8, 12, 7], [7, 7, 7, 8]],
  });
  ekle('kirchhoff', {
    ad: 'İki kaynaklı devre', aciklama: 'Ortadaki düğüm için akım yasası yazılarak çözülür.',
    p: [['V', 'V1', 2, 6, 1, '10'], ['R', 'R1', 6, 2, 0, '1k'], ['R', 'R2', 12, 2, 0, '2k'], ['R', 'R3', 9, 6, 1, '1k'], ['V', 'V2', 16, 6, 1, '3'], ['GND', 'GND1', 5, 8, 0]],
    w: [[2, 4, 2, 2, 4, 2], [8, 2, 10, 2], [9, 2, 9, 4], [14, 2, 16, 2, 16, 4], [2, 8, 16, 8]],
  });
  ekle('gerilim-bolucu', {
    ad: 'Gerilim bölücü', aciklama: '5 V, 10 kΩ ve 20 kΩ ile yaklaşık 3,33 V elde edilir.',
    p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '10k'], ['R', 'R2', 3, 8, 1, '20k'], ['GND', 'GND1', 3, 11, 0], ['NOT', 'N1', 9, 6, 0, 'Vçıkış']],
    w: [[3, 1, 3, 2], [3, 10, 3, 11], [3, 6, 7, 6]],
  });
  ekle('bolucu-yuk', {
    ad: 'Yüklenmiş gerilim bölücü', aciklama: 'Çıkışa 20 kΩ yük bağlanınca çıkış 3,33 V yerine 2,5 V olur.',
    p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '10k'], ['R', 'R2', 3, 8, 1, '20k'], ['GND', 'GND1', 3, 11, 0],
      ['R', 'RL', 8, 8, 1, '20k'], ['GND', 'GND2', 8, 11, 0], ['NOT', 'N1', 13, 6, 0, 'Vçıkış']],
    w: [[3, 1, 3, 2], [3, 10, 3, 11], [3, 6, 11, 6], [8, 10, 8, 11]],
  });
  ekle('pot-bolucu', {
    ad: 'Potansiyometre ile ayarlı gerilim', aciklama: 'Sürgü konumu değiştikçe çıkış 0 ile 5 V arasında değişir.',
    p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['POT', 'P1', 3, 4, 1, { v: '10k', k: 0.5 }], ['GND', 'GND1', 3, 7, 0], ['NOT', 'N1', 10, 4, 0, 'Vçıkış']],
    w: [[3, 1, 3, 2], [3, 6, 3, 7], [5, 4, 8, 4]],
  });
  ekle('led-direnc', {
    ad: 'LED ve ön direnç', aciklama: '5 V ve 150 Ω ile kırmızı LED yaklaşık 20 mA çeker.',
    p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['R', 'R1', 3, 4, 1, '150'], ['LED', 'D1', 3, 8, 1, 'kirmizi'], ['GND', 'GND1', 3, 11, 0]],
    w: [[3, 1, 3, 2], [3, 10, 3, 11]],
  });
  ekle('led-direncsiz', {
    ad: 'Hatalı devre: dirençsiz LED', aciklama: 'LED doğrudan 5 V kaynağa bağlanırsa akımı sınırlayan bir şey kalmaz.',
    p: [['VCC', 'VCC1', 3, 1, 0, '5'], ['LED', 'D1', 3, 4, 1, 'kirmizi'], ['GND', 'GND1', 3, 7, 0]],
    w: [[3, 1, 3, 2], [3, 6, 3, 7]],
  });
  ekle('led-mcu', {
    ad: 'Mikrodenetleyici pininden LED', aciklama: '3,3 V pin, 220 Ω ve kırmızı LED: yaklaşık 6 mA.',
    p: [['VCC', 'VCC1', 3, 1, 0, '3.3'], ['R', 'R1', 3, 3, 1, '220'], ['LED', 'D1', 3, 7, 1, 'kirmizi'], ['GND', 'GND1', 3, 9, 0]],
    w: [],
  });
  ekle('diyot-seri', {
    ad: 'Seri diyot ve direnç', aciklama: 'Diyot iletimde yaklaşık 0,7 V alır; kalan 8,3 V dirençte düşer.',
    p: [['V', 'V1', 2, 5, 1, '9'], ['D', 'D1', 5, 2, 0], ['R', 'R1', 8, 5, 1, '1k'], ['GND', 'GND1', 5, 7, 0]],
    w: [[2, 3, 2, 2, 3, 2], [7, 2, 8, 2, 8, 3], [2, 7, 8, 7]],
  });
  ekle('zener', {
    ad: 'Zener regülatör', aciklama: '12 V girişten 5,1 V sabit çıkış; fazla akımı zener üstlenir.',
    p: [['V', 'V1', 2, 6, 1, '12'], ['R', 'R1', 6, 2, 0, '330'], ['Z', 'D1', 10, 6, 3, '5.1'], ['R', 'R2', 14, 6, 1, '1k'], ['GND', 'GND1', 6, 8, 0]],
    w: [[2, 4, 2, 2, 4, 2], [8, 2, 14, 2, 14, 4], [10, 2, 10, 4], [2, 8, 14, 8]],
  });
  ekle('yarim-dalga', {
    ad: 'Yarım dalga doğrultucu', aciklama: 'Gösterilen an AC kaynağın pozitif tepesidir; diyot iletimdedir.',
    p: [['AC', 'V1', 2, 6, 1, { v: '17', f: '50' }], ['D', 'D1', 6, 2, 0], ['CE', 'C1', 10, 6, 1, '470u'], ['R', 'RL', 13, 6, 1, '1k'], ['GND', 'GND1', 6, 8, 0]],
    w: [[2, 4, 2, 2, 4, 2], [8, 2, 13, 2, 13, 4], [10, 2, 10, 4], [2, 8, 13, 8]],
  });
  ekle('kopru', {
    ad: 'Köprü doğrultucu', aciklama: 'Pozitif tepede D1 ve D4 iletimde; yük her iki yarım dalgada da aynı yönde akım görür.',
    p: [['AC', 'V1', 8, 6, 0, { v: '17' }], ['D', 'D1', 5, 4, 3, { degerGizle: true }], ['D', 'D3', 5, 8, 3, { degerGizle: true }],
      ['D', 'D2', 11, 4, 3, { degerGizle: true }], ['D', 'D4', 11, 8, 3, { degerGizle: true }], ['CE', 'C1', 14, 6, 1, '1000u'],
      ['R', 'RL', 17, 6, 1, '1k'], ['GND', 'GND1', 16, 10, 0]],
    w: [[5, 6, 6, 6], [10, 6, 11, 6], [5, 2, 17, 2, 17, 4], [14, 2, 14, 4], [5, 10, 17, 10, 17, 8], [14, 8, 14, 10]],
  });
  ekle('npn-anahtar', {
    ad: 'NPN ile LED anahtarlama', aciklama: '3,3 V kontrol sinyali, 1 kΩ beyz direnci; transistör doyumda.',
    p: [['VCC', 'VCC1', 9, 1, 0, '5'], ['R', 'R2', 9, 4, 1, '150'], ['LED', 'D1', 9, 8, 1, 'kirmizi'], ['NPN', 'Q1', 8, 12, 0],
      ['GND', 'GND1', 9, 15, 0], ['R', 'R1', 3, 12, 0, '1k'], ['R', 'R3', 6, 16, 1, '100k'], ['GND', 'GND2', 6, 18, 0],
      ['S', 'S1', 1, 7, 1, true], ['VCC', 'VCC2', 1, 5, 0, '3.3']],
    w: [[9, 1, 9, 2], [9, 14, 9, 15], [5, 12, 6, 12], [6, 12, 6, 14], [1, 9, 1, 12]],
  });
  ekle('npn-aktif', {
    ad: 'Aktif bölgede NPN', aciklama: 'Sabit beyz polarması: IB küçük, IC = β·IB, VCE yaklaşık 6,7 V.',
    p: [['VCC', 'VCC1', 6, 1, 0, '12'], ['R', 'RB', 3, 4, 1, '470k'], ['R', 'RC', 9, 4, 1, '2.2k'], ['NPN', 'Q1', 8, 8, 0], ['GND', 'GND1', 9, 11, 0]],
    w: [[6, 1, 6, 2], [3, 2, 9, 2], [3, 6, 3, 8, 6, 8], [9, 10, 9, 11]],
  });
  ekle('npn-polarma', {
    ad: 'Gerilim bölücü polarması', aciklama: 'R1 ve R2 beyzi sabit tutar, RE çalışma noktasını kararlı yapar.',
    p: [['VCC', 'VCC1', 6, 1, 0, '12'], ['R', 'R1', 3, 4, 1, '47k'], ['R', 'R2', 3, 10, 1, '10k'], ['R', 'RC', 10, 4, 1, '4.7k'],
      ['NPN', 'Q1', 9, 8, 0], ['R', 'RE', 10, 12, 1, '1k'], ['GND', 'GND1', 6, 14, 0]],
    w: [[6, 1, 6, 2], [3, 2, 10, 2], [3, 6, 3, 8], [3, 8, 7, 8], [3, 12, 3, 14, 10, 14]],
  });
  ekle('pnp-anahtar', {
    ad: 'PNP ile yüksek taraf anahtarlama', aciklama: 'Beyz toprağa çekilince PNP iletime geçer; R2 kapalıyken transistörü kapalı tutar.',
    p: [['VCC', 'VCC1', 6, 1, 0, '5'], ['PNP', 'Q1', 7, 6, 0], ['R', 'R2', 5, 4, 1, '10k'], ['R', 'R1', 3, 6, 0, '4.7k'], ['S', 'S1', 1, 8, 1, true],
      ['GND', 'GND1', 1, 10, 0], ['R', 'R3', 8, 10, 1, '220'], ['LED', 'D1', 8, 14, 1, 'kirmizi'], ['GND', 'GND2', 8, 16, 0]],
    w: [[6, 1, 6, 2], [5, 2, 8, 2], [8, 2, 8, 4]],
  });
  ekle('role', {
    ad: 'Röle sürme ve serbest geçiş diyotu', aciklama: 'Bobin akımı yaklaşık 69 mA; D1 bobin kesildiğinde oluşan ters gerilimi söndürür.',
    p: [['VCC', 'VCC1', 9, 3, 0, '5'], ['L', 'K1', 9, 5, 1, { v: '100m', rdc: '70' }], ['D', 'D1', 17, 5, 3, { model: '1N4007' }], ['NPN', 'Q1', 8, 9, 0],
      ['GND', 'GND1', 9, 11, 0], ['R', 'R1', 4, 9, 0, '1k'], ['S', 'S1', 2, 7, 3, true], ['VCC', 'VCC2', 2, 5, 0, '3.3']],
    w: [[9, 3, 17, 3], [9, 7, 17, 7]],
  });
  ekle('mosfet-motor', {
    ad: 'N-MOSFET ile motor sürme', aciklama: 'Alçak taraf anahtar: 5 V kapı sinyali 1 A motor akımını açıp kapatır.',
    p: [['VCC', 'VCC1', 9, 3, 0, '12'], ['MOTOR', 'M1', 9, 5, 1, '12'], ['D', 'D1', 15, 5, 3, { model: '1N5819', vf: '0.4' }], ['NMOS', 'Q1', 8, 9, 0],
      ['GND', 'GND1', 9, 11, 0], ['R', 'R1', 4, 9, 0, '100'], ['R', 'R2', 6, 13, 1, '10k'], ['GND', 'GND2', 6, 15, 0],
      ['S', 'S1', 2, 7, 3, true], ['VCC', 'VCC2', 2, 5, 0, '5']],
    w: [[9, 3, 15, 3], [9, 7, 15, 7], [6, 9, 6, 11]],
  });
  ekle('pmos-yuksek', {
    ad: 'P-MOSFET ile yüksek taraf anahtarlama', aciklama: 'NPN, P-MOSFET kapısını toprağa çeker; 3,3 V sinyal 12 V yükü kontrol eder.',
    p: [['VCC', 'VCC1', 8, 1, 0, '12'], ['PMOS', 'Q2', 9, 6, 0], ['R', 'R3', 7, 4, 1, '10k'], ['NPN', 'Q1', 6, 10, 0], ['GND', 'GND1', 7, 12, 0],
      ['R', 'R1', 2, 10, 0, '4.7k'], ['S', 'S1', 0, 8, 1, true], ['VCC', 'VCC2', 0, 6, 0, '3.3'], ['LAMBA', 'LA1', 13, 10, 1, { v: '24', p: '6' }],
      ['GND', 'GND2', 13, 12, 0]],
    w: [[7, 2, 10, 2], [8, 1, 8, 2], [10, 2, 10, 4], [7, 6, 7, 8], [10, 8, 13, 8]],
  });
  ekle('ters-polarite', {
    ad: 'P-MOSFET ile ters polarite koruması', aciklama: 'Pil doğru takılınca MOSFET açılır; ters takılınca kapalı kalır ve yük korunur.',
    p: [['V', 'V1', 2, 6, 1, '12'], ['PMOS', 'Q1', 8, 3, 1, { m: true }], ['R', 'R1', 8, 7, 1, '10k'], ['LAMBA', 'LA1', 14, 6, 1, { v: '24', p: '6' }], ['GND', 'GND1', 5, 9, 0]],
    w: [[2, 4, 2, 2, 6, 2], [10, 2, 14, 2, 14, 4], [2, 8, 2, 9, 14, 9, 14, 8]],
  });
  ekle('opamp-eviren', {
    ad: 'Eviren yükselteç', aciklama: 'Kazanç −Rf/Rgiriş = −10; 1 V giriş −10 V çıkış verir.',
    p: [['OPAMP', 'U1', 10, 6, 0], ['R', 'R1', 5, 5, 0, '10k'], ['R', 'R2', 10, 2, 0, '100k'], ['VCC', 'VIN', 3, 5, 0, '1'], ['GND', 'GND1', 8, 8, 0], ['NOT', 'N1', 17, 6, 0, 'Vçıkış']],
    w: [[7, 5, 8, 5], [8, 2, 7, 2, 7, 5], [12, 2, 13, 2, 13, 6], [8, 7, 8, 8], [13, 6, 15, 6]],
  });
  ekle('opamp-evirmeyen', {
    ad: 'Evirmeyen yükselteç', aciklama: 'Kazanç 1 + Rf/Rg = 10; 0,5 V giriş 5 V çıkış verir.',
    p: [['OPAMP', 'U1', 10, 6, 0], ['R', 'R2', 10, 2, 0, '90k'], ['R', 'R1', 6, 3, 0, '10k'], ['GND', 'GND1', 4, 3, 0], ['V', 'V1', 6, 9, 1, '0.5'], ['GND', 'GND2', 6, 11, 0], ['NOT', 'N1', 17, 6, 0, 'Vçıkış']],
    w: [[8, 2, 8, 5], [12, 2, 13, 2, 13, 6], [6, 7, 8, 7], [13, 6, 15, 6]],
  });
  ekle('opamp-izleyici', {
    ad: 'Gerilim izleyici (tampon)', aciklama: 'Bölücü 2,5 V verir; op-amp bu gerilimi bölücüyü yüklemeden 100 Ω yüke aktarır.',
    p: [['OPAMP', 'U1', 10, 6, 0], ['VCC', 'VCC1', 4, 3, 0, '5'], ['R', 'R1', 4, 5, 1, '10k'], ['R', 'R2', 4, 9, 1, '10k'], ['GND', 'GND1', 4, 11, 0],
      ['R', 'RL', 15, 8, 1, '100'], ['GND', 'GND2', 15, 10, 0]],
    w: [[4, 7, 8, 7], [13, 6, 13, 2, 8, 2, 8, 5], [13, 6, 15, 6]],
  });
  ekle('karsilastirici', {
    ad: 'Karşılaştırıcı ile LED', aciklama: 'Potansiyometre gerilimi 2,5 V referansı geçince çıkış 5 V olur ve LED yanar.',
    p: [['OPAMP', 'U1', 10, 6, 0, { vp: '5', vn: '0' }], ['VCC', 'VCC1', 4, 1, 0, '5'], ['R', 'R1', 4, 3, 1, '10k'], ['R', 'R2', 2, 5, 0, '10k'], ['GND', 'GND1', 0, 5, 0],
      ['POT', 'P1', 5, 9, 0, { v: '10k', k: 0.7 }], ['GND', 'GND2', 3, 9, 0], ['VCC', 'VCC2', 7, 9, 0, '5'], ['R', 'R3', 15, 8, 1, '330'], ['LED', 'D1', 15, 12, 1, 'yesil'], ['GND', 'GND3', 15, 14, 0]],
    w: [[4, 5, 8, 5], [5, 7, 8, 7], [13, 6, 15, 6]],
  });
  ekle('toplayici', {
    ad: 'Toplayıcı yükselteç', aciklama: 'Eşit dirençlerle çıkış −(V1 + V2) = −3 V olur.',
    p: [['OPAMP', 'U1', 10, 6, 0], ['R', 'R1', 5, 5, 2, '10k'], ['R', 'R2', 5, 3, 0, '10k'], ['R', 'R3', 10, 1, 0, '10k'], ['VCC', 'V1', 3, 5, 0, '1'], ['VCC', 'V2', 3, 3, 0, '2'],
      ['GND', 'GND1', 8, 8, 0], ['NOT', 'N1', 17, 6, 0, 'Vçıkış']],
    w: [[7, 5, 8, 5], [7, 3, 7, 5], [8, 1, 7, 1, 7, 3], [12, 1, 13, 1, 13, 6], [8, 7, 8, 8], [13, 6, 15, 6]],
  });
  ekle('buton-pullup', {
    ad: 'Buton ve yukarı çekme direnci', aciklama: 'Buton açıkken giriş 3,3 V, basılıyken 0 V okunur.',
    p: [['VCC', 'VCC1', 4, 1, 0, '3.3'], ['R', 'R1', 4, 3, 1, '10k'], ['S', 'S1', 4, 7, 1, false], ['GND', 'GND1', 4, 9, 0], ['NOT', 'N1', 11, 5, 0, 'MCU girişi']],
    w: [[4, 5, 8, 5]],
  });
  ekle('seviye-donusturucu', {
    ad: 'MOSFET ile çift yönlü seviye dönüştürücü', aciklama: 'BSS138 ile 3,3 V ve 5 V hatlar arasında sinyal taşınır; anahtarlardan birini kapatarak dene.',
    p: [['NMOS', 'Q1', 9, 6, 1, { model: 'BSS138', vth: '1.5', rds: '3.5' }], ['VCC', 'VCC1', 9, 4, 0, '3.3'], ['R', 'R1', 5, 5, 1, '10k'], ['VCC', 'VCC2', 5, 3, 0, '3.3'],
      ['R', 'R2', 13, 5, 1, '10k'], ['VCC', 'VCC3', 13, 3, 0, '5'], ['S', 'S1', 3, 9, 1, false], ['GND', 'GND1', 3, 11, 0], ['S', 'S2', 15, 9, 1, false], ['GND', 'GND2', 15, 11, 0],
      ['NOT', 'N1', 4, 13, 0, '3,3 V tarafı'], ['NOT', 'N2', 14, 13, 0, '5 V tarafı']],
    w: [[3, 7, 7, 7], [11, 7, 15, 7]],
  });
  ekle('rc-devre', {
    ad: 'RC devresi', aciklama: 'Anahtar kapandıktan uzun süre sonra kondansatör kaynak gerilimine dolar; DC çözüm bu son durumu gösterir.',
    p: [['V', 'V1', 2, 6, 1, '5'], ['S', 'S1', 5, 2, 0, true], ['R', 'R1', 10, 2, 0, '10k'], ['C', 'C1', 13, 6, 1, '100u'], ['GND', 'GND1', 7, 8, 0]],
    w: [[2, 4, 2, 2, 3, 2], [7, 2, 8, 2], [12, 2, 13, 2, 13, 4], [2, 8, 13, 8]],
  });
  ekle('regulator', {
    ad: '7805 ile 5 V besleme', aciklama: '12 V girişten 5 V çıkış; regülatör (12 − 5) · 0,1 A = 0,7 W ısı üretir.',
    p: [['V', 'V1', 2, 6, 1, '12'], ['REG', 'U1', 8, 2, 0, { model: '7805', v: '5', vd: '2' }], ['C', 'C1', 4, 6, 1, '330n'], ['C', 'C2', 13, 6, 1, '100n'],
      ['R', 'RL', 17, 6, 1, { v: '50', p: '1' }], ['GND', 'GND1', 10, 8, 0]],
    w: [[2, 4, 2, 2, 5, 2], [4, 2, 4, 4], [8, 4, 8, 8], [11, 2, 17, 2, 17, 4], [13, 2, 13, 4], [2, 8, 17, 8]],
  });

  /* Örnek listesi (çizim aracındaki menü sırası) */
  DA.ornekSira = ['ohm-basit', 'seri', 'paralel', 'kirchhoff', 'gerilim-bolucu', 'bolucu-yuk', 'pot-bolucu', 'diyot-seri', 'led-direnc', 'led-direncsiz', 'led-mcu', 'zener',
    'yarim-dalga', 'kopru', 'rc-devre', 'npn-anahtar', 'npn-aktif', 'npn-polarma', 'pnp-anahtar', 'role', 'mosfet-motor', 'pmos-yuksek', 'ters-polarite',
    'opamp-eviren', 'opamp-evirmeyen', 'opamp-izleyici', 'karsilastirici', 'toplayici', 'regulator', 'buton-pullup', 'seviye-donusturucu', 'kahraman'];
})();
