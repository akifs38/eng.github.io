import type { Material, PanelState, Phases } from './calc';
import { defaultState } from './defaults';
import { clamp, clampInt, genId } from './util';

const KEY = 'pano-tasarim-asistani:v1';

/**
 * Gelen (güvenilmez) veriyi varsayılanlarla birleştirip her alanı
 * makul aralığa sıkıştırır. Eksik/bozuk alanlar varsayılana düşer.
 */
export function sanitize(raw: unknown): PanelState {
  const d = defaultState();
  if (!raw || typeof raw !== 'object') return d;
  const o = raw as Record<string, unknown>;

  const num = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);

  const phases: Phases = o.phases === 1 ? 1 : 3;

  const mats: Material[] = Array.isArray(o.mats)
    ? o.mats.slice(0, 200).map((m) => {
        const mm = (m ?? {}) as Record<string, unknown>;
        return {
          id: typeof mm.id === 'string' ? mm.id : genId(),
          name: typeof mm.name === 'string' ? mm.name : 'Eleman',
          cls: mm.cls === 'ac' ? 'ac' : 'dc',
          w: clampInt(num(mm.w, 60), 5, 2000),
          h: clampInt(num(mm.h, 80), 5, 2000),
        };
      })
    : d.mats;

  return {
    panelW: clampInt(num(o.panelW, d.panelW), 10, 600),
    panelH: clampInt(num(o.panelH, d.panelH), 10, 600),
    panelD: clampInt(num(o.panelD, d.panelD), 5, 120),
    phases,
    hasN: bool(o.hasN, d.hasN),
    hasDC: bool(o.hasDC, d.hasDC),
    nDI: clampInt(num(o.nDI, d.nDI), 0, 4096),
    nDO: clampInt(num(o.nDO, d.nDO), 0, 4096),
    nAI: clampInt(num(o.nAI, d.nAI), 0, 4096),
    nAO: clampInt(num(o.nAO, d.nAO), 0, 4096),
    nDC24: clampInt(num(o.nDC24, d.nDC24), 0, 4096),
    nRelayOut: clampInt(num(o.nRelayOut, d.nRelayOut), 0, 4096),
    spare: clamp(num(o.spare, d.spare), 0, 2),
    fill: clamp(num(o.fill, d.fill), 0.1, 1),
    sep: clampInt(num(o.sep, d.sep), 0, 500),
    mats,
  };
}

export function loadState(): PanelState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return sanitize(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

export function saveState(state: PanelState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* kota dolu / gizli mod — sessizce geç */
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* yok say */
  }
}
