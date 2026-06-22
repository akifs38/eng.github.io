import { useEffect, useMemo, useState } from 'react';
import { compute, type PanelState } from './lib/calc';
import { clearState, loadState, saveState } from './lib/storage';
import { defaultState } from './lib/defaults';
import { GirdiPaneli } from './components/GirdiPaneli';
import { KlemensGrid } from './components/KlemensGrid';
import { DinRay } from './components/DinRay';
import { RoleKarti } from './components/RoleKarti';
import { AlgoritmaKarti } from './components/AlgoritmaKarti';
import { PanoYerlesim } from './components/PanoYerlesim';
import { KanalTablo } from './components/KanalTablo';
import { Bom } from './components/Bom';

export function App() {
  const [state, setState] = useState<PanelState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const r = useMemo(() => compute(state), [state]);

  const patch = (p: Partial<PanelState>) => setState((s) => ({ ...s, ...p }));
  const reset = () => {
    clearState();
    setState(defaultState());
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18M9 3v18" />
              <circle cx="15.5" cy="15.5" r="1.6" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <div>
            <h1>Pano Tasarım Asistanı</h1>
            <p>Klemens · ara röle · 24V↔220V kablo kanalı ayrımı</p>
          </div>
        </div>
        <div className="header-actions">
          <span className="std-badge">EN 60204-1</span>
          <span className="std-badge">IEC 61131-2</span>
        </div>
      </header>

      <div className="layout">
        <aside className="col-inputs">
          <GirdiPaneli state={state} onPatch={patch} onReset={reset} />
        </aside>

        <main className="col-results">
          <KlemensGrid r={r} />
          <DinRay r={r} />
          <div className="results-row">
            <RoleKarti r={r} state={state} />
            <AlgoritmaKarti state={state} />
          </div>
          <PanoYerlesim state={state} r={r} />
          <KanalTablo r={r} state={state} />
          <Bom state={state} r={r} />
        </main>
      </div>
    </div>
  );
}
