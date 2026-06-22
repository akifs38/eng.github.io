import type { ChannelSpec, ComputeResult, PanelState } from '../lib/calc';
import { fmtInt, fmtPct } from '../lib/util';

const META: Record<ChannelSpec['cls'], { label: string; color: string }> = {
  ac: { label: 'AC güç (C3)', color: 'var(--phase)' },
  dc: { label: 'DC 24V (C2)', color: 'var(--v0)' },
  sig: { label: 'Sinyal (C1)', color: 'var(--signal)' },
};

function status(c: ChannelSpec, fill: number): { cls: string; text: string } {
  if (!c.channel || c.wires <= 0) return { cls: 'muted', text: '—' };
  if (c.warn) return { cls: 'danger', text: 'Büyüt' };
  if (c.fillRatio > fill - 0.1) return { cls: 'warn', text: 'Sınırda' };
  return { cls: 'ok', text: 'Uygun' };
}

function Row({ c, fill }: { c: ChannelSpec; fill: number }) {
  const m = META[c.cls];
  const st = status(c, fill);
  const barColor = st.cls === 'danger' ? 'var(--danger)' : st.cls === 'warn' ? 'var(--warn)' : 'var(--ok)';
  return (
    <tr>
      <td>
        <span className="cls-dot" style={{ '--d': m.color } as React.CSSProperties}>
          {m.label}
        </span>
      </td>
      <td className="num">{fmtInt(c.wires)}</td>
      <td className="num">{c.areaPer.toFixed(1)}</td>
      <td className="num">{fmtInt(c.need)}</td>
      <td className="num">{c.channel ? `${c.channel.w}×${c.channel.h}` : '—'}</td>
      <td className="num">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
          <span className="fillbar">
            <span style={{ width: `${Math.min(c.fillRatio, 1) * 100}%`, background: barColor }} />
          </span>
          {c.channel ? fmtPct(c.fillRatio) : '—'}
        </div>
      </td>
      <td>
        <span className={`status ${st.cls}`}>{st.text}</span>
      </td>
    </tr>
  );
}

export function KanalTablo({ r, state }: { r: ComputeResult; state: PanelState }) {
  return (
    <div className="card">
      <div className="card-head">
        <h2>Kablo Kanalları</h2>
        <span className="tag">doluluk ≤ {fmtPct(state.fill)} · ayrım {state.sep}mm</span>
      </div>
      <div className="card-body tight">
        <table className="ktable">
          <thead>
            <tr>
              <th>Sınıf</th>
              <th className="num">Tel</th>
              <th className="num">mm²/tel</th>
              <th className="num">Gerekli mm²</th>
              <th className="num">Kanal G×Y</th>
              <th className="num">Doluluk</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody>
            <Row c={r.channels.ac} fill={state.fill} />
            <Row c={r.channels.dc} fill={state.fill} />
            <Row c={r.channels.sig} fill={state.fill} />
          </tbody>
        </table>
      </div>
    </div>
  );
}
