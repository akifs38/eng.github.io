import { useEffect, useRef, useState } from 'react';

/** Sayısal alan. Yazarken canlı bildirir, odak çıkınca aralığa normalize eder. */
export function NumField(props: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  hint?: string;
}) {
  const { label, value, onChange, min = 0, max = 9999, step = 1, suffix, hint } = props;
  const [text, setText] = useState(String(value));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setText(String(value));
  }, [value]);

  const clampN = (n: number) => Math.min(max, Math.max(min, n));

  return (
    <label className="field">
      <span className="field-label">
        {label}
        {hint && (
          <i className="hint" title={hint}>
            ?
          </i>
        )}
      </span>
      <span className="field-input">
        <input
          type="number"
          inputMode="numeric"
          value={text}
          min={min}
          max={max}
          step={step}
          onFocus={() => {
            focused.current = true;
          }}
          onChange={(e) => {
            const s = e.target.value;
            setText(s);
            const n = parseFloat(s.replace(',', '.'));
            if (Number.isFinite(n)) onChange(clampN(n));
          }}
          onBlur={(e) => {
            focused.current = false;
            const n = parseFloat(e.target.value.replace(',', '.'));
            const v = Number.isFinite(n) ? clampN(n) : value;
            onChange(v);
            setText(String(v));
          }}
        />
        {suffix && <span className="suffix">{suffix}</span>}
      </span>
    </label>
  );
}

/** Etiketsiz, kompakt sayısal alan (ör. malzeme satırı ölçüleri). */
export function BareNum(props: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  className?: string;
  ariaLabel?: string;
}) {
  const { value, onChange, min = 0, max = 9999, className, ariaLabel } = props;
  const [text, setText] = useState(String(value));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setText(String(value));
  }, [value]);

  const clampN = (n: number) => Math.min(max, Math.max(min, n));

  return (
    <input
      className={className}
      type="number"
      inputMode="numeric"
      aria-label={ariaLabel}
      value={text}
      min={min}
      max={max}
      onFocus={() => {
        focused.current = true;
      }}
      onChange={(e) => {
        const s = e.target.value;
        setText(s);
        const n = parseInt(s, 10);
        if (Number.isFinite(n)) onChange(clampN(n));
      }}
      onBlur={(e) => {
        focused.current = false;
        const n = parseInt(e.target.value, 10);
        const v = Number.isFinite(n) ? clampN(n) : value;
        onChange(v);
        setText(String(v));
      }}
    />
  );
}

/** Oran kaydırıcısı; değeri yüzde olarak gösterir. */
export function RangeField(props: {
  label: string;
  value: number; // 0..1
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  const { label, value, onChange, min = 0, max = 1, step = 0.05, hint } = props;
  return (
    <label className="field">
      <span className="field-label">
        {label}
        {hint && (
          <i className="hint" title={hint}>
            ?
          </i>
        )}
      </span>
      <span className="range-row">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
        />
        <span className="range-val">%{Math.round(value * 100)}</span>
      </span>
    </label>
  );
}

export function Toggle(props: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const { label, checked, onChange } = props;
  return (
    <div className="toggle">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className="switch"
        onClick={() => onChange(!checked)}
      />
    </div>
  );
}

export function Segmented<T extends string | number>(props: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const { value, options, onChange } = props;
  return (
    <div className="segmented">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
