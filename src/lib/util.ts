/** Küçük yardımcılar (formatlama, kimlik üretimi). */

let _seq = 0;

/** Kararlı, çakışmayan kimlik üretir (eleman satırları için). */
export function genId(prefix = 'm'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  _seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${_seq}`;
}

/** Tam sayı formatı (binlik ayraçlı, tr-TR). */
export function fmtInt(n: number): string {
  return Math.round(n).toLocaleString('tr-TR');
}

/** Yüzde formatı (0..1 → "%xx"). */
export function fmtPct(ratio: number): string {
  return `%${Math.round(ratio * 100)}`;
}

/** Sayıyı [min, max] aralığına ve tam sayıya sıkıştırır. */
export function clampInt(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/** Oranı [min, max] aralığına sıkıştırır (tam sayıya yuvarlamaz). */
export function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}
