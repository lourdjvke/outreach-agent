import { useEffect, useRef } from 'react';

interface TactileRangeProps {
  id: string;
  min: number;
  max: number;
  step: number;
  value: number;
  disabled?: boolean;
  color: string;
  ariaLabel: string;
  onChange: (value: number) => void;
}

export function TactileRange({
  id,
  min,
  max,
  step,
  value,
  disabled = false,
  color,
  ariaLabel,
  onChange,
}: TactileRangeProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    let cleanup: (() => void) | void;
    try {
      cleanup = window.TactileGlass?.enhanceRange?.(el);
    } catch {
      // Fallback to native styled range
    }
    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, []);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.value = String(value);
  }, [value]);

  return (
    <input
      ref={inputRef}
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      data-gl-thumb="morph"
      data-gl-thumb-size="28"
      data-gl-amplitude="4"
      data-gl-color={color}
      aria-label={ariaLabel}
    />
  );
}
