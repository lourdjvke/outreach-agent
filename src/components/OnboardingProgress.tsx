import { useEffect, useRef } from 'react';
import { morphTipPath, prefersReducedMotion } from '../utils/geometry';

interface OnboardingProgressProps {
  target: number;
}

export function OnboardingProgress({ target }: OnboardingProgressProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const targetRef = useRef(target);
  const atRef = useRef(0.06);

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const calm = prefersReducedMotion();
    let rafId = 0;
    let ph = 0;
    let tipT = 0;

    const draw = () => {
      const w = svg.clientWidth || 320;
      atRef.current += (targetRef.current - atRef.current) * 0.055;
      const end = Math.max(14, (w - 14) * atRef.current);

      let d = 'M3 14';
      for (let x = 3; x <= end - 12; x += 2) {
        const amp = calm ? 0 : 4 * Math.sin(x / 6 + ph);
        d += `L${x} ${(14 + amp).toFixed(2)}`;
      }

      const active = svg.querySelector<SVGPathElement>('[data-prog="active"]');
      const track = svg.querySelector<SVGPathElement>('[data-prog="track"]');
      const tip = svg.querySelector<SVGPathElement>('[data-prog="tip"]');

      if (active) active.setAttribute('d', d);
      if (track) {
        if (end + 20 < w) {
          track.setAttribute('d', `M${(end + 18).toFixed(2)} 14H${(w - 3).toFixed(2)}`);
          track.style.display = '';
        } else {
          track.style.display = 'none';
        }
      }
      if (tip) tip.setAttribute('d', morphTipPath(end, tipT));

      ph += 0.09;
      if (!calm) tipT += 0.014;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <svg id="prog" ref={svgRef} aria-hidden="true">
      <path data-prog="active" stroke="#4b39e8" />
      <path data-prog="track" stroke="#e2e0ee" />
      <path data-prog="tip" fill="#4b39e8" />
    </svg>
  );
}
