import { describe, it, expect } from 'vitest';
import {
  compute,
  sizeChannel,
  CHANNEL_CATALOG,
  AREA_PER,
  type PanelState,
  type Material,
} from './calc';

function mat(id: string, cls: 'ac' | 'dc'): Material {
  return { id, name: id, cls, w: 80, h: 80 };
}

function baseState(over: Partial<PanelState> = {}): PanelState {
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
    spare: 0.2,
    fill: 0.6,
    sep: 50,
    mats: [mat('a', 'ac'), mat('b', 'ac'), mat('c', 'ac'), mat('d', 'dc'), mat('e', 'dc'), mat('f', 'dc')],
    ...over,
  };
}

describe('besleme klemensleri (kural 1)', () => {
  it('3F + N → L1,L2,L3,N,PE = 5', () => {
    const r = compute(baseState({ phases: 3, hasN: true }));
    expect(r.supply.map((s) => s.label)).toEqual(['L1', 'L2', 'L3', 'N', 'PE']);
    expect(r.nSupply).toBe(5);
  });

  it('3F nötrsüz → L1,L2,L3,PE = 4', () => {
    const r = compute(baseState({ phases: 3, hasN: false }));
    expect(r.supply.map((s) => s.label)).toEqual(['L1', 'L2', 'L3', 'PE']);
    expect(r.nSupply).toBe(4);
  });

  it('1F + N → L,N,PE = 3', () => {
    const r = compute(baseState({ phases: 1, hasN: true }));
    expect(r.supply.map((s) => s.label)).toEqual(['L', 'N', 'PE']);
    expect(r.nSupply).toBe(3);
  });

  it('1F nötrsüz → L,PE = 2', () => {
    const r = compute(baseState({ phases: 1, hasN: false }));
    expect(r.nSupply).toBe(2);
  });
});

describe('+24V / 0V dağıtım (kural 2)', () => {
  it('consumers = nDI+nDO+nDC24, ceil(*(1+spare))', () => {
    const r = compute(baseState({ nDI: 16, nDO: 16, nDC24: 6, spare: 0.2 }));
    expect(r.consumers).toBe(38);
    // 38 * 1.2 = 45.6 → 46
    expect(r.n24).toBe(46);
    expect(r.n0v).toBe(46);
  });
});

describe('giriş / çıkış (kural 3)', () => {
  it('nInput = nDI + nAI*2, nOutput = nDO + nAO*2', () => {
    const r = compute(baseState({ nDI: 16, nAI: 4, nDO: 16, nAO: 2 }));
    expect(r.nInput).toBe(24);
    expect(r.nOutput).toBe(20);
  });
});

describe('PE (kural 4)', () => {
  it('en az 3 olur (taban)', () => {
    const r = compute(baseState({ mats: [], nDI: 0 }));
    // max(3, ceil((0 + 0)/4)) = 3
    expect(r.nPE).toBe(3);
  });

  it('eleman ve DI sayısıyla büyür', () => {
    // mats=6, nDI=16 → ceil((6 + 16/4)/4) = ceil(10/4) = ceil(2.5) = 3
    const r = compute(baseState({ nDI: 16 }));
    expect(r.nPE).toBe(3);
    // mats=6, nDI=40 → ceil((6 + 10)/4) = ceil(4) = 4
    const r2 = compute(baseState({ nDI: 40 }));
    expect(r2.nPE).toBe(4);
  });
});

describe('toplam (kural 5)', () => {
  it('tüm klemens tiplerinin toplamı', () => {
    const r = compute(baseState());
    // 5 + 46 + 46 + 24 + 20 + 3 = 144
    expect(r.total).toBe(144);
    expect(r.total).toBe(r.nSupply + r.n24 + r.n0v + r.nInput + r.nOutput + r.nPE);
  });
});

describe('ara röle (kural 6)', () => {
  it('min(nRelayOut, nDO)', () => {
    expect(compute(baseState({ nRelayOut: 6, nDO: 16 })).nRelay).toBe(6);
    expect(compute(baseState({ nRelayOut: 30, nDO: 16 })).nRelay).toBe(16);
  });
});

describe('kablo telleri (kural 7)', () => {
  it('wiresAC / wiresDC / wiresSig', () => {
    const r = compute(baseState());
    // acElems = 3 → wiresAC = nSupply(5) + 3*3 + nRelay(6)*2 = 5+9+12 = 26
    expect(r.acElems).toBe(3);
    expect(r.wiresAC).toBe(26);
    // wiresDC = n24(46)+n0v(46)+nDI(16)+nDO(16)+nRelay(6)*2 = 136
    expect(r.wiresDC).toBe(136);
    // wiresSig = (nAI(4)+nAO(2))*2 = 12
    expect(r.wiresSig).toBe(12);
  });
});

describe('kanal boyutlandırma (kural 8)', () => {
  it('katalog artan alana göre sıralı', () => {
    const areas = CHANNEL_CATALOG.map((c) => c.w * c.h);
    const sorted = [...areas].sort((a, b) => a - b);
    expect(areas).toEqual(sorted);
  });

  it('en küçük uygun kanalı seçer, doluluk fill altındaysa uyarı yok', () => {
    // 26 tel AC: need = 26 * 9.6 = 249.6; 25×40 (1000) * 0.6 = 600 ≥ 249.6
    const r = compute(baseState());
    expect(r.channels.ac.need).toBeCloseTo(249.6, 5);
    expect(r.channels.ac.channel).toEqual({ w: 25, h: 40 });
    expect(r.channels.ac.warn).toBe(false);
    // 136 tel DC: need = 843.2; 25×60 (1500) * 0.6 = 900 ≥ 843.2
    expect(r.channels.dc.channel).toEqual({ w: 25, h: 60 });
    expect(r.channels.dc.fillRatio).toBeCloseTo(843.2 / 1500, 5);
    expect(r.channels.dc.warn).toBe(false);
  });

  it('tel yoksa kanal null, doluluk 0', () => {
    const r = compute(baseState({ nAI: 0, nAO: 0 }));
    expect(r.wiresSig).toBe(0);
    expect(r.channels.sig.channel).toBeNull();
    expect(r.channels.sig.fillRatio).toBe(0);
  });

  it('hiçbir kanal yetmezse en büyüğü seçer ve uyarı verir', () => {
    const spec = sizeChannel('dc', 2000, AREA_PER.dc, 0.6);
    // need = 2000 * 6.2 = 12400 > 120×80 (9600) * 0.6 = 5760
    expect(spec.channel).toEqual({ w: 120, h: 80 });
    expect(spec.warn).toBe(true);
    expect(spec.fillRatio).toBeGreaterThan(0.6);
  });
});

describe('saflık', () => {
  it('aynı girdi aynı çıktıyı verir ve girdiyi değiştirmez', () => {
    const s = baseState();
    const snapshot = JSON.stringify(s);
    const a = compute(s);
    const b = compute(s);
    expect(a).toEqual(b);
    expect(JSON.stringify(s)).toBe(snapshot);
  });
});
