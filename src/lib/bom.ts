import type { ComputeResult, PanelState, ChannelSpec } from './calc';
import { fmtPct } from './util';

function chLine(label: string, c: ChannelSpec): string {
  if (!c.channel || c.wires <= 0) {
    return `  ${label.padEnd(10)} ${String(c.wires).padStart(4)} tel  —`;
  }
  const size = `${c.channel.w}x${c.channel.h}`;
  const status = c.warn ? 'BÜYÜT' : 'uygun';
  return `  ${label.padEnd(10)} ${String(c.wires).padStart(4)} tel  ${size.padEnd(8)} doluluk ${fmtPct(c.fillRatio).padStart(4)}  [${status}]`;
}

/** Kopyalanabilir / .txt indirilebilir düz metin özet üretir. */
export function buildBom(state: PanelState, r: ComputeResult): string {
  const lines: string[] = [];
  const hr = '─'.repeat(52);

  lines.push('PANO TASARIM ASİSTANI — ÖZET / BOM');
  lines.push(hr);
  lines.push('');
  lines.push('PANO');
  lines.push(`  Boyut (GxYxD)   : ${state.panelW} x ${state.panelH} x ${state.panelD} cm`);
  lines.push(
    `  Besleme         : ${state.phases === 3 ? '3F 380V' : '1F 220V'}` +
      `${state.hasN ? ' + N' : ''} + PE` +
      `${state.hasDC ? '  |  24V DC (PSU)' : ''}`,
  );
  lines.push(`  Sinyaller       : DI ${state.nDI}  DO ${state.nDO}  AI ${state.nAI}  AO ${state.nAO}  24V tük. ${state.nDC24}`);
  lines.push('');

  lines.push('KLEMENS İHTİYACI');
  lines.push(`  Besleme         : ${r.nSupply}   (${r.supply.map((s) => s.label).join(', ')})`);
  lines.push(`  +24V dağıtım    : ${r.n24}`);
  lines.push(`  0V dağıtım      : ${r.n0v}`);
  lines.push(`  Giriş           : ${r.nInput}   (DI ${state.nDI} + AI ${state.nAI}×2)`);
  lines.push(`  Çıkış           : ${r.nOutput}   (DO ${state.nDO} + AO ${state.nAO}×2)`);
  lines.push(`  PE (topraklama) : ${r.nPE}`);
  lines.push(`  ${'─'.repeat(34)}`);
  lines.push(`  TOPLAM KLEMENS  : ${r.total}`);
  lines.push('');

  lines.push('ARA RÖLE');
  lines.push(`  Adet            : ${r.nRelay}   (min(röle gerektiren çıkış ${state.nRelayOut}, DO ${state.nDO}))`);
  lines.push('  Not             : Ağır / 220V yükler ara röle; hafif 24V yükler doğrudan sürülür.');
  lines.push('');

  lines.push('KABLO KANALLARI');
  lines.push(`  (tel kesiti: AC ${9.6} · DC ${6.2} · Sinyal ${5.0} mm² · doluluk sınırı ${fmtPct(state.fill)})`);
  lines.push(chLine('AC (güç)', r.channels.ac));
  lines.push(chLine('DC (24V)', r.channels.dc));
  lines.push(chLine('Sinyal', r.channels.sig));
  lines.push(`  Min AC↔DC ayrım  : ${state.sep} mm`);
  lines.push('');

  lines.push('ELEMAN LİSTESİ');
  if (state.mats.length === 0) {
    lines.push('  (eleman girilmedi)');
  } else {
    for (const m of state.mats) {
      lines.push(`  [${m.cls.toUpperCase().padEnd(2)}] ${m.name.padEnd(22)} ${m.w}×${m.h} mm`);
    }
  }
  lines.push('');

  lines.push(hr);
  lines.push('Standartlar: EN 60204-1, IEC 61131-2. Klemens renk kodları WAGO/Phoenix konvansiyonu.');

  return lines.join('\n');
}
