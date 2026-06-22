import type { ComputeResult } from '../lib/calc';
import { fmtInt } from '../lib/util';

export function KlemensGrid({ r }: { r: ComputeResult }) {
  const cards = [
    { label: 'Besleme', val: r.nSupply, sub: r.supply.map((s) => s.label).join(' '), c: 'var(--phase)' },
    { label: '+24V', val: r.n24, sub: 'köprülü dağıtım', c: 'var(--v24)' },
    { label: '0V', val: r.n0v, sub: 'dönüş hattı', c: 'var(--v0)' },
    { label: 'Giriş', val: r.nInput, sub: 'DI + AI×2', c: 'var(--signal)' },
    { label: 'Çıkış', val: r.nOutput, sub: 'DO + AO×2', c: 'var(--output)' },
    { label: 'PE', val: r.nPE, sub: 'topraklama', c: 'var(--pe)' },
  ];

  return (
    <div className="card">
      <div className="card-head">
        <h2>Klemens İhtiyacı</h2>
        <span className="tag">adet</span>
      </div>
      <div className="card-body">
        <div className="klemens-grid">
          {cards.map((c) => (
            <div className="kcard" key={c.label} style={{ '--c': c.c } as React.CSSProperties}>
              <div className="k-label">{c.label}</div>
              <div className="k-val">{fmtInt(c.val)}</div>
              <div className="k-sub">{c.sub}</div>
            </div>
          ))}
          <div className="kcard total">
            <div>
              <div className="k-label">Toplam Klemens</div>
              <div className="k-sub">besleme + 24V + 0V + giriş + çıkış + PE</div>
            </div>
            <div className="k-val">{fmtInt(r.total)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
