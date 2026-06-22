import { useMemo } from 'react';
import type { ComputeResult, PanelState } from '../lib/calc';
import { shelfPack } from '../lib/packing';
import { clamp } from '../lib/util';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const MARGIN = 56; // etiketler için kenar boşluğu (viewBox birimi)
const INNER_W = 880; // plakanın sığacağı azami genişlik
const INNER_H = 920; // plakanın sığacağı azami yükseklik
const ZONE_LABEL_H = 26;
const PACK_PAD = 10;

const PHASE = '#b5763e';
const V0 = '#3f8fd6';

/** Rect ({w,h}) → SVG <rect> öznitelikleri ({width,height}). */
function ra(r: Rect) {
  return { x: r.x, y: r.y, width: Math.max(0, r.w), height: Math.max(0, r.h) };
}

export function PanoYerlesim({ state, r }: { state: PanelState; r: ComputeResult }) {
  const g = useMemo(() => geometry(state, r), [state, r]);

  return (
    <div className="card">
      <div className="card-head">
        <h2>Pano Yerleşimi</h2>
        <span className="tag">
          {state.panelW}×{state.panelH} cm · şematik
        </span>
      </div>
      <div className="card-body">
        <div className="layout-svg-wrap">
          <svg
            className="layout-svg"
            viewBox={`0 0 ${g.vw} ${g.vh}`}
            role="img"
            aria-label="Pano montaj plakası yerleşim şeması"
          >
            <defs>
              <pattern id="duct-pwr" width="12" height="12" patternUnits="userSpaceOnUse">
                <rect width="12" height="12" fill="rgba(181,118,62,0.10)" />
                <rect width="2.5" height="12" fill="rgba(181,118,62,0.40)" />
              </pattern>
              <pattern id="duct-ctl" width="12" height="12" patternUnits="userSpaceOnUse">
                <rect width="12" height="12" fill="rgba(63,143,214,0.09)" />
                <rect width="2.5" height="12" fill="rgba(63,143,214,0.40)" />
              </pattern>
              <pattern id="sep-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="10" height="10" fill="rgba(138,147,160,0.10)" />
                <rect width="3" height="10" fill="rgba(138,147,160,0.45)" />
              </pattern>
            </defs>

            {/* montaj plakası */}
            <rect
              x={g.plate.x}
              y={g.plate.y}
              width={g.plate.w}
              height={g.plate.h}
              rx={6}
              fill="#12161d"
              stroke="#2a3340"
              strokeWidth={2}
            />

            {/* perimetre kanalları: güç (sol+alt), kontrol (sağ+üst) */}
            <g stroke="rgba(255,255,255,0.06)" strokeWidth={1}>
              <rect {...ra(g.ch.leftPower)} fill="url(#duct-pwr)" />
              <rect {...ra(g.ch.bottomPower)} fill="url(#duct-pwr)" />
              <rect {...ra(g.ch.rightControl)} fill="url(#duct-ctl)" />
              <rect {...ra(g.ch.topControl)} fill="url(#duct-ctl)" />
            </g>

            {/* bölge zeminleri */}
            <rect {...ra(g.acZone)} fill="rgba(181,118,62,0.06)" stroke="rgba(181,118,62,0.30)" strokeDasharray="4 4" />
            <rect {...ra(g.dcZone)} fill="rgba(63,143,214,0.05)" stroke="rgba(63,143,214,0.30)" strokeDasharray="4 4" />

            {/* orta ayrım bandı */}
            <rect {...ra(g.sepBand)} fill="url(#sep-hatch)" stroke="rgba(138,147,160,0.4)" strokeWidth={1} />

            {/* elemanlar */}
            <clipPath id="clip-ac">
              <rect {...ra(g.acZone)} />
            </clipPath>
            <clipPath id="clip-dc">
              <rect {...ra(g.dcZone)} />
            </clipPath>
            <g clipPath="url(#clip-ac)">
              {g.acPlaced.map((p) => (
                <ElemBox key={p.item.id} x={p.x} y={p.y} w={p.item.w} h={p.item.h} name={p.item.name} color={PHASE} />
              ))}
            </g>
            <g clipPath="url(#clip-dc)">
              {g.dcPlaced.map((p) => (
                <ElemBox key={p.item.id} x={p.x} y={p.y} w={p.item.w} h={p.item.h} name={p.item.name} color={V0} />
              ))}
            </g>

            {/* bölge etiketleri */}
            <text x={g.acZone.x + 8} y={g.acZone.y + 17} fill={PHASE} fontSize={14} fontFamily="var(--font-head)" fontWeight={600}>
              AC · GÜÇ
            </text>
            <text x={g.dcZone.x + 8} y={g.dcZone.y + 17} fill={V0} fontSize={14} fontFamily="var(--font-head)" fontWeight={600}>
              DC · KONTROL
            </text>

            {/* ayrım bandı etiketi */}
            <text
              x={g.sepBand.x + g.sepBand.w / 2}
              y={g.sepBand.y + g.sepBand.h / 2}
              fill="#9aa3b0"
              fontSize={12}
              fontFamily="var(--font-mono)"
              textAnchor="middle"
              transform={`rotate(-90 ${g.sepBand.x + g.sepBand.w / 2} ${g.sepBand.y + g.sepBand.h / 2})`}
            >
              ayrım {state.sep}mm
            </text>

            {/* kanal etiketleri */}
            <text
              x={g.ch.leftPower.x + g.ch.leftPower.w / 2}
              y={g.ch.leftPower.y + g.ch.leftPower.h / 2}
              fill={PHASE}
              fontSize={11}
              fontFamily="var(--font-mono)"
              textAnchor="middle"
              transform={`rotate(-90 ${g.ch.leftPower.x + g.ch.leftPower.w / 2} ${g.ch.leftPower.y + g.ch.leftPower.h / 2})`}
            >
              GÜÇ KANALI
            </text>
            <text
              x={g.ch.rightControl.x + g.ch.rightControl.w / 2}
              y={g.ch.rightControl.y + g.ch.rightControl.h / 2}
              fill={V0}
              fontSize={11}
              fontFamily="var(--font-mono)"
              textAnchor="middle"
              transform={`rotate(90 ${g.ch.rightControl.x + g.ch.rightControl.w / 2} ${g.ch.rightControl.y + g.ch.rightControl.h / 2})`}
            >
              KONTROL KANALI
            </text>

            {/* alt klemens şeridi */}
            <rect {...ra(g.strip)} rx={4} fill="#1b212c" stroke="#2a3340" strokeWidth={1.5} />
            {g.stripTicks.map((tx, i) => (
              <rect key={i} x={tx} y={g.strip.y + 6} width={3} height={g.strip.h - 12} fill="#3f8fd6" opacity={0.55} />
            ))}
            <text x={g.strip.x + 8} y={g.strip.y + g.strip.h / 2 + 4} fill="#9aa3b0" fontSize={12} fontFamily="var(--font-mono)">
              Klemens şeridi · {r.total}
            </text>

            {/* ölçü çizgileri */}
            <DimH x1={g.plate.x} x2={g.plate.x + g.plate.w} y={g.plate.y - 16} label={`${state.panelW * 10} mm`} />
            <DimV y1={g.plate.y} y2={g.plate.y + g.plate.h} x={g.plate.x - 16} label={`${state.panelH * 10} mm`} />
          </svg>
        </div>

        <div className="layout-meta">
          <span>
            Plaka: <b>{state.panelW * 10}×{state.panelH * 10} mm</b>
          </span>
          <span>
            AC eleman: <b>{g.acCount}</b>
          </span>
          <span>
            DC eleman: <b>{g.dcCount}</b>
          </span>
          <span>
            Ayrım bandı: <b>{state.sep} mm</b>
          </span>
          {(g.acOverflow || g.dcOverflow) && (
            <span style={{ color: 'var(--warn)' }}>⚠ yerleşim bölge dışına taşıyor — daha büyük pano gerekebilir</span>
          )}
        </div>
      </div>
    </div>
  );
}

function ElemBox({ x, y, w, h, name, color }: { x: number; y: number; w: number; h: number; name: string; color: string }) {
  const fs = clamp(Math.min(h / 3, w / 5), 8, 13);
  const showLabel = w > 42 && h > 18;
  return (
    <g>
      <title>{`${name} · ${Math.round(w)}×${Math.round(h)} (şematik)`}</title>
      <rect x={x} y={y} width={w} height={h} rx={3} fill={`${color}22`} stroke={color} strokeWidth={1.5} />
      {showLabel && (
        <text
          x={x + w / 2}
          y={y + h / 2 + fs / 3}
          fill="#e6eaf0"
          fontSize={fs}
          fontFamily="var(--font-body)"
          textAnchor="middle"
        >
          {clip(name, Math.floor(w / (fs * 0.6)))}
        </text>
      )}
    </g>
  );
}

function DimH({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  return (
    <g stroke="#4a5562" strokeWidth={1} fill="#9aa3b0">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - 4} x2={x1} y2={y + 4} />
      <line x1={x2} y1={y - 4} x2={x2} y2={y + 4} />
      <rect x={(x1 + x2) / 2 - 34} y={y - 9} width={68} height={16} fill="#101319" stroke="none" />
      <text x={(x1 + x2) / 2} y={y + 4} fontSize={11} fontFamily="var(--font-mono)" textAnchor="middle" stroke="none">
        {label}
      </text>
    </g>
  );
}

function DimV({ y1, y2, x, label }: { y1: number; y2: number; x: number; label: string }) {
  const cy = (y1 + y2) / 2;
  return (
    <g stroke="#4a5562" strokeWidth={1} fill="#9aa3b0">
      <line x1={x} y1={y1} x2={x} y2={y2} />
      <line x1={x - 4} y1={y1} x2={x + 4} y2={y1} />
      <line x1={x - 4} y1={y2} x2={x + 4} y2={y2} />
      <rect x={x - 9} y={cy - 34} width={16} height={68} fill="#101319" stroke="none" />
      <text x={x} y={cy} fontSize={11} fontFamily="var(--font-mono)" textAnchor="middle" stroke="none" transform={`rotate(-90 ${x} ${cy})`}>
        {label}
      </text>
    </g>
  );
}

function clip(s: string, max: number): string {
  if (max < 3) return '';
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

function geometry(state: PanelState, r: ComputeResult) {
  const PW = Math.max(100, state.panelW * 10);
  const PH = Math.max(100, state.panelH * 10);
  const s = Math.min(INNER_W / PW, INNER_H / PH); // birim / mm

  const plate: Rect = { x: MARGIN, y: MARGIN, w: PW * s, h: PH * s };
  const vw = plate.w + 2 * MARGIN;
  const vh = plate.h + 2 * MARGIN;

  const powerWmm = r.channels.ac.channel?.w ?? 25;
  const controlWmm = r.channels.dc.channel?.w ?? 25;
  const channelT = clamp(Math.max(powerWmm, controlWmm) * s, 16, 38);

  const ch = {
    leftPower: { x: plate.x, y: plate.y, w: channelT, h: plate.h },
    rightControl: { x: plate.x + plate.w - channelT, y: plate.y, w: channelT, h: plate.h },
    topControl: { x: plate.x + channelT, y: plate.y, w: plate.w - 2 * channelT, h: channelT },
    bottomPower: { x: plate.x + channelT, y: plate.y + plate.h - channelT, w: plate.w - 2 * channelT, h: channelT },
  };

  const x0 = plate.x + channelT;
  const y0 = plate.y + channelT;
  const x1 = plate.x + plate.w - channelT;
  const y1 = plate.y + plate.h - channelT;
  const interiorW = x1 - x0;
  const interiorH = y1 - y0;

  const stripH = clamp(interiorH * 0.12, 30, 64);
  const stripGap = 14;
  const zoneTop = y0 + 6;
  const zoneBottom = y1 - stripH - stripGap;
  const zoneH = Math.max(40, zoneBottom - zoneTop);

  const sepBandW = clamp(state.sep * s, 6, interiorW * 0.22);
  const mid = (x0 + x1) / 2;
  const zonePad = 6;

  const acZone: Rect = {
    x: x0 + zonePad,
    y: zoneTop,
    w: mid - sepBandW / 2 - (x0 + zonePad) - zonePad,
    h: zoneH,
  };
  const dcZone: Rect = {
    x: mid + sepBandW / 2 + zonePad,
    y: zoneTop,
    w: x1 - zonePad - (mid + sepBandW / 2 + zonePad),
    h: zoneH,
  };
  const sepBand: Rect = { x: mid - sepBandW / 2, y: zoneTop, w: sepBandW, h: zoneH };

  // elemanları ölçekle ve raf-paketle
  const scale = (cls: 'ac' | 'dc') =>
    state.mats.filter((m) => m.cls === cls).map((m) => ({ id: m.id, name: m.name, w: m.w * s, h: m.h * s }));

  const packArea = (z: Rect): Rect => ({
    x: z.x + PACK_PAD,
    y: z.y + ZONE_LABEL_H,
    w: Math.max(20, z.w - 2 * PACK_PAD),
    h: Math.max(20, z.h - ZONE_LABEL_H - PACK_PAD),
  });

  const acItems = scale('ac');
  const dcItems = scale('dc');
  const acArea = packArea(acZone);
  const dcArea = packArea(dcZone);
  const acPack = shelfPack(acItems, acArea.w, acArea.h, 6);
  const dcPack = shelfPack(dcItems, dcArea.w, dcArea.h, 6);

  const acPlaced = acPack.placed.map((p) => ({ ...p, x: acArea.x + p.x, y: acArea.y + p.y }));
  const dcPlaced = dcPack.placed.map((p) => ({ ...p, x: dcArea.x + p.x, y: dcArea.y + p.y }));

  // alt klemens şeridi
  const strip: Rect = { x: x0 + zonePad, y: zoneBottom + stripGap, w: interiorW - 2 * zonePad, h: stripH };
  const tickCount = Math.min(r.total, Math.max(0, Math.floor((strip.w - 120) / 8)));
  const tickStep = tickCount > 0 ? (strip.w - 120) / tickCount : 0;
  const stripTicks = Array.from({ length: tickCount }, (_, i) => strip.x + 110 + i * tickStep);

  return {
    vw,
    vh,
    plate,
    ch,
    acZone,
    dcZone,
    sepBand,
    acPlaced,
    dcPlaced,
    acCount: acItems.length,
    dcCount: dcItems.length,
    acOverflow: acPack.overflow,
    dcOverflow: dcPack.overflow,
    strip,
    stripTicks,
  };
}
