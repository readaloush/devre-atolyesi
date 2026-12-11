# Devre Atölyesi

Elektroniği paket paket öğrenmek için Türkçe ve Arapça bir site. Her derste konu anlatımı, formüller, çözümlü örnekler, ödevler ve adım adım çözümleri, kısa bir test ve dersin sonunda bir devre çizimi ödevi var. Öğrendiklerini hesaplayıcılarla ve tarayıcıda çalışan devre çizim aracıyla hemen deneyebilirsin.

**Siteyi aç:** https://readaloush.github.io/devre-atolyesi/

## Arapça sürüm

Sağ üstteki **TR / AR** düğmesiyle dil değişir. Arapça sürüm sağdan sola dizilir; terimler Arapça yazılır ve gerektiği yerde İngilizce karşılıkları parantez içinde verilir. Sayılar 1, 2, 3 rakamlarıyla ve ondalık noktayla yazılır, formüller soldan sağa kalır.

Sitenin tamamı Arapçadır: arayüz, hesaplayıcılar, devre çizim aracı, elemanlar, sözlük, etkinlikler, 8 paketin bütün dersleri, örnekleri, ödevleri, çözümleri, testleri ve devre çizimi ödevleri.

## İçindekiler

**8 paket, 31 ders.** Toplam 115 formül kartı, 96 çözümlü örnek, 134 ödev (hepsinin çözümüyle), 95 test sorusu ve 31 devre çizimi ödevi.

| Paket | Dersler |
|---|---|
| 1. Temel kavramlar | Gerilim, akım ve direnç; Ohm yasası ve güç; seri ve paralel bağlantı; Kirchhoff yasaları; gerilim bölücü ve yükleme etkisi |
| 2. Direnç | Renk kodları ve SMD kodları; standart değerler, tolerans ve güç değeri; potansiyometre, LDR ve NTC |
| 3. Kondansatör ve bobin | Kondansatör nedir; seri, paralel kondansatör ve enerji; RC devresi; bobin, RL devresi ve AC'de reaktans |
| 4. Diyotlar | Diyot ve PN eklemi; LED ve ön direnç; zener diyot ile regülasyon; doğrultucular ve filtre |
| 5. BJT transistörler | NPN ve PNP yapısı; kesim, aktif ve doyum bölgeleri; transistörle anahtarlama; polarma ve ortak emiterli yükselteç |
| 6. MOSFET | N-kanal ve P-kanal; N-MOSFET ile anahtarlama ve PWM; P-MOSFET ile yüksek taraf anahtar ve ters polarite koruması; BJT mi MOSFET mi |
| 7. Op-amp | İdeal op-amp ve karşılaştırıcı; eviren, evirmeyen yükselteç ve gerilim izleyici; toplayıcı ve fark yükselteci |
| 8. Uygulamalı devreler | Gerilim regülatörleri; 555 zamanlayıcı; mikrodenetleyici girişleri; mikrodenetleyici çıkışları ve yük sürme |

**Devre çizimi ödevleri:** Her dersin sonunda, o derste öğrenilenleri kullanan bir devre kurma ödevi var. Ödev çizim aracında açılır; sen devreyi kurdukça koşullar (örneğin "LED akımı 9 ile 11 mA arası", "anahtar açıkken transistör kesimde") devre çözülerek tek tek kontrol edilir. Her ödevin açıklamalı bir örnek çözümü var.

**Araçlar**

- **Devre çizimi:** Elemanları tuvale yerleştir, kabloyla bağla; devre her değişiklikte DC olarak çözülür. Düğüm gerilimleri, eleman akımları, transistörün hangi bölgede çalıştığı ve LED'in yanıp yanmadığı görünür. 32 hazır örnek devre, 7 görev, SVG ve PNG olarak indirme, JSON kaydetme ve bağlantıyla paylaşma.
- **21 hesaplayıcı:** Ohm yasası, seri ve paralel direnç, gerilim bölücü, renk kodu, SMD kodu, E serisi, LED ön direnci, kondansatör kodu, RC zaman sabiti, reaktans, zener, doğrultucu, regülatör, pil ömrü, BJT anahtar, BJT polarma, MOSFET, op-amp, 555, desibel ve birim dönüştürücü. Her sonucun altında "Nasıl hesaplandı?" adımları var.
- **Elemanlar:** 20 elemanın sembolü, ne işe yaradığı, önemli değerleri, yaygın parça numaraları, dikkat edilecek noktalar ve ilgili dersler.
- **Etkinlikler:** Renk kodu avı, sembol tanıma, NPN mi PNP mi, hızlı Ohm ve doğru mu yanlış mı oyunları; rekorlar kaydedilir.
- **Formüller** sayfası bütün formülleri paket paket toplar; **Sözlük** terimleri sade bir dille açıklar.

İlerleme (bitirilen dersler, çözülen ödevler, test puanları) tarayıcıda saklanır; hesap açmak gerekmez.

## Nasıl çalışır?

Saf HTML, CSS ve JavaScript; derleme adımı yok. Dersler `paketler/` klasöründeki JavaScript dosyalarında duruyor. Devre çözücü, düğüm gerilimi yöntemiyle (MNA) çalışır; diyot, LED, zener, BJT, MOSFET ve op-amp parçalı doğrusal modellerle hesaplanır. Formüller KaTeX ile çizilir; yazı tipleri ve KaTeX sitenin içinde olduğu için dışarıdan hiçbir şey yüklenmez. Arapça dosyalar `assets/js/ar/` ve `paketler/ar/` klasörlerinde; Türkçe dosyalardaki metinlerin Arapçalarıyla değiştirilmesiyle üretilir.

Bilgisayarında açmak için `index.html` dosyasını tarayıcıda açman yeterli.

```
index.html
assets/
  css/site.css        tasarım, açık ve koyu tema
  js/core.js          ortak yardımcılar, sayı biçimi, ilerleme kaydı
  js/semboller.js     şema sembolleri
  js/cozucu.js        DC devre çözücü
  js/cizim.js         şemaları SVG olarak çizer
  js/devreler.js      örnek devreler
  js/cizim-odevleri.js  derslerin devre çizimi ödevleri ve kontrolleri
  js/hesap.js         hesaplayıcılar
  js/editor.js        devre çizim aracı
  js/elemanlar.js     eleman ansiklopedisi
  js/sozluk.js        sözlük
  js/etkinlik.js      oyunlar ve görevler
  js/app.js           sayfalar ve yönlendirme
  js/ar/              Arapça sürümün dosyaları
  katex/, fonts/      formül ve yazı tipi dosyaları
paketler/             8 paketin dersleri (paketler/ar/ altında Arapçaları)
```

## Hazırlayan

**Read Aloush**: [readaloush.com](https://readaloush.com), [GitHub](https://github.com/readaloush)

Kullanılan açık kaynaklar: [KaTeX](https://katex.org) (MIT lisansı), Barlow ve Barlow Semi Condensed yazı tipleri (SIL Open Font License 1.1), Roboto ve IBM Plex Sans Arabic (SIL Open Font License 1.1).
