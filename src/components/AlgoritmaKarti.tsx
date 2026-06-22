import type { PanelState } from '../lib/calc';

export function AlgoritmaKarti({ state }: { state: PanelState }) {
  const steps: { title: string; body: React.ReactNode }[] = [
    {
      title: 'Sınıflandır',
      body: (
        <>
          C3 = AC güç (220/380V, kontaktör kontağı), C2 = DC 24V kontrol/IO, C1 = hassas sinyal
          (analog, enkoder, haberleşme). En gürültülü C3, en hassas C1.
        </>
      ),
    },
    {
      title: 'Bölgele',
      body: (
        <>
          Panoyu iki bölgeye ayır: bir taraf AC/güç (şalter, PSU, kontaktör), diğer taraf DC/kontrol
          (PLC, röle, IO). Elemanlar kendi bölgesine yerleşir.
        </>
      ),
    },
    {
      title: 'Ayrı kanal ata',
      body: (
        <>
          C3 → güç kanalı (sol/alt), C2 → kontrol kanalı (sağ/üst), C1 mümkünse üçüncü ekranlı kanal.
          Aynı kanalda AC güç + analog taşınmaz.
        </>
      ),
    },
    {
      title: 'Paralel mesafe',
      body: (
        <>
          AC ve DC kanalları paralel giderken min <span className="chip">{state.sep} mm</span>;
          sağlanamıyorsa araya metal bölme/sac. Paralel uzunluğu minimize et.
        </>
      ),
    },
    {
      title: '90° kesişme',
      body: <>Zorunlu kesişmeler yalnız dik açıyla (kapasitif/endüktif kuplaj minimum).</>,
    },
    {
      title: 'Doluluk & yedek',
      body: (
        <>
          Kanal kesiti tel sayısına göre, doluluk ≤ <span className="chip">{Math.round(state.fill * 100)}%</span>,
          %{Math.round(state.spare * 100)} büyüme payı; güç ve kontrol için ayrı kesit.
        </>
      ),
    },
  ];

  return (
    <div className="card">
      <div className="card-head">
        <h2>Kanal Ayrım Algoritması</h2>
        <span className="tag">EN 60204-1 · IEC 61131-2</span>
      </div>
      <div className="card-body">
        <div className="algo-list">
          {steps.map((s, i) => (
            <div className="algo-step" key={i}>
              <div className="algo-num">{i + 1}</div>
              <div>
                <h4>{s.title}</h4>
                <p>{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
