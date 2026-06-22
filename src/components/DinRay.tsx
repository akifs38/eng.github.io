import type { ComputeResult, SupplyKind } from '../lib/calc';

const MAX_DRAW = 28; // grup başına çizilen azami klemens (sayı yine de tam gösterilir)

function kindColor(k: SupplyKind): string {
  if (k === 'phase') return 'var(--phase)';
  if (k === 'neutral') return 'var(--neutral)';
  return 'var(--pe)';
}

interface Group {
  key: string;
  label: string;
  colors: string[]; // her klemensin kapak rengi
  total: number;
}

function fill(color: string, n: number): string[] {
  return Array.from({ length: Math.max(0, Math.min(n, MAX_DRAW)) }, () => color);
}

export function DinRay({ r }: { r: ComputeResult }) {
  const groups: Group[] = [
    { key: 'sup', label: 'Besleme', colors: r.supply.map((s) => kindColor(s.kind)), total: r.nSupply },
    { key: 'v24', label: '+24V', colors: fill('var(--v24)', r.n24), total: r.n24 },
    { key: 'v0', label: '0V', colors: fill('var(--v0)', r.n0v), total: r.n0v },
    { key: 'in', label: 'Giriş', colors: fill('var(--signal)', r.nInput), total: r.nInput },
    { key: 'out', label: 'Çıkış', colors: fill('var(--output)', r.nOutput), total: r.nOutput },
    { key: 'pe', label: 'PE', colors: fill('var(--pe)', r.nPE), total: r.nPE },
  ];

  const legend = [
    { c: 'var(--phase)', t: 'Faz (L)' },
    { c: 'var(--neutral)', t: 'Nötr (N)' },
    { c: 'var(--v24)', t: '+24V' },
    { c: 'var(--v0)', t: '0V' },
    { c: 'var(--signal)', t: 'Giriş/Sinyal' },
    { c: 'var(--output)', t: 'Çıkış' },
    { c: 'var(--pe)', t: 'PE' },
  ];

  return (
    <div className="card">
      <div className="card-head">
        <h2>DIN Ray Dizilimi</h2>
        <span className="tag">{r.total} klemens · renk kodlu</span>
      </div>
      <div className="card-body">
        <div className="dinrail">
          {groups.map((g) => {
            const truncated = g.total > g.colors.length;
            return (
              <div className="tgroup" key={g.key}>
                <div className="tgroup-rail">
                  {g.colors.map((c, i) => (
                    <div className="terminal" key={i} style={{ '--tc': c } as React.CSSProperties}>
                      <div className="cap" />
                      <div className="screw" />
                    </div>
                  ))}
                </div>
                <div className="tgroup-foot">
                  <span className="lbl">{g.label}</span>
                  <span className="cnt">
                    {g.total}
                    {truncated && <span className="muted"> (+{g.total - g.colors.length})</span>}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="legend">
          {legend.map((l) => (
            <span className="legend-item" key={l.t}>
              <span className="legend-swatch" style={{ background: l.c }} />
              {l.t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
