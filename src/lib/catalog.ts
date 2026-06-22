import type { MatClass } from './calc';

/**
 * Hazır eleman kütüphanesi (hızlı ekleme presetleri).
 *
 * Ölçüler yaklaşıktır (mm) ve kabaca yaygın Siemens / genel pano elemanlarını
 * temsil eder; kesin katalog değeri değildir, eklendikten sonra düzenlenebilir.
 * AC = güç bölgesi (220/380V), DC = kontrol bölgesi (24V).
 */
export interface PresetItem {
  name: string;
  cls: MatClass;
  w: number;
  h: number;
  /** Kısa açıklama (UI ipucu). */
  note?: string;
}

export const ELEMENT_PRESETS: PresetItem[] = [
  { name: 'Ana Şalter', cls: 'ac', w: 90, h: 130, note: 'Yük ayırıcı / kompakt şalter' },
  { name: 'Otomatik Sigorta (1F)', cls: 'ac', w: 18, h: 85, note: 'MCB, kutup başı ~18mm' },
  { name: 'Otomatik Sigorta (3F)', cls: 'ac', w: 54, h: 85, note: '3 kutuplu MCB' },
  { name: 'Kontaktör 3RT', cls: 'ac', w: 45, h: 80, note: 'Güç kontaktörü' },
  { name: 'Motor Koruma 3RV', cls: 'ac', w: 45, h: 100, note: 'Motor koruma şalteri' },
  { name: 'SITOP PSU (24V)', cls: 'ac', w: 70, h: 125, note: 'AC giriş → 24V DC çıkış' },
  { name: 'SINAMICS V90', cls: 'ac', w: 70, h: 180, note: 'Servo sürücü' },
  { name: 'S7-1200 CPU', cls: 'dc', w: 110, h: 100, note: 'PLC CPU' },
  { name: 'S7-1200 SM (IO)', cls: 'dc', w: 45, h: 100, note: 'Sinyal modülü' },
  { name: 'Ara Röle (soketli)', cls: 'dc', w: 16, h: 80, note: 'Tekli ara röle + soket' },
  { name: 'Röle Bloğu (8li)', cls: 'dc', w: 90, h: 80, note: 'Çoklu röle modülü' },
  { name: 'Ethernet Switch', cls: 'dc', w: 60, h: 90, note: 'Endüstriyel switch' },
  { name: 'Klemens Bloğu', cls: 'dc', w: 60, h: 70, note: 'Ek klemens grubu' },
];
