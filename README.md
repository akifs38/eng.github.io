# Pano Tasarım Asistanı

Endüstriyel kumanda panosu tasarımı için web tabanlı hesap/görselleştirme aracı.
Pano boyutu, güç yapılandırması, sinyal sayıları ve eleman listesinden hareketle
**klemens ihtiyacını, ara röle sayısını ve 24V↔220V kablo kanalı ayrımını** hesaplar,
görselleştirir ve kopyalanabilir bir BOM/özet üretir. Her girdi değişiminde anlık hesaplar.

> Vanilla JS tek-dosya prototipinden **Vite + React + TypeScript** uygulamasına taşınmıştır.
> Hesap kuralları birebir korunmuştur (bkz. `src/lib/calc.ts`).

## Mimari

```
src/
  lib/
    calc.ts        # saf hesap motoru — tüm kurallar burada (DOM'suz, test edilir)
    calc.test.ts   # motoru spec'e kilitleyen birim testleri (Vitest)
    catalog.ts     # hazır eleman kütüphanesi (preset boyutlar)
    packing.ts     # yerleşim görseli için raf (shelf) bin-packing
    bom.ts         # kopyalanabilir düz metin özet üretimi
    defaults.ts    # ilk açılış durumu
    storage.ts     # localStorage kaydet/yükle + doğrulama
    util.ts        # format / kimlik yardımcıları
  components/
    GirdiPaneli    # girdi formu + eleman editörü
    KlemensGrid    # tip bazında klemens kartları + toplam
    DinRay         # renk kodlu DIN ray dizilimi
    RoleKarti      # ara röle sayısı + açıklama
    AlgoritmaKarti # kanal ayrım algoritması (6 adım)
    PanoYerlesim   # montaj plakası SVG'si (bölgeler, kanallar, yerleşim)
    KanalTablo     # sınıf / tel / kesit / doluluk / durum
    Bom            # özet + kopyala + .txt indir
    controls.tsx   # NumField, RangeField, Toggle, Segmented
  App.tsx
  main.tsx
  styles.css       # koyu CAD teması, klemens renk kodları
```

Hesap motoru (`compute(state)`) tamamen saftır: yan etki içermez, aynı girdiye aynı
çıktıyı verir. UI sadece bu motorun çıktısını çizer.

## Geliştirme

```bash
npm install
npm run dev        # geliştirme sunucusu
npm test           # motor birim testleri (Vitest)
npm run typecheck  # tsc tip kontrolü
npm run build      # üretim derlemesi (dist/)
npm run preview    # derlenen çıktıyı önizle
```

## Dağıtım (GitHub Pages)

Bu depo bir GitHub Pages **proje sitesidir**; site
`https://akifs38.github.io/eng.github.io/` adresinde yayınlanır. Bu yüzden
`vite.config.ts` içinde `base: '/eng.github.io/'` ayarlıdır.

`.github/workflows/deploy.yml`, `main` dalına push'ta (veya elle tetiklemeyle)
projeyi derleyip Pages'e dağıtır.

**Tek seferlik kurulum:** GitHub'da `Settings → Pages → Build and deployment →
Source = GitHub Actions` seçilmelidir; aksi halde dağıtım adımı başarısız olur.

## Hesap kuralları (özet)

1. **Besleme:** 3F → L1,L2,L3 (+N) +PE · 1F → L (+N) +PE
2. **+24V / 0V:** `consumers = nDI+nDO+nDC24`, her biri `ceil(consumers·(1+spare))`
3. **Giriş/Çıkış:** `nInput = nDI + nAI·2`, `nOutput = nDO + nAO·2`
4. **PE:** `max(3, ceil((eleman + nDI/4) / 4))`
5. **Toplam:** tüm tiplerin toplamı
6. **Ara röle:** `min(nRelayOut, nDO)`
7. **Teller:** AC = `nSupply + acElem·3 + nRöle·2`; DC = `n24+n0v+nDI+nDO+nRöle·2`; Sinyal = `(nAI+nAO)·2`
8. **Kanal:** tel·kesit (AC 9.6 / DC 6.2 / Sinyal 5.0 mm²); `G·Y·fill ≥ need` olan en küçük standart kanal

Ayrıntılı tanım ve sabitler için `src/lib/calc.ts`.

## Standartlar

EN 60204-1 (makine elektrik donanımı), IEC 61131-2 (PLC / EMC).
Klemens renk kodları WAGO/Phoenix konvansiyonuna uygundur.
