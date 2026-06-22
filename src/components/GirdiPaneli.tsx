import { useState } from 'react';
import type { Material, PanelState } from '../lib/calc';
import { ELEMENT_PRESETS } from '../lib/catalog';
import { genId } from '../lib/util';
import { BareNum, NumField, RangeField, Segmented, Toggle } from './controls';

export function GirdiPaneli(props: {
  state: PanelState;
  onPatch: (patch: Partial<PanelState>) => void;
  onReset: () => void;
}) {
  const { state, onPatch, onReset } = props;
  const [presetIdx, setPresetIdx] = useState(0);

  const setMats = (mats: Material[]) => onPatch({ mats });
  const updateMat = (id: string, patch: Partial<Material>) =>
    setMats(state.mats.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const removeMat = (id: string) => setMats(state.mats.filter((m) => m.id !== id));
  const addPreset = () => {
    const p = ELEMENT_PRESETS[presetIdx];
    if (!p) return;
    setMats([...state.mats, { id: genId(), name: p.name, cls: p.cls, w: p.w, h: p.h }]);
  };
  const addBlank = () =>
    setMats([...state.mats, { id: genId(), name: 'Eleman', cls: 'dc', w: 60, h: 80 }]);

  return (
    <div className="inputs">
      <section>
        <h3 className="section-title">Pano</h3>
        <div className="grid-3">
          <NumField label="Genişlik" value={state.panelW} onChange={(panelW) => onPatch({ panelW })} min={10} max={600} suffix="cm" />
          <NumField label="Yükseklik" value={state.panelH} onChange={(panelH) => onPatch({ panelH })} min={10} max={600} suffix="cm" />
          <NumField label="Derinlik" value={state.panelD} onChange={(panelD) => onPatch({ panelD })} min={5} max={120} suffix="cm" hint="Bilgi amaçlı" />
        </div>
      </section>

      <section>
        <h3 className="section-title">Besleme</h3>
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div className="field">
            <span className="field-label">AC faz</span>
            <Segmented
              value={state.phases}
              onChange={(phases) => onPatch({ phases })}
              options={[
                { value: 1, label: '1F 220V' },
                { value: 3, label: '3F 380V' },
              ]}
            />
          </div>
          <div className="field" style={{ gap: 10 }}>
            <Toggle label="Nötr (N)" checked={state.hasN} onChange={(hasN) => onPatch({ hasN })} />
            <Toggle label="24V DC (PSU)" checked={state.hasDC} onChange={(hasDC) => onPatch({ hasDC })} />
          </div>
        </div>
      </section>

      <section>
        <h3 className="section-title">Sinyaller</h3>
        <div className="grid-2">
          <NumField label="Dijital giriş (DI)" value={state.nDI} onChange={(nDI) => onPatch({ nDI })} max={4096} />
          <NumField label="Dijital çıkış (DO)" value={state.nDO} onChange={(nDO) => onPatch({ nDO, nRelayOut: Math.min(state.nRelayOut, nDO) })} max={4096} />
          <NumField label="Analog giriş (AI)" value={state.nAI} onChange={(nAI) => onPatch({ nAI })} max={4096} hint="2 tel: sinyal + ortak/ekran" />
          <NumField label="Analog çıkış (AO)" value={state.nAO} onChange={(nAO) => onPatch({ nAO })} max={4096} hint="2 tel: sinyal + ortak/ekran" />
          <NumField label="24V tüketici" value={state.nDC24} onChange={(nDC24) => onPatch({ nDC24 })} max={4096} hint="PLC, fan, sinyal lambası…" />
          <NumField label="Röle gerektiren çıkış" value={state.nRelayOut} onChange={(nRelayOut) => onPatch({ nRelayOut })} max={state.nDO} hint="≤ DO. Ağır / 220V yükler." />
        </div>
      </section>

      <section>
        <h3 className="section-title">Parametreler</h3>
        <RangeField label="Yedek klemens oranı" value={state.spare} onChange={(spare) => onPatch({ spare })} min={0} max={1} step={0.05} hint="+24V / 0V dağıtımına eklenir" />
        <div style={{ height: 10 }} />
        <RangeField label="Kanal doluluk sınırı" value={state.fill} onChange={(fill) => onPatch({ fill })} min={0.2} max={1} step={0.05} hint="Bu oranı aşan kanal 'büyüt' uyarısı verir" />
        <div style={{ height: 10 }} />
        <NumField label="Min AC↔DC ayrım" value={state.sep} onChange={(sep) => onPatch({ sep })} min={0} max={500} step={5} suffix="mm" hint="EN 60204-1 / IEC 61131-2 EMC" />
      </section>

      <section>
        <h3 className="section-title">
          Elemanlar <span className="muted" style={{ fontWeight: 400 }}>({state.mats.length})</span>
        </h3>
        <div className="mat-list">
          {state.mats.map((m) => (
            <div className="mat-row" key={m.id}>
              <input
                className="name"
                value={m.name}
                onChange={(e) => updateMat(m.id, { name: e.target.value })}
                aria-label="Eleman adı"
              />
              <button
                type="button"
                className={`cls-pill ${m.cls}`}
                title="AC ↔ DC değiştir"
                onClick={() => updateMat(m.id, { cls: m.cls === 'ac' ? 'dc' : 'ac' })}
              >
                {m.cls.toUpperCase()}
              </button>
              <BareNum
                className="dim"
                value={m.w}
                min={5}
                max={2000}
                ariaLabel="Genişlik mm"
                onChange={(w) => updateMat(m.id, { w })}
              />
              <BareNum
                className="dim"
                value={m.h}
                min={5}
                max={2000}
                ariaLabel="Yükseklik mm"
                onChange={(h) => updateMat(m.id, { h })}
              />
              <button type="button" className="mat-del" title="Sil" onClick={() => removeMat(m.id)}>
                ×
              </button>
            </div>
          ))}
        </div>
        <div className="mat-add">
          <select value={presetIdx} onChange={(e) => setPresetIdx(Number(e.target.value))} aria-label="Hazır eleman">
            {ELEMENT_PRESETS.map((p, i) => (
              <option key={p.name} value={i}>
                {p.name} · {p.cls.toUpperCase()} · {p.w}×{p.h}
              </option>
            ))}
          </select>
          <button type="button" className="btn small" onClick={addPreset}>
            + Ekle
          </button>
          <button type="button" className="btn small ghost" onClick={addBlank}>
            Boş
          </button>
        </div>
      </section>

      <section>
        <button type="button" className="btn ghost danger small" onClick={onReset}>
          ↺ Varsayılana dön
        </button>
      </section>
    </div>
  );
}
