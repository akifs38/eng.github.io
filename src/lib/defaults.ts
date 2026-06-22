import { DEFAULTS, type PanelState } from './calc';
import { genId } from './util';

/** İlk açılışta gösterilecek örnek durum. */
export function defaultState(): PanelState {
  return {
    panelW: 80,
    panelH: 100,
    panelD: 30,
    phases: 3,
    hasN: true,
    hasDC: true,
    nDI: 16,
    nDO: 16,
    nAI: 4,
    nAO: 2,
    nDC24: 6,
    nRelayOut: 6,
    spare: DEFAULTS.spare,
    fill: DEFAULTS.fill,
    sep: DEFAULTS.sep,
    mats: [
      { id: genId(), name: 'Ana Şalter', cls: 'ac', w: 90, h: 130 },
      { id: genId(), name: 'Kontaktör 3RT', cls: 'ac', w: 45, h: 80 },
      { id: genId(), name: 'SITOP PSU (24V)', cls: 'ac', w: 70, h: 125 },
      { id: genId(), name: 'S7-1200 CPU', cls: 'dc', w: 110, h: 100 },
      { id: genId(), name: 'Röle Bloğu (8li)', cls: 'dc', w: 90, h: 80 },
      { id: genId(), name: 'Klemens Bloğu', cls: 'dc', w: 60, h: 70 },
    ],
  };
}
