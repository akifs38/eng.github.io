/**
 * Basit raf (shelf) bin-packing — pano yerleşim görseli için.
 *
 * Elemanlar yüksekliğe göre azalan sırada, soldan sağa raflara dizilir;
 * satır genişliği bittiğinde yeni rafa (alt satıra) geçilir. Gelişmiş bir
 * yerleştirme değil; "Sonraki adımlar"daki gerçek bin-packing'e kadar
 * okunabilir bir şematik üretmeye yeter.
 */

export interface PackItem {
  id: string;
  w: number;
  h: number;
}

export interface Placed<T extends PackItem> {
  item: T;
  x: number;
  y: number;
}

export interface PackResult<T extends PackItem> {
  placed: Placed<T>[];
  /** Kullanılan toplam yükseklik. */
  usedH: number;
  /** Yerleşim alan yüksekliğini aştı mı. */
  overflow: boolean;
}

export function shelfPack<T extends PackItem>(
  items: T[],
  areaW: number,
  areaH: number,
  gap = 6,
): PackResult<T> {
  const sorted = [...items].sort((a, b) => b.h - a.h);

  const placed: Placed<T>[] = [];
  let x = 0;
  let y = 0;
  let rowH = 0;

  for (const item of sorted) {
    // Sığmayan tek eleman: rafı yine de başlat (taşma görselde belli olur).
    if (x > 0 && x + item.w > areaW) {
      x = 0;
      y += rowH + gap;
      rowH = 0;
    }
    placed.push({ item, x, y });
    x += item.w + gap;
    rowH = Math.max(rowH, item.h);
  }

  const usedH = placed.length ? y + rowH : 0;
  return { placed, usedH, overflow: usedH > areaH };
}
