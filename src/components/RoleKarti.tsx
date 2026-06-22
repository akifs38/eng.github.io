import type { ComputeResult, PanelState } from '../lib/calc';

const MAX_ICONS = 24;

function RelayGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="6" width="18" height="12" rx="1.5" />
      <path d="M7 10v4M7 12h4" />
      <circle cx="16" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function RoleKarti({ r, state }: { r: ComputeResult; state: PanelState }) {
  const shown = Math.min(r.nRelay, MAX_ICONS);
  const extra = r.nRelay - shown;

  return (
    <div className="card">
      <div className="card-head">
        <h2>Ara Röle</h2>
        <span className="tag">min(röle çıkış, DO)</span>
      </div>
      <div className="card-body">
        <div className="relay-top">
          <span className="big">{r.nRelay}</span>
          <span className="unit">adet ara röle</span>
        </div>

        {r.nRelay > 0 ? (
          <div className="relay-icons">
            {Array.from({ length: shown }, (_, i) => (
              <span className="relay-chip" key={i} title="Ara röle">
                <RelayGlyph />
              </span>
            ))}
            {extra > 0 && <span className="relay-more">+{extra}</span>}
          </div>
        ) : (
          <p className="muted" style={{ margin: '12px 0' }}>
            Röle gerektiren çıkış girilmedi.
          </p>
        )}

        <p className="note">
          PLC transistör çıkışı (~0,5A) kontaktör bobini / 220V yük süremez → ağır çıkışlara ara röle.
          Hafif 24V yükler (LED, küçük valf) doğrudan sürülebilir. Hesap:{' '}
          <span className="mono">min({state.nRelayOut}, {state.nDO}) = {r.nRelay}</span>.
        </p>
      </div>
    </div>
  );
}
