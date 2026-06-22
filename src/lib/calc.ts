/**
 * Pano Tasarım Asistanı — saf hesap motoru.
 *
 * Brief'teki "Hesap kuralları (motor — birebir korunacak)" bölümü buraya
 * birebir taşınmıştır. Bu modül tamamen saftır: DOM, React veya yan etki
 * içermez; aynı girdiye her zaman aynı çıktıyı verir (kolay test edilir).
 *
 * Kaynak standartlar: EN 60204-1 (makine elektrik donanımı),
 * IEC 61131-2 (PLC / EMC).
 */

export type Phases = 1 | 3;
export type MatClass = 'ac' | 'dc';

/** Pano içindeki bir eleman (montaj plakası üstü). Ölçüler mm. */
export interface Material {
  /** React anahtarı / düzenleme için kararlı kimlik. */
  id: string;
  name: string;
  /** Bağlı olduğu güç sınıfı: 'ac' (220/380V) veya 'dc' (24V). */
  cls: MatClass;
  /** Genişlik (mm). */
  w: number;
  /** Yükseklik (mm). */
  h: number;
}

/** Aracın tüm girdi durumu. */
export interface PanelState {
  /** Pano genişliği (cm). */
  panelW: number;
  /** Pano yüksekliği (cm). */
  panelH: number;
  /** Pano derinliği (cm) — bilgi amaçlı. */
  panelD: number;

  /** AC besleme: 1 (1F 220V) veya 3 (3F 380V). */
  phases: Phases;
  /** Nötr hattı var mı. */
  hasN: boolean;
  /** 24V DC besleme (PSU) var mı. */
  hasDC: boolean;

  /** Dijital giriş sayısı. */
  nDI: number;
  /** Dijital çıkış sayısı. */
  nDO: number;
  /** Analog giriş sayısı. */
  nAI: number;
  /** Analog çıkış sayısı. */
  nAO: number;
  /** Bağımsız 24V tüketici sayısı (PLC, fan, sinyal lambası…). */
  nDC24: number;
  /** Röle gerektiren çıkış sayısı (≤ nDO). */
  nRelayOut: number;

  /** Yedek klemens oranı (0..1, varsayılan 0.20). */
  spare: number;
  /** Kanal doluluk sınırı (0..1, varsayılan 0.60). */
  fill: number;
  /** AC↔DC minimum ayrım mesafesi (mm, varsayılan 50). */
  sep: number;

  /** Eleman listesi. */
  mats: Material[];
}

export type SupplyKind = 'phase' | 'neutral' | 'pe';

export interface SupplyTerminal {
  label: string;
  kind: SupplyKind;
}

export type ChannelClass = 'ac' | 'dc' | 'sig';

export interface ChannelSize {
  /** Genişlik (mm). */
  w: number;
  /** Yükseklik (mm). */
  h: number;
}

export interface ChannelSpec {
  cls: ChannelClass;
  /** Bu kanaldan geçen tel sayısı. */
  wires: number;
  /** Tel başı tahmini kesit, kılıf dâhil (mm²). */
  areaPer: number;
  /** Gereken toplam kesit alanı = wires * areaPer (mm²). */
  need: number;
  /** Seçilen standart kanal (tel yoksa null). */
  channel: ChannelSize | null;
  /** Doluluk oranı need / (w*h), 0..1+. */
  fillRatio: number;
  /** Doluluk, fill sınırını aşıyorsa true ("büyüt" uyarısı). */
  warn: boolean;
}

export interface ComputeResult {
  // 1) Besleme
  supply: SupplyTerminal[];
  nSupply: number;
  // 2) +24V / 0V
  consumers: number;
  n24: number;
  n0v: number;
  // 3) Giriş / Çıkış
  nInput: number;
  nOutput: number;
  // 4) PE
  nPE: number;
  // 5) Toplam
  total: number;
  // 6) Ara röle
  nRelay: number;
  // 7) Kablo telleri
  acElems: number;
  wiresAC: number;
  wiresDC: number;
  wiresSig: number;
  // 8) Kanallar
  channels: {
    ac: ChannelSpec;
    dc: ChannelSpec;
    sig: ChannelSpec;
  };
}

/** Varsayılan oran/mesafe değerleri (brief). */
export const DEFAULTS = {
  spare: 0.2,
  fill: 0.6,
  sep: 50,
} as const;

/**
 * Standart kablo kanalı kataloğu (G×Y mm).
 * Liste artan kesit alanına göre sıralıdır; "en küçük uygun kanal" seçimi
 * bu sırada ilk uyan elemandır.
 */
export const CHANNEL_CATALOG: ReadonlyArray<ChannelSize> = [
  { w: 25, h: 40 }, // 1000
  { w: 25, h: 60 }, // 1500
  { w: 40, h: 40 }, // 1600
  { w: 40, h: 60 }, // 2400
  { w: 60, h: 40 }, // 2400
  { w: 60, h: 60 }, // 3600
  { w: 80, h: 60 }, // 4800
  { w: 100, h: 60 }, // 6000
  { w: 120, h: 80 }, // 9600
];

/** Tel başı tahmini kesit (kılıf dâhil), sınıfa göre (mm²). */
export const AREA_PER: Record<ChannelClass, number> = {
  ac: 9.6,
  dc: 6.2,
  sig: 5.0,
};

/**
 * 8) Kanal boyutlandırma.
 *
 * need = wires * areaPer; w*h*fill ≥ need olan en küçük kanalı seç.
 * doluluk = need / (w*h); fill üstündeyse "büyüt" uyarısı.
 *
 * Hiçbir kanal uymazsa en büyük kanal seçilir ve warn=true verilir.
 */
export function sizeChannel(
  cls: ChannelClass,
  wires: number,
  areaPer: number,
  fill: number,
): ChannelSpec {
  const need = wires * areaPer;

  if (wires <= 0) {
    return { cls, wires, areaPer, need, channel: null, fillRatio: 0, warn: false };
  }

  for (const ch of CHANNEL_CATALOG) {
    if (ch.w * ch.h * fill >= need) {
      return { cls, wires, areaPer, need, channel: ch, fillRatio: need / (ch.w * ch.h), warn: false };
    }
  }

  // Katalogdaki hiçbir kanal yetmedi: en büyüğü seç, "büyüt" uyarısı ver.
  const largest = CHANNEL_CATALOG[CHANNEL_CATALOG.length - 1];
  return {
    cls,
    wires,
    areaPer,
    need,
    channel: largest,
    fillRatio: need / (largest.w * largest.h),
    warn: true,
  };
}

/**
 * Ana hesap fonksiyonu. Brief'teki 8 kuralı sırasıyla uygular.
 */
export function compute(state: PanelState): ComputeResult {
  const { phases, hasN, nDI, nDO, nAI, nAO, nDC24, nRelayOut, spare, fill, mats } = state;

  // 1) Besleme klemensleri
  const supply: SupplyTerminal[] = [];
  if (phases === 3) {
    supply.push({ label: 'L1', kind: 'phase' });
    supply.push({ label: 'L2', kind: 'phase' });
    supply.push({ label: 'L3', kind: 'phase' });
  } else {
    supply.push({ label: 'L', kind: 'phase' });
  }
  if (hasN) supply.push({ label: 'N', kind: 'neutral' });
  supply.push({ label: 'PE', kind: 'pe' });
  const nSupply = supply.length;

  // 2) +24V ve 0V dağıtım klemensleri
  const consumers = nDI + nDO + nDC24;
  const n24 = Math.ceil(consumers * (1 + spare));
  const n0v = Math.ceil(consumers * (1 + spare));

  // 3) Giriş / Çıkış klemensleri
  const nInput = nDI + nAI * 2;
  const nOutput = nDO + nAO * 2;

  // 4) Topraklama (PE)
  const elemanSayisi = mats.length;
  const nPE = Math.max(3, Math.ceil((elemanSayisi + nDI / 4) / 4));

  // 5) Toplam
  const total = nSupply + n24 + n0v + nInput + nOutput + nPE;

  // 6) Ara röle
  const nRelay = Math.min(nRelayOut, nDO);

  // 7) Kablo telleri (kanal için)
  const acElems = mats.filter((m) => m.cls === 'ac').length;
  const wiresAC = nSupply + acElems * 3 + nRelay * 2; // röle KONTAK tarafı (220V)
  const wiresDC = n24 + n0v + nDI + nDO + nRelay * 2; // röle BOBİN tarafı (24V)
  const wiresSig = (nAI + nAO) * 2;

  // 8) Kanal boyutlandırma
  const channels = {
    ac: sizeChannel('ac', wiresAC, AREA_PER.ac, fill),
    dc: sizeChannel('dc', wiresDC, AREA_PER.dc, fill),
    sig: sizeChannel('sig', wiresSig, AREA_PER.sig, fill),
  };

  return {
    supply,
    nSupply,
    consumers,
    n24,
    n0v,
    nInput,
    nOutput,
    nPE,
    total,
    nRelay,
    acElems,
    wiresAC,
    wiresDC,
    wiresSig,
    channels,
  };
}
