import { useMemo, useState } from 'react';
import type { ComputeResult, PanelState } from '../lib/calc';
import { buildBom } from '../lib/bom';

export function Bom({ state, r }: { state: PanelState; r: ComputeResult }) {
  const text = useMemo(() => buildBom(state, r), [state, r]);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Pano API yoksa eski yöntem
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* yok say */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const download = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pano-ozet.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      <div className="card-head">
        <h2>Özet / BOM</h2>
        <div className="bom-actions">
          {copied && <span className="copied">kopyalandı ✓</span>}
          <button type="button" className="btn small" onClick={copy}>
            ⧉ Kopyala
          </button>
          <button type="button" className="btn small primary" onClick={download}>
            ↓ .txt indir
          </button>
        </div>
      </div>
      <div className="card-body tight">
        <pre className="bom-pre">{text}</pre>
      </div>
    </div>
  );
}
