import { useEffect, useRef } from 'react';
import { morphTipPath, prefersReducedMotion } from '../utils/geometry';

interface WavyProgressProps {
  value: number;
  color: string;
  paused: boolean;
}

export function WavyProgress({ value, color, paused }: WavyProgressProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const calm = prefersReducedMotion();
    let rafId = 0;
    let phase = 0;
    let t = 0;

    const draw = () => {
      const w = svg.clientWidth || 300;
      const end = Math.max(16, (w - 12) * value);
      let d = 'M3 14';
      for (let x = 3; x <= end - 12; x += 2) {
        const amp = pausedRef.current || calm ? 0 : 4 * Math.sin(x / 5 + phase);
        d += `L${x} ${(14 + amp).toFixed(2)}`;
      }

      const activePath = svg.querySelector<SVGPathElement>('[data-role="active"]');
      const trackPath = svg.querySelector<SVGPathElement>('[data-role="track"]');
      const tipPath = svg.querySelector<SVGPathElement>('[data-role="tip"]');

      if (activePath) activePath.setAttribute('d', d);
      if (trackPath) trackPath.setAttribute('d', `M${(end + 17).toFixed(2)} 14H${(w - 3).toFixed(2)}`);
      if (tipPath) tipPath.setAttribute('d', morphTipPath(end, t));

      if (!pausedRef.current && !calm) {
        phase += 0.08;
        t += 0.012;
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <svg ref={svgRef} className="oa-wave" aria-hidden="true">
      <path data-role="active" stroke={color} />
      <path data-role="track" stroke="#cfccea" />
      <path data-role="tip" style={{ fill: color, stroke: 'none' }} />
    </svg>
  );
}
